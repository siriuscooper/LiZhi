import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Home,
  Landmark,
  Layers,
  Lock,
  Phone,
  Scale,
  Search,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { knowledge } from './data/knowledge';
import { searchKnowledge } from './engine/searchEngine';
import type { Scenario } from './types/knowledge';
import { HotlineModal } from './components/HotlineModal';
import { LawCard } from './components/LawCard';
import { LawLibraryModal } from './components/LawLibraryModal';
import { ScenarioWorkbench } from './components/ScenarioWorkbench';

const EXAMPLE_QUERIES = [
  '摩托车单买交强险网点强制捆绑驾意险',
  '试用期快满公司突然口头辞退或塞PIP',
  '银行卡收货款被异地公安冻卡怎么申诉解冻',
  '胜诉拿不到钱老赖转移财产快终本怎么办',
  '租到网红串串房甲醛超标怎么无条件退租',
  '网友恶意开盒泄露住址或网贷爆通讯录怎么办',
];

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
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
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

export function App() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('insurance');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(() =>
    resolveScenarioFromHash(),
  );
  const [showLawLibrary, setShowLawLibrary] = useState(false);
  const [showHotlines, setShowHotlines] = useState(false);

  const openScenario = useCallback((sc: Scenario) => {
    setActiveScenario(sc);
    const nextHash = `#scenario=${encodeURIComponent(sc.id)}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeScenario = useCallback(() => {
    setActiveScenario(null);
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveScenario(resolveScenarioFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const searchResult = useMemo(
    () => searchKnowledge(knowledge, query),
    [query],
  );

  const currentCategoryObj = useMemo(
    () => knowledge.categories.find((c) => c.id === selectedCategory) ?? null,
    [selectedCategory],
  );

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedSubCategory('all');
  };

  // 按垂直子专题分组渲染，突出“做深做垂直”
  const groupedScenarios = useMemo(() => {
    const base =
      selectedCategory === 'all'
        ? knowledge.scenarios
        : knowledge.scenarios.filter((s) => s.category === selectedCategory);

    const filtered =
      selectedSubCategory === 'all'
        ? base
        : base.filter((s) => s.subCategory === selectedSubCategory);

    if (currentCategoryObj && (currentCategoryObj.subCategories?.length ?? 0) > 0) {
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
    <div className="flex min-h-screen flex-col bg-[#fafaf8] text-slate-800">
      {/* 顶部栏 */}
      <header className="no-print sticky top-0 z-30 border-b border-[#e5e2da] bg-[#fafaf8]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3.5 py-3 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => {
              closeScenario();
              setQuery('');
            }}
            className="flex min-w-0 shrink-0 items-center gap-2 text-left sm:gap-2.5"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1e3a5f] text-white shadow-xs sm:h-9 sm:w-9">
              <Scale className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif-cn text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  理直
                </span>
                <span className="hidden text-xs font-semibold tracking-wider text-[#1e3a5f]/70 xs:inline sm:inline">
                  LiZhi
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                免费开源 · 深度垂直的普通人法律武器库
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 md:inline-flex">
              <Lock className="h-3 w-3" />
              纯前端本地运行 · 零隐私上传
            </span>
            <button
              type="button"
              onClick={() => setShowHotlines(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#1e3a5f]/35 bg-[#1e3a5f]/8 px-2.5 py-1.5 text-xs font-semibold text-[#1e3a5f] hover:bg-[#1e3a5f] hover:text-white sm:gap-1.5 sm:px-3"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">热线</span>
              <span className="hidden sm:inline">官方热线速查</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLawLibrary(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#dcd9cf] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#1e3a5f] hover:text-[#1e3a5f] sm:gap-1.5 sm:px-3"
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
        {activeScenario ? (
          <ScenarioWorkbench
            key={activeScenario.id}
            bundle={knowledge}
            scenario={activeScenario}
            onBack={closeScenario}
          />
        ) : (
          <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-12">
            {/* Hero + 大白话搜索框 */}
            <section className="mx-auto max-w-3xl text-center">
              <h1 className="font-serif-cn text-[24px] leading-snug font-bold tracking-tight text-slate-900 sm:text-4xl">
                遇到不公，先看哪条法律能护你
              </h1>
              <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
                拒绝正确废话，专注真实世界的高频垂直大坑——用大白话直接搜你的委屈，纯本地秒查法律武器、算清金额、一键生成三级规范文书。
              </p>

              {/* 搜索输入（16px 防 iOS Safari 聚焦自动缩放） */}
              <div className="relative mt-5 sm:mt-7">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 sm:left-4 sm:h-5 sm:w-5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="用大白话说，如：提灯定损、被冻卡、航班延误、抽烟..."
                  className="w-full rounded-2xl border-2 border-[#d8d4c8] bg-white py-3.5 pr-10 pl-10 text-base text-slate-900 shadow-sm transition placeholder:text-sm placeholder:text-slate-400 focus:border-[#1e3a5f] focus:outline-none sm:py-4 sm:pr-12 sm:pl-12 sm:placeholder:text-base"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="清空搜索"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 sm:right-4"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* 示例委屈：手机端单行横向滑动，桌面端居中折行 */}
              <div className="no-scrollbar -mx-3.5 mt-3 flex items-center gap-2 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:mt-3.5 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
                <span className="shrink-0 text-xs text-slate-400">试试搜：</span>
                {EXAMPLE_QUERIES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setQuery(example)}
                    className="shrink-0 whitespace-nowrap rounded-full border border-[#e5e2da] bg-white px-3 py-1.5 text-xs text-slate-600 transition hover:border-[#1e3a5f]/50 hover:text-[#1e3a5f] sm:py-1"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </section>

            {/* ---------------- 搜索结果视图 ---------------- */}
            {isSearching ? (
              <section className="mx-auto mt-10 max-w-4xl space-y-6">
                {searchResult.detectedMultiPoints && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#1e3a5f]/25 bg-[#1e3a5f]/8 px-4 py-3 text-sm text-[#1e3a5f]">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>检测到复合维权点：</strong>
                      从你的描述中，识别出{' '}
                      <strong>
                        {searchResult.scenarios.length} 个可同时主张的维权场景
                      </strong>
                      ，建议逐一核对并叠加你的法定诉求！
                    </span>
                  </div>
                )}

                {searchResult.scenarios.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase">
                      匹配的垂直维权向导（{searchResult.scenarios.length}）
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {searchResult.scenarios.map(
                        ({ scenario, matchedSignals }) => (
                          <button
                            key={scenario.id}
                            type="button"
                            onClick={() => openScenario(scenario)}
                            className="group flex flex-col justify-between rounded-2xl border border-[#e5e2da] bg-white p-5 text-left shadow-xs transition hover:border-[#1e3a5f] hover:shadow-md"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {matchedSignals.map((sig) => (
                                  <span
                                    key={sig}
                                    className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                                  >
                                    命中：{sig}
                                  </span>
                                ))}
                              </div>
                              <h3 className="mt-2.5 text-lg font-bold text-slate-900 group-hover:text-[#1e3a5f]">
                                {scenario.title}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {scenario.summary}
                              </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-[#1e3a5f]">
                              <span>进入垂直向导（先做保障 + 话术 + 算账 + 文书）</span>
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
                    <h2 className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase">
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
                    <h2 className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase">
                      相关真实裁判参考（{searchResult.cases.length}）
                    </h2>
                    <div className="space-y-3">
                      {searchResult.cases.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[#e5e2da] bg-white p-4"
                        >
                          <h3 className="text-sm font-bold text-slate-900">
                            {c.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                            {c.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {searchResult.scenarios.length === 0 &&
                  searchResult.articles.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                      <p className="text-base font-semibold text-slate-800">
                        当前知识树暂未匹配到「{query}」
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        你可以点击下方清空搜索按领域浏览全部 {knowledge.scenarios.length} 个垂直场景，或向理直开源仓库提交脱敏委屈帮助完善词典！
                      </p>
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="mt-4 rounded-xl bg-[#1e3a5f] px-4 py-2 text-sm font-semibold text-white"
                      >
                        浏览全部垂直专题
                      </button>
                    </div>
                  )}
              </section>
            ) : (
              /* ---------------- 三层垂直专题浏览视图 ---------------- */
              <section className="mt-7 sm:mt-12">
                {/* 一级领域导航 */}
                <div className="space-y-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:space-y-0 sm:gap-3">
                  <div>
                    <h2 className="font-serif-cn text-lg font-bold text-slate-900 sm:text-xl">
                      垂直维权专题库（{knowledge.scenarios.length} 个场景）
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      六大领域深度垂直：职场(13) · 保险(13) · 消费(8) · 居住公共(7) · 通信出行(6) · 金融执行(5)
                    </p>
                  </div>

                  {/* 手机端横向滑动 Tab，桌面端自由换行 */}
                  <div className="no-scrollbar -mx-3.5 flex gap-1.5 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                    {knowledge.categories.map((cat) => {
                      const count = knowledge.scenarios.filter(
                        (s) => s.category === cat.id,
                      ).length;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleSelectCategory(cat.id)}
                          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            selectedCategory === cat.id
                              ? 'bg-[#1e3a5f] text-white shadow-xs'
                              : 'bg-white text-slate-600 ring-1 ring-[#e5e2da] hover:text-[#1e3a5f]'
                          }`}
                        >
                          <CategoryIcon icon={cat.icon} className="h-3.5 w-3.5" />
                          {cat.shortName} ({count})
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('all')}
                      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        selectedCategory === 'all'
                          ? 'bg-[#1e3a5f] text-white'
                          : 'bg-white text-slate-600 ring-1 ring-[#e5e2da] hover:text-[#1e3a5f]'
                      }`}
                    >
                      全部 ({knowledge.scenarios.length})
                    </button>
                  </div>
                </div>

                {/* 二级垂直子专题快速筛选栏：手机端横向滑条不占满屏 */}
                {currentCategoryObj &&
                  (currentCategoryObj.subCategories?.length ?? 0) > 1 && (
                    <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-[#e5e2da] bg-white px-3 py-2.5 sm:mt-4 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:px-4 sm:py-3">
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500">
                        <Layers className="h-3.5 w-3.5" />
                        子赛道：
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedSubCategory('all')}
                        className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          selectedSubCategory === 'all'
                            ? 'bg-[#1e3a5f]/10 font-semibold text-[#1e3a5f]'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        全部
                      </button>
                      {currentCategoryObj.subCategories?.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSelectedSubCategory(sub.id)}
                          className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                            selectedSubCategory === sub.id
                              ? 'bg-[#1e3a5f]/10 font-semibold text-[#1e3a5f]'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {sub.name}
                        </button>
                      ))}
                    </div>
                  )}

                {/* 分组卡片列表 */}
                <div className="mt-5 space-y-6 sm:mt-6 sm:space-y-8">
                  {groupedScenarios.map((group) => (
                    <div key={group.id}>
                      <div className="mb-3 flex flex-col gap-1 border-b border-[#e5e2da] pb-2 sm:mb-3.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-2">
                        <h3 className="text-[15px] font-bold text-slate-900 sm:text-base">
                          {group.title}
                        </h3>
                        <span className="text-xs leading-relaxed text-slate-500">
                          {group.description}
                        </span>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                        {group.scenarios.map((sc) => {
                          const cat = knowledge.categories.find(
                            (c) => c.id === sc.category,
                          );
                          return (
                            <button
                              key={sc.id}
                              type="button"
                              onClick={() => openScenario(sc)}
                              className="group flex flex-col justify-between rounded-2xl border border-[#e5e2da] bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#1e3a5f] hover:shadow-md sm:p-5"
                            >
                              <div>
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span
                                    className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-white"
                                    style={{
                                      backgroundColor: cat?.color ?? '#1e3a5f',
                                    }}
                                  >
                                    {sc.shortTitle}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    {sc.firstActions.length} 保障 · {sc.confrontationScripts.length} 话术 · {sc.lawRefs.length} 法条
                                  </span>
                                </div>
                                <h4 className="mt-2.5 text-[15px] leading-snug font-bold text-slate-900 group-hover:text-[#1e3a5f] sm:mt-3">
                                  {sc.title}
                                </h4>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:mt-2">
                                  {sc.summary}
                                </p>
                              </div>

                              <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs font-semibold text-[#1e3a5f] sm:mt-4 sm:pt-3">
                                <span>打开垂直急救箱</span>
                                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* 底部免责与开源信息 */}
      <footer className="no-print mt-12 border-t border-[#e5e2da] bg-white/70">
        <div className="mx-auto max-w-5xl px-4 py-6 text-xs leading-relaxed text-slate-500 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <strong className="text-slate-700">理直 (LiZhi)</strong> · 遵循{' '}
              <span className="font-mono font-medium text-slate-700">
                AGPL-3.0
              </span>{' '}
              开源协议 · 纯前端本地运行，绝不收集任何个人数据。
            </div>
            <div>公共法律服务热线：12348 · 银行保险监管投诉：12378</div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            免责声明：本开源工具仅提供公开法律条文检索、维权流程整理与文书排版辅助，不构成《律师法》意义上的执业法律服务或正式法律意见。重大或复杂争议请及时咨询专业执业律师。
          </p>
        </div>
      </footer>

      {showLawLibrary && (
        <LawLibraryModal
          bundle={knowledge}
          onClose={() => setShowLawLibrary(false)}
        />
      )}
      {showHotlines && (
        <HotlineModal
          hotlines={knowledge.hotlines}
          onClose={() => setShowHotlines(false)}
        />
      )}
    </div>
  );
}
export default App;
