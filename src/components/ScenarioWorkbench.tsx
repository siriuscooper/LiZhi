import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  Check,
  CheckSquare,
  Clock,
  Copy,
  Download,
  FileText,
  MessageSquareQuote,
  Mic,
  Printer,
  Scale,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
import type {
  AnswerMap,
  KnowledgeBundle,
  Scenario,
} from '../types/knowledge';
import {
  evaluateCondition,
  evaluateScenario,
  formatYuan,
  getDefaultAnswers,
} from '../engine/ruleEngine';
import {
  downloadAsDocx,
  markdownToPlainText,
  renderDocumentMarkdown,
} from '../engine/templateEngine';
import { LawCard } from './LawCard';
import { MarkdownDocPreview } from './MarkdownDocPreview';

interface ScenarioWorkbenchProps {
  bundle: KnowledgeBundle;
  scenario: Scenario;
  onBack: () => void;
}

type TabKey = 'guide' | 'scripts' | 'wizard' | 'evidence' | 'document';

const LEVEL_META: Record<
  'negotiate' | 'complaint' | 'legal',
  { label: string; badge: string }
> = {
  negotiate: {
    label: 'Level 1 · 理性协商 / 书面催告',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  complaint: {
    label: 'Level 2 · 行政监管投诉',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  legal: {
    label: 'Level 3 · 仲裁 / 诉讼 / 正式通知',
    badge: 'bg-[#1e3a5f]/10 text-[#1e3a5f] border-[#1e3a5f]/25',
  },
};

export function ScenarioWorkbench({
  bundle,
  scenario,
  onBack,
}: ScenarioWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('guide');

  // 决策向导答案（本地持久化）
  const storageAnswerKey = `lizhi:answers:${scenario.id}`;
  const [answers, setAnswers] = useState<AnswerMap>(() => {
    try {
      const saved = localStorage.getItem(storageAnswerKey);
      if (saved) return { ...getDefaultAnswers(scenario), ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return getDefaultAnswers(scenario);
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageAnswerKey, JSON.stringify(answers));
    } catch {
      // ignore
    }
  }, [answers, storageAnswerKey]);

  // 第一时间保障动作勾选进度（本地持久化）
  const storageFirstActionKey = `lizhi:firstActions:${scenario.id}`;
  const [doneActionIds, setDoneActionIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageFirstActionKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageFirstActionKey, JSON.stringify(doneActionIds));
    } catch {
      // ignore
    }
  }, [doneActionIds, storageFirstActionKey]);

  const toggleFirstAction = (id: string) => {
    setDoneActionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  // 证据勾选进度（本地持久化）
  const storageEvidenceKey = `lizhi:evidences:${scenario.id}`;
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageEvidenceKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageEvidenceKey, JSON.stringify(checkedIds));
    } catch {
      // ignore
    }
  }, [checkedIds, storageEvidenceKey]);

  // 关联法条、案例与模板
  const scenarioLaws = useMemo(
    () =>
      scenario.lawRefs
        .map((id) => bundle.articles.find((a) => a.id === id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a)),
    [bundle.articles, scenario.lawRefs],
  );

  const scenarioCases = useMemo(
    () =>
      scenario.caseRefs
        .map((id) => bundle.cases.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [bundle.cases, scenario.caseRefs],
  );

  const scenarioTemplates = useMemo(() => {
    const ids = new Set<string>();
    for (const s of scenario.actionSteps) {
      for (const t of s.templateIds) ids.add(t);
    }
    return Array.from(ids)
      .map((id) => bundle.templates.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [bundle.templates, scenario.actionSteps]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    scenarioTemplates[0]?.id ?? '',
  );
  const storageExtraKey = `lizhi:extraFields:${scenario.id}`;
  const [extraFields, setExtraFields] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(storageExtraKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageExtraKey, JSON.stringify(extraFields));
    } catch {
      // ignore
    }
  }, [extraFields, storageExtraKey]);

  const [copied, setCopied] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [copiedScriptId, setCopiedScriptId] = useState<string | null>(null);
  const [exportingDocx, setExportingDocx] = useState(false);

  const switchTab = (next: TabKey) => {
    setActiveTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShareScenario = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}${window.location.search}#scenario=${encodeURIComponent(scenario.id)}`;
    const stepsText = scenario.firstActions
      .map((a, idx) => `${idx + 1}. 【${a.window}】${a.title}`)
      .join('\n');
    const payload = `【理直·免费开源法律急救箱】${scenario.title}\n\n遇到后先做这 ${scenario.firstActions.length} 件事做保障：\n${stepsText}\n\n查看完整法条、现场对峙话术、精算器与规范文书：\n${shareUrl}`;
    await navigator.clipboard.writeText(payload);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2200);
  };

  const handleClearLocalData = () => {
    try {
      localStorage.removeItem(storageAnswerKey);
      localStorage.removeItem(storageFirstActionKey);
      localStorage.removeItem(storageEvidenceKey);
      localStorage.removeItem(storageExtraKey);
    } catch {
      // ignore
    }
    setAnswers(getDefaultAnswers(scenario));
    setDoneActionIds([]);
    setCheckedIds([]);
    setExtraFields({});
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 2500);
  };

  const selectedTemplate =
    scenarioTemplates.find((t) => t.id === selectedTemplateId) ??
    scenarioTemplates[0];

  const { evaluatedOutcomes, grandTotal, allCalcLines } = useMemo(
    () => evaluateScenario(scenario, answers),
    [scenario, answers],
  );

  const checkedEvidences = useMemo(
    () => scenario.evidences.filter((e) => checkedIds.includes(e.id)),
    [scenario.evidences, checkedIds],
  );

  const renderedMarkdown = useMemo(() => {
    if (!selectedTemplate) return '';
    return renderDocumentMarkdown({
      scenario,
      template: selectedTemplate,
      answers,
      extraFields,
      calcLines: allCalcLines,
      grandTotal,
      citedLaws: scenarioLaws,
      checkedEvidences,
    });
  }, [
    selectedTemplate,
    scenario,
    answers,
    extraFields,
    allCalcLines,
    grandTotal,
    scenarioLaws,
    checkedEvidences,
  ]);

  const toggleEvidence = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleCopyPlain = async () => {
    const text = markdownToPlainText(renderedMarkdown);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyScript = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedScriptId(id);
    setTimeout(() => setCopiedScriptId((cur) => (cur === id ? null : cur)), 2000);
  };

  const handleDownloadDocx = async () => {
    if (!selectedTemplate) return;
    setExportingDocx(true);
    try {
      await downloadAsDocx(selectedTemplate.title, renderedMarkdown);
    } finally {
      setExportingDocx(false);
    }
  };

  const category = bundle.categories.find((c) => c.id === scenario.category);
  const evidencePercent = Math.round(
    (checkedIds.length / Math.max(1, scenario.evidences.length)) * 100,
  );

  const tabs: Array<{ key: TabKey; num: string; label: string }> = [
    { key: 'guide', num: '01', label: '先做保障与法条' },
    {
      key: 'scripts',
      num: '02',
      label: `现场对峙话术 (${scenario.confrontationScripts.length})`,
    },
    { key: 'wizard', num: '03', label: '案情分诊算账' },
    {
      key: 'evidence',
      num: '04',
      label: `证据自检 (${checkedIds.length}/${scenario.evidences.length})`,
    },
    { key: 'document', num: '05', label: '生成规范文书' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-3.5 py-4 sm:px-6 sm:py-6">
      {/* 顶部返回与标题（打印时隐藏） */}
      <div className="no-print">
        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-slate-600 hover:text-[#1e3a5f] sm:gap-1.5 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sm:hidden">返回首页</span>
            <span className="hidden sm:inline">返回搜索与场景首页</span>
          </button>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleShareScenario}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#dcd9cf] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#1e3a5f] hover:text-[#1e3a5f] sm:gap-1.5"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="sm:hidden">已复制</span>
                  <span className="hidden sm:inline">已复制急救卡+链接</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="sm:hidden">分享</span>
                  <span className="hidden sm:inline">分享本场景</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleClearLocalData}
              title="清除当前场景保存在本机浏览器的全部答案、打勾记录与文书草稿"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 sm:gap-1.5"
            >
              {clearedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  已清空
                </>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" />
                  阅后即焚
                </>
              )}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e5e2da] bg-white p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center gap-1.5 text-xs sm:gap-2">
            {category && (
              <span className="rounded-md bg-[#1e3a5f]/10 px-2 py-0.5 font-semibold text-[#1e3a5f] sm:px-2.5">
                {category.name}
              </span>
            )}
            <span className="inline-flex items-start gap-1 rounded-lg bg-amber-50 px-2.5 py-1 leading-snug font-medium text-amber-800">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>时效：{scenario.statuteOfLimitations.duration}</span>
            </span>
          </div>
          {category && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
              官方热线：{category.hotline}
            </p>
          )}

          <h1 className="font-serif-cn mt-2.5 text-xl leading-snug font-bold text-slate-900 sm:mt-3 sm:text-3xl">
            {scenario.title}
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600 sm:text-sm">
            {scenario.summary}
          </p>

          {/* 5步导航标签：手机端单行横向滑动（告别 2+2+1 瘸腿布局），桌面端 5 列网格 */}
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-5 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 sm:pb-0">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => switchTab(tab.key)}
                  className={`flex min-w-[116px] shrink-0 flex-col items-start rounded-xl border px-3 py-2 text-left transition sm:min-w-0 sm:px-3.5 sm:py-2.5 ${
                    active
                      ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white shadow-sm'
                      : 'border-[#e5e2da] bg-[#fafaf8] text-slate-700 hover:border-[#1e3a5f]/40 hover:bg-white'
                  }`}
                >
                  <span
                    className={`text-[10px] font-bold tracking-wider sm:text-[11px] ${
                      active ? 'text-white/75' : 'text-slate-400'
                    }`}
                  >
                    STEP {tab.num}
                  </span>
                  <span className="mt-0.5 whitespace-nowrap text-xs font-semibold sm:whitespace-normal sm:text-sm">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------------- TAB 1: 先做保障、红线、法条与案例 ---------------- */}
      {activeTab === 'guide' && (
        <div className="no-print mt-5 space-y-5 sm:mt-6 sm:space-y-6">
          {/* 遇到之后先做什么做保障（黄金急救行动清单，可打勾存档） */}
          <section className="rounded-2xl border border-emerald-200/90 bg-emerald-50/55 p-4 shadow-xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-900">
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <h2 className="text-base font-bold">
                    遇到之后，立刻先做这 {scenario.firstActions.length} 件事做保障
                  </h2>
                  <p className="text-xs text-emerald-800/85">
                    别慌也别急着吵架，按先后顺序先止血、锁证据、护住自己（可点击逐项打勾，进度本地自动保存）
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                已完成 {doneActionIds.length} / {scenario.firstActions.length}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {scenario.firstActions.map((act, idx) => {
                const done = doneActionIds.includes(act.id);
                return (
                  <div
                    key={act.id}
                    onClick={() => toggleFirstAction(act.id)}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      done
                        ? 'border-emerald-300 bg-white/75 opacity-85'
                        : 'border-emerald-200/80 bg-white shadow-2xs hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckSquare className="h-5 w-5 text-emerald-700" />
                        ) : (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-emerald-700 text-xs font-bold text-white">
                            {idx + 1}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                            {act.window}
                          </span>
                          <h3
                            className={`text-sm font-bold ${
                              done
                                ? 'text-emerald-900 line-through'
                                : 'text-slate-900'
                            }`}
                          >
                            {act.title}
                          </h3>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          {act.detail}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/85">
                          <strong>为什么先做这一步：</strong>
                          {act.why}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 急救红线 */}
          <section className="rounded-2xl border border-red-200 bg-red-50/70 p-5">
            <div className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h2 className="text-base font-bold">此刻急救红线（千万别踩这些坑）</h2>
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-red-950">
              {scenario.urgentWarnings.map((w, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-700 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-red-200/70 pt-3">
              <p className="text-xs text-red-800/90">
                <strong>时效提醒：</strong>
                {scenario.statuteOfLimitations.note}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('scripts')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-red-800"
              >
                <MessageSquareQuote className="h-3.5 w-3.5" />
                正在现场对峙？直接看反击话术 →
              </button>
            </div>
          </section>

          {/* 法律武器 */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#1e3a5f]" />
              <h2 className="text-lg font-bold text-slate-900">
                你可以直接拿出的法律武器（{scenarioLaws.length} 条）
              </h2>
            </div>
            <div className="space-y-3">
              {scenarioLaws.map((art, idx) => (
                <LawCard key={art.id} article={art} defaultExpanded={idx === 0} />
              ))}
            </div>
          </section>

          {/* 典型案例 */}
          {scenarioCases.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold text-slate-900">
                类似情况真实裁判参考（给你底气）
              </h2>
              <div className="space-y-3">
                {scenarioCases.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[#e5e2da] bg-white p-4"
                  >
                    <h3 className="font-semibold text-slate-900">{c.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {c.summary}
                    </p>
                    <div className="mt-3 rounded-lg bg-[#f5f4ef] px-3 py-2 text-xs text-slate-700">
                      <span className="font-semibold text-[#1e3a5f]">
                        关键胜诉证据：
                      </span>
                      {c.keyEvidence}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => switchTab('scripts')}
              className="w-full rounded-xl bg-[#1e3a5f] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#162d4b] sm:w-auto"
            >
              下一步：查看现场对峙与施压话术 →
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TAB 2: 现场对峙施压话术 ---------------- */}
      {activeTab === 'scripts' && (
        <div className="no-print mt-6 space-y-5">
          {/* 对峙前 3 秒心法 */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#1e3a5f]/25 bg-[#1e3a5f] p-4 text-white shadow-xs sm:p-5">
            <Mic className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <h2 className="text-sm font-bold sm:text-base">
                对峙前 3 秒心法（冷静施压 + 顺手固证）
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-white/85">
                先悄悄打开手机录音 → 语气平稳不争吵、不辱骂 → <strong>绝不敲诈索要法外钱财</strong>，只平静陈述法定条款与监管投诉/诉讼路径。下面每条话术都可直接照念或一键复制发微信！
              </p>
            </div>
          </div>

          {/* 对峙话术卡片列表 */}
          <div className="space-y-4">
            {scenario.confrontationScripts.map((sc, idx) => {
              const isCopied = copiedScriptId === sc.id;
              return (
                <div
                  key={sc.id}
                  className="overflow-hidden rounded-2xl border border-[#e5e2da] bg-white shadow-xs"
                >
                  {/* 卡片顶栏 */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-[#f7f6f2] px-4 py-3 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1e3a5f] text-[11px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {sc.tag}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                        {sc.channel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyScript(sc.id, sc.sayThis)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1e3a5f]/30 bg-white px-3 py-1 text-xs font-semibold text-[#1e3a5f] transition hover:bg-[#1e3a5f] hover:text-white"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          已复制话术
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          一键复制话术
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-3.5 p-4 sm:p-5">
                    {/* 对方常见甩锅话术 */}
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                      <span className="text-[11px] font-bold tracking-wide text-slate-500">
                        当对方这样甩锅 / 敷衍时：
                      </span>
                      <p className="mt-1 text-sm text-slate-700">
                        {sc.whenTheySay}
                      </p>
                    </div>

                    {/* 直接照念/复制的反击施压话术 */}
                    <div className="rounded-xl border-l-4 border-[#1e3a5f] bg-[#1e3a5f]/[0.04] px-4 py-3.5">
                      <span className="text-[11px] font-bold tracking-wide text-[#1e3a5f]">
                        你可以直接这样说 / 这样回复：
                      </span>
                      <p className="mt-1.5 text-[15.5px] leading-7 font-medium text-slate-900">
                        “{sc.sayThis}”
                      </p>
                    </div>

                    {/* 为什么管用 */}
                    <div className="rounded-xl bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
                      <strong className="text-amber-900">
                        为什么这招管用 & 隐藏取证点：
                      </strong>
                      {sc.whyItWorks}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => switchTab('wizard')}
              className="w-full rounded-xl bg-[#1e3a5f] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#162d4b] sm:w-auto"
            >
              下一步：案情分诊与算清金额 →
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TAB 2: 互动案情分诊与精算 ---------------- */}
      {activeTab === 'wizard' && (
        <div className="no-print mt-6 grid gap-6 lg:grid-cols-12">
          {/* 左侧问卷 */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-[#e5e2da] bg-white p-5">
              <h2 className="text-base font-bold text-slate-900">
                点选你的实际情况（数据仅在本地运算）
              </h2>
              <div className="mt-4 space-y-5">
                {scenario.questions.map((q) => {
                  if (q.showIf && !evaluateCondition(q.showIf, answers)) {
                    return null;
                  }
                  const val = answers[q.id];

                  return (
                    <div
                      key={q.id}
                      className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                    >
                      <label className="block text-sm font-semibold text-slate-800">
                        {q.label}
                      </label>

                      {q.type === 'single_choice' && q.options && (
                        <div className="mt-2.5 space-y-2">
                          {q.options.map((opt) => {
                            const selected = val === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: opt.value,
                                  }))
                                }
                                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                                  selected
                                    ? 'border-[#1e3a5f] bg-[#1e3a5f]/8 font-medium text-[#1e3a5f]'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.type === 'boolean' && (
                        <div className="mt-2.5 flex gap-3">
                          {[
                            { label: '是', value: true },
                            { label: '否', value: false },
                          ].map((opt) => {
                            const selected = val === opt.value;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: opt.value,
                                  }))
                                }
                                className={`flex-1 rounded-xl border py-2 text-sm font-medium transition ${
                                  selected
                                    ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.type === 'number' && (
                        <div className="mt-2.5 flex items-center gap-2">
                          <input
                            type="number"
                            min={q.min ?? 0}
                            max={q.max}
                            value={Number(val ?? 0)}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: Math.max(0, Number(e.target.value) || 0),
                              }))
                            }
                            className="w-40 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base font-semibold text-slate-900 focus:border-[#1e3a5f] focus:outline-none sm:w-44 sm:text-sm"
                          />
                          {q.unit && (
                            <span className="text-sm text-slate-500">
                              {q.unit}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 右侧实时诊断结果与金额精算 */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#1e3a5f]/25 bg-[#1e3a5f] p-5 text-white shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-white/80">
                <Calculator className="h-4 w-4" />
                实时测算 · 依法可主张参考总额
              </div>
              <div className="mt-2 font-serif-cn text-3xl font-bold tracking-tight">
                ¥ {formatYuan(grandTotal)}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                金额依据现行公开法律公式测算，并将在第 5 步自动填入你的维权文书。
              </p>
            </div>

            {evaluatedOutcomes.map(({ outcome, calculation }) => (
              <div
                key={outcome.id}
                className="rounded-2xl border border-[#e5e2da] bg-white p-4 shadow-xs"
              >
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {outcome.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {outcome.description}
                    </p>
                  </div>
                </div>

                {calculation.length > 0 && (
                  <div className="mt-3 space-y-2 rounded-xl bg-[#f7f6f2] p-3">
                    {calculation.map((line, idx) => (
                      <div key={idx} className="text-xs">
                        <div className="flex items-baseline justify-between gap-2 font-semibold text-slate-900">
                          <span>{line.label}</span>
                          <span className="shrink-0 text-[#1e3a5f]">
                            ¥ {formatYuan(line.amount)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-slate-500">
                          公式：{line.formula}
                        </div>
                        {line.note && (
                          <div className="mt-0.5 text-[11px] text-amber-800">
                            提示：{line.note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => switchTab('evidence')}
              className="w-full rounded-xl bg-[#1e3a5f] py-3 text-sm font-semibold text-white hover:bg-[#162d4b]"
            >
              下一步：对照证据自检表 →
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TAB 3: 证据自检打勾表 ---------------- */}
      {activeTab === 'evidence' && (
        <div className="no-print mt-6 space-y-4">
          <div className="rounded-2xl border border-[#e5e2da] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  证据自检与取证攻略（本地自动存档）
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  勾中的证据会在第 5 步自动排版成规范《证据清单》表格附在你的文书末尾。
                </p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-[#1e3a5f]">
                  准备进度 {evidencePercent}%
                </span>
              </div>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1e3a5f] transition-all duration-300"
                style={{ width: `${evidencePercent}%` }}
              />
            </div>

            <div className="mt-5 space-y-3">
              {scenario.evidences.map((ev) => {
                const checked = checkedIds.includes(ev.id);
                return (
                  <div
                    key={ev.id}
                    onClick={() => toggleEvidence(ev.id)}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-[#e5e2da] bg-white hover:border-[#1e3a5f]/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 text-[#1e3a5f]">
                        {checked ? (
                          <CheckSquare className="h-5 w-5 text-emerald-700" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              checked ? 'text-emerald-950' : 'text-slate-900'
                            }`}
                          >
                            {ev.name}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                              ev.level === 'required'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {ev.level === 'required' ? '核心必备' : '建议补充'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          <strong>证明目的：</strong>
                          {ev.purpose}
                        </p>
                        <p className="mt-1.5 rounded-lg bg-[#f7f6f2] px-3 py-2 text-xs leading-relaxed text-slate-700">
                          <strong>怎么取证才有效：</strong>
                          {ev.howToCollect}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => switchTab('document')}
              className="w-full rounded-xl bg-[#1e3a5f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#162d4b] sm:w-auto"
            >
              下一步：一键生成三级规范文书 →
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TAB 4: 阶梯行动路线与三级文书生成 ---------------- */}
      {activeTab === 'document' && selectedTemplate && (
        <div className="mt-6 space-y-6">
          {/* 阶梯策略与模板选择（打印时隐藏） */}
          <div className="no-print space-y-4">
            <div className="rounded-2xl border border-[#e5e2da] bg-white p-5">
              <h2 className="text-base font-bold text-slate-900">
                选择维权阶段与对应文书模板（三级阶梯施压）
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {scenario.actionSteps.map((step) => {
                  const tplId = step.templateIds[0];
                  const isActive = selectedTemplate.id === tplId;
                  const meta = LEVEL_META[step.level];
                  return (
                    <button
                      key={step.step}
                      type="button"
                      onClick={() => tplId && setSelectedTemplateId(tplId)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                        isActive
                          ? 'border-[#1e3a5f] bg-[#1e3a5f]/5 ring-1 ring-[#1e3a5f]'
                          : 'border-[#e5e2da] bg-white hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                      <span className="mt-2 text-sm font-bold text-slate-900">
                        {step.title}
                      </span>
                      <span className="mt-1 text-xs leading-relaxed text-slate-500">
                        {step.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 补充极简字段（支持留白手写隐私模式） */}
              {selectedTemplate.extraFields.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      补填基本信息（保护隐私：任何敏感项均可留空，自动生成下划线供手写）
                    </h3>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {selectedTemplate.extraFields.map((f) => (
                      <div key={f.key}>
                        <label className="block text-xs font-semibold text-slate-700">
                          {f.label}
                        </label>
                        <input
                          type="text"
                          value={extraFields[f.key] ?? f.defaultValue ?? ''}
                          placeholder="留空则渲染为 ________"
                          onChange={(e) =>
                            setExtraFields((prev) => ({
                              ...prev,
                              [f.key]: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-sm placeholder:text-slate-400 focus:border-[#1e3a5f] focus:outline-none sm:text-sm"
                        />
                        {f.hint && (
                          <p className="mt-1 text-[11px] text-amber-800">
                            防踩坑提示：{f.hint}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 寄送/递交实操攻略 */}
              {selectedTemplate.deliveryTips.length > 0 && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <FileText className="h-4 w-4" />
                    递交 / 寄送实操要点
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-amber-950">
                    {selectedTemplate.deliveryTips.map((tip, idx) => (
                      <li key={idx}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 导出操作栏：手机端整整齐齐通栏大按钮，桌面端横向并排 */}
              <div className="mt-5 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyPlain}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      已复制纯文本
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      一键复制纯文本（微信/12315）
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1e3a5f] bg-white px-4 py-2.5 text-sm font-semibold text-[#1e3a5f] hover:bg-[#1e3a5f]/5"
                >
                  <Printer className="h-4 w-4" />
                  A4 规范排版打印 / 存 PDF
                </button>

                <button
                  type="button"
                  disabled={exportingDocx}
                  onClick={handleDownloadDocx}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1e3a5f] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#162d4b] disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  {exportingDocx ? '正在生成 Word...' : '导出可编辑 Word (.docx)'}
                </button>
              </div>
            </div>
          </div>

          {/* 文书纸面实时预览（打印时仅输出此区块） */}
          <MarkdownDocPreview markdown={renderedMarkdown} />
        </div>
      )}
    </div>
  );
}
