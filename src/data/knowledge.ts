import rawCore from '../generated/knowledge-core.json';
import type {
  DocumentTemplate,
  KnowledgeBundle,
  LawArticle,
  LawFile,
} from '../types/knowledge';

type CoreBundle = Omit<KnowledgeBundle, 'laws' | 'templates'>;
const core = rawCore as unknown as CoreBundle;

/**
 * 从已加载的扁平法条集合即时还原 laws 分组结构，避免 JSON 重复打包法条全文
 */
function buildLawsFromArticles(articles: LawArticle[]): LawFile[] {
  const map = new Map<string, LawFile>();
  for (const art of articles) {
    let law = map.get(art.lawId);
    if (!law) {
      law = {
        lawId: art.lawId,
        title: art.lawTitle,
        shortTitle: art.lawShortTitle,
        effectiveDate: art.effectiveDate,
        lastVerifiedAt: art.lastVerifiedAt,
        sourceName: art.sourceName,
        sourceUrl: art.sourceUrl,
        articles: [],
      };
      map.set(art.lawId, law);
    }
    law.articles.push({
      id: art.id,
      article: art.article,
      originalText: art.originalText,
      plainSummary: art.plainSummary,
      tags: art.tags,
    });
  }
  return Array.from(map.values());
}

export const knowledge: KnowledgeBundle = {
  ...core,
  laws: buildLawsFromArticles(core.articles),
  templates: [],
};

let templatesPromise: Promise<DocumentTemplate[]> | null = null;

/**
 * 按需懒加载 47 份规范文书模板（进入场景工作台时才拉取，零首屏阻塞）
 */
export function loadTemplates(): Promise<DocumentTemplate[]> {
  if (knowledge.templates.length > 0) {
    return Promise.resolve(knowledge.templates);
  }
  if (!templatesPromise) {
    templatesPromise = import('../generated/knowledge-templates.json')
      .then((mod) => {
        const list = (mod.default ?? mod) as unknown as DocumentTemplate[];
        knowledge.templates = list;
        return list;
      })
      .catch((err) => {
        // 弱网或离线加载失败后立即重置缓存，避免后续重试永久死锁
        templatesPromise = null;
        throw err;
      });
  }
  return templatesPromise;
}
