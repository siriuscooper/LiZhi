import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { LawArticle } from '../types/knowledge';

interface LawCardProps {
  article: LawArticle;
  defaultExpanded?: boolean;
}

export function LawCard({ article, defaultExpanded = false }: LawCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="rounded-xl border border-[#e5e2da] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-[#1e3a5f]/35 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-start gap-1 rounded-md bg-[#1e3a5f]/10 px-2 py-1 text-xs leading-snug font-semibold text-[#1e3a5f] sm:px-2.5">
            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="break-words">
              《{article.lawShortTitle}》{article.article}
            </span>
          </span>
          <span className="text-[11px] text-slate-400 sm:text-xs">
            生效：{article.effectiveDate}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1 self-start text-xs font-medium text-[#1e3a5f] hover:underline"
        >
          {expanded ? '收起原文' : '查看法条原文'}
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* 大白话优先 */}
      <p className="mt-2.5 text-[14.5px] leading-relaxed font-medium text-slate-800 sm:text-[15px]">
        {article.plainSummary}
      </p>

      {/* 权威原文折叠区 */}
      {expanded && (
        <div className="mt-3 rounded-lg border border-slate-200/80 bg-[#f7f6f2] p-3 text-sm leading-7 text-slate-700 sm:p-3.5">
          <div className="mb-1.5 flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span className="break-words">
              《{article.lawTitle}》{article.article} 原文
            </span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-[#1e3a5f] hover:underline"
            >
              {article.sourceName}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="font-serif-cn break-words text-[14px] text-slate-800 sm:text-[14.5px]">
            {article.originalText}
          </p>
        </div>
      )}
    </div>
  );
}
