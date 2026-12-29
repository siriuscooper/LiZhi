import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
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
  DocumentTemplate,
  KnowledgeBundle,
  Scenario,
} from '../types/knowledge';
import { loadTemplates } from '../data/knowledge';
import {
  evaluateCondition,
  evaluateScenario,
  formatYuan,
  getDefaultAnswers,
  LABOR_CAP_CALCULATORS,
} from '../engine/ruleEngine';
import { buildCorrectionIssueUrl } from '../config/repo';
import {
  downloadAsDocx,
  markdownToPlainText,
  renderDocumentMarkdown,
} from '../engine/templateEngine';
import { generateScenarioLegalPoster } from '../utils/posterGenerator';
import { copyTextSafely } from '../utils/clipboard';
import { InlineRichText, stripInlineMarkdown } from './InlineRichText';
import { AntiUltrasonicGuide } from './AntiUltrasonicGuide';
import { ScreenRecordEvidenceGuide } from './ScreenRecordEvidenceGuide';
import { LawCard } from './LawCard';
import { MarkdownDocPreview } from './MarkdownDocPreview';
import { PosterModal } from './PosterModal';

interface ScenarioWorkbenchProps {
  bundle: KnowledgeBundle;
  scenario: Scenario;
  onBack: () => void;
}

type TabKey = 'guide' | 'scripts' | 'wizard' | 'evidence' | 'document';

// 存在封闭会议室 / 约谈室 / 小黑屋面谈风险、可能遭遇超声波录音干扰器的线下高发场景（职场与劳动全量 13 场景自动纳入）
const OFFLINE_ROOM_ULTRASONIC_SCENARIOS = new Set<string>([
  'scenario:consumer:dealer-deposit-trap',
  'scenario:consumer:matchmaking-emotion-scam',
  'scenario:consumer:medical-beauty-refund',
  'scenario:consumer:training-loan-trap',
  'scenario:consumer:car-rental-and-used-car',
  'scenario:consumer:prepaid-refund',
  'scenario:rent:deposit-withheld',
  'scenario:rent:renovation-hidden-costs',
  'scenario:rent:new-home-delivery-defect',
  'scenario:rent:sublandlord-runaway',
]);

const LEVEL_META: Record<
  'negotiate' | 'complaint' | 'legal',
  { label: string; style: string }
> = {
  negotiate: {
    label: 'Level 1 · 理性协商 / 书面催告',
    style:
      'bg-[var(--sig-safe-bg)] text-[var(--sig-safe-text)] border-[var(--sig-safe-border)]',
  },
  complaint: {
    label: 'Level 2 · 行政监管投诉',
    style:
      'bg-[var(--sig-warn-bg)] text-[var(--sig-warn-text)] border-[var(--sig-warn-border)]',
  },
  legal: {
    label: 'Level 3 · 仲裁 / 诉讼 / 正式通知',
    style:
      'bg-[var(--accent-tint)] text-[var(--accent-text)] border-[var(--accent-border)]',
  },
};

export function ScenarioWorkbench({
  bundle,
  scenario,
  onBack,
}: ScenarioWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('guide');
  const [activeScriptStage, setActiveScriptStage] = useState<
    'evidence' | 'pressure'
  >('evidence');
  const [showRecordingGuide, setShowRecordingGuide] = useState(false);
  const hasOfflineRoomTalk =
    scenario.category === 'labor' ||
    OFFLINE_ROOM_ULTRASONIC_SCENARIOS.has(scenario.id);
  const [showPreUltrasonic, setShowPreUltrasonic] = useState(false);
  const [showPostUltrasonic, setShowPostUltrasonic] = useState(
    () => scenario.category === 'labor',
  );
  const [showScreenRecordGuide, setShowScreenRecordGuide] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');

  useEffect(() => {
    setShowPreUltrasonic(false);
    setShowPostUltrasonic(scenario.category === 'labor');
    setShowScreenRecordGuide(false);
  }, [scenario.id, scenario.category]);

  const jumpToAntiUltrasonicGuide = () => {
    setActiveTab('guide');
    setShowPreUltrasonic(true);
    announce('已跳转至第 1 步：进门防超声波录音干扰反制攻略');
    requestAnimationFrame(() => {
      window.setTimeout(() => {
        document
          .getElementById('anti-ultrasonic-guide-pre')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    });
  };
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const announce = (msg: string) => {
    setLiveStatus('');
    requestAnimationFrame(() => setLiveStatus(msg));
  };

  // 决策向导答案（本地持久化）
  const storageAnswerKey = `lizhi:answers:${scenario.id}`;
  const [answers, setAnswers] = useState<AnswerMap>(() => {
    try {
      const saved = localStorage.getItem(storageAnswerKey);
      if (saved)
        return { ...getDefaultAnswers(scenario), ...JSON.parse(saved) };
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

  // 第一时间保障动作勾选进度与阶段模式（本地持久化）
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

  const storageFirstActionModeKey = `lizhi:firstActionMode:${scenario.id}`;
  const [firstActionMode, setFirstActionMode] = useState<'prepared' | 'missed'>(
    () => {
      if (!scenario.firstActionBranches) return 'prepared';
      try {
        const saved = localStorage.getItem(storageFirstActionModeKey);
        if (saved === 'prepared' || saved === 'missed') return saved;
      } catch {
        // ignore
      }
      return 'prepared';
    },
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        storageFirstActionKey,
        JSON.stringify(doneActionIds),
      );
    } catch {
      // ignore
    }
  }, [doneActionIds, storageFirstActionKey]);

  useEffect(() => {
    if (!scenario.firstActionBranches) return;
    try {
      localStorage.setItem(storageFirstActionModeKey, firstActionMode);
    } catch {
      // ignore
    }
  }, [firstActionMode, scenario.firstActionBranches, storageFirstActionModeKey]);

  const isMissedBranch = Boolean(
    scenario.firstActionBranches && firstActionMode === 'missed',
  );
  const activeFirstActions = isMissedBranch
    ? scenario.firstActionBranches!.missedActions
    : scenario.firstActions;
  const completedActiveActionCount = activeFirstActions.filter((a) =>
    doneActionIds.includes(a.id),
  ).length;

  const switchFirstActionMode = (mode: 'prepared' | 'missed') => {
    setFirstActionMode(mode);
    announce(
      mode === 'missed'
        ? '已切换为事前未做时的专属事后补救方案'
        : '已切换为事前已准备或尚未发生时的顺风锁证方案',
    );
  };

  const toggleFirstAction = (id: string, title: string) => {
    setDoneActionIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      announce(
        prev.includes(id) ? `已取消完成：${title}` : `已标记完成：${title}`,
      );
      return next;
    });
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

  const [allTemplates, setAllTemplates] = useState<DocumentTemplate[]>(
    bundle.templates,
  );
  const [templatesLoading, setTemplatesLoading] = useState(
    bundle.templates.length === 0,
  );
  const [templatesError, setTemplatesError] = useState(false);

  const fetchTemplates = () => {
    setTemplatesLoading(true);
    setTemplatesError(false);
    loadTemplates()
      .then((list) => {
        setAllTemplates(list);
        setTemplatesLoading(false);
      })
      .catch(() => {
        setTemplatesError(true);
        setTemplatesLoading(false);
      });
  };

  useEffect(() => {
    if (allTemplates.length > 0) {
      setTemplatesLoading(false);
      return;
    }
    let cancelled = false;
    setTemplatesLoading(true);
    setTemplatesError(false);
    loadTemplates()
      .then((list) => {
        if (!cancelled) {
          setAllTemplates(list);
          setTemplatesLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTemplatesError(true);
          setTemplatesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [allTemplates.length]);

  const scenarioTemplates = useMemo(() => {
    const ids = new Set<string>();
    for (const s of scenario.actionSteps) {
      for (const t of s.templateIds) ids.add(t);
    }
    return Array.from(ids)
      .map((id) => allTemplates.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [allTemplates, scenario.actionSteps]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    scenarioTemplates[0]?.id ?? '',
  );

  useEffect(() => {
    if (!selectedTemplateId && scenarioTemplates[0]?.id) {
      setSelectedTemplateId(scenarioTemplates[0].id);
    }
  }, [selectedTemplateId, scenarioTemplates]);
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

  // 确认清空弹窗打开时锁住底层滚动并支持 Esc 关闭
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
    const stepsText = activeFirstActions
      .map((a, idx) => `${idx + 1}. 【${a.window}】${a.title}`)
      .join('\n');
    const modeHeadline = isMissedBranch
      ? `事前没做也别慌，按这 ${activeFirstActions.length} 步补救翻盘：`
      : `遇到后先做这 ${activeFirstActions.length} 件事做保障：`;
    const payload = `【理直·免费开源法律急救箱】${scenario.title}\n\n${modeHeadline}\n${stepsText}\n\n查看完整法条、现场对峙话术、精算器与规范文书：\n${shareUrl}`;
    const ok = await copyTextSafely(payload);
    if (ok) {
      setCopiedShare(true);
      announce('已复制本场景急救文字卡与直达链接');
      setTimeout(() => setCopiedShare(false), 2200);
    } else {
      announce('当前浏览器限制自动复制，请长按地址栏分享链接');
    }
  };

  const confirmClearLocalData = () => {
    try {
      localStorage.removeItem(storageAnswerKey);
      localStorage.removeItem(storageFirstActionKey);
      localStorage.removeItem(storageFirstActionModeKey);
      localStorage.removeItem(storageEvidenceKey);
      localStorage.removeItem(storageExtraKey);
    } catch {
      // ignore
    }
    setAnswers(getDefaultAnswers(scenario));
    setDoneActionIds([]);
    setFirstActionMode('prepared');
    setCheckedIds([]);
    setExtraFields({});
    setShowClearConfirm(false);
    setClearedNotice(true);
    announce('已清空本场景所有本地存储记录');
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

  const toggleEvidence = (id: string, name: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      announce(
        prev.includes(id) ? `已取消勾选证据：${name}` : `已勾选证据：${name}`,
      );
      return next;
    });
  };

  const handleCopyPlain = async () => {
    const text = markdownToPlainText(renderedMarkdown);
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopied(true);
      announce('已复制规范文书纯文本');
      setTimeout(() => setCopied(false), 2000);
    } else {
      announce('自动复制受限，请直接选中下方预览文书长按复制');
    }
  };

  const handleCopyScript = async (id: string, text: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedScriptId(id);
      announce('已复制现场对峙话术');
      setTimeout(
        () => setCopiedScriptId((cur) => (cur === id ? null : cur)),
        2000,
      );
    } else {
      announce('自动复制受限，请长按话术文字手动复制');
    }
  };

  const handleDownloadDocx = async () => {
    if (!selectedTemplate) return;
    setExportingDocx(true);
    try {
      await downloadAsDocx(selectedTemplate.title, renderedMarkdown);
      announce('已导出可编辑 Word 文书');
    } finally {
      setExportingDocx(false);
    }
  };

  const category = bundle.categories.find((c) => c.id === scenario.category);
  const evidencePercent = Math.round(
    (checkedIds.length / Math.max(1, scenario.evidences.length)) * 100,
  );

  const hasLaborCapCalculator = useMemo(
    () =>
      scenario.outcomes.some(
        (o) => o.calculatorId && LABOR_CAP_CALCULATORS.has(o.calculatorId),
      ),
    [scenario.outcomes],
  );

  const hasAnyCalculator = useMemo(
    () => scenario.outcomes.some((o) => Boolean(o.calculatorId)),
    [scenario.outcomes],
  );

  const orderedScripts = useMemo(() => {
    const withStage = scenario.confrontationScripts.map((sc) => ({
      ...sc,
      resolvedStage: (sc.stage ?? 'pressure') as 'evidence' | 'pressure',
    }));
    const rank = (s: 'evidence' | 'pressure') => (s === 'evidence' ? 0 : 1);
    return withStage.sort(
      (a, b) => rank(a.resolvedStage) - rank(b.resolvedStage),
    );
  }, [scenario.confrontationScripts]);

  const evidenceScripts = useMemo(
    () => orderedScripts.filter((s) => s.resolvedStage === 'evidence'),
    [orderedScripts],
  );
  const pressureScripts = useMemo(
    () => orderedScripts.filter((s) => s.resolvedStage === 'pressure'),
    [orderedScripts],
  );

  // 兜底：若极端情况下某场景无阶段一话术则自动展示阶段二
  const resolvedActiveStage: 'evidence' | 'pressure' =
    activeScriptStage === 'evidence' && evidenceScripts.length === 0
      ? 'pressure'
      : activeScriptStage === 'pressure' && pressureScripts.length === 0
        ? 'evidence'
        : activeScriptStage;

  const visibleScripts =
    resolvedActiveStage === 'evidence' ? evidenceScripts : pressureScripts;

  const switchScriptStage = (
    next: 'evidence' | 'pressure',
    scrollTop = false,
  ) => {
    setActiveScriptStage(next);
    announce(
      next === 'evidence'
        ? '已切换至阶段一：先温和套话留痕'
        : '已切换至阶段二：固证后亮法条正式施压',
    );
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const tabs: Array<{
    key: TabKey;
    num: string;
    label: string;
    mobileLabel: string;
  }> = [
    { key: 'guide', num: '01', label: '先做保障与法条', mobileLabel: '保障' },
    {
      key: 'scripts',
      num: '02',
      label: `取证与交涉话术 (${scenario.confrontationScripts.length})`,
      mobileLabel: '话术',
    },
    { key: 'wizard', num: '03', label: '案情分诊算账', mobileLabel: '算账' },
    {
      key: 'evidence',
      num: '04',
      label: `证据自检 (${checkedIds.length}/${scenario.evidences.length})`,
      mobileLabel: '证据',
    },
    { key: 'document', num: '05', label: '生成规范文书', mobileLabel: '文书' },
  ];

  const renderTabIcon = (key: TabKey, className: string) => {
    switch (key) {
      case 'guide':
        return <ShieldCheck className={className} />;
      case 'scripts':
        return <MessageSquareQuote className={className} />;
      case 'wizard':
        return <Calculator className={className} />;
      case 'evidence':
        return <ClipboardCheck className={className} />;
      case 'document':
        return <FileText className={className} />;
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pt-4 pb-24 sm:px-6 sm:py-6">
      {/* 读屏器状态播报 */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>

      {/* 顶部返回与操作栏（打印时隐藏；360px 窄屏自动优雅换行不拥挤） */}
      <div className="no-print">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-1 text-sm font-semibold text-[var(--ink-2)] transition hover:text-[var(--accent-text)] active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sm:hidden">返回首页</span>
            <span className="hidden sm:inline">返回搜索与场景首页</span>
          </button>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() =>
                setPosterUrl(
                  generateScenarioLegalPoster(
                    scenario,
                    category,
                    scenarioLaws,
                    isMissedBranch,
                  ),
                )
              }
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-text)] transition hover:bg-[var(--accent)] hover:text-white active:scale-[0.98]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span className="sm:hidden">长图</span>
              <span className="hidden sm:inline">生成急救长图</span>
            </button>
            <button
              type="button"
              onClick={handleShareScenario}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-1)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] active:scale-[0.98]"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--sig-safe-text)]" />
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
              onClick={() => setShowClearConfirm(true)}
              title="清除当前场景保存在本机浏览器的全部答案、打勾记录与文书草稿"
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--sig-danger-text)] transition hover:bg-[var(--sig-danger-bg)] active:scale-[0.98]"
            >
              {clearedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--sig-safe-text)]" />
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

        {/* 场景卷宗头卡片 */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-2xs sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {category && (
              <span className="rounded-md bg-[var(--accent-tint)] px-2.5 py-1 font-semibold text-[var(--accent-text)]">
                {category.name}
              </span>
            )}
            <span className="inline-flex items-start gap-1.5 rounded-lg border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] px-2.5 py-1 leading-snug font-medium text-[var(--sig-warn-text)]">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>时效：{scenario.statuteOfLimitations.duration}</span>
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-relaxed text-[var(--ink-3)]">
            {category && <span>官方热线：{category.hotline}</span>}
            <span>最后核验：{scenario.lastVerifiedAt}</span>
            <a
              href={buildCorrectionIssueUrl(scenario.shortTitle)}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent-text)] hover:underline"
            >
              发现法条修订/口径偏差？提交纠错
            </a>
          </div>

          <h1 className="font-serif-cn mt-2.5 text-[22px] leading-snug font-bold text-[var(--ink-1)] sm:mt-3 sm:text-3xl">
            {scenario.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">
            {scenario.summary}
          </p>

          {/* 桌面端 5 步导航网格（移动端交由底部悬浮毛玻璃单手栏承担，避免重复堆叠） */}
          <div
            role="tablist"
            aria-label="维权五步流程"
            className="mt-5 hidden gap-2 sm:grid sm:grid-cols-5"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchTab(tab.key)}
                  className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition active:scale-[0.98] ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-1)] hover:border-[var(--accent-border)] hover:bg-[var(--surface-card)]'
                  }`}
                >
                  <span
                    className={`text-[11px] font-bold tracking-wider ${
                      active ? 'text-white/80' : 'text-[var(--ink-3)]'
                    }`}
                  >
                    STEP {tab.num}
                  </span>
                  <span className="mt-0.5 text-sm font-semibold">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------------- TAB 1: 先做保障、红线、法条与案例（去噪收敛质感） ---------------- */}
      {activeTab === 'guide' && (
        <div className="no-print mt-5 space-y-5 sm:mt-6 sm:space-y-6">
          {/* 遇到之后先做什么做保障（支持「事前已做 vs 事前没做补救」整体分流，冷静高级） */}
          <section
            className={`rounded-2xl border border-[var(--border-subtle)] border-l-4 bg-[var(--surface-card)] p-4 shadow-2xs transition-colors sm:p-5 ${
              isMissedBranch
                ? 'border-l-[var(--sig-warn)]'
                : 'border-l-[var(--sig-safe)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    isMissedBranch
                      ? 'bg-[var(--sig-warn-bg)] text-[var(--sig-warn-text)]'
                      : 'bg-[var(--sig-safe-bg)] text-[var(--sig-safe-text)]'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[var(--ink-1)]">
                    {isMissedBranch
                      ? `事前没做也别慌，立刻按这 ${activeFirstActions.length} 步补救翻盘`
                      : `遇到之后，立刻先做这 ${activeFirstActions.length} 件事做保障`}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--ink-3)]">
                    {isMissedBranch
                      ? '零马后炮：直接用举证责任、替代铁证与二次补录把局面拉回来（进度仅存本机）'
                      : '按顺序止血、锁证据、护住自己（点选打勾，进度仅存本机）'}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full border px-2.5 py-1 text-xs font-bold ${
                  isMissedBranch
                    ? 'border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] text-[var(--sig-warn-text)]'
                    : 'border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] text-[var(--sig-safe-text)]'
                }`}
              >
                已完成 {completedActiveActionCount} / {activeFirstActions.length}
              </span>
            </div>

            {scenario.firstActionBranches && (
              <div className="mt-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-2.5 sm:p-3">
                <p className="mb-2 text-xs font-semibold text-[var(--ink-2)]">
                  先选你当前的处境（实时切换专属行动方案）：
                  <span className="text-[var(--ink-1)]">
                    {scenario.firstActionBranches.question}
                  </span>
                </p>
                <div
                  role="radiogroup"
                  aria-label={scenario.firstActionBranches.question}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!isMissedBranch}
                    onClick={() => switchFirstActionMode('prepared')}
                    className={`rounded-lg border px-3 py-2.5 text-left transition active:scale-[0.99] ${
                      !isMissedBranch
                        ? 'border-[var(--sig-safe-border)] bg-[var(--surface-card)] shadow-2xs ring-1 ring-[var(--sig-safe)]'
                        : 'border-transparent bg-transparent hover:bg-[var(--surface-card)]/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--sig-safe-text)]">
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${
                          !isMissedBranch
                            ? 'bg-[var(--sig-safe)]'
                            : 'bg-[var(--border-strong)]'
                        }`}
                      />
                      <span>{scenario.firstActionBranches.preparedLabel}</span>
                    </div>
                    {scenario.firstActionBranches.preparedHint && (
                      <p className="mt-0.5 pl-3.5 text-[11px] leading-relaxed text-[var(--ink-3)]">
                        {scenario.firstActionBranches.preparedHint}
                      </p>
                    )}
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={isMissedBranch}
                    onClick={() => switchFirstActionMode('missed')}
                    className={`rounded-lg border px-3 py-2.5 text-left transition active:scale-[0.99] ${
                      isMissedBranch
                        ? 'border-[var(--sig-warn-border)] bg-[var(--surface-card)] shadow-2xs ring-1 ring-[var(--sig-warn)]'
                        : 'border-transparent bg-transparent hover:bg-[var(--surface-card)]/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--sig-warn-text)]">
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${
                          isMissedBranch
                            ? 'bg-[var(--sig-warn)]'
                            : 'bg-[var(--border-strong)]'
                        }`}
                      />
                      <span>{scenario.firstActionBranches.missedLabel}</span>
                    </div>
                    {scenario.firstActionBranches.missedHint && (
                      <p className="mt-0.5 pl-3.5 text-[11px] leading-relaxed text-[var(--ink-3)]">
                        {scenario.firstActionBranches.missedHint}
                      </p>
                    )}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              {activeFirstActions.map((act, idx) => {
                const done = doneActionIds.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => toggleFirstAction(act.id, act.title)}
                    className={`w-full rounded-xl border p-3.5 text-left transition active:scale-[0.99] sm:p-4 ${
                      done
                        ? 'border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)]'
                        : isMissedBranch
                          ? 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--sig-warn-border)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--sig-safe-border)]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0" aria-hidden="true">
                        {done ? (
                          <CheckSquare className="h-5 w-5 text-[var(--sig-safe-text)]" />
                        ) : (
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-xs font-bold text-white ${
                              isMissedBranch
                                ? 'bg-[var(--sig-warn)]'
                                : 'bg-[var(--sig-safe)]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                              isMissedBranch
                                ? 'bg-[var(--sig-warn-bg)] text-[var(--sig-warn-text)]'
                                : 'bg-[var(--sig-safe-bg)] text-[var(--sig-safe-text)]'
                            }`}
                          >
                            {act.window}
                          </span>
                          <h3
                            className={`text-[15px] leading-snug font-bold ${
                              done
                                ? 'text-[var(--sig-safe-text)] line-through'
                                : 'text-[var(--ink-1)]'
                            }`}
                          >
                            <InlineRichText text={act.title} />
                          </h3>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                          <InlineRichText text={act.detail} />
                        </p>
                        <p
                          className={`mt-1.5 text-xs leading-relaxed ${
                            isMissedBranch
                              ? 'text-[var(--sig-warn-text)]'
                              : 'text-[var(--sig-safe-text)]'
                          }`}
                        >
                          <strong>
                            {isMissedBranch ? '为什么这样能补救：' : '为什么先做：'}
                          </strong>
                          <InlineRichText
                            text={act.why}
                            strongClassName="font-bold"
                          />
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 进门谈话前防「超声波录音干扰器」（紧接首步保障之后、位于急救红线与「下一步看话术」按钮之前，确保手机端窄屏必经可见） */}
          {hasOfflineRoomTalk && (
            <AntiUltrasonicGuide
              id="anti-ultrasonic-guide-pre"
              categoryId={scenario.category}
              placement="guide"
              isMissedBranch={isMissedBranch}
              open={showPreUltrasonic}
              onToggle={() => setShowPreUltrasonic((v) => !v)}
              onCopied={announce}
            />
          )}

          {/* 急救红线（纯净卡片 + 左侧 4px 警示红带，不再整块大红刺眼） */}
          <section className="rounded-2xl border border-[var(--border-subtle)] border-l-4 border-l-[var(--sig-danger)] bg-[var(--surface-card)] p-4 shadow-2xs sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--sig-danger-bg)] text-[var(--sig-danger-text)]">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold text-[var(--ink-1)]">
                此刻急救红线（千万别踩这些坑）
              </h2>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[var(--ink-1)]">
              {scenario.urgentWarnings.map((w, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--sig-danger)] text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>
                    <InlineRichText text={w} />
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-[var(--ink-2)]">
                <strong className="text-[var(--ink-1)]">时效提醒：</strong>
                <InlineRichText text={scenario.statuteOfLimitations.note} />
              </p>
              <button
                type="button"
                onClick={() => switchTab('scripts')}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--sig-danger)] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--sig-danger-hover)] active:scale-[0.98]"
              >
                <MessageSquareQuote className="h-3.5 w-3.5" />
                正在沟通/对峙？看两阶段取证与交涉话术 →
              </button>
            </div>
          </section>

          {/* 法律武器 */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Scale className="h-5 w-5 text-[var(--accent-text)]" />
              <h2 className="text-lg font-bold text-[var(--ink-1)]">
                你可以直接拿出的法律武器（{scenarioLaws.length} 条）
              </h2>
            </div>
            <div className="space-y-3">
              {scenarioLaws.map((art, idx) => (
                <LawCard
                  key={art.id}
                  article={art}
                  defaultExpanded={idx === 0}
                />
              ))}
            </div>
          </section>

          {/* 典型案例 */}
          {scenarioCases.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold text-[var(--ink-1)]">
                类似情况真实裁判参考
              </h2>
              <div className="space-y-3">
                {scenarioCases.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
                  >
                    <h3 className="text-[15px] font-bold text-[var(--ink-1)]">
                      {c.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">
                      {c.summary}
                    </p>
                    <div className="mt-3 rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-2)]">
                      <span className="font-semibold text-[var(--accent-text)]">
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
              className="min-h-[44px] w-full rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--accent-hover)] active:scale-[0.98] sm:w-auto"
            >
              下一步：查看两阶段取证与交涉话术 →
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TAB 2: 两阶段取证与交涉话术（二选一顺序阶段向导：先①套话留痕 → 再②亮法条施压） ---------------- */}
      {activeTab === 'scripts' && (
        <div className="no-print mt-5 space-y-4 sm:mt-6 sm:space-y-5">
          {/* 两阶段顺序切换卡（首屏绝对主角，模仿 STEP 01 清晰二选一体验） */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-2xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--accent-tint)] text-[var(--accent-text)]">
                  <MessageSquareQuote className="h-3.5 w-3.5" />
                </span>
                <h2 className="text-sm font-bold text-[var(--ink-1)] sm:text-base">
                  按顺序分两步沟通：你现在手里拿稳对方认账的铁证了吗？
                </h2>
              </div>
              <span className="text-xs font-medium text-[var(--ink-3)]">
                先①礼貌套话留痕 → 再②亮法条施压
              </span>
            </div>

            <div
              role="tablist"
              aria-label="两阶段取证与交涉话术切换"
              className="mt-3.5 grid gap-2.5 sm:grid-cols-2 sm:gap-3"
            >
              <button
                type="button"
                role="tab"
                aria-selected={resolvedActiveStage === 'evidence'}
                onClick={() => switchScriptStage('evidence')}
                className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.99] sm:p-4 ${
                  resolvedActiveStage === 'evidence'
                    ? 'border-[var(--sig-safe)] border-l-4 bg-[var(--sig-safe-bg)] shadow-2xs ring-1 ring-[var(--sig-safe-border)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        resolvedActiveStage === 'evidence'
                          ? 'bg-[var(--sig-safe)] text-white'
                          : 'bg-[var(--surface-card)] text-[var(--ink-2)]'
                      }`}
                    >
                      1
                    </span>
                    <span
                      className={`text-sm font-extrabold sm:text-[15px] ${
                        resolvedActiveStage === 'evidence'
                          ? 'text-[var(--sig-safe-text)]'
                          : 'text-[var(--ink-1)]'
                      }`}
                    >
                      阶段一 · 先温和套话留痕
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      resolvedActiveStage === 'evidence'
                        ? 'bg-[var(--sig-safe)] text-white'
                        : 'bg-[var(--surface-card)] text-[var(--ink-3)]'
                    }`}
                  >
                    {evidenceScripts.length} 条
                  </span>
                </div>
                <p className="mt-2 pl-8 text-xs leading-relaxed text-[var(--ink-2)]">
                  <strong>还没录音 / 聊天铁证、还没撕破脸：</strong>
                  用礼貌发问引导对方亲口承认事实，防止打草惊蛇被踢群删证。
                </p>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={resolvedActiveStage === 'pressure'}
                onClick={() => switchScriptStage('pressure')}
                className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.99] sm:p-4 ${
                  resolvedActiveStage === 'pressure'
                    ? 'border-[var(--accent)] border-l-4 bg-[var(--accent-tint)] shadow-2xs ring-1 ring-[var(--accent-border)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        resolvedActiveStage === 'pressure'
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--surface-card)] text-[var(--ink-2)]'
                      }`}
                    >
                      2
                    </span>
                    <span
                      className={`text-sm font-extrabold sm:text-[15px] ${
                        resolvedActiveStage === 'pressure'
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--ink-1)]'
                      }`}
                    >
                      阶段二 · 固证后亮法条施压
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      resolvedActiveStage === 'pressure'
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--surface-card)] text-[var(--ink-3)]'
                    }`}
                  >
                    {pressureScripts.length} 条
                  </span>
                </div>
                <p className="mt-2 pl-8 text-xs leading-relaxed text-[var(--ink-2)]">
                  <strong>录音 / 截屏等铁证已落袋：</strong>
                  冷静亮明具体法条、监管热线与违约后果，倒逼对方快速妥协。
                </p>
              </button>
            </div>

            {/* 精简版合法录音与人身安全提示（默认单行不抢首屏，点击展开细则） */}
            <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5">
              <button
                type="button"
                aria-expanded={showRecordingGuide}
                onClick={() => setShowRecordingGuide((v) => !v)}
                className="flex w-full items-center justify-between gap-2 text-left text-xs text-[var(--ink-2)]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Mic className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                  <span className="truncate font-semibold text-[var(--ink-1)]">
                    {hasOfflineRoomTalk
                      ? '合法录音与防干扰红线：本人参与沟通可合法单方录音（警惕会议室超声波干扰），严禁窃听剪辑'
                      : '合法录音与安全红线：本人直接参与沟通可合法单方录音，严禁窃听剪辑或激化冲突'}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[var(--accent-text)]">
                  {showRecordingGuide ? '收起' : '细则'}
                  {showRecordingGuide ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>
              {showRecordingGuide && (
                <div className="mt-2 space-y-2 border-t border-[var(--border-subtle)] pt-2 text-xs leading-relaxed text-[var(--ink-2)]">
                  <p>
                    本人直接参与的通话或现场沟通过程，单方完整录音一般可作为合法民事证据；但
                    <strong className="text-[var(--ink-1)]">
                      严禁窃听他人私密谈话、严禁剪辑拼接音频、严禁威胁敲诈索要法外财物
                    </strong>
                    。如对方情绪失控有暴力倾向，人身安全第一，立刻撤离并拨打 110！
                  </p>
                  {hasOfflineRoomTalk && (
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-[var(--sig-warn-bg)] px-2.5 py-2 text-[var(--ink-2)]">
                      <span>
                        <strong className="text-[var(--sig-warn-text)]">
                          防超声波录音干扰提醒：
                        </strong>
                        进封闭会议室/约谈室切勿把手机正面平放桌面，建议落座先录 5 秒悄悄回放自测。
                      </span>
                      <button
                        type="button"
                        onClick={jumpToAntiUltrasonicGuide}
                        className="font-semibold text-[var(--accent-text)] underline underline-offset-2 hover:opacity-80"
                      >
                        前往第 1 步查看防超声波反制攻略 →
                      </button>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 当前阶段明确状态带 */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold sm:text-sm ${
              resolvedActiveStage === 'evidence'
                ? 'border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] text-[var(--sig-safe-text)]'
                : 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
            }`}
          >
            <span>
              {resolvedActiveStage === 'evidence'
                ? '当前正在看【阶段一 · 温和套话留痕】：切忌先翻脸！保持礼貌把关键事实套出来再说'
                : '当前正在看【阶段二 · 固证后亮法条施压】：确认铁证已备份，冷静摆法条与投诉渠道'}
            </span>
            <span className="font-mono text-xs opacity-85">
              共 {visibleScripts.length} 条可用话术
            </span>
          </div>

          <div className="space-y-4">
            {visibleScripts.map((sc, idx) => {
              const isCopied = copiedScriptId === sc.id;
              const isEvidenceStage = sc.resolvedStage === 'evidence';
              return (
                <div
                  key={sc.id}
                  className={`overflow-hidden rounded-2xl border border-[var(--border-subtle)] border-l-4 bg-[var(--surface-card)] shadow-2xs ${
                    isEvidenceStage
                      ? 'border-l-[var(--sig-safe)]'
                      : 'border-l-[var(--accent)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white ${
                          isEvidenceStage
                            ? 'bg-[var(--sig-safe)]'
                            : 'bg-[var(--accent)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-[var(--ink-1)]">
                        {sc.tag}
                      </span>
                      <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-0.5 text-xs font-medium text-[var(--ink-2)]">
                        {sc.channel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopyScript(sc.id, stripInlineMarkdown(sc.sayThis))
                      }
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                        isEvidenceStage
                          ? 'border-[var(--sig-safe-border)] text-[var(--sig-safe-text)] hover:bg-[var(--sig-safe)] hover:text-white'
                          : 'border-[var(--accent-border)] text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-white'
                      }`}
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
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5">
                      <span className="text-xs font-bold tracking-wide text-[var(--ink-3)]">
                        {isEvidenceStage
                          ? '适用时机 / 当对方还没有防备时：'
                          : '当对方这样甩锅 / 敷衍时：'}
                      </span>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-2)]">
                        <InlineRichText text={sc.whenTheySay} />
                      </p>
                    </div>

                    {/* 招牌提词器样式：两阶段分色高对比大字号直接照念 */}
                    <div
                      className={`rounded-xl border-l-4 px-4 py-4 ${
                        isEvidenceStage
                          ? 'border-[var(--sig-safe)] bg-[var(--sig-safe-bg)]'
                          : 'border-[var(--accent)] bg-[var(--accent-tint)]'
                      }`}
                    >
                      <span
                        className={`text-xs font-bold tracking-wide ${
                          isEvidenceStage
                            ? 'text-[var(--sig-safe-text)]'
                            : 'text-[var(--accent-text)]'
                        }`}
                      >
                        {isEvidenceStage
                          ? '阶段一温和提问（先套出实话留录音 / 文字）：'
                          : '阶段二亮法条施压（直接照念 / 复制发送）：'}
                      </span>
                      <p className="mt-2 text-[16px] leading-[1.75] font-medium text-[var(--ink-1)] sm:text-[17px]">
                        “<InlineRichText text={sc.sayThis} />”
                      </p>
                    </div>

                    <div className="rounded-xl border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--sig-warn-text)] sm:text-[13px]">
                      <strong>
                        {isEvidenceStage
                          ? '这一句想套出什么关键铁证：'
                          : '为什么这招管用 & 隐藏取证点：'}
                      </strong>
                      <InlineRichText
                        text={sc.whyItWorks}
                        strongClassName="font-bold"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 底部强顺序流转引导 */}
          {resolvedActiveStage === 'evidence' && pressureScripts.length > 0 ? (
            <div className="flex flex-col-reverse items-stretch justify-between gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => switchTab('wizard')}
                className="min-h-[44px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-2)] transition hover:text-[var(--ink-1)] active:scale-[0.98]"
              >
                跳过话术，直接分诊算账 →
              </button>
              <button
                type="button"
                onClick={() => switchScriptStage('pressure', true)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                <span>
                  已拿到录音 / 聊天铁证 → 进入阶段二：亮法条正式施压 ({pressureScripts.length} 条)
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col-reverse items-stretch justify-between gap-2.5 sm:flex-row sm:items-center">
              {evidenceScripts.length > 0 ? (
                <button
                  type="button"
                  onClick={() => switchScriptStage('evidence', true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--sig-safe-text)] transition hover:opacity-90 active:scale-[0.98]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  还没拿稳铁证？回到阶段一先套话留痕
                </button>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={() => switchTab('wizard')}
                className="min-h-[44px] rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                下一步：案情分诊与算清金额 →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ---------------- TAB 3: 互动案情分诊与精算 ---------------- */}
      {activeTab === 'wizard' && (
        <div className="no-print mt-5 grid gap-5 sm:mt-6 sm:gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--ink-1)]">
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
                      className="border-b border-[var(--border-subtle)] pb-4 last:border-b-0 last:pb-0"
                    >
                      <label className="block text-sm font-semibold text-[var(--ink-1)]">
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
                                aria-pressed={selected}
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: opt.value,
                                  }))
                                }
                                className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-left text-sm leading-relaxed transition active:scale-[0.99] ${
                                  selected
                                    ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] font-semibold text-[var(--accent-text)]'
                                    : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-2)] hover:border-[var(--border-strong)]'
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
                                aria-pressed={selected}
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: opt.value,
                                  }))
                                }
                                className={`min-h-[44px] flex-1 rounded-xl border py-2 text-sm font-semibold transition active:scale-[0.98] ${
                                  selected
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                                    : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-2)] hover:border-[var(--border-strong)]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.type === 'number' && (
                        <div className="mt-2.5 flex items-center gap-2.5">
                          <input
                            type="number"
                            inputMode="decimal"
                            min={q.min ?? 0}
                            max={q.max}
                            value={Number(val ?? 0)}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: Math.max(0, Number(e.target.value) || 0),
                              }))
                            }
                            className="min-h-[44px] w-44 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base font-semibold text-[var(--ink-1)] focus:border-[var(--accent-text)] focus:bg-[var(--surface-card)] focus:outline-none sm:text-sm"
                          />
                          {q.unit && (
                            <span className="text-sm font-medium text-[var(--ink-2)]">
                              {q.unit}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {hasLaborCapCalculator && (
                  <div className="rounded-xl border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] p-3.5">
                    <label
                      htmlFor="local-salary-cap-3x"
                      className="block text-xs font-bold text-[var(--sig-warn-text)] sm:text-sm"
                    >
                      高薪封顶与地域基数设置（可选 ·《劳动合同法》第 47 条）
                    </label>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                      如你的税前月均工资高于<strong>当地上年度职工月平均工资 3 倍</strong>，N / 2N 依法按 3 倍封顶且补偿年限最高 12 年（未超过或不清楚填 0 即可，当地最新 3 倍标准可拨 12333 或查当地人社局官网）。
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      <input
                        id="local-salary-cap-3x"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={200000}
                        value={Number(answers.localSalaryCap3x ?? 0)}
                        placeholder="0 表示未超封顶线"
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            localSalaryCap3x: Math.max(
                              0,
                              Number(e.target.value) || 0,
                            ),
                          }))
                        }
                        className="min-h-[42px] w-44 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-base font-semibold text-[var(--ink-1)] focus:border-[var(--accent-text)] focus:outline-none sm:text-sm"
                      />
                      <span className="text-xs font-semibold text-[var(--ink-2)]">
                        元/月（当地 3 倍社平封顶线）
                      </span>
                      {Number(answers.localSalaryCap3x ?? 0) > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              localSalaryCap3x: 0,
                            }))
                          }
                          className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
                        >
                          重置不封顶
                        </button>
                      )}
                    </div>
                    {Number(answers.monthlySalary ?? 0) >= 25000 &&
                      !(Number(answers.localSalaryCap3x ?? 0) > 0) && (
                        <p className="mt-2 rounded-lg bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold text-[var(--sig-danger-text)]">
                          提示：你填写的月薪较高（¥{formatYuan(Number(answers.monthlySalary))}），请确认是否超过当地上年度 3 倍社平工资；若已超过，填入上方封顶线可避免测算偏高。
                        </p>
                      )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent)] p-5 text-white shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-white/85">
                <Calculator className="h-4 w-4" />
                实时测算 · 依法可主张参考总额
              </div>
              <div className="mt-2 font-serif-cn text-3xl font-bold tracking-tight">
                ¥ {formatYuan(grandTotal)}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                金额依据全国通用公开法律公式测算，并将在第 5 步自动填入你的维权文书。
              </p>
            </div>

            {hasAnyCalculator && (
              <div className="rounded-xl border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--sig-warn-text)]">
                <strong>各地裁审口径提示：</strong>
                {scenario.category === 'labor'
                  ? '北京、上海、深圳等地对 3 倍社平封顶、加班费基数、年终奖折算及竞业补偿存在不同裁审口径；测算值仅作维权参考，正式立案前建议核对当地人社 12333 或咨询本地律师。'
                  : '各地监管调解与法院对违约金调减、实际损失举证及利息起算点的裁量尺度可能存在差异，本金额仅作依法主张的参考基数。'}
              </div>
            )}

            {evaluatedOutcomes.map(({ outcome, calculation }) => (
              <div
                key={outcome.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-2xs"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                  <div>
                    <h3 className="text-sm font-bold text-[var(--ink-1)]">
                      <InlineRichText text={outcome.title} />
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                      <InlineRichText text={outcome.description} />
                    </p>
                  </div>
                </div>

                {calculation.length > 0 && (
                  <div className="mt-3 space-y-2.5 rounded-xl bg-[var(--surface-subtle)] p-3">
                    {calculation.map((line, idx) => (
                      <div key={idx} className="text-xs leading-relaxed">
                        <div className="flex items-baseline justify-between gap-2 font-semibold text-[var(--ink-1)]">
                          <span>{line.label}</span>
                          <span className="shrink-0 text-[var(--accent-text)]">
                            ¥ {formatYuan(line.amount)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[var(--ink-2)]">
                          公式：{line.formula}
                        </div>
                        {line.note && (
                          <div className="mt-0.5 text-xs text-[var(--sig-warn-text)]">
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
              className="min-h-[44px] w-full rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
            >
              下一步：对照证据自检表 →
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TAB 4: 证据自检打勾表（全语义 Checkbox） ---------------- */}
      {activeTab === 'evidence' && (
        <div className="no-print mt-5 space-y-4 sm:mt-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--ink-1)]">
                  证据自检与取证攻略（本地自动存档）
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-3)]">
                  勾中的证据会在第 5 步自动排版成规范《证据清单》表格附在你的文书末尾。
                </p>
              </div>
              <span className="text-sm font-bold text-[var(--accent-text)]">
                准备进度 {evidencePercent}%
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${evidencePercent}%` }}
              />
            </div>

            <ScreenRecordEvidenceGuide
              open={showScreenRecordGuide}
              onToggle={() => setShowScreenRecordGuide((v) => !v)}
            />

            <div className="mt-5 space-y-3">
              {scenario.evidences.map((ev) => {
                const checked = checkedIds.includes(ev.id);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleEvidence(ev.id, ev.name)}
                    className={`w-full rounded-xl border p-4 text-left transition active:scale-[0.99] ${
                      checked
                        ? 'border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--accent-border)]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0" aria-hidden="true">
                        {checked ? (
                          <CheckSquare className="h-5 w-5 text-[var(--sig-safe-text)]" />
                        ) : (
                          <Square className="h-5 w-5 text-[var(--ink-3)]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[15px] font-semibold ${
                              checked
                                ? 'text-[var(--sig-safe-text)]'
                                : 'text-[var(--ink-1)]'
                            }`}
                          >
                            {ev.name}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-medium ${
                              ev.level === 'required'
                                ? 'bg-[var(--sig-danger-bg)] text-[var(--sig-danger-text)]'
                                : 'bg-[var(--surface-subtle)] text-[var(--ink-2)]'
                            }`}
                          >
                            {ev.level === 'required' ? '核心必备' : '建议补充'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-[var(--ink-2)]">
                          <strong className="text-[var(--ink-1)]">
                            证明目的：
                          </strong>
                          <InlineRichText text={ev.purpose} />
                        </p>
                        <p className="mt-2 rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
                          <strong className="text-[var(--ink-1)]">
                            怎么取证才有效：
                          </strong>
                          <InlineRichText text={ev.howToCollect} />
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {hasOfflineRoomTalk && (
            <AntiUltrasonicGuide
              id="anti-ultrasonic-guide-post"
              categoryId={scenario.category}
              placement="evidence"
              open={showPostUltrasonic}
              onToggle={() => setShowPostUltrasonic((v) => !v)}
              onCopied={announce}
            />
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => switchTab('document')}
              className="min-h-[44px] w-full rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98] sm:w-auto"
            >
              下一步：一键生成三级规范文书 →
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TAB 5: 阶梯行动路线与三级文书生成 ---------------- */}
      {activeTab === 'document' && !selectedTemplate && (
        <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 text-center sm:mt-6 sm:p-8">
          {templatesError ? (
            <>
              <p className="text-sm font-bold text-[var(--sig-danger-text)]">
                规范文书模板加载失败（可能处于弱网或断网环境）
              </p>
              <p className="mt-1.5 text-xs text-[var(--ink-2)]">
                检查网络连接后点下方按钮即可重新加载，你刚填的案情与勾选记录已安全保留在本机。
              </p>
              <button
                type="button"
                onClick={fetchTemplates}
                className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-white hover:bg-[var(--accent-hover)]"
              >
                重新加载文书模板
              </button>
            </>
          ) : (
            <div className="space-y-3" role="status" aria-busy={templatesLoading}>
              <div className="lz-skeleton-breathe mx-auto h-5 w-48 rounded bg-[var(--surface-subtle)]" />
              <div className="lz-skeleton-breathe h-24 w-full rounded-xl bg-[var(--surface-subtle)]" />
              <div className="lz-skeleton-breathe h-32 w-full rounded-xl bg-[var(--surface-subtle)]" />
            </div>
          )}
        </div>
      )}

      {activeTab === 'document' && selectedTemplate && (
        <div className="mt-5 space-y-6 sm:mt-6">
          <div className="no-print space-y-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--ink-1)]">
                选择维权阶段与对应文书模板（三级阶梯施压）
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {scenario.actionSteps.map((step) => {
                  const tplId = step.templateIds[0];
                  const isActive = step.templateIds.includes(selectedTemplate.id);
                  const meta = LEVEL_META[step.level];
                  return (
                    <button
                      key={step.step}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => tplId && setSelectedTemplateId(tplId)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                        isActive
                          ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] ring-1 ring-[var(--accent-border)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${meta.style}`}
                      >
                        {meta.label}
                      </span>
                      <span className="mt-2 text-sm font-bold text-[var(--ink-1)]">
                        <InlineRichText text={step.title} />
                      </span>
                      <span className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                        <InlineRichText text={step.description} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {(() => {
                const activeStep = scenario.actionSteps.find((s) =>
                  s.templateIds.includes(selectedTemplate.id),
                );
                if (!activeStep || activeStep.templateIds.length <= 1) return null;
                return (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-2.5">
                    <span className="text-xs font-semibold text-[var(--ink-3)]">
                      本阶段可选文书：
                    </span>
                    {activeStep.templateIds.map((tid) => {
                      const t = scenarioTemplates.find((x) => x.id === tid);
                      if (!t) return null;
                      const chosen = t.id === selectedTemplate.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          aria-pressed={chosen}
                          onClick={() => setSelectedTemplateId(t.id)}
                          className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                            chosen
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-1)] hover:border-[var(--accent-border)]'
                          }`}
                        >
                          {t.title}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {selectedTemplate.extraFields.length > 0 && (
                <div className="mt-5 border-t border-[var(--border-subtle)] pt-5">
                  <h3 className="mb-3 text-sm font-bold text-[var(--ink-1)]">
                    补填基本信息（保护隐私：任何敏感项均可留空，自动生成下划线供手写）
                  </h3>
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {selectedTemplate.extraFields.map((f) => (
                      <div key={f.key}>
                        <label className="block text-xs font-semibold text-[var(--ink-2)]">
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
                          className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 py-2 text-base text-[var(--ink-1)] placeholder:text-sm placeholder:text-[var(--ink-3)] focus:border-[var(--accent-text)] focus:bg-[var(--surface-card)] focus:outline-none sm:text-sm"
                        />
                        {f.hint && (
                          <p className="mt-1 text-xs text-[var(--sig-warn-text)]">
                            防踩坑提示：{f.hint}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedTemplate.deliveryTips.length > 0 && (
                <div className="mt-5 rounded-xl border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--sig-warn-text)]">
                    <FileText className="h-4 w-4" />
                    递交 / 寄送实操要点
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[var(--sig-warn-text)] sm:text-[13px]">
                    {selectedTemplate.deliveryTips.map((tip, idx) => (
                      <li key={idx}>
                        • <InlineRichText text={tip} strongClassName="font-bold" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap">
                <button
                  type="button"
                  onClick={handleCopyPlain}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-1)] transition hover:bg-[var(--surface-subtle)] active:scale-[0.98]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[var(--sig-safe-text)]" />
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
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--surface-card)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-text)] transition hover:bg-[var(--accent-tint)] active:scale-[0.98]"
                >
                  <Printer className="h-4 w-4" />
                  A4 规范排版打印 / 存 PDF
                </button>

                <button
                  type="button"
                  disabled={exportingDocx}
                  onClick={handleDownloadDocx}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  {exportingDocx ? '正在生成 Word...' : '导出可编辑 Word (.docx)'}
                </button>
              </div>
            </div>
          </div>

          <MarkdownDocPreview markdown={renderedMarkdown} />
        </div>
      )}

      {/* 手机端底部毛玻璃 5 步单手快捷切换栏（拇指区可达 + Safe Area 适配） */}
      <nav
        aria-label="维权五步快捷切换"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface-glass)] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => switchTab(tab.key)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 transition active:scale-95 ${
                  active
                    ? 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'text-[var(--ink-3)]'
                }`}
              >
                {renderTabIcon(tab.key, 'h-4 w-4')}
                <span className="text-[11px] font-semibold">
                  {tab.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 阅后即焚二次确认弹窗（遵循 Apple alerts.md 不可逆破坏操作保护规范） */}
      {showClearConfirm && (
        <div
          onClick={() => setShowClearConfirm(false)}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-confirm-title"
            aria-describedby="clear-confirm-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 shadow-2xl"
          >
            <h2
              id="clear-confirm-title"
              className="text-base font-bold text-[var(--ink-1)]"
            >
              清空本场景所有本地记录？
            </h2>
            <p
              id="clear-confirm-desc"
              className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]"
            >
              此操作将立即从本机浏览器删除你在当前场景填写的案情选项、首步保障打勾、证据清单与文书草稿，且无法恢复。
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="min-h-[44px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 py-2 text-sm font-semibold text-[var(--ink-1)] transition hover:bg-[var(--surface-subtle)] active:scale-[0.98]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmClearLocalData}
                className="min-h-[44px] rounded-xl bg-[var(--sig-danger)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--sig-danger-hover)] active:scale-[0.98]"
              >
                清空本场景记录
              </button>
            </div>
          </div>
        </div>
      )}

      {posterUrl && (
        <PosterModal
          title={`维权急救长图：${scenario.shortTitle}`}
          fileName={`理直_维权急救长图_${scenario.shortTitle}`}
          dataUrl={posterUrl}
          theme="accent"
          shareText={`【${scenario.shortTitle}】遇事别慌，先看这 3 步急救与法律依据！`}
          onClose={() => setPosterUrl(null)}
        />
      )}
    </div>
  );
}
