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
    <div className="rounded-xl border border-[#e5e2da] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-[#1e3a5f]/35">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#1e3a5f]/10 px-2.5 py-1 text-xs font-semibold text-[#1e3a5f]">
            <BookOpen className="h-3.5 w-3.5" />《{article.lawShortTitle}》
            {article.article}
          </span>
          <span className="text-xs text-slate-400">
            生效：{article.effectiveDate}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1e3a5f] hover:underline"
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
      <p className="mt-2.5 text-[15px] leading-relaxed font-medium text-slate-800">
        {article.plainSummary}
      </p>

      {/* 权威原文折叠区 */}
      {expanded && (
        <div className="mt-3 rounded-lg border border-slate-200/80 bg-[#f7f6f2] p-3.5 text-sm leading-7 text-slate-700">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <span>
              《{article.lawTitle}》{article.article} 原文
            </span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#1e3a5f] hover:underline"
            >
              {article.sourceName}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="font-serif-cn text-[14.5px] text-slate-800">
            {article.originalText}
          </p>
        </div>
      )}
    </div>
  );
}
