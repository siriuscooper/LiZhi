import type {
  CaseItem,
  KnowledgeBundle,
  LawArticle,
  Scenario,
} from '../types/knowledge';

export interface MatchedScenario {
  scenario: Scenario;
  score: number;
  matchedSignals: string[];
}

export interface MatchedArticle {
  article: LawArticle;
  score: number;
}

export interface SearchResult {
  query: string;
  cleanedQuery: string;
  detectedMultiPoints: boolean;
  scenarios: MatchedScenario[];
  articles: MatchedArticle[];
  cases: CaseItem[];
}

/**
 * 使用浏览器原生 Intl.Segmenter 进行 0 KB 中文分词 + 2-gram 兜底
 */
export function tokenizeZh(text: string): string[] {
  const normalized = text.toLowerCase().trim();
  if (!normalized) return [];

  const tokens = new Set<string>();

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });
    for (const seg of segmenter.segment(normalized)) {
      const word = seg.segment.trim();
      if (word.length >= 2 || /^[a-z0-9+]+$/i.test(word)) {
        tokens.add(word);
      }
    }
  }

  // 2-gram 兜底（处理口语连写或未收录短词）
  const chineseRuns = normalized.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  for (const run of chineseRuns) {
    for (let i = 0; i < run.length - 1; i++) {
      tokens.add(run.slice(i, i + 2));
    }
  }

  return Array.from(tokens);
}

/**
 * 四层本地混合检索引擎：
 * Layer 1: 停用词与情绪词清洗
 * Layer 2: 二维共现矩阵 + 高精准口语短语多信号提取（一句话可同时命中多个维权点）
 * Layer 3: 口语词扩展 + 原生中文分词加权打分（场景 > 法条白话 > 案例 > 法条原文）
 * Layer 4: 分层输出结果
 */
export function searchKnowledge(
  bundle: KnowledgeBundle,
  rawQuery: string,
): SearchResult {
  const query = rawQuery.trim();
  if (!query) {
    return {
      query: '',
      cleanedQuery: '',
      detectedMultiPoints: false,
      scenarios: [],
      articles: [],
      cases: [],
    };
  }

  // Layer 1: 清洗情绪废话
  let cleaned = query.toLowerCase();
  for (const sw of bundle.synonyms.stopWords) {
    cleaned = cleaned.replaceAll(sw.toLowerCase(), ' ');
  }
  cleaned = cleaned.replace(/[，。！？、,.!?；;：:]/g, ' ').trim();

  const scenarioScores = new Map<
    string,
    { score: number; signals: Set<string>; strongHit: boolean }
  >();
  const articleScores = new Map<string, number>();

  const bumpScenario = (
    id: string,
    delta: number,
    signal?: string,
    strong = false,
  ) => {
    const entry = scenarioScores.get(id) ?? {
      score: 0,
      signals: new Set<string>(),
      strongHit: false,
    };
    entry.score += delta;
    if (signal) entry.signals.add(signal);
    if (strong) entry.strongHit = true;
    scenarioScores.set(id, entry);
  };

  const bumpArticle = (id: string, delta: number) => {
    articleScores.set(id, (articleScores.get(id) ?? 0) + delta);
  };

  // Layer 2A: 高精准口语/黑话短语全句扫描
  for (const rule of bundle.synonyms.exactPhrases) {
    for (const phrase of rule.phrases) {
      if (cleaned.includes(phrase.toLowerCase())) {
        if (rule.target.startsWith('scenario:')) {
          bumpScenario(rule.target, rule.weight, phrase, true);
        } else if (rule.target.startsWith('law:')) {
          bumpArticle(rule.target, rule.weight);
        }
      }
    }
  }

  // Layer 2B: 二维共现矩阵（主体词 A + 侵害行为词 B）
  for (const co of bundle.synonyms.coOccurrences) {
    const hitA = co.mustHaveAnyA.find((a) => cleaned.includes(a.toLowerCase()));
    const hitB = co.mustHaveAnyB.find((b) => cleaned.includes(b.toLowerCase()));
    if (hitA && hitB) {
      if (co.target.startsWith('scenario:')) {
        bumpScenario(co.target, co.weight, `${hitA}+${hitB}`, true);
      }
    }
  }

  // Layer 3: 口语词展开 + 原生中文分词兜底加权检索
  const expandedTerms = new Set<string>(tokenizeZh(cleaned));
  for (const [colloquial, legalTerms] of Object.entries(bundle.synonyms.termExpansions)) {
    if (cleaned.includes(colloquial.toLowerCase())) {
      for (const t of legalTerms) {
        expandedTerms.add(t.toLowerCase());
      }
    }
  }
  const tokens = Array.from(expandedTerms);

  for (const sc of bundle.scenarios) {
    const titleLower = sc.title.toLowerCase();
    const summaryLower = sc.summary.toLowerCase();
    const tagsLower = sc.searchTags.map((t) => t.toLowerCase());

    for (const tok of tokens) {
      if (tok.length < 2) continue;
      if (tagsLower.some((tag) => tag.includes(tok) || tok.includes(tag))) {
        bumpScenario(sc.id, 4, tok);
      } else if (titleLower.includes(tok)) {
        bumpScenario(sc.id, 3, tok);
      } else if (summaryLower.includes(tok)) {
        bumpScenario(sc.id, 1.5);
      }
    }
  }

  // 命中的场景按强弱信号动态降噪，并反哺关联法条权重
  const rawScenarios: Array<MatchedScenario & { strongHit: boolean }> = [];
  for (const [id, data] of scenarioScores.entries()) {
    if (data.score < 3) continue;
    const sc = bundle.scenarios.find((s) => s.id === id);
    if (!sc) continue;
    rawScenarios.push({
      scenario: sc,
      score: data.score,
      matchedSignals: Array.from(data.signals).slice(0, 4),
      strongHit: data.strongHit,
    });
  }
  rawScenarios.sort((a, b) => b.score - a.score);

  const topScore = rawScenarios[0]?.score ?? 0;
  const hasStrongTop = Boolean(rawScenarios[0]?.strongHit && topScore >= 16);

  const filteredScenarios = rawScenarios.filter((item, idx) => {
    if (idx === 0) return true;
    if (hasStrongTop) {
      // 首位已高置信度强命中时，过滤掉仅靠零星 2-gram 碎片凑分的无关噪声场景
      if (item.strongHit) return item.score >= topScore * 0.25;
      return item.score >= Math.max(12, topScore * 0.45);
    }
    return item.score >= Math.max(3, topScore * 0.35);
  });

  const matchedScenarios: MatchedScenario[] = filteredScenarios.map(
    ({ scenario, score, matchedSignals }) => ({
      scenario,
      score,
      matchedSignals,
    }),
  );

  for (const ms of matchedScenarios) {
    for (const lawId of ms.scenario.lawRefs) {
      bumpArticle(lawId, Math.min(ms.score * 0.5, 10));
    }
  }

  // 对全量法条执行加权全文检索
  for (const art of bundle.articles) {
    const plain = art.plainSummary.toLowerCase();
    const orig = art.originalText.toLowerCase();
    const fullName = `${art.lawTitle}${art.article}`.toLowerCase();
    const tags = art.tags.map((t) => t.toLowerCase());

    for (const tok of tokens) {
      if (tok.length < 2) continue;
      if (tags.some((t) => t.includes(tok))) {
        bumpArticle(art.id, 5);
      } else if (fullName.includes(tok)) {
        bumpArticle(art.id, 4);
      } else if (plain.includes(tok)) {
        bumpArticle(art.id, 3);
      } else if (orig.includes(tok)) {
        bumpArticle(art.id, 1.5);
      }
    }
  }

  const matchedArticles: MatchedArticle[] = [];
  for (const [id, score] of articleScores.entries()) {
    if (score < 3) continue;
    const art = bundle.articles.find((a) => a.id === id);
    if (art) matchedArticles.push({ article: art, score });
  }
  matchedArticles.sort((a, b) => b.score - a.score);

  // 关联案例聚合（来自命中场景 + 关键词匹配）
  const caseSet = new Map<string, CaseItem>();
  for (const ms of matchedScenarios) {
    for (const cid of ms.scenario.caseRefs) {
      const c = bundle.cases.find((item) => item.id === cid);
      if (c) caseSet.set(c.id, c);
    }
  }
  for (const c of bundle.cases) {
    if (caseSet.has(c.id)) continue;
    const text = `${c.title} ${c.summary}`.toLowerCase();
    if (tokens.some((tok) => tok.length >= 2 && text.includes(tok))) {
      caseSet.set(c.id, c);
    }
  }

  const topScenarios = matchedScenarios.slice(0, 5);
  const secondItem = filteredScenarios[1];
  return {
    query,
    cleanedQuery: cleaned,
    detectedMultiPoints: Boolean(
      secondItem && (secondItem.strongHit || secondItem.score >= 12),
    ),
    scenarios: topScenarios,
    articles: matchedArticles.slice(0, 6),
    cases: Array.from(caseSet.values()).slice(0, 4),
  };
}
