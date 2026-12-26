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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-[#fafaf8] shadow-2xl sm:max-h-[88vh] sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-2 border-b border-[#e5e2da] bg-white px-4 py-3.5 sm:items-center sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2">
            <BookOpen className="h-5 w-5 shrink-0 text-[#1e3a5f]" />
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                理直开源法条武器库（{bundle.laws.length} 部 · {bundle.articles.length} 条）
              </h2>
              <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                原文锚定国家法律法规数据库 (flk.npc.gov.cn) 与 LawRefBook 上游
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭法条库"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 实时法条关键词搜索 */}
        <div className="border-b border-[#e5e2da] bg-white px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜法条关键词：押金、冻卡、吸烟、超售、拒执..."
              className="w-full rounded-xl border border-slate-300 bg-[#fafaf8] py-2 pr-9 pl-10 text-base text-slate-900 placeholder:text-sm focus:border-[#1e3a5f] focus:bg-white focus:outline-none sm:text-sm"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                aria-label="清空法条搜索"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 手机端单行横向滑动，绝不霸占半屏阅读空间 */}
        <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto border-b border-[#e5e2da] bg-white px-4 py-2.5 sm:flex-wrap sm:overflow-visible sm:px-5">
          <button
            type="button"
            onClick={() => setSelectedLawId('all')}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
              selectedLawId === 'all'
                ? 'bg-[#1e3a5f] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            全部 ({bundle.articles.length})
          </button>
          {bundle.laws.map((law) => (
            <button
              key={law.lawId}
              type="button"
              onClick={() => setSelectedLawId(law.lawId)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedLawId === law.lawId
                  ? 'bg-[#1e3a5f] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              《{law.shortTitle}》({law.articles.length})
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-3.5 sm:p-5">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((art) => <LawCard key={art.id} article={art} />)
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              未在当前筛选下找到包含「{keyword}」的法条，试试切换为「全部」或更换关键词。
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#e5e2da] bg-white px-5 py-3 text-xs text-slate-500">
          <span>依据《著作权法》第五条，法律法规原文属公有领域。按 Esc 可关闭。</span>
          <a
            href="https://flk.npc.gov.cn/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#1e3a5f] hover:underline"
          >
            前往国家法律法规数据库核对
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
