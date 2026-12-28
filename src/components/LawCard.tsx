import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { LawArticle } from '../types/knowledge';
import { InlineRichText } from './InlineRichText';

interface LawCardProps {
  article: LawArticle;
  defaultExpanded?: boolean;
}

export function LawCard({ article, defaultExpanded = false }: LawCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-2xs transition hover:border-[var(--accent-border)]">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-start gap-1.5 rounded-md bg-[var(--accent-tint)] px-2.5 py-1 text-xs leading-snug font-semibold text-[var(--accent-text)]">
            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="break-words">
              {article.article.trim().startsWith('《')
                ? article.article
                : `《${article.lawShortTitle}》${article.article}`}
            </span>
          </span>
          <span className="text-xs text-[var(--ink-3)]">
            生效：{article.effectiveDate} · 核验：{article.lastVerifiedAt}
          </span>
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 self-start rounded-lg px-2 py-1 text-xs font-semibold text-[var(--accent-text)] transition hover:bg-[var(--accent-tint)] active:scale-[0.98]"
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
      <p className="mt-2.5 text-[15px] leading-relaxed font-medium text-[var(--ink-1)]">
        <InlineRichText text={article.plainSummary} />
      </p>

      {/* 权威原文折叠区 */}
      {expanded && (
        <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 text-sm leading-7 text-[var(--ink-2)]">
          <div className="mb-1.5 flex flex-col gap-1 text-xs text-[var(--ink-3)] sm:flex-row sm:items-center sm:justify-between">
            <span className="break-words">
              {article.article.trim().startsWith('《')
                ? `${article.article} 原文`
                : `《${article.lawTitle}》${article.article} 原文`}
            </span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              {article.sourceName}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="font-serif-cn break-words text-[14.5px] text-[var(--ink-1)]">
            {article.originalText}
          </p>
        </div>
      )}
    </div>
  );
}
