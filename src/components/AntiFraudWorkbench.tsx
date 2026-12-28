import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  FileText,
  HeartHandshake,
  Image as ImageIcon,
  MessageSquareQuote,
  Phone,
  PhoneCall,
  Printer,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
import type {
  AnswerMap,
  DocumentTemplate,
  KnowledgeBundle,
  Scenario,
} from '../types/knowledge';
import { loadTemplates } from '../data/knowledge';
import { getDefaultAnswers } from '../engine/ruleEngine';
import {
  downloadAsDocx,
  markdownToPlainText,
  renderDocumentMarkdown,
} from '../engine/templateEngine';
import {
  ANTIFRAUD_PHONE_GROUPS,
  ANTIFRAUD_SCENARIO_GUIDES,
} from '../data/antifraudData';
import { buildCorrectionIssueUrl } from '../config/repo';
import { generateScenarioAntiFraudPoster } from '../utils/posterGenerator';
import { copyTextSafely } from '../utils/clipboard';
import { InlineRichText, stripInlineMarkdown } from './InlineRichText';
import { LawCard } from './LawCard';
import { MarkdownDocPreview } from './MarkdownDocPreview';
import { PosterModal } from './PosterModal';

interface AntiFraudWorkbenchProps {
  bundle: KnowledgeBundle;
  scenario: Scenario;
  largeText: boolean;
  onToggleLargeText: () => void;
  onBackToHub: () => void;
  onBackHome: () => void;
}

type AntiFraudTab = 'recognize' | 'action' | 'phonesAndReport';

export function AntiFraudWorkbench({
  bundle,
  scenario,
  largeText,
  onToggleLargeText,
  onBackToHub,
  onBackHome,
}: AntiFraudWorkbenchProps) {
  const guide = ANTIFRAUD_SCENARIO_GUIDES[scenario.id];
  const [activeTab, setActiveTab] = useState<AntiFraudTab>('recognize');
  const [showLegalDetails, setShowLegalDetails] = useState(false);
  const [showAllPhoneGroups, setShowAllPhoneGroups] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [docxLoading, setDocxLoading] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  // 状态分支：还没转钱（prepared）vs 已经转钱/被控（missed）
  const storageModeKey = `lizhi:firstActionMode:${scenario.id}`;
  const [stageMode, setStageMode] = useState<'prepared' | 'missed'>(() => {
    try {
      const saved = localStorage.getItem(storageModeKey);
      if (saved === 'prepared' || saved === 'missed') return saved;
    } catch {
      // ignore
    }
    return 'prepared';
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageModeKey, stageMode);
    } catch {
      // ignore
    }
  }, [stageMode, storageModeKey]);

  // 动作打勾进度
  const storageActionKey = `lizhi:firstActions:${scenario.id}`;
  const [doneActionIds, setDoneActionIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageActionKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageActionKey, JSON.stringify(doneActionIds));
    } catch {
      // ignore
    }
  }, [doneActionIds, storageActionKey]);

  // 报案清单答案与字段（仅存本机）
  const storageAnswerKey = `lizhi:answers:${scenario.id}`;
  const [answers, setAnswers] = useState<AnswerMap>(() => {
    try {
      const saved = localStorage.getItem(storageAnswerKey);
      if (saved) return { ...getDefaultAnswers(scenario), ...JSON.parse(saved) };
    } catch {
      // ignore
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

  const storageEvidenceKey = `lizhi:evidences:${scenario.id}`;
  const [checkedEvidences, setCheckedEvidences] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageEvidenceKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return scenario.evidences.map((e) => e.id);
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageEvidenceKey, JSON.stringify(checkedEvidences));
    } catch {
      // ignore
    }
  }, [checkedEvidences, storageEvidenceKey]);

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

  const activeActions =
    stageMode === 'missed' && scenario.firstActionBranches
      ? scenario.firstActionBranches.missedActions
      : scenario.firstActions;

  const completedActionCount = activeActions.filter((a) =>
    doneActionIds.includes(a.id),
  ).length;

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

  const [allTemplates, setAllTemplates] = useState<DocumentTemplate[]>(
    bundle.templates,
  );
  const [templatesError, setTemplatesError] = useState(false);

  const retryLoadTemplates = () => {
    setTemplatesError(false);
    loadTemplates()
      .then((list) => setAllTemplates(list))
      .catch(() => setTemplatesError(true));
  };

  useEffect(() => {
    if (allTemplates.length > 0) return;
    let cancelled = false;
    loadTemplates()
      .then((list) => {
        if (!cancelled) setAllTemplates(list);
      })
      .catch(() => {
        if (!cancelled) setTemplatesError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [allTemplates.length]);

  // 确认清空弹窗打开时锁住背景滚动并支持 Esc 关闭
  useEffect(() => {
    if (!showClearConfirm) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowClearConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showClearConfirm]);

  const reportTemplate = useMemo(() => {
    const firstId = scenario.actionSteps[0]?.templateIds[0];
    return allTemplates.find((t) => t.id === firstId) ?? null;
  }, [allTemplates, scenario.actionSteps]);

  const numericQuestion = useMemo(
    () => scenario.questions.find((q) => q.type === 'number') ?? null,
    [scenario.questions],
  );

  const renderedReport = useMemo(() => {
    if (!reportTemplate) return '';
    return renderDocumentMarkdown({
      scenario,
      template: reportTemplate,
      answers,
      extraFields,
      calcLines: [],
      grandTotal: 0,
      citedLaws: scenarioLaws,
      checkedEvidences: scenario.evidences.filter((e) =>
        checkedEvidences.includes(e.id),
      ),
    });
  }, [
    reportTemplate,
    scenario,
    answers,
    checkedEvidences,
    extraFields,
    scenarioLaws,
  ]);

  const relevantPhoneGroups = useMemo(() => {
    const ids = guide?.relevantPhoneGroups ?? ['emergency', 'banks'];
    return ANTIFRAUD_PHONE_GROUPS.filter((g) => ids.includes(g.id));
  }, [guide]);

  const toggleAction = (id: string) => {
    setDoneActionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleEvidence = (id: string) => {
    setCheckedEvidences((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleCopyText = async (id: string, text: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    }
  };

  const handleShareScenario = async () => {
    const url = `${window.location.origin}${window.location.pathname}#scenario=${encodeURIComponent(scenario.id)}`;
    const shareText = `【防骗提醒发给家人】${guide?.plainTitle ?? scenario.title}\n一句话看穿：${guide?.oneLineVerdict ?? scenario.summary}\n拿不准打 96110，刚转钱立刻打 110 止付！\n点开看大字图解与详细电话：${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: guide?.plainTitle ?? scenario.shortTitle, text: shareText, url });
        return;
      }
    } catch {
      // 用户取消系统分享或不支持，降级为安全复制
    }
    const ok = await copyTextSafely(shareText);
    if (ok) {
      setSharedCopied(true);
      setTimeout(() => setSharedCopied(false), 2200);
    }
  };

  const handleClearPrivacy = () => {
    try {
      localStorage.removeItem(storageAnswerKey);
      localStorage.removeItem(storageActionKey);
      localStorage.removeItem(storageModeKey);
      localStorage.removeItem(storageEvidenceKey);
      localStorage.removeItem(storageExtraKey);
    } catch {
      // ignore
    }
    setAnswers(getDefaultAnswers(scenario));
    setDoneActionIds([]);
    setStageMode('prepared');
    setCheckedEvidences(scenario.evidences.map((e) => e.id));
    setExtraFields({});
    setShowClearConfirm(false);
  };

  const handleDownloadDocx = async () => {
    if (!reportTemplate || !renderedReport) return;
    setDocxLoading(true);
    try {
      await downloadAsDocx(reportTemplate.title, renderedReport);
    } finally {
      setDocxLoading(false);
    }
  };

  const bodySize = largeText
    ? 'text-base sm:text-lg leading-relaxed'
    : 'text-sm sm:text-[15px] leading-relaxed';
  const subSize = largeText
    ? 'text-sm sm:text-base leading-relaxed'
    : 'text-xs sm:text-sm leading-relaxed';

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
      {/* 顶部返回与适老工具栏 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)] px-3.5 py-2 text-sm font-bold text-[var(--sig-danger-text)] transition hover:opacity-90 active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" />
            返回反诈专题首页
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[42px] items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink-1)]"
          >
            理直总首页
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
              largeText
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-1)]'
            }`}
          >
            <Eye className="h-4 w-4" />
            {largeText ? '大字模式：开' : '大字长辈模式'}
          </button>

          <button
            type="button"
            onClick={() =>
              setPosterUrl(generateScenarioAntiFraudPoster(scenario, guide))
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--sig-danger)] px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[var(--sig-danger-hover)] sm:text-sm"
          >
            <ImageIcon className="h-4 w-4" />
            生成本篇防骗长图
          </button>

          <button
            type="button"
            onClick={handleShareScenario}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] px-3 py-1.5 text-xs font-bold text-[var(--sig-safe-text)] sm:text-sm"
          >
            {sharedCopied ? (
              <>
                <Check className="h-4 w-4" />
                已复制发家人
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                转发给家人
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-3)] hover:text-[var(--sig-danger-text)]"
            title="清除本机填过的账号与记录"
          >
            <Trash2 className="h-3.5 w-3.5" />
            清记录
          </button>
        </div>
      </div>

      {/* 清除确认条 */}
      {showClearConfirm && (
        <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)] px-4 py-3 text-sm text-[var(--sig-danger-text)]">
          <span>确定要清空你在本页填写的银行卡号、金额和勾选进度吗？</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearPrivacy}
              className="rounded-xl bg-[var(--sig-danger)] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              确认清空
            </button>
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              className="rounded-xl bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-1)]"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 顶部防骗标题卡 + 一句话铁律 + 常驻双直拨电话 */}
      <section className="no-print mt-4 overflow-hidden rounded-3xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] shadow-xs">
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--sig-danger)] px-3 py-1 text-xs font-bold text-white">
              反诈防骗专题
            </span>
            {guide?.audienceLabel && (
              <span className="rounded-full bg-[var(--sig-warn-bg)] px-3 py-1 text-xs font-bold text-[var(--sig-warn-text)]">
                适合人群：{guide.audienceLabel}
              </span>
            )}
            <span className="text-xs text-[var(--ink-3)]">
              最后核验：{scenario.lastVerifiedAt}
            </span>
            <a
              href={buildCorrectionIssueUrl(scenario.shortTitle)}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
            >
              纠错反馈
            </a>
          </div>

          <h1
            className={`font-serif-cn mt-3 font-bold leading-snug text-[var(--ink-1)] ${
              largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {guide?.plainTitle ?? scenario.title}
          </h1>

          {/* 一句话看穿铁律（最醒目核心） */}
          <div className="mt-3.5 rounded-2xl border-l-4 border-l-[var(--sig-danger)] bg-[var(--sig-danger-bg)] px-4 py-3.5">
            <div className="text-xs font-extrabold tracking-wide text-[var(--sig-danger-text)]">
              ★ 一句话记住就能防住
            </div>
            <p
              className={`mt-1 font-bold text-[var(--ink-1)] ${
                largeText ? 'text-lg leading-relaxed' : 'text-base leading-relaxed'
              }`}
            >
              {guide?.oneLineVerdict ?? scenario.summary}
            </p>
          </div>

          {/* 紧急直拨电话速达栏 */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href="tel:110"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--sig-danger)] px-4 py-2 text-sm font-extrabold text-white shadow-xs transition hover:bg-[var(--sig-danger-hover)] active:scale-[0.98]"
            >
              <PhoneCall className="h-4 w-4" />
              110 紧急止付报警
            </a>
            <a
              href="tel:96110"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--sig-danger)] bg-[var(--surface-card)] px-4 py-2 text-sm font-extrabold text-[var(--sig-danger-text)] transition hover:bg-[var(--sig-danger-bg)] active:scale-[0.98]"
            >
              <ShieldAlert className="h-4 w-4" />
              96110 免费核实骗局
            </a>
            <button
              type="button"
              onClick={() => setActiveTab('phonesAndReport')}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs font-bold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-white sm:text-sm"
            >
              <Phone className="h-4 w-4" />
              查银行挂失 / 快递 / 平台详细电话
            </button>
          </div>
        </div>

        {/* 专为反诈设计的 3 大白话步骤导航 */}
        <div
          role="tablist"
          aria-label="反诈指南三大步骤"
          className="grid grid-cols-3 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1.5 gap-1.5"
        >
          {[
            {
              id: 'recognize' as AntiFraudTab,
              step: '第 1 步 · 会识别',
              title: '骗子怎么演',
            },
            {
              id: 'action' as AntiFraudTab,
              step: '第 2 步 · 照着做',
              title: '遇到怎么办',
            },
            {
              id: 'phonesAndReport' as AntiFraudTab,
              step: '第 3 步 · 打电话',
              title: '号码与报案单',
            },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl px-2 py-2 text-center transition active:scale-[0.99] ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'bg-[var(--surface-card)] text-[var(--ink-2)] hover:text-[var(--ink-1)]'
                }`}
              >
                <span
                  className={`text-[11px] font-semibold ${
                    active ? 'text-white/85' : 'text-[var(--ink-3)]'
                  }`}
                >
                  {tab.step}
                </span>
                <span className={largeText ? 'text-base font-extrabold' : 'text-sm font-extrabold sm:text-[15px]'}>
                  {tab.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== TAB 1: ① 怎么识别（骗子怎么演） ==================== */}
      {activeTab === 'recognize' && (
        <div className="no-print mt-6 space-y-6">
          {/* 1. 骗子 3 步下套图解 */}
          {guide && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-6">
              <h2 className={`font-serif-cn font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                看清套路：骗子是怎么一步步让你上当的？
              </h2>
              <div className="mt-4 grid gap-3.5 md:grid-cols-3">
                {guide.scamSteps.map((st, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4"
                  >
                    <span className="inline-block rounded-lg bg-[var(--sig-danger)] px-2.5 py-0.5 text-xs font-extrabold text-white">
                      {st.step}
                    </span>
                    <h3 className={`mt-2.5 font-bold text-[var(--ink-1)] ${largeText ? 'text-lg' : 'text-base'}`}>
                      {st.title}
                    </h3>
                    <p className={`mt-1.5 text-[var(--ink-2)] ${bodySize}`}>
                      {st.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 2. 原话照妖镜：听到这些话 100% 是骗子 */}
          {guide && (
            <section className="rounded-3xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-6">
              <div className="flex items-center gap-2 text-[var(--sig-danger-text)]">
                <AlertOctagon className="h-5 w-5 shrink-0" />
                <h2 className={`font-serif-cn font-bold ${largeText ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                  原话照妖镜：只要听到下面这些话，100% 是骗子！
                </h2>
              </div>

              <div className="mt-4 space-y-3.5">
                {guide.redFlags.map((rf, idx) => (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 md:grid-cols-2"
                  >
                    <div className="rounded-xl border border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)] p-3.5">
                      <div className="text-xs font-extrabold text-[var(--sig-danger-text)]">
                        ✕ 骗子常这样吓你 / 哄你：
                      </div>
                      <p className={`mt-1.5 font-semibold text-[var(--ink-1)] ${bodySize}`}>
                        {rf.scammerSays}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] p-3.5">
                      <div className="text-xs font-extrabold text-[var(--sig-safe-text)]">
                        ✓ 一句话戳穿真相：
                      </div>
                      <p className={`mt-1.5 font-semibold text-[var(--ink-1)] ${bodySize}`}>
                        {rf.realTruth}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. 遇到怎么回怼 / 怎么温和劝家人（照着念） */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2 text-[var(--accent-text)]">
              <MessageSquareQuote className="h-5 w-5 shrink-0" />
              <h2 className={`font-serif-cn font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                真遇上了怎么回嘴 / 怎么温和劝醒家人？（照着念就行）
              </h2>
            </div>

            <div className="mt-4 space-y-3.5">
              {scenario.confrontationScripts.map((sc) => {
                const isCopied = copiedId === sc.id;
                return (
                  <div
                    key={sc.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-bold text-[var(--accent-text)]">
                        {sc.tag}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(sc.id, stripInlineMarkdown(sc.sayThis))}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 text-xs font-bold text-[var(--ink-1)] hover:border-[var(--accent-border)]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[var(--sig-safe-text)]" />
                            已复制话术
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            复制这段话
                          </>
                        )}
                      </button>
                    </div>
                    <p className={`mt-2 text-[var(--ink-3)] ${subSize}`}>
                      <strong>当对方说：</strong>
                      <InlineRichText text={sc.whenTheySay} />
                    </p>
                    <div className="mt-2 rounded-xl border border-[var(--accent-border)] bg-[var(--surface-card)] p-3.5">
                      <div className="text-xs font-bold text-[var(--accent-text)]">
                        你可以直接这样说：
                      </div>
                      <p className={`mt-1 font-medium text-[var(--ink-1)] ${bodySize}`}>
                        “<InlineRichText text={sc.sayThis} />”
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. 给家人的贴心防骗提醒 */}
          {guide && (
            <section className="rounded-3xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--sig-safe)] text-white">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <div>
                  <h2 className={`font-bold text-[var(--sig-safe-text)] ${largeText ? 'text-xl' : 'text-base sm:text-lg'}`}>
                    {guide.familyTipTitle}
                  </h2>
                  <p className={`mt-1.5 text-[var(--ink-1)] ${bodySize}`}>
                    {guide.familyTipBody}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* 底部下一步引导按钮 */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('action');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--accent)] px-6 py-3 text-sm font-extrabold text-white shadow-xs transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
            >
              下一步：遇到之后具体怎么办 →
            </button>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ② 遇到怎么办（分步照着做） ==================== */}
      {activeTab === 'action' && (
        <div className="no-print mt-6 space-y-6">
          {/* 1. 大按钮状态分流：还没转钱 vs 已经转钱/被控 */}
          {scenario.firstActionBranches && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-6">
              <h2 className={`font-serif-cn font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                先选一下你现在处于哪一步？
              </h2>
              <p className={`mt-1 text-[var(--ink-2)] ${subSize}`}>
                {scenario.firstActionBranches.question}
              </p>

              <div
                role="radiogroup"
                aria-label="选择当前所处阶段"
                className="mt-4 grid gap-3 sm:grid-cols-2"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={stageMode === 'prepared'}
                  onClick={() => setStageMode('prepared')}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                    stageMode === 'prepared'
                      ? 'border-[var(--sig-safe)] bg-[var(--sig-safe-bg)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--sig-safe-border)]'
                  }`}
                >
                  <span className="rounded-md bg-[var(--sig-safe)] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    安全止步 · 还没受损
                  </span>
                  <span className={`mt-2 font-extrabold text-[var(--ink-1)] ${largeText ? 'text-lg' : 'text-base'}`}>
                    {scenario.firstActionBranches.preparedLabel}
                  </span>
                  {scenario.firstActionBranches.preparedHint && (
                    <span className={`mt-1 text-[var(--ink-2)] ${subSize}`}>
                      {scenario.firstActionBranches.preparedHint}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={stageMode === 'missed'}
                  onClick={() => setStageMode('missed')}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                    stageMode === 'missed'
                      ? 'border-[var(--sig-danger)] bg-[var(--sig-danger-bg)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--sig-danger-border)]'
                  }`}
                >
                  <span className="rounded-md bg-[var(--sig-danger)] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    黄金急救 · 立刻止损
                  </span>
                  <span className={`mt-2 font-extrabold text-[var(--ink-1)] ${largeText ? 'text-lg' : 'text-base'}`}>
                    {scenario.firstActionBranches.missedLabel}
                  </span>
                  {scenario.firstActionBranches.missedHint && (
                    <span className={`mt-1 text-[var(--ink-2)] ${subSize}`}>
                      {scenario.firstActionBranches.missedHint}
                    </span>
                  )}
                </button>
              </div>
            </section>
          )}

          {/* 2. 分步执行清单（可打勾 + 紧跟本场景急用电话芯片） */}
          <section
            className={`rounded-3xl border-2 bg-[var(--surface-card)] p-5 shadow-xs sm:p-6 ${
              stageMode === 'missed'
                ? 'border-[var(--sig-danger)]'
                : 'border-[var(--sig-safe-border)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className={`h-6 w-6 shrink-0 ${
                    stageMode === 'missed'
                      ? 'text-[var(--sig-danger)]'
                      : 'text-[var(--sig-safe)]'
                  }`}
                />
                <h2 className={`font-serif-cn font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                  {stageMode === 'missed'
                    ? '黄金急救步骤：深呼吸，立刻按顺序照做！'
                    : '安全脱身与防护步骤：按这几步保住钱包！'}
                </h2>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  stageMode === 'missed'
                    ? 'bg-[var(--sig-danger-bg)] text-[var(--sig-danger-text)]'
                    : 'bg-[var(--sig-safe-bg)] text-[var(--sig-safe-text)]'
                }`}
              >
                已做到 {completedActionCount} / {activeActions.length}
              </span>
            </div>

            {/* 常用直拨电话快速条 */}
            {guide && guide.quickPhones.length > 0 && (
              <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                <div className="text-xs font-bold text-[var(--ink-2)]">
                  本步骤最常用官方真实电话（点击手机可直接拨打）：
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {guide.quickPhones.map((qp) => (
                    <a
                      key={`${qp.label}-${qp.number}`}
                      href={`tel:${qp.number.replace(/[^0-9]/g, '')}`}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition active:scale-[0.98] sm:text-sm ${
                        qp.urgent
                          ? 'bg-[var(--sig-danger)] text-white hover:bg-[var(--sig-danger-hover)]'
                          : 'border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-1)] hover:border-[var(--accent-border)]'
                      }`}
                    >
                      <PhoneCall className="h-3.5 w-3.5 shrink-0" />
                      {qp.label}
                      <span className="font-mono">{qp.number}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* 步骤列表 */}
            <div className="mt-4 space-y-3.5">
              {activeActions.map((act, index) => {
                const done = doneActionIds.includes(act.id);
                return (
                  <div
                    key={act.id}
                    className={`rounded-2xl border p-4 transition ${
                      done
                        ? 'border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleAction(act.id)}
                        aria-pressed={done}
                        aria-label={done ? `取消完成：${act.title}` : `标记完成：${act.title}`}
                        className="mt-0.5 shrink-0"
                      >
                        {done ? (
                          <CheckSquare className="h-6 w-6 text-[var(--sig-safe)]" />
                        ) : (
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-sm font-extrabold text-white ${
                              stageMode === 'missed'
                                ? 'bg-[var(--sig-danger)]'
                                : 'bg-[var(--sig-safe)]'
                            }`}
                          >
                            {index + 1}
                          </span>
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-bold ${
                            stageMode === 'missed'
                              ? 'bg-[var(--sig-danger-bg)] text-[var(--sig-danger-text)]'
                              : 'bg-[var(--surface-card)] text-[var(--sig-safe-text)]'
                          }`}
                        >
                          {act.window}
                        </span>
                        <h3
                          className={`mt-2 font-bold ${
                            done
                              ? 'text-[var(--sig-safe-text)] line-through opacity-80'
                              : 'text-[var(--ink-1)]'
                          } ${largeText ? 'text-lg leading-snug' : 'text-base leading-snug'}`}
                        >
                          <InlineRichText text={act.title} />
                        </h3>
                        <p className={`mt-1.5 text-[var(--ink-2)] ${bodySize}`}>
                          <InlineRichText text={act.detail} />
                        </p>
                        <p className={`mt-2 rounded-xl bg-[var(--surface-card)] px-3 py-2 text-[var(--ink-2)] ${subSize}`}>
                          <strong>为什么要先做这步：</strong>
                          <InlineRichText text={act.why} />
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. 千万别踩的红线提醒 */}
          <section className="rounded-3xl border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] p-5">
            <div className="flex items-center gap-2 text-[var(--sig-warn-text)]">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h3 className={largeText ? 'text-lg font-extrabold' : 'text-base font-extrabold'}>
                千万别做这几件事（最容易雪上加霜！）
              </h3>
            </div>
            <ul className="mt-3 space-y-2">
              {scenario.urgentWarnings.map((w, i) => (
                <li key={i} className={`text-[var(--ink-1)] ${bodySize}`}>
                  • <InlineRichText text={w} />
                </li>
              ))}
            </ul>
          </section>

          {/* 4. 选看：法律条文与真实警情案例（折叠收纳，不给老人/孩子制造阅读压力） */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
            <button
              type="button"
              onClick={() => setShowLegalDetails((v) => !v)}
              aria-expanded={showLegalDetails}
              className="flex w-full items-center justify-between gap-2 px-5 py-4 text-left"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--accent-text)]" />
                <span className="text-sm font-bold text-[var(--ink-1)]">
                  想看专业法律条文与真实警情案例？（收录 {scenarioLaws.length} 条国家法律 · {scenarioCases.length} 个案例）
                </span>
              </div>
              {showLegalDetails ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-[var(--ink-3)]" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--ink-3)]" />
              )}
            </button>

            {showLegalDetails && (
              <div className="space-y-4 border-t border-[var(--border-subtle)] p-5">
                <div className="space-y-3">
                  {scenarioLaws.map((law) => (
                    <LawCard key={law.id} article={law} />
                  ))}
                </div>
                {scenarioCases.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold tracking-wider text-[var(--ink-3)] uppercase">
                      真实反诈警情与司法案例参考
                    </h4>
                    {scenarioCases.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4"
                      >
                        <div className="text-sm font-bold text-[var(--ink-1)]">
                          {c.title}
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                          {c.summary}
                        </p>
                        <p className="mt-1.5 text-xs text-[var(--ink-3)]">
                          来源：{c.source} · 关键要点：{c.keyEvidence}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('recognize');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[46px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-2.5 text-sm font-bold text-[var(--ink-1)]"
            >
              ← 回看怎么识别
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('phonesAndReport');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--sig-danger)] px-6 py-3 text-sm font-extrabold text-white shadow-xs transition hover:bg-[var(--sig-danger-hover)] active:scale-[0.98]"
            >
              下一步：详细电话号码与报案止付单 →
            </button>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: ③ 紧急电话与报案清单 ==================== */}
      {activeTab === 'phonesAndReport' && (
        <div className="mt-6 space-y-6">
          {/* 1. 本场景最急需的详细真实电话号码 */}
          <section className="no-print rounded-3xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--sig-danger)] px-2.5 py-1 text-xs font-bold text-white">
                  <PhoneCall className="h-3.5 w-3.5" />
                  本骗局核心真实电话 · 一键拨打
                </span>
                <h2 className={`font-serif-cn mt-2 font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                  需要打电话时，直接拨下面这些核验过的真实号码
                </h2>
              </div>
            </div>

            {guide && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {guide.quickPhones.map((qp) => {
                  const key = `qp-${qp.label}-${qp.number}`;
                  const isCopied = copiedId === key;
                  return (
                    <div
                      key={key}
                      className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-4 ${
                        qp.urgent
                          ? 'border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className={`font-bold text-[var(--ink-1)] ${largeText ? 'text-base' : 'text-sm'}`}>
                            {qp.label}
                          </div>
                          <div
                            className={`mt-0.5 font-mono font-extrabold tracking-tight ${
                              qp.urgent
                                ? 'text-[var(--sig-danger-text)]'
                                : 'text-[var(--accent-text)]'
                            } ${largeText ? 'text-2xl' : 'text-xl'}`}
                          >
                            {qp.number}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <a
                            href={`tel:${qp.number.replace(/[^0-9]/g, '')}`}
                            className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-white ${
                              qp.urgent
                                ? 'bg-[var(--sig-danger)] hover:bg-[var(--sig-danger-hover)]'
                                : 'bg-[var(--sig-safe)] hover:bg-[var(--sig-safe-hover)]'
                            }`}
                          >
                            <PhoneCall className="h-3.5 w-3.5" />
                            拨打
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyText(key, qp.number)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-1)]"
                          >
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-[var(--sig-safe-text)]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {isCopied ? '已复制' : '复制'}
                          </button>
                        </div>
                      </div>
                      <p className={`text-[var(--ink-2)] ${subSize}`}>
                        <strong>什么时候打：</strong>
                        {qp.when}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 展开完整关联银行 / 快递 / 运营商 / 支付电话表 */}
            <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={() => setShowAllPhoneGroups((v) => !v)}
                aria-expanded={showAllPhoneGroups}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-4 py-2 text-sm font-bold text-[var(--accent-text)] transition hover:bg-[var(--accent)] hover:text-white"
              >
                <Phone className="h-4 w-4" />
                {showAllPhoneGroups
                  ? '收起全部银行 / 快递 / 平台详细号码表'
                  : '展开全部 15 家银行挂失 · 快递网约车 · 支付与运营商详细号码表'}
                {showAllPhoneGroups ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showAllPhoneGroups && (
                <div className="mt-4 space-y-5">
                  {relevantPhoneGroups.map((group) => (
                    <div key={group.id}>
                      <h3 className="text-sm font-bold text-[var(--ink-1)]">
                        {group.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--ink-3)]">
                        {group.subtitle}
                      </p>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {group.entries.map((entry) => (
                          <div
                            key={`${group.id}-${entry.number}`}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-[var(--ink-1)]">
                                {entry.name}
                              </div>
                              <div className="font-mono text-base font-extrabold text-[var(--accent-text)]">
                                {entry.number}
                              </div>
                            </div>
                            <a
                              href={`tel:${entry.telHref}`}
                              className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[var(--sig-safe)] px-2.5 py-1 text-xs font-bold text-white"
                            >
                              <PhoneCall className="h-3 w-3" />
                              拨打
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 2. 打电话紧张说不出话？直接照着念的救命提词卡 */}
          {guide && (
            <section className="no-print rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-tint)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className={`font-serif-cn font-bold text-[var(--ink-1)] ${largeText ? 'text-xl' : 'text-base sm:text-lg'}`}>
                    {guide.callReadAloudTitle}
                  </h2>
                  <p className={`mt-0.5 text-[var(--accent-text)] ${subSize}`}>
                    {guide.callReadAloudTarget}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText('read-aloud', guide.callReadAloudScript)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  {copiedId === 'read-aloud' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      已复制提词
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      一键复制
                    </>
                  )}
                </button>
              </div>
              <div className="mt-3 rounded-2xl border border-[var(--accent-border)] bg-[var(--surface-card)] p-4">
                <p className={`font-medium text-[var(--ink-1)] ${largeText ? 'text-lg leading-loose' : 'text-sm sm:text-base leading-loose'}`}>
                  “{guide.callReadAloudScript}”
                </p>
              </div>
            </section>
          )}

          {/* 3. 去派出所前 1 分钟速填《紧急止付核心信息单》 */}
          {!reportTemplate && templatesError && (
            <section className="no-print rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 text-center shadow-xs">
              <p className="text-sm font-bold text-[var(--sig-danger-text)]">
                报案核心信息单模板暂未加载成功（可能网络波动）
              </p>
              <button
                type="button"
                onClick={retryLoadTemplates}
                className="mt-3 inline-flex min-h-[42px] items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--accent-hover)]"
              >
                重新加载报案单模板
              </button>
            </section>
          )}
          {reportTemplate && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-6">
              <div className="no-print">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--sig-safe-bg)] px-2.5 py-1 text-xs font-bold text-[var(--sig-safe-text)]">
                      <FileText className="h-3.5 w-3.5" />
                      仅存本机 · 不上传隐私
                    </span>
                    <h2 className={`font-serif-cn mt-2 font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                      去派出所前 1 分钟速填：{reportTemplate.title}
                    </h2>
                    <p className={`mt-1 text-[var(--ink-2)] ${subSize}`}>
                      不想填姓名/卡号可以空着，生成后自动留白手写；把下面信息整理清楚交给民警，能大大加快紧急止付速度！
                    </p>
                  </div>
                </div>

                {/* 精简直观输入区 */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {numericQuestion && (
                    <label className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 sm:col-span-2">
                      <span className="text-xs font-bold text-[var(--ink-1)] sm:text-sm">
                        {numericQuestion.label}
                      </span>
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="number"
                          min={numericQuestion.min ?? 0}
                          max={numericQuestion.max ?? 50000000}
                          value={Number(answers[numericQuestion.id] ?? 0)}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [numericQuestion.id]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-base font-bold text-[var(--ink-1)] focus:border-[var(--accent-text)] focus:outline-none"
                        />
                        {numericQuestion.unit && (
                          <span className="shrink-0 text-sm font-bold text-[var(--ink-2)]">
                            {numericQuestion.unit}
                          </span>
                        )}
                      </div>
                    </label>
                  )}

                  {reportTemplate.extraFields.map((field) => (
                    <label
                      key={field.key}
                      className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5"
                    >
                      <span className="text-xs font-bold text-[var(--ink-1)] sm:text-sm">
                        {field.label}
                      </span>
                      {field.hint && (
                        <span className="mt-0.5 block text-xs text-[var(--sig-danger-text)]">
                          {field.hint}
                        </span>
                      )}
                      <input
                        type="text"
                        value={extraFields[field.key] ?? ''}
                        onChange={(e) =>
                          setExtraFields((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        placeholder="可留空，打印后手写"
                        className="mt-2 min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-3)] focus:border-[var(--accent-text)] focus:outline-none"
                      />
                    </label>
                  ))}
                </div>

                {/* 报案必带证据勾选 */}
                <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
                  <div className="text-xs font-bold text-[var(--ink-1)] sm:text-sm">
                    去派出所记得带上这些原始证据（切勿删除手机聊天和假软件！）：
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {scenario.evidences.map((ev) => {
                      const checked = checkedEvidences.includes(ev.id);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => toggleEvidence(ev.id)}
                          aria-pressed={checked}
                          className="flex w-full items-start gap-2.5 rounded-xl bg-[var(--surface-card)] p-3 text-left"
                        >
                          {checked ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sig-safe)]" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-3)]" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[var(--ink-1)] sm:text-sm">
                              {ev.name}
                            </div>
                            <div className="mt-0.5 text-xs text-[var(--ink-3)]">
                              {ev.howToCollect}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 操作按钮栏 */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText('report-doc', markdownToPlainText(renderedReport))
                    }
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)] sm:text-sm"
                  >
                    {copiedId === 'report-doc' ? (
                      <>
                        <Check className="h-4 w-4" />
                        已复制纯文本清单
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        复制文字清单
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 py-2 text-xs font-bold text-[var(--ink-1)] hover:border-[var(--accent-border)] sm:text-sm"
                  >
                    <Printer className="h-4 w-4" />
                    打印 / 存 PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadDocx}
                    disabled={docxLoading}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 py-2 text-xs font-bold text-[var(--ink-1)] hover:border-[var(--accent-border)] disabled:opacity-60 sm:text-sm"
                  >
                    <Download className="h-4 w-4" />
                    {docxLoading ? '生成中...' : '导出 Word (.docx)'}
                  </button>
                </div>
              </div>

              {/* A4 规范报案单预览 */}
              <div className="mt-5">
                <MarkdownDocPreview markdown={renderedReport} />
              </div>
            </section>
          )}
        </div>
      )}

      {posterUrl && (
        <PosterModal
          title={`防骗长图：${scenario.shortTitle}`}
          fileName={`理直_反诈长图_${scenario.shortTitle}`}
          dataUrl={posterUrl}
          onClose={() => setPosterUrl(null)}
        />
      )}
    </div>
  );
}
