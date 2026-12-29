import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronRight,
  Code2,
  ExternalLink,
  Globe,
  Home,
  Landmark,
  Layers,
  Lock,
  Phone,
  Plane,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  buildCorrectionIssueUrl,
  LICENSE_URL,
  REPO_URL,
} from './config/repo';
import { knowledge } from './data/knowledge';
import { WARMTH_SEARCH_KEYWORDS } from './data/warmthData';
import { searchKnowledge } from './engine/searchEngine';
import type { Scenario } from './types/knowledge';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LawCard } from './components/LawCard';
import { WorkbenchSkeleton } from './components/WorkbenchSkeleton';

const AntiFraudHub = lazy(() =>
  import('./components/AntiFraudHub').then((m) => ({ default: m.AntiFraudHub })),
);
const AntiFraudWorkbench = lazy(() =>
  import('./components/AntiFraudWorkbench').then((m) => ({
    default: m.AntiFraudWorkbench,
  })),
);
const HotlineModal = lazy(() =>
  import('./components/HotlineModal').then((m) => ({ default: m.HotlineModal })),
);
const LawLibraryModal = lazy(() =>
  import('./components/LawLibraryModal').then((m) => ({
    default: m.LawLibraryModal,
  })),
);
const ScenarioWorkbench = lazy(() =>
  import('./components/ScenarioWorkbench').then((m) => ({
    default: m.ScenarioWorkbench,
  })),
);
const WarmthHub = lazy(() =>
  import('./components/WarmthHub').then((m) => ({ default: m.WarmthHub })),
);

const EXAMPLE_QUERIES: Array<{
  text: string;
  isAntiFraud?: boolean;
  isWarmth?: boolean;
}> = [
  { text: '父母被骗养老钱劝不住怎么办', isAntiFraud: true },
  { text: '百万保障扣费开屏幕共享手机黑屏', isAntiFraud: true },
  { text: '刷单邮寄黄金怎么紧急止付', isAntiFraud: true },
  { text: '被公司打压低绩效开始怀疑自己怎么办', isWarmth: true },
  { text: '孩子领免费游戏皮肤被恐吓扫码', isAntiFraud: true },
  { text: 'AI换脸视频借钱或假退改签', isAntiFraud: true },
  { text: '高薪兼职借银行卡过账会犯帮信罪吗', isAntiFraud: true },
  { text: '试用期快满被口头辞退或塞PIP' },
  { text: '银行无故冻卡日限额500取款刁难' },
  { text: '物业拒盖新能源充电桩施工证明' },
  { text: '熟人微信转账借钱没写借条不还' },
];

const DOMAIN_HINTS: Record<string, string> = {
  labor: '辞退 2N · 欠薪 · 社保 · 竞业',
  insurance: '交强险 · 统筹 · 健康告知 · 自动扣费',
  consumer: '私域割老人 · 闲鱼 · 充电宝 · 4S定金',
  rent: '押金 · 甲醛 · 充电桩 · 漏水 · 精装',
  finance: '冻卡 · 借钱无借条 · 征信24% · 老赖',
  'cyber-public': '辱骂 · 造谣AI盗图 · 开盒 · 财物损毁 · 控烟',
  travel: '航班延误 · 机酒退改 · 跟团购物 · 网约车',
  digital: '8元套餐 · 携号转网 · 宽带局停 · 快递保价',
  antifraud:
    '父母长辈被骗急救 · 刷单邮寄黄金 · 百万保障屏幕共享 · AI换脸 · 假网贷校园贷 · 游戏皮肤 · 帮信罪 · 反二次诈骗',
};

function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  switch (icon) {
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Plane':
      return <Plane className={className} />;
    default:
      return <Scale className={className} />;
  }
}

function resolveScenarioFromHash(): Scenario | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.startsWith('#scenario=')) return null;
  const rawId = decodeURIComponent(hash.slice('#scenario='.length));
  return knowledge.scenarios.find((s) => s.id === rawId) ?? null;
}

function resolveAntiFraudHubFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#antifraud';
}

function resolveWarmthHubFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#warmth';
}

const ANTIFRAUD_LARGE_TEXT_KEY = 'lizhi:antifraudLargeText';

export function App() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('labor');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(() =>
    resolveScenarioFromHash(),
  );
  const [showAntiFraudHub, setShowAntiFraudHub] = useState<boolean>(() =>
    resolveAntiFraudHubFromHash(),
  );
  const [showWarmthHub, setShowWarmthHub] = useState<boolean>(() =>
    resolveWarmthHubFromHash(),
  );
  const [antiFraudLargeText, setAntiFraudLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ANTIFRAUD_LARGE_TEXT_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showLawLibrary, setShowLawLibrary] = useState(false);
  const [showHotlines, setShowHotlines] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const toggleAntiFraudLargeText = useCallback(() => {
    setAntiFraudLargeText((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(ANTIFRAUD_LARGE_TEXT_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const openScenario = useCallback((sc: Scenario) => {
    setShowAntiFraudHub(false);
    setShowWarmthHub(false);
    setActiveScenario(sc);
    const nextHash = `#scenario=${encodeURIComponent(sc.id)}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAntiFraudHub = useCallback(() => {
    setActiveScenario(null);
    setShowWarmthHub(false);
    setShowAntiFraudHub(true);
    if (window.location.hash !== '#antifraud') {
      window.history.pushState(null, '', '#antifraud');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openWarmthHub = useCallback(() => {
    setActiveScenario(null);
    setShowAntiFraudHub(false);
    setShowWarmthHub(true);
    if (window.location.hash !== '#warmth') {
      window.history.pushState(null, '', '#warmth');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeScenario = useCallback(() => {
    setActiveScenario(null);
    setShowAntiFraudHub(false);
    setShowWarmthHub(false);
    if (window.location.hash) {
      window.history.pushState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // React 真正完成首屏 DOM 提交后再清理内联骨架样式与深链接标记，杜绝卸载瞬间无样式闪烁
  useEffect(() => {
    document.getElementById('lz-boot-style')?.remove();
    delete document.documentElement.dataset.lzMode;
  }, []);

  // 根据当前视图动态同步浏览器标签页标题，方便书签收藏与分享核对
  useEffect(() => {
    if (activeScenario) {
      document.title = `${activeScenario.shortTitle} — 理直 LiZhi`;
    } else if (showAntiFraudHub) {
      document.title = '全民反诈与防骗急救 (96110) — 理直 LiZhi';
    } else if (showWarmthHub) {
      document.title = '慢一点，你没有错 — 理直 LiZhi';
    } else {
      document.title = '理直 LiZhi — 普通人的开源法律武器库';
    }
  }, [activeScenario, showAntiFraudHub, showWarmthHub]);

  // 同时监听 popstate 与 hashchange，确保 pushState 下浏览器前进/后退与手机左滑返回 100% 同步
  useEffect(() => {
    const syncFromLocation = () => {
      setActiveScenario(resolveScenarioFromHash());
      setShowAntiFraudHub(resolveAntiFraudHubFromHash());
      setShowWarmthHub(resolveWarmthHubFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  // 桌面端 Cmd+K / Ctrl+K 快捷聚焦搜索框
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeScenario || showAntiFraudHub || showWarmthHub) {
          closeScenario();
        }
        setShowHotlines(false);
        setShowLawLibrary(false);
        setTimeout(() => searchInputRef.current?.focus(), 40);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScenario, showAntiFraudHub, showWarmthHub, closeScenario]);

  const antiFraudScenarios = useMemo(
    () => knowledge.scenarios.filter((s) => s.category === 'antifraud'),
    [],
  );

  const searchResult = useMemo(
    () => searchKnowledge(knowledge, query),
    [query],
  );

  const matchesWarmthQuery = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return false;
    return WARMTH_SEARCH_KEYWORDS.some((kw) => q.includes(kw));
  }, [query]);

  // 按普适度排序：独立「反诈与防骗」公益通栏大板块置顶 + 8 大民事维权领域 2x4 / 4x2 对称排布
  const orderedCategories = useMemo(() => {
    const order = [
      'antifraud',
      'labor',
      'insurance',
      'consumer',
      'rent',
      'finance',
      'cyber-public',
      'travel',
      'digital',
    ];
    return [...knowledge.categories].sort(
      (a, b) => order.indexOf(a.id) - order.indexOf(b.id),
    );
  }, []);

  const currentCategoryObj = useMemo(
    () => knowledge.categories.find((c) => c.id === selectedCategory) ?? null,
    [selectedCategory],
  );

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedSubCategory('all');
  };

  const groupedScenarios = useMemo(() => {
    const base =
      selectedCategory === 'all'
        ? knowledge.scenarios
        : knowledge.scenarios.filter((s) => s.category === selectedCategory);

    const filtered =
      selectedSubCategory === 'all'
        ? base
        : base.filter((s) => s.subCategory === selectedSubCategory);

    if (
      currentCategoryObj &&
      (currentCategoryObj.subCategories?.length ?? 0) > 0
    ) {
      const groups: Array<{
        id: string;
        title: string;
        description: string;
        scenarios: Scenario[];
      }> = [];

      for (const sub of currentCategoryObj.subCategories ?? []) {
        const items = filtered.filter((s) => s.subCategory === sub.id);
        if (items.length > 0) {
          groups.push({
            id: sub.id,
            title: sub.name,
            description: sub.description,
            scenarios: items,
          });
        }
      }
      return groups;
    }

    return [
      {
        id: 'all',
        title: '全部已收录维权场景',
        description: `共覆盖 ${knowledge.categories.length} 大领域、${knowledge.scenarios.length} 个垂直细分场景`,
        scenarios: filtered,
      },
    ];
  }, [selectedCategory, selectedSubCategory, currentCategoryObj]);

  const isSearching = query.trim().length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-page)] text-[var(--ink-1)]">
      {/* 顶部功能栏：半透明毛玻璃仅用于导航功能层 */}
      <header className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface-glass)] pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 sm:py-3">
          <button
            type="button"
            onClick={() => {
              closeScenario();
              setQuery('');
            }}
            className="flex min-h-[40px] min-w-0 shrink-0 items-center gap-2.5 rounded-xl text-left transition active:scale-[0.98]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-xs sm:h-9 sm:w-9">
              <Scale className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif-cn text-lg font-bold tracking-tight text-[var(--ink-1)] sm:text-xl">
                  理直
                </span>
                <span className="hidden text-xs font-semibold tracking-wider text-[var(--ink-3)] sm:inline">
                  LiZhi
                </span>
              </div>
              <p className="hidden text-xs text-[var(--ink-3)] sm:block">
                免费开源 · 本地运行的普通人法律武器库
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <span className="hidden items-center gap-1 rounded-full border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] px-2.5 py-1 text-xs font-medium text-[var(--sig-safe-text)] md:inline-flex">
              <Lock className="h-3 w-3" />
              纯前端本地 · 零隐私上传
            </span>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="查看 GitHub 开源源码仓库"
              title="查看 GitHub 开源源码（AGPL-3.0）"
              className="hidden min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] active:scale-[0.98] sm:inline-flex"
            >
              <Code2 className="h-3.5 w-3.5 shrink-0" />
              <span>开源源码</span>
            </a>
            <button
              type="button"
              onClick={() => setShowHotlines(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-text)] transition hover:bg-[var(--accent)] hover:text-white active:scale-[0.98] sm:min-h-[36px] sm:px-3.5"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">热线</span>
              <span className="hidden sm:inline">官方热线速查</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLawLibrary(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-1)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] active:scale-[0.98] sm:min-h-[36px] sm:px-3.5"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">法条({knowledge.articles.length})</span>
              <span className="hidden sm:inline">
                法条武器库 ({knowledge.articles.length})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1">
        <ErrorBoundary onReset={closeScenario}>
          {activeScenario ? (
            <Suspense
              fallback={
                <WorkbenchSkeleton
                  variant={
                    activeScenario.category === 'antifraud'
                      ? 'antifraud'
                      : 'scenario'
                  }
                />
              }
            >
              {activeScenario.category === 'antifraud' ? (
                <AntiFraudWorkbench
                  key={activeScenario.id}
                  bundle={knowledge}
                  scenario={activeScenario}
                  largeText={antiFraudLargeText}
                  onToggleLargeText={toggleAntiFraudLargeText}
                  onBackToHub={openAntiFraudHub}
                  onBackHome={closeScenario}
                />
              ) : (
                <ScenarioWorkbench
                  key={activeScenario.id}
                  bundle={knowledge}
                  scenario={activeScenario}
                  onBack={closeScenario}
                />
              )}
            </Suspense>
          ) : showAntiFraudHub ? (
            <Suspense fallback={<WorkbenchSkeleton variant="antifraud" />}>
              <AntiFraudHub
                scenarios={antiFraudScenarios}
                largeText={antiFraudLargeText}
                onToggleLargeText={toggleAntiFraudLargeText}
                onSelectScenario={openScenario}
                onBackHome={closeScenario}
              />
            </Suspense>
          ) : showWarmthHub ? (
            <Suspense fallback={<WorkbenchSkeleton variant="warmth" />}>
              <WarmthHub
                scenarios={knowledge.scenarios}
                onSelectScenario={openScenario}
                onBackHome={closeScenario}
              />
            </Suspense>
          ) : (
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-11">
            {/* Hero + 大白话搜索框 */}
            <section className="mx-auto max-w-3xl text-center">
              <h1 className="font-serif-cn text-[26px] leading-tight font-bold tracking-tight text-[var(--ink-1)] sm:text-4xl">
                遇到不公，先看哪条法律能护你
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-2)] sm:mt-3 sm:text-base">
                用大白话直接搜你的委屈——纯本地秒查首步急救保障、现场对峙话术、金额精算与规范文书。
              </p>

              {/* 搜索输入（16px 防止 iOS 自动放大，支持 Cmd/Ctrl+K） */}
              <div className="relative mt-5 sm:mt-7">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[var(--ink-3)]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="用大白话搜索你遇到的维权问题"
                  placeholder="直接用大白话说，如：父母被骗、屏幕共享黑屏、邮寄黄金、提灯定损、被冻卡..."
                  className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)] py-3.5 pr-12 pl-11 text-base text-[var(--ink-1)] shadow-xs transition placeholder:text-sm placeholder:text-[var(--ink-3)] focus:border-[var(--accent-text)] focus:outline-none sm:py-4 sm:pr-16 sm:pl-12 sm:placeholder:text-[15px]"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="清空搜索"
                    className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-3)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-1)] active:scale-95"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink-3)] sm:inline-block">
                    ⌘K
                  </kbd>
                )}
              </div>

              {/* 示例委屈：手机端横滑，桌面端居中折行 */}
              <div className="no-scrollbar -mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-3.5 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
                <span className="shrink-0 text-xs font-medium text-[var(--ink-3)]">
                  试试搜：
                </span>
                {EXAMPLE_QUERIES.map((example) => (
                  <button
                    key={example.text}
                    type="button"
                    onClick={() => setQuery(example.text)}
                    className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition active:scale-[0.98] ${
                      example.isAntiFraud
                        ? 'border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)] text-[var(--sig-danger-text)] hover:border-[var(--sig-danger)] hover:bg-[var(--sig-danger)] hover:text-white'
                        : example.isWarmth
                          ? 'border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] text-[var(--sig-warm-text)] hover:border-[var(--sig-warm)] hover:bg-[var(--sig-warm)] hover:text-[var(--sig-warm-on)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent-text)]'
                    }`}
                  >
                    {example.isAntiFraud && (
                      <span className="mr-1 font-bold">反诈 ·</span>
                    )}
                    {example.isWarmth && (
                      <span className="mr-1 font-bold">暖心 ·</span>
                    )}
                    {example.text}
                  </button>
                ))}
              </div>
            </section>

            {/* ---------------- 搜索结果视图 ---------------- */}
            {isSearching ? (
              <section className="mx-auto mt-8 max-w-4xl space-y-6 sm:mt-10">
                {matchesWarmthQuery && (
                  <button
                    type="button"
                    onClick={openWarmthHub}
                    className="flex w-full flex-col justify-between gap-3 rounded-2xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] p-4 text-left shadow-2xs transition hover:shadow-sm active:scale-[0.99] sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="flex items-start gap-3 sm:items-center">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sig-warm-icon-bg)] text-[var(--sig-warm-icon-on)]">
                        <Sun className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-[var(--ink-1)]">
                            慢一点，你没有错 · 给陷入评价内耗的你
                          </span>
                          <span className="rounded-full bg-[var(--sig-warm-bg-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sig-warm-text)]">
                            温暖专题
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
                          先歇一口气：这里有站在你这边的暖心宽慰、职场打压话术翻译机、找回自己的尺子，以及帮你卸掉恐慌的「最坏退路盘点」。
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[var(--sig-warm)] px-3.5 py-2 text-xs font-extrabold text-[var(--sig-warm-on)]">
                      先去歇口气
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </button>
                )}

                {searchResult.detectedMultiPoints && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-4 py-3 text-sm text-[var(--accent-text)]">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>检测到复合维权点：</strong>
                      识别出{' '}
                      <strong>
                        {searchResult.scenarios.length} 个可同时主张的维权场景
                      </strong>
                      ，建议逐一核对并叠加法定诉求。
                    </span>
                  </div>
                )}

                {searchResult.scenarios.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-xs font-bold tracking-wider text-[var(--ink-3)] uppercase">
                      匹配的垂直维权急救箱（{searchResult.scenarios.length}）
                    </h2>
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      {searchResult.scenarios.map(
                        ({ scenario, matchedSignals }) => (
                          <button
                            key={scenario.id}
                            type="button"
                            onClick={() => openScenario(scenario)}
                            className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-left shadow-xs transition hover:border-[var(--accent-border)] hover:shadow-sm active:scale-[0.99] sm:p-5"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {matchedSignals.map((sig) => (
                                  <span
                                    key={sig}
                                    className="rounded-md bg-[var(--sig-safe-bg)] px-2 py-0.5 text-xs font-medium text-[var(--sig-safe-text)]"
                                  >
                                    命中：{sig}
                                  </span>
                                ))}
                              </div>
                              <h3 className="mt-2.5 text-base leading-snug font-bold text-[var(--ink-1)] group-hover:text-[var(--accent-text)]">
                                {scenario.title}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                                {scenario.summary}
                              </p>
                            </div>
                            <div
                              className={`mt-3.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold ${
                                scenario.category === 'antifraud'
                                  ? 'text-[var(--sig-danger-text)]'
                                  : 'text-[var(--accent-text)]'
                              }`}
                            >
                              <span>
                                {scenario.category === 'antifraud'
                                  ? '反诈专属专题 · 会识别 · 懂急救 · 全套直拨电话'
                                  : `${scenario.firstActions.length} 步保障 · ${scenario.confrontationScripts.length} 条话术 · ${scenario.lawRefs.length} 条法条`}
                              </span>
                              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                            </div>
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                )}

                {searchResult.articles.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-xs font-bold tracking-wider text-[var(--ink-3)] uppercase">
                      对应法律武器（{searchResult.articles.length}）
                    </h2>
                    <div className="space-y-3">
                      {searchResult.articles.map(({ article }) => (
                        <LawCard key={article.id} article={article} />
                      ))}
                    </div>
                  </div>
                )}

                {searchResult.cases.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-xs font-bold tracking-wider text-[var(--ink-3)] uppercase">
                      相关真实裁判参考（{searchResult.cases.length}）
                    </h2>
                    <div className="space-y-3">
                      {searchResult.cases.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
                        >
                          <h3 className="text-sm font-bold text-[var(--ink-1)]">
                            {c.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                            {c.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {searchResult.scenarios.length === 0 &&
                  searchResult.articles.length === 0 &&
                  !matchesWarmthQuery && (
                    <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center">
                      <p className="text-base font-semibold text-[var(--ink-1)]">
                        暂未匹配到「{query}」
                      </p>
                      <p className="mt-2 text-sm text-[var(--ink-2)]">
                        可清空搜索按 {knowledge.categories.length} 大领域浏览全部 {knowledge.scenarios.length} 个垂直场景，或在开源仓库提 Issue 补充新词典。
                      </p>
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="mt-4 min-h-[40px] rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
                      >
                        浏览全部垂直专题
                      </button>
                    </div>
                  )}
              </section>
            ) : (
              /* ---------------- 九大领域全景入口 + 渐进展开场景 ---------------- */
              <section className="mt-7 sm:mt-10">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-serif-cn text-lg font-bold text-[var(--ink-1)] sm:text-xl">
                      按领域查找急救箱
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--ink-3)] sm:text-sm">
                      已收录 {knowledge.categories.length} 大领域 ·{' '}
                      {knowledge.scenarios.length} 个常见维权与防骗场景
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('all')}
                    className={`min-h-[34px] shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition active:scale-[0.98] ${
                      selectedCategory === 'all'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--accent-text)] hover:bg-[var(--accent-tint)]'
                    }`}
                  >
                    查看全部 ({knowledge.scenarios.length})
                  </button>
                </div>

                {/* 9 大领域全景入口：反诈与暖心双独立通栏置顶 + 8 大维权领域 2x4（移动/平板）/ 4x2（桌面）完全对称 */}
                <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                  {orderedCategories.map((cat) => {
                    const count = knowledge.scenarios.filter(
                      (s) => s.category === cat.id,
                    ).length;
                    const active = selectedCategory === cat.id;
                    const isAntiFraud = cat.id === 'antifraud';

                    if (isAntiFraud) {
                      return (
                        <div
                          key={cat.id}
                          className="col-span-2 space-y-2.5 sm:space-y-3 lg:col-span-4"
                        >
                          <button
                            type="button"
                            onClick={openAntiFraudHub}
                            className="flex w-full flex-col justify-between gap-2.5 rounded-2xl border border-[var(--sig-danger-border)] border-l-4 border-l-[var(--sig-danger)] bg-[var(--sig-danger-bg)] p-4 text-left shadow-2xs transition hover:shadow-sm active:scale-[0.99] sm:flex-row sm:items-center sm:px-5 sm:py-4"
                          >
                            <div className="flex items-start gap-3 sm:items-center">
                              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sig-danger)] text-white sm:mt-0 sm:h-11 sm:w-11">
                                <CategoryIcon icon={cat.icon} className="h-5 w-5" />
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-base font-extrabold text-[var(--ink-1)] sm:text-lg">
                                    {cat.name}
                                  </span>
                                  <span className="rounded-full border border-[var(--sig-danger-border)] bg-[var(--surface-card)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sig-danger-text)]">
                                    独立专题 · 大白话防骗参考 · 大字模式
                                  </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
                                  常见骗局对照自查 · 紧急止付步骤 · 银行/快递/运营商官方直拨电话 · {count} 类高发骗局白话整理
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center justify-between gap-1.5 rounded-xl bg-[var(--sig-danger)] px-3.5 py-2 text-xs font-extrabold text-white sm:justify-center">
                              <span>进入反诈专属专题</span>
                              <ChevronRight className="h-4 w-4" />
                            </div>
                          </button>

                          {/* 紧贴反诈下方：林间鼠尾草色独立专题（无左侧警报竖条，低饱和松弛呼吸感，与反诈红及法典蓝彻底拉开） */}
                          <button
                            type="button"
                            onClick={openWarmthHub}
                            className="flex w-full flex-col justify-between gap-2.5 rounded-2xl border border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] p-4 text-left shadow-2xs transition hover:border-[var(--sig-warm)] hover:shadow-sm active:scale-[0.99] sm:flex-row sm:items-center sm:px-5 sm:py-4"
                          >
                            <div className="flex items-start gap-3 sm:items-center">
                              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sig-warm-icon-bg)] text-[var(--sig-warm-icon-on)] sm:mt-0 sm:h-11 sm:w-11">
                                <Sun className="h-5 w-5" />
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-base font-extrabold text-[var(--ink-1)] sm:text-lg">
                                    慢一点，你没有错
                                  </span>
                                  <span className="rounded-full bg-[var(--sig-warm-bg-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sig-warm-text)]">
                                    温暖专题 · 走出评价内耗 · 心理托底
                                  </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
                                  给在单一评价体系与职场打压中泄气的你：暖心宽慰 · 话术祛魅 · 打破茧房与孤立 · 找回自己的尺子与退路
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center justify-between gap-1.5 rounded-xl bg-[var(--sig-warm)] px-3.5 py-2 text-xs font-extrabold text-[var(--sig-warm-on)] shadow-2xs sm:justify-center">
                              <span>先来歇口气</span>
                              <ChevronRight className="h-4 w-4" />
                            </div>
                          </button>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition active:scale-[0.98] sm:p-4 ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] ring-1 ring-[var(--accent-border)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                              active
                                ? 'bg-[var(--accent)] text-white'
                                : 'bg-[var(--surface-subtle)] text-[var(--accent-text)]'
                            }`}
                          >
                            <CategoryIcon icon={cat.icon} className="h-4 w-4" />
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              active
                                ? 'text-[var(--accent-text)]'
                                : 'text-[var(--ink-3)]'
                            }`}
                          >
                            {count} 个场景
                          </span>
                        </div>
                        <span className="mt-2.5 text-sm font-bold text-[var(--ink-1)] sm:text-[15px]">
                          {cat.name}
                        </span>
                        <span className="mt-1 line-clamp-1 text-xs text-[var(--ink-3)]">
                          {DOMAIN_HINTS[cat.id] ?? cat.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 二级垂直子赛道筛选区：窄屏全可见折行排布，绝不藏在横向滚动条后 */}
                {currentCategoryObj &&
                  (currentCategoryObj.subCategories?.length ?? 0) > 1 && (
                    <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 sm:px-4 sm:py-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-3)]">
                          <Layers className="h-3.5 w-3.5" />
                          按细分赛道筛选
                        </span>
                        {selectedSubCategory !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setSelectedSubCategory('all')}
                            className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
                          >
                            显示全部
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSubCategory('all')}
                          aria-pressed={selectedSubCategory === 'all'}
                          className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition active:scale-[0.98] ${
                            selectedSubCategory === 'all'
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-2xs'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--ink-1)]'
                          }`}
                        >
                          全部
                        </button>
                        {currentCategoryObj.subCategories?.map((sub) => {
                          const subActive = selectedSubCategory === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => setSelectedSubCategory(sub.id)}
                              aria-pressed={subActive}
                              className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-left text-xs leading-snug font-semibold transition active:scale-[0.98] ${
                                subActive
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-2xs'
                                  : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--ink-1)]'
                              }`}
                            >
                              {sub.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* 分组卡片列表（克制精简，砍掉重复冗余底栏） */}
                <div className="mt-6 space-y-6 sm:space-y-8">
                  {groupedScenarios.map((group) => (
                    <div key={group.id}>
                      <div className="mb-3 flex flex-col gap-1 border-b border-[var(--border-subtle)] pb-2 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-2">
                        <h3 className="text-[15px] font-bold text-[var(--ink-1)] sm:text-base">
                          {group.title}
                        </h3>
                        <span className="text-xs leading-relaxed text-[var(--ink-3)]">
                          {group.description}
                        </span>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                        {group.scenarios.map((sc) => (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => openScenario(sc)}
                            className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-left shadow-2xs transition hover:border-[var(--accent-border)] hover:shadow-sm active:scale-[0.99] sm:p-5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex shrink-0 items-center rounded-md bg-[var(--accent-tint)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-text)]">
                                  {sc.shortTitle}
                                </span>
                                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]" />
                              </div>
                              <h4 className="mt-2.5 text-[15px] leading-snug font-bold text-[var(--ink-1)] group-hover:text-[var(--accent-text)]">
                                {sc.title}
                              </h4>
                              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                                {sc.summary}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center gap-2 text-xs font-medium text-[var(--ink-3)]">
                              <span>{sc.firstActions.length} 步保障</span>
                              <span aria-hidden="true">·</span>
                              <span>{sc.confrontationScripts.length} 条话术</span>
                              <span aria-hidden="true">·</span>
                              <span>{sc.lawRefs.length} 条法条</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
        </ErrorBoundary>
      </main>

      {/* 底部免责与开源合规信息（留足 Safe Area 底部空间，提供显式 AGPL-3.0 源码与纠错入口） */}
      <footer className="no-print mt-12 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-5xl px-4 py-6 text-xs leading-relaxed text-[var(--ink-2)] sm:px-6">
          <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <strong className="text-[var(--ink-1)]">理直 (LiZhi)</strong>
              <span aria-hidden="true">·</span>
              <a
                href={LICENSE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-mono font-semibold text-[var(--accent-text)] hover:underline"
              >
                AGPL-3.0 开源协议
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] hover:underline"
              >
                GitHub 源码仓库（可核验零隐私上传）
                <ExternalLink className="h-3 w-3" />
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={buildCorrectionIssueUrl()}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[var(--ink-1)] hover:text-[var(--accent-text)] hover:underline"
              >
                发现法条修订/口径偏差？提 Issue 纠错
              </a>
            </div>
            <div className="text-[var(--ink-3)]">
              反诈预警：96110 · 报警止付：110 · 公共法律服务：12348 · 金融监管：12378
            </div>
          </div>
          <p className="mt-2 text-xs text-[var(--ink-3)]">
            免责声明：本开源工具纯前端本地运行、绝不收集个人数据；仅提供公开法律条文检索、维权流程整理与文书排版辅助，不构成《律师法》意义上的执业法律服务或正式法律意见。各地司法裁审口径可能存在差异，重大或复杂争议请及时咨询专业执业律师。
          </p>
        </div>
      </footer>

      {showLawLibrary && (
        <ErrorBoundary onReset={() => setShowLawLibrary(false)}>
          <Suspense fallback={null}>
            <LawLibraryModal
              bundle={knowledge}
              onClose={() => setShowLawLibrary(false)}
            />
          </Suspense>
        </ErrorBoundary>
      )}
      {showHotlines && (
        <ErrorBoundary onReset={() => setShowHotlines(false)}>
          <Suspense fallback={null}>
            <HotlineModal
              hotlines={knowledge.hotlines}
              onClose={() => setShowHotlines(false)}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
export default App;
