import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Search, X } from 'lucide-react';
import type { KnowledgeBundle } from '../types/knowledge';
import { LawCard } from './LawCard';

interface LawLibraryModalProps {
  bundle: KnowledgeBundle;
  onClose: () => void;
}

export function LawLibraryModal({ bundle, onClose }: LawLibraryModalProps) {
  const [selectedLawId, setSelectedLawId] = useState<string>('all');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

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
          className="flex justify-center bg-[var(--surface-card)] pt-2.5 pb-1 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-9 rounded-full bg-[var(--grabber)]" />
        </div>

        <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:items-center sm:px-5 sm:py-4">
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
                原文锚定国家法律法规数据库 (flk.npc.gov.cn) 与 LawRefBook 上游
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭法条库"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--ink-3)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-1)] active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 实时法条关键词搜索 */}
        <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              aria-label="搜索法条关键词"
              placeholder="搜法条关键词：押金、冻卡、吸烟、超售、拒执..."
              className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] py-2 pr-10 pl-10 text-base text-[var(--ink-1)] placeholder:text-sm placeholder:text-[var(--ink-3)] focus:border-[var(--accent-text)] focus:bg-[var(--surface-card)] focus:outline-none sm:text-sm"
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
        </div>

        {/* 手机端单行横向滑动，不占半屏 */}
        <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 sm:flex-wrap sm:overflow-visible sm:px-5">
          <button
            type="button"
            onClick={() => setSelectedLawId('all')}
            className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition active:scale-[0.98] ${
              selectedLawId === 'all'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface-subtle)] text-[var(--ink-2)] hover:text-[var(--ink-1)]'
            }`}
          >
            全部 ({bundle.articles.length})
          </button>
          {bundle.laws.map((law) => (
            <button
              key={law.lawId}
              type="button"
              onClick={() => setSelectedLawId(law.lawId)}
              className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition active:scale-[0.98] ${
                selectedLawId === law.lawId
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--ink-2)] hover:text-[var(--ink-1)]'
              }`}
            >
              《{law.shortTitle}》({law.articles.length})
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((art) => <LawCard key={art.id} article={art} />)
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center text-sm text-[var(--ink-2)]">
              未在当前筛选下找到包含「{keyword}」的法条，试试切换为「全部」或更换关键词。
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-xs text-[var(--ink-3)] sm:px-5">
          <span>依据《著作权法》第五条，法律法规原文属公有领域。</span>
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
  );
}
