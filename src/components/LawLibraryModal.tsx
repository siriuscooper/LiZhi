import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronsUpDown,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import type { KnowledgeBundle, LawFile } from '../types/knowledge';
import { buildCorrectionIssueUrl } from '../config/repo';
import { LawCard } from './LawCard';

interface LawLibraryModalProps {
  bundle: KnowledgeBundle;
  onClose: () => void;
}

const LAW_GROUPS: Array<{ id: string; title: string; lawIds: string[] }> = [
  {
    id: 'foundation',
    title: '基础法典与程序',
    lawIds: ['cc', 'crim', 'psl', 'cplaw', 'pipl'],
  },
  {
    id: 'antifraud-finance',
    title: '反诈、金融与借贷',
    lawIds: ['atfl', 'cbl', 'bcp', 'crr', 'pli'],
  },
  {
    id: 'labor',
    title: '劳动职场与工伤',
    lawIds: ['lcl', 'll', 'alr', 'wir'],
  },
  {
    id: 'consumer-insurance',
    title: '消费、食安与保险',
    lawIds: ['cpl', 'cpli', 'pql', 'fsl', 'tl', 'ins', 'ctpl'],
  },
  {
    id: 'living-travel',
    title: '居住、通信与出行',
    lawIds: ['hsi', 'npl', 'smoke', 'tel', 'pl', 'av', 'rhr'],
  },
];

export function LawLibraryModal({ bundle, onClose }: LawLibraryModalProps) {
  const [selectedLawId, setSelectedLawId] = useState<string>('all');
  const [keyword, setKeyword] = useState('');
  const [pickingLaw, setPickingLaw] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pickingLaw) {
          setPickingLaw(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, pickingLaw]);

  const selectedLaw = useMemo(
    () => bundle.laws.find((l) => l.lawId === selectedLawId) ?? null,
    [bundle.laws, selectedLawId],
  );

  const groupedLaws = useMemo(() => {
    const byId = new Map<string, LawFile>();
    for (const law of bundle.laws) byId.set(law.lawId, law);

    const used = new Set<string>();
    const sections: Array<{ id: string; title: string; laws: LawFile[] }> = [];

    for (const group of LAW_GROUPS) {
      const laws = group.lawIds
        .map((id) => byId.get(id))
        .filter((l): l is LawFile => Boolean(l));
      for (const l of laws) used.add(l.lawId);
      if (laws.length > 0) {
        sections.push({ id: group.id, title: group.title, laws });
      }
    }

    const rest = bundle.laws.filter((l) => !used.has(l.lawId));
    if (rest.length > 0) {
      sections.push({ id: 'other', title: '其他法律法规', laws: rest });
    }
    return sections;
  }, [bundle.laws]);

  const filteredArticles = useMemo(() => {
    const byLaw =
      selectedLawId === 'all'
        ? bundle.articles
        : bundle.articles.filter((a) => a.lawId === selectedLawId);

    const q = keyword.trim().toLowerCase();
    if (!q) return byLaw;

    return byLaw.filter((a) =>
      `${a.lawTitle} ${a.lawShortTitle} ${a.article} ${a.plainSummary} ${a.originalText} ${a.tags.join(' ')}`
        .toLowerCase()
        .includes(q),
    );
  }, [bundle.articles, selectedLawId, keyword]);

  const handleChooseLaw = (lawId: string) => {
    setSelectedLawId(lawId);
    setPickingLaw(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="law-library-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] shadow-2xl sm:max-h-[88vh] sm:rounded-2xl"
      >
        {/* iOS 底部抽屉顶部抓手（仅移动端显示） */}
        <div
          className="flex shrink-0 justify-center bg-[var(--surface-card)] pt-2.5 pb-1 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-9 rounded-full bg-[var(--grabber)]" />
        </div>

        {/* 顶部导航栏：在「选择法律列表」态显示返回按钮（遵循单 Sheet 原位切换） */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:px-5 sm:py-3.5">
          {pickingLaw ? (
            <button
              type="button"
              onClick={() => setPickingLaw(false)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-1 text-sm font-bold text-[var(--accent-text)] transition hover:opacity-80 active:scale-[0.98]"
            >
              <ArrowLeft className="h-4 w-4" />
              返回法条列表
            </button>
          ) : (
            <div className="flex min-w-0 items-center gap-2.5">
              <BookOpen className="h-5 w-5 shrink-0 text-[var(--accent-text)]" />
              <div className="min-w-0">
                <h2
                  id="law-library-modal-title"
                  className="text-sm font-bold text-[var(--ink-1)] sm:text-base"
                >
                  理直开源法条武器库（{bundle.laws.length} 部 ·{' '}
                  {bundle.articles.length} 条）
                </h2>
                <p className="truncate text-xs text-[var(--ink-3)]">
                  原文锚定国家法律法规数据库 (flk.npc.gov.cn)
                </p>
              </div>
            </div>
          )}

          {pickingLaw && (
            <h2
              id="law-library-modal-title"
              className="text-sm font-bold text-[var(--ink-1)] sm:text-base"
            >
              按法律筛选（{bundle.laws.length} 部）
            </h2>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭法条库"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--ink-3)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-1)] active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {pickingLaw ? (
          /* ---------------- Apple iOS insetGrouped 分组垂直法律选择器（零横向滑动） ---------------- */
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            {/* 全部选项 */}
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
              <button
                type="button"
                onClick={() => handleChooseLaw('all')}
                aria-pressed={selectedLawId === 'all'}
                className="flex min-h-[50px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--surface-subtle)] active:bg-[var(--surface-subtle)]"
              >
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-[var(--ink-1)]">
                    全部法律法规
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--ink-3)]">
                    显示已收录的全部 {bundle.laws.length} 部法律、共{' '}
                    {bundle.articles.length} 条核心法条
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ink-2)]">
                    {bundle.articles.length} 条
                  </span>
                  {selectedLawId === 'all' && (
                    <Check className="h-5 w-5 text-[var(--accent-text)]" />
                  )}
                </div>
              </button>
            </div>

            {/* 按领域逻辑分组的法律清单 */}
            {groupedLaws.map((section) => (
              <div key={section.id}>
                <div className="mb-2 px-1.5 text-xs font-bold tracking-wide text-[var(--ink-3)]">
                  {section.title}（{section.laws.length} 部）
                </div>
                <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
                  {section.laws.map((law) => {
                    const active = selectedLawId === law.lawId;
                    return (
                      <button
                        key={law.lawId}
                        type="button"
                        onClick={() => handleChooseLaw(law.lawId)}
                        aria-pressed={active}
                        className={`flex min-h-[50px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--surface-subtle)] active:bg-[var(--surface-subtle)] ${
                          active ? 'bg-[var(--accent-tint)]' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-[15px] leading-snug font-semibold ${
                              active
                                ? 'text-[var(--accent-text)]'
                                : 'text-[var(--ink-1)]'
                            }`}
                          >
                            《{law.shortTitle}》
                          </div>
                          {law.title !== law.shortTitle && (
                            <div className="mt-0.5 text-xs leading-snug text-[var(--ink-3)]">
                              {law.title}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              active
                                ? 'bg-[var(--accent)] text-white'
                                : 'bg-[var(--surface-subtle)] text-[var(--ink-2)]'
                            }`}
                          >
                            {law.articles.length} 条
                          </span>
                          {active && (
                            <Check className="h-5 w-5 text-[var(--accent-text)]" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ---------------- 法条主浏览视图：搜索 + Apple Pop-up Button 法律选择器 ---------------- */
          <>
            <div className="shrink-0 space-y-2.5 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:px-5 sm:py-3.5">
              {/* 实时法条关键词搜索 */}
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" />
                <input
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  aria-label="搜索法条关键词"
                  placeholder="搜法条关键词：押金、冻卡、吸烟、超售、拒执、反诈..."
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] py-2 pr-10 pl-10 text-base text-[var(--ink-1)] placeholder:text-sm placeholder:text-[var(--ink-3)] focus:border-[var(--accent-text)] focus:bg-[var(--surface-card)] focus:outline-none sm:text-sm"
                />
                {keyword && (
                  <button
                    type="button"
                    onClick={() => setKeyword('')}
                    aria-label="清空法条搜索"
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-3)] hover:bg-[var(--surface-card)] hover:text-[var(--ink-1)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Apple Pop-up Button 风格法律选择器（全端 44pt 高，零横向滑动，点开分组清单） */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPickingLaw(true)}
                  aria-haspopup="listbox"
                  aria-expanded={pickingLaw}
                  className={`flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-left transition active:scale-[0.99] ${
                    selectedLaw
                      ? 'border-[var(--accent-border)] bg-[var(--accent-tint)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-xs font-semibold text-[var(--ink-3)]">
                      法律分类
                    </span>
                    <span className="h-3.5 w-px shrink-0 bg-[var(--border-strong)]" />
                    <span
                      className={`truncate text-sm font-bold ${
                        selectedLaw
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--ink-1)]'
                      }`}
                    >
                      {selectedLaw
                        ? `《${selectedLaw.shortTitle}》(${selectedLaw.articles.length} 条)`
                        : `全部 ${bundle.laws.length} 部法律 (${bundle.articles.length} 条)`}
                    </span>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent-text)]">
                    切换
                    <ChevronsUpDown className="h-4 w-4" />
                  </span>
                </button>

                {selectedLaw && (
                  <button
                    type="button"
                    onClick={() => setSelectedLawId('all')}
                    className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--ink-2)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink-1)] active:scale-[0.98]"
                  >
                    看全部
                  </button>
                )}
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {filteredArticles.length > 0 ? (
                filteredArticles.map((art) => (
                  <LawCard key={art.id} article={art} />
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center text-sm text-[var(--ink-2)]">
                  未在当前筛选下找到包含「{keyword}」的法条，试试切换为「全部」或更换关键词。
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-xs text-[var(--ink-3)] sm:px-5">
          <span>依据《著作权法》第五条，法律法规原文属公有领域。</span>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={buildCorrectionIssueUrl('法条武器库')}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--ink-2)] hover:text-[var(--accent-text)] hover:underline"
            >
              法条过期纠错
            </a>
            <a
              href="https://flk.npc.gov.cn/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] hover:underline"
            >
              前往国家法律法规数据库核对
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
