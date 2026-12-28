import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  CheckSquare,
  ChevronDown,
  Compass,
  Copy,
  Footprints,
  Heart,
  Image as ImageIcon,
  MessageCircleHeart,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Square,
  Sun,
} from 'lucide-react';
import type { Scenario } from '../types/knowledge';
import {
  BACKUP_PLAN_OPTIONS,
  COMFORT_CARDS,
  GROUNDING_ACTIONS,
  HOTLINE_HONEST_FOOTNOTE,
  SELF_RULER_ITEMS,
  SPEAK_TRANSLATIONS,
  WARMTH_OPENING_LETTER,
  WORKPLACE_BRIDGES,
} from '../data/warmthData';
import { copyTextSafely } from '../utils/clipboard';
import { generateWarmthCardPoster } from '../utils/posterGenerator';
import { PosterModal } from './PosterModal';

interface WarmthHubProps {
  scenarios: Scenario[];
  onSelectScenario: (scenario: Scenario) => void;
  onBackHome: () => void;
}

type WarmthTabId = 'comfort' | 'translator' | 'ruler' | 'support';

const STORAGE_RULER_KEY = 'lizhi:warmthSelfRuler';
const STORAGE_BACKUP_KEY = 'lizhi:warmthBackupPlan';

const SAVINGS_PRESETS = [
  { label: '1 万', value: '10000' },
  { label: '3 万', value: '30000' },
  { label: '5 万', value: '50000' },
  { label: '10 万', value: '100000' },
];

const MONTHLY_COST_PRESETS = [
  { label: '2500', value: '2500' },
  { label: '4000', value: '4000' },
  { label: '6000', value: '6000' },
  { label: '8000', value: '8000' },
];

interface BackupPlanState {
  savings: string;
  monthlyCost: string;
  selectedOptions: string[];
}

export function WarmthHub({
  scenarios,
  onSelectScenario,
  onBackHome,
}: WarmthHubProps) {
  const [activeTab, setActiveTab] = useState<WarmthTabId>('comfort');
  const [showFullLetter, setShowFullLetter] = useState(false);
  const [activeCardId, setActiveCardId] = useState<string>(COMFORT_CARDS[0].id);
  const [revealedIds, setRevealedIds] = useState<string[]>([
    SPEAK_TRANSLATIONS[0].id,
  ]);
  const [checkedRulerIds, setCheckedRulerIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RULER_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });
  const [backupPlan, setBackupPlan] = useState<BackupPlanState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BACKUP_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          savings: typeof parsed.savings === 'string' ? parsed.savings : '',
          monthlyCost:
            typeof parsed.monthlyCost === 'string' ? parsed.monthlyCost : '',
          selectedOptions: Array.isArray(parsed.selectedOptions)
            ? parsed.selectedOptions
            : [],
        };
      }
    } catch {
      // ignore
    }
    return { savings: '', monthlyCost: '', selectedOptions: [] };
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterFileName, setPosterFileName] = useState('理直-暖心卡片');

  const tabBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RULER_KEY, JSON.stringify(checkedRulerIds));
    } catch {
      // ignore
    }
  }, [checkedRulerIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BACKUP_KEY, JSON.stringify(backupPlan));
    } catch {
      // ignore
    }
  }, [backupPlan]);

  const backupValidation = useMemo(() => {
    const rawS = backupPlan.savings.trim();
    const rawM = backupPlan.monthlyCost.trim();
    if (!rawS && !rawM) return { months: null as number | null, error: '' };
    const s = Number(rawS);
    const m = Number(rawM);
    if ((rawS && (!Number.isFinite(s) || s < 0)) || (rawM && (!Number.isFinite(m) || m < 0))) {
      return {
        months: null,
        error: '请输入大于 0 的数字，用来估算你手头的缓冲月数。',
      };
    }
    if (rawM && m === 0) {
      return {
        months: null,
        error: '每月基本开销需要大于 0，才能估算可缓冲的月数。',
      };
    }
    if (!rawS || !rawM || s <= 0 || m <= 0) {
      return { months: null, error: '' };
    }
    return {
      months: Math.round((s / m) * 10) / 10,
      error: '',
    };
  }, [backupPlan.savings, backupPlan.monthlyCost]);

  const toggleBackupOption = (id: string) => {
    setBackupPlan((prev) => ({
      ...prev,
      selectedOptions: prev.selectedOptions.includes(id)
        ? prev.selectedOptions.filter((x) => x !== id)
        : [...prev.selectedOptions, id],
    }));
  };

  const activeCard = useMemo(
    () => COMFORT_CARDS.find((c) => c.id === activeCardId) ?? COMFORT_CARDS[0],
    [activeCardId],
  );

  const scenarioById = useMemo(() => {
    const map = new Map<string, Scenario>();
    for (const sc of scenarios) map.set(sc.id, sc);
    return map;
  }, [scenarios]);

  const lifeItems = useMemo(
    () => SELF_RULER_ITEMS.filter((i) => i.group === 'life'),
    [],
  );
  const companyItems = useMemo(
    () => SELF_RULER_ITEMS.filter((i) => i.group === 'company'),
    [],
  );

  const allRevealed = revealedIds.length === SPEAK_TRANSLATIONS.length;

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAllRevealed = () => {
    if (allRevealed) {
      setRevealedIds([]);
    } else {
      setRevealedIds(SPEAK_TRANSLATIONS.map((t) => t.id));
    }
  };

  const toggleRulerItem = (id: string) => {
    setCheckedRulerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    }
  };

  const handleShareHub = async () => {
    const url = `${window.location.origin}${window.location.pathname}#warmth`;
    const shareText = `【慢一点，你没有错】\n如果某套评价体系把你量得很疼，先怀疑尺子，别先否定自己。\n这里有给泄气时的暖心宽慰、职场打压话术翻译机、找回自己的尺子与现实退路盘点：${url}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: '理直 · 慢一点，你没有错（心理托底与评价祛魅）',
          text: shareText,
          url,
        });
        return;
      }
    } catch {
      // 用户取消系统分享或不支持，降级为复制
    }
    const ok = await copyTextSafely(shareText);
    if (ok) {
      setSharedCopied(true);
      setTimeout(() => setSharedCopied(false), 2200);
    }
  };

  const handleSaveCardPoster = () => {
    const url = generateWarmthCardPoster(activeCard);
    setPosterFileName(
      `理直-暖心卡片-${activeCard.tag.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '')}`,
    );
    setPosterUrl(url);
  };

  const switchTab = (next: WarmthTabId, scrollToBar = false) => {
    setActiveTab(next);
    if (scrollToBar) {
      requestAnimationFrame(() => {
        tabBarRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    }
  };

  const tabItems: Array<{
    id: WarmthTabId;
    label: string;
    badge?: string;
    icon: typeof Heart;
  }> = [
    {
      id: 'comfort',
      label: '先歇一口气',
      badge: `${COMFORT_CARDS.length}`,
      icon: Heart,
    },
    {
      id: 'translator',
      label: '话术翻译机',
      badge: `${SPEAK_TRANSLATIONS.length}`,
      icon: Sparkles,
    },
    {
      id: 'ruler',
      label: '找回自己的尺子',
      badge: checkedRulerIds.length > 0 ? `已选 ${checkedRulerIds.length}` : undefined,
      icon: Compass,
    },
    {
      id: 'support',
      label: '退路与盾牌',
      icon: Footprints,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
      {/* 顶部栏：仅保留返回与轻量转发，避免与下方主按钮抢焦点 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2 text-sm font-semibold text-[var(--ink-1)] transition hover:border-[var(--sig-warm-border)] hover:text-[var(--sig-warm-text)] active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" />
          返回理直总首页
        </button>

        <button
          type="button"
          onClick={handleShareHub}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] px-3.5 py-2 text-sm font-bold text-[var(--sig-warm-text)] transition hover:bg-[var(--sig-warm-bg-soft)] active:scale-[0.98]"
        >
          {sharedCopied ? (
            <>
              <Check className="h-4 w-4" />
              已复制，发给需要的人
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              送给低谷中的朋友
            </>
          )}
        </button>
      </div>

      {/* Hero：精简首屏高度，开篇完整信可按需展开，不把交互推到折屏之外 */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-[var(--sig-warm-border)] bg-[var(--surface-card)] shadow-xs">
        <div className="border-b border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sig-warm-bg-soft)] px-3 py-1 text-xs font-bold text-[var(--sig-warm-text)]">
              <Sun className="h-3.5 w-3.5" />
              {WARMTH_OPENING_LETTER.badge}
            </span>
            <span className="text-xs font-semibold text-[var(--sig-warm-text)]">
              不灌鸡汤 · 不给你打分 · 先接住人，再谈对错
            </span>
          </div>

          <h1 className="font-serif-cn mt-3 text-xl leading-snug font-bold tracking-tight text-[var(--ink-1)] sm:text-3xl">
            {WARMTH_OPENING_LETTER.title}
          </h1>

          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[var(--ink-2)] sm:text-[15px]">
            {WARMTH_OPENING_LETTER.lead}
          </p>

          <button
            type="button"
            onClick={() => setShowFullLetter((prev) => !prev)}
            aria-expanded={showFullLetter}
            aria-controls="warmth-opening-letter-body"
            className="mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 -ml-2.5 text-xs font-bold text-[var(--sig-warm-text)] transition hover:bg-[var(--sig-warm-bg-soft)] active:scale-[0.98]"
          >
            <span>{showFullLetter ? '收起开篇信' : '读一读完整的开篇信'}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                showFullLetter ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showFullLetter && (
            <div
              id="warmth-opening-letter-body"
              className="mt-2 max-w-3xl space-y-2.5 border-t border-[var(--sig-warm-border)] pt-3 text-sm leading-7 text-[var(--ink-2)] sm:text-[15px]"
            >
              {WARMTH_OPENING_LETTER.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}
        </div>

        {/* 四分页主导航（单屏聚焦一个空间，告别长页阅读疲劳） */}
        <div
          ref={tabBarRef}
          className="scroll-mt-20 px-4 py-3.5 sm:px-7 sm:py-4"
        >
          <div
            role="tablist"
            aria-label="慢一点专题分区"
            className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5"
          >
            {tabItems.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`warmth-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`warmth-panel-${tab.id}`}
                  onClick={() => switchTab(tab.id)}
                  className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition active:scale-[0.98] sm:px-3.5 sm:text-sm ${
                    selected
                      ? 'border-[var(--sig-warm)] bg-[var(--sig-warm)] text-[var(--sig-warm-on)] shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-page)] text-[var(--ink-1)] hover:border-[var(--sig-warm-border)] hover:bg-[var(--sig-warm-bg)] hover:text-[var(--sig-warm-text)]'
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  {tab.badge && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                        selected
                          ? 'bg-white/20 text-[var(--sig-warm-on)]'
                          : 'bg-[var(--sig-warm-bg-soft)] text-[var(--sig-warm-text)]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-xs text-[var(--ink-3)]">
            每次只看一个板块，慢慢来。所有勾选与测算数字仅存在你手机本地，绝不上传。
          </p>
        </div>
      </section>

      {/* ================= 分页 1：温暖宽慰站 ================= */}
      {activeTab === 'comfort' && (
        <section
          id="warmth-panel-comfort"
          role="tabpanel"
          aria-labelledby="warmth-tab-comfort"
          className="mt-6"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold tracking-wider text-[var(--sig-warm-text)]">
                温暖宽慰站
              </span>
              <h2 className="font-serif-cn mt-0.5 text-xl font-bold text-[var(--ink-1)] sm:text-2xl">
                点一下最像你此刻的心情
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-3)] sm:text-sm">
              没有评判，只有站在你这边说实话的声音
            </p>
          </div>

          {/* 8 种真实处境选择器（规范 tablist 语义） */}
          <div
            role="tablist"
            aria-label="选择你此刻的处境"
            className="mt-4 flex flex-wrap gap-2"
          >
            {COMFORT_CARDS.map((card) => {
              const active = card.id === activeCard.id;
              return (
                <button
                  key={card.id}
                  id={`comfort-tab-${card.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="comfort-active-card"
                  onClick={() => setActiveCardId(card.id)}
                  className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-bold transition active:scale-[0.98] sm:text-sm ${
                    active
                      ? 'border-[var(--sig-warm)] bg-[var(--sig-warm)] text-[var(--sig-warm-on)] shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-2)] hover:border-[var(--sig-warm-border)] hover:text-[var(--sig-warm-text)]'
                  }`}
                >
                  {card.tag}
                </button>
              );
            })}
          </div>

          {/* 宽慰主体卡片 */}
          <article
            id="comfort-active-card"
            role="tabpanel"
            aria-labelledby={`comfort-tab-${activeCard.id}`}
            aria-live="polite"
            className="mt-4 rounded-3xl border border-[var(--sig-warm-border)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-7"
          >
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--sig-warm-bg-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--sig-warm-text)]">
              <MessageCircleHeart className="h-3.5 w-3.5 shrink-0" />
              <span>此刻的处境：{activeCard.situation}</span>
            </div>

            <h3 className="font-serif-cn mt-3.5 text-xl leading-snug font-bold text-[var(--ink-1)] sm:text-2xl">
              {activeCard.headline}
            </h3>

            <div className="mt-4 space-y-3 text-[15px] leading-7 text-[var(--ink-2)]">
              {activeCard.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <blockquote className="mt-5 rounded-2xl border-l-4 border-l-[var(--sig-warm)] bg-[var(--sig-warm-bg)] px-4 py-3.5 text-[15px] leading-relaxed font-semibold text-[var(--sig-warm-text)] sm:px-5 sm:py-4">
              「{activeCard.posterQuote}」
            </blockquote>

            <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3.5 sm:px-5">
              <div className="text-xs font-extrabold text-[var(--sig-warm-text)]">
                今天你只需要做的一件小事
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-1)]">
                {activeCard.gentleStep}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={handleSaveCardPoster}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--sig-warm)] px-4 py-2 text-xs font-bold text-[var(--sig-warm-on)] transition hover:bg-[var(--sig-warm-hover)] active:scale-[0.98] sm:text-sm"
              >
                <ImageIcon className="h-4 w-4" />
                保存这张暖心卡片（高清图）
              </button>

              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `card-${activeCard.id}`,
                    `【${activeCard.headline}】\n${activeCard.paragraphs.join('\n')}\n\n「${activeCard.posterQuote}」`,
                  )
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 py-2 text-xs font-semibold text-[var(--ink-1)] transition hover:border-[var(--sig-warm-border)] hover:text-[var(--sig-warm-text)] active:scale-[0.98] sm:text-sm"
              >
                {copiedKey === `card-${activeCard.id}` ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--sig-warm-text)]" />
                    已复制这段话
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    复制这段话发给朋友
                  </>
                )}
              </button>
            </div>
          </article>

          {/* 柔和下一步引导 */}
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => switchTab('translator', true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] px-4 py-2 text-xs font-bold text-[var(--sig-warm-text)] transition hover:bg-[var(--sig-warm-bg-soft)] active:scale-[0.98] sm:text-sm"
            >
              <span>情绪缓一点了？去看看那些让人自责的话术真相</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* ================= 分页 2：评价话术翻译机 ================= */}
      {activeTab === 'translator' && (
        <section
          id="warmth-panel-translator"
          role="tabpanel"
          aria-labelledby="warmth-tab-translator"
          className="mt-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold tracking-wider text-[var(--sig-warm-text)]">
                评价话术翻译机
              </span>
              <h2 className="font-serif-cn mt-0.5 text-xl font-bold text-[var(--ink-1)] sm:text-2xl">
                那些最容易让人自我怀疑的话，大白话是什么意思？
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
                点开任意一句，把披着“专业评价”外衣的压力话术还原回真实面目
              </p>
            </div>

            <button
              type="button"
              onClick={toggleAllRevealed}
              className="min-h-[40px] shrink-0 rounded-xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg-soft)] px-3.5 py-2 text-xs font-bold text-[var(--sig-warm-text)] transition hover:opacity-90 active:scale-[0.98]"
            >
              {allRevealed ? '全部收起' : '一键展开全部真相'}
            </button>
          </div>

          <div className="mt-4 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-2xs">
            {SPEAK_TRANSLATIONS.map((item) => {
              const open = revealedIds.includes(item.id);
              const panelId = `translation-panel-${item.id}`;
              return (
                <div
                  key={item.id}
                  className={`transition-colors ${
                    open
                      ? 'bg-[var(--sig-warm-bg)]/35'
                      : 'bg-[var(--surface-card)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleReveal(item.id)}
                    aria-expanded={open}
                    aria-controls={panelId}
                    className="flex w-full items-start justify-between gap-3 px-4 py-4 text-left transition hover:bg-[var(--surface-subtle)]/55 sm:px-6 sm:py-4.5"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--ink-3)]">
                        {item.label}
                      </span>
                      <p className="mt-1.5 text-[15px] leading-snug font-bold text-[var(--ink-1)] sm:text-base">
                        {item.whatTheySay}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ink-3)] sm:text-[13px]">
                        {item.guiltTrigger}
                      </p>
                    </div>
                    <span
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                        open
                          ? 'rotate-180 bg-[var(--sig-warm)] text-[var(--sig-warm-on)]'
                          : 'bg-[var(--sig-warm-bg-soft)] text-[var(--sig-warm-text)]'
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  {open && (
                    <div
                      id={panelId}
                      className="grid gap-3 px-4 pb-4 sm:grid-cols-2 sm:px-6 sm:pb-5"
                    >
                      <div className="rounded-2xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] p-4">
                        <div className="text-xs font-extrabold text-[var(--sig-warm-text)]">
                          大白话真相翻译
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed font-medium text-[var(--ink-1)]">
                          {item.realTranslation}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
                        <div className="text-xs font-extrabold text-[var(--ink-1)]">
                          稳住你的内心底气
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                          {item.innerAnchor}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => switchTab('ruler', true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] px-4 py-2 text-xs font-bold text-[var(--sig-warm-text)] transition hover:bg-[var(--sig-warm-bg-soft)] active:scale-[0.98] sm:text-sm"
            >
              <span>看穿套路后，用自己的尺子量一量想要的生活</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* ================= 分页 3：找回你自己的尺子 ================= */}
      {activeTab === 'ruler' && (
        <section
          id="warmth-panel-ruler"
          role="tabpanel"
          aria-labelledby="warmth-tab-ruler"
          className="mt-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold tracking-wider text-[var(--sig-warm-text)]">
                重建内部坐标系
              </span>
              <h2 className="font-serif-cn mt-0.5 text-xl font-bold text-[var(--ink-1)] sm:text-2xl">
                把“被公司打分”变成“我也在筛选适合我的土壤”
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
                学校从来没教过我们怎么定义自己想要的生活。勾出你在乎的条目（绝不打分、不排名，仅存在本机）
              </p>
            </div>
            {checkedRulerIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCheckedRulerIds([])}
                className="inline-flex min-h-[40px] items-center rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--ink-3)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--sig-warm-text)]"
              >
                重新勾选
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {/* 左列：生活底线 */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-[var(--sig-warm-text)] sm:text-base">
                A. 我真正想守住的生活底线
              </h3>
              <p className="mt-0.5 text-xs text-[var(--ink-3)]">
                剥离掉别人的眼光和头衔后，你每天醒来在乎什么？
              </p>
              <div className="mt-3 space-y-2">
                {lifeItems.map((item) => {
                  const checked = checkedRulerIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleRulerItem(item.id)}
                      aria-pressed={checked}
                      className={`flex min-h-[52px] w-full items-start gap-2.5 rounded-xl border p-3 text-left transition active:scale-[0.99] ${
                        checked
                          ? 'border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-page)] hover:border-[var(--sig-warm-border)]'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sig-warm-text)]" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-3)]" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm leading-snug font-semibold text-[var(--ink-1)]">
                          {item.title}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-3)]">
                          {item.hint}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 右列：反向考察公司 */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-[var(--sig-warm-text)] sm:text-base">
                B. 反向考察一家公司 / 团队是否健康
              </h3>
              <p className="mt-0.5 text-xs text-[var(--ink-3)]">
                下次面试或评估现团队时，拿这把尺子反过来量一量它
              </p>
              <div className="mt-3 space-y-2">
                {companyItems.map((item) => {
                  const checked = checkedRulerIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleRulerItem(item.id)}
                      aria-pressed={checked}
                      className={`flex min-h-[52px] w-full items-start gap-2.5 rounded-xl border p-3 text-left transition active:scale-[0.99] ${
                        checked
                          ? 'border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-page)] hover:border-[var(--sig-warm-border)]'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sig-warm-text)]" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-3)]" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm leading-snug font-semibold text-[var(--ink-1)]">
                          {item.title}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-3)]">
                          {item.hint}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {checkedRulerIds.length > 0 && (
            <div
              aria-live="polite"
              className="mt-4 rounded-2xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] p-4 sm:p-5"
            >
              <p className="text-sm leading-relaxed font-semibold text-[var(--sig-warm-text)] sm:text-[15px]">
                你刚刚亲手勾出了 {checkedRulerIds.length} 条只属于你自己的坐标。
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                请记住这份清单：以后再遇到一份让你喘不过气的工作，对照你选下的这些底线问自己一句——如果一个环境长期践踏你在乎的东西，哪怕它在别人口中再光鲜，它对你而言就是“不合适”。你完全有底气转身离开，去寻找配得上你的土壤。
              </p>
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => switchTab('support', true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] px-4 py-2 text-xs font-bold text-[var(--sig-warm-text)] transition hover:bg-[var(--sig-warm-bg-soft)] active:scale-[0.98] sm:text-sm"
            >
              <span>底线立稳了？顺手算算现实退路与防身盾牌</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* ================= 分页 4：退路与盾牌 ================= */}
      {activeTab === 'support' && (
        <section
          id="warmth-panel-support"
          role="tabpanel"
          aria-labelledby="warmth-tab-support"
          className="mt-6 space-y-6"
        >
          <div>
            <span className="text-xs font-bold tracking-wider text-[var(--sig-warm-text)]">
              现实退路与防身盾牌
            </span>
            <h2 className="font-serif-cn mt-0.5 text-xl font-bold text-[var(--ink-1)] sm:text-2xl">
              不灌空话：真正能拉自己一把的实在事
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
              人之所以被烂环境吓住，往往是因为脑子里只有一句模糊的“离开这里就完了”。把退路算清、把脚踩回真实世界，你就不再任人拿捏。
            </p>
          </div>

          {/* A. 纯本地「最坏退路账」盘点卡 */}
          <div className="rounded-3xl border border-[var(--sig-warm-border)] bg-[var(--surface-card)] p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--sig-warm-icon-bg)] text-[var(--sig-warm-icon-on)]">
                  <Calculator className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[var(--ink-1)]">
                    算一笔「最坏退路账」（纯本机计算，绝不上传）
                  </h3>
                  <p className="text-xs text-[var(--ink-3)]">
                    把模糊的“天塌感”变成具体数字，支持快捷点选
                  </p>
                </div>
              </div>
              {(backupPlan.savings ||
                backupPlan.monthlyCost ||
                backupPlan.selectedOptions.length > 0) && (
                <button
                  type="button"
                  onClick={() =>
                    setBackupPlan({
                      savings: '',
                      monthlyCost: '',
                      selectedOptions: [],
                    })
                  }
                  className="inline-flex min-h-[40px] items-center rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--ink-3)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--sig-warm-text)]"
                >
                  清空重填
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] p-3.5">
                <label
                  htmlFor="warmth-savings-input"
                  className="block text-xs font-semibold text-[var(--ink-2)]"
                >
                  手头可动用的存款 / 备用金（元）
                </label>
                <input
                  id="warmth-savings-input"
                  type="number"
                  min={0}
                  inputMode="decimal"
                  placeholder="例如：30000"
                  value={backupPlan.savings}
                  onChange={(e) =>
                    setBackupPlan((prev) => ({
                      ...prev,
                      savings: e.target.value,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-base font-semibold text-[var(--ink-1)] focus:border-[var(--sig-warm)] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SAVINGS_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() =>
                        setBackupPlan((prev) => ({ ...prev, savings: p.value }))
                      }
                      className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition active:scale-[0.98] ${
                        backupPlan.savings === p.value
                          ? 'border-[var(--sig-warm)] bg-[var(--sig-warm-bg-soft)] text-[var(--sig-warm-text)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-2)] hover:border-[var(--sig-warm-border)]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] p-3.5">
                <label
                  htmlFor="warmth-cost-input"
                  className="block text-xs font-semibold text-[var(--ink-2)]"
                >
                  每月最低基本房租 + 吃饭开销（元）
                </label>
                <input
                  id="warmth-cost-input"
                  type="number"
                  min={0}
                  inputMode="decimal"
                  placeholder="例如：4000"
                  value={backupPlan.monthlyCost}
                  onChange={(e) =>
                    setBackupPlan((prev) => ({
                      ...prev,
                      monthlyCost: e.target.value,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-base font-semibold text-[var(--ink-1)] focus:border-[var(--sig-warm)] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {MONTHLY_COST_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() =>
                        setBackupPlan((prev) => ({
                          ...prev,
                          monthlyCost: p.value,
                        }))
                      }
                      className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition active:scale-[0.98] ${
                        backupPlan.monthlyCost === p.value
                          ? 'border-[var(--sig-warm)] bg-[var(--sig-warm-bg-soft)] text-[var(--sig-warm-text)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-2)] hover:border-[var(--sig-warm-border)]'
                      }`}
                    >
                      {p.label} 元
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {backupValidation.error && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--sig-warn-text)]"
              >
                {backupValidation.error}
              </p>
            )}

            {backupValidation.months !== null && (
              <div
                aria-live="polite"
                className="mt-3.5 rounded-2xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] px-4 py-3.5"
              >
                <p className="text-sm leading-relaxed font-bold text-[var(--sig-warm-text)] sm:text-[15px]">
                  就算明天什么都不干，你的备用金也够稳稳撑住约{' '}
                  <span className="font-mono text-lg">
                    {backupValidation.months}
                  </span>{' '}
                  个月。
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                  {backupValidation.months >= 3
                    ? '你手里已经有扎实的缓冲时间，完全不必为了保住一份消耗你的工作委曲求全。'
                    : '如果目前现金缓冲还不厚，完全可以先“心理抽离 + 降耗上班 + 悄悄看下家”，同时攒够 2~3 个月安全垫再体面转身——慢慢来，不打无准备之仗。'}
                </p>
              </div>
            )}

            {/* 我的现实 Plan B 勾选 */}
            <div className="mt-4">
              <div className="text-xs font-bold text-[var(--ink-3)]">
                勾选你手里真实可用的现实退路（哪怕只勾 1 条，你也绝不是无路可走）：
              </div>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {BACKUP_PLAN_OPTIONS.map((opt) => {
                  const checked = backupPlan.selectedOptions.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleBackupOption(opt.id)}
                      aria-pressed={checked}
                      className={`flex min-h-[52px] items-start gap-2.5 rounded-xl border p-3 text-left transition active:scale-[0.99] ${
                        checked
                          ? 'border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-page)] hover:border-[var(--sig-warm-border)]'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sig-warm-text)]" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-3)]" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs leading-snug font-bold text-[var(--ink-1)] sm:text-sm">
                          {opt.label}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-3)]">
                          {opt.detail}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* B. 真正管用的 4 件实在事（2×2 对称并列，去掉虚假线性序号） */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            {GROUNDING_ACTIONS.map((act) => (
              <div
                key={act.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--sig-warm-border)] bg-[var(--surface-card)] p-4 shadow-2xs sm:p-5"
              >
                <div>
                  <span className="inline-block rounded-full bg-[var(--sig-warm-bg-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--sig-warm-text)]">
                    {act.tag}
                  </span>
                  <h3 className="mt-2.5 text-[15px] leading-snug font-bold text-[var(--ink-1)] sm:text-base">
                    {act.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-2)] sm:text-[13.5px]">
                    {act.detail}
                  </p>
                </div>
                <p className="mt-3.5 rounded-xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] px-3 py-2.5 text-xs leading-relaxed font-medium text-[var(--ink-1)]">
                  {act.tip}
                </p>
              </div>
            ))}
          </div>

          {/* C. 温和衔接到「理直」劳动法律工具箱 */}
          <div className="rounded-3xl border border-[var(--accent-border)] bg-[var(--surface-card)] p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-tint)] px-3 py-1 text-xs font-bold text-[var(--accent-text)]">
                <Scale className="h-3.5 w-3.5" />
                把情绪还给生活 · 把不公交给法律
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sig-safe-text)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                先保人 · 别冲动签自愿离职 · 安静留痕
              </span>
            </div>

            <h3 className="font-serif-cn mt-3 text-lg font-bold text-[var(--ink-1)] sm:text-xl">
              如果你正在遭遇试用期冷暴力、打压逼退或违法辞退，理直的实操工具随时接住你
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
              委屈可以慢慢消化，但属于你的法定赔偿和工作尊严不要白白拱手让人。点进下面任意一个场景，里面都准备好了「先温和留痕、再亮法条施压」的两阶段话术与精算工具：
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {WORKPLACE_BRIDGES.map((bridge) => {
                const sc = scenarioById.get(bridge.scenarioId);
                if (!sc) return null;
                return (
                  <button
                    key={bridge.scenarioId}
                    type="button"
                    onClick={() => onSelectScenario(sc)}
                    className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] p-4 text-left transition hover:border-[var(--accent-border)] hover:bg-[var(--surface-card)] hover:shadow-2xs active:scale-[0.99]"
                  >
                    <div>
                      <span className="inline-block rounded-md bg-[var(--accent-tint)] px-2 py-0.5 text-xs font-bold text-[var(--accent-text)]">
                        {bridge.badge}
                      </span>
                      <div className="mt-2 text-sm font-bold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] sm:text-[15px]">
                        {bridge.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                        {bridge.desc}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs font-semibold text-[var(--accent-text)]">
                      <span>打开维权急救工作台</span>
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* D. 底部克制的大实话兜底附注 */}
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-3.5 text-xs leading-relaxed text-[var(--ink-2)] sm:px-5">
            <span className="font-bold text-[var(--ink-1)]">
              {HOTLINE_HONEST_FOOTNOTE.title}：
            </span>
            {HOTLINE_HONEST_FOOTNOTE.text}
            <span className="ml-2 inline-flex flex-wrap gap-3">
              <a
                href="tel:12356"
                className="inline-flex min-h-[32px] items-center font-mono font-bold text-[var(--sig-warm-text)] underline underline-offset-2"
              >
                拨打 12356
              </a>
              <a
                href="tel:12355"
                className="inline-flex min-h-[32px] items-center font-mono font-bold text-[var(--sig-warm-text)] underline underline-offset-2"
              >
                拨打 12355
              </a>
            </span>
          </div>
        </section>
      )}

      {/* 暖心高清长图弹窗 */}
      {posterUrl && (
        <PosterModal
          dataUrl={posterUrl}
          title={`暖心卡片 · ${activeCard.tag}`}
          fileName={posterFileName}
          theme="warm"
          shareText={`送给此刻辛苦的你：${activeCard.posterQuote}`}
          onClose={() => setPosterUrl(null)}
        />
      )}
    </div>
  );
}
