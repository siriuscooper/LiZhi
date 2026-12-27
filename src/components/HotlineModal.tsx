import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Phone,
  PhoneCall,
  Search,
  X,
} from 'lucide-react';
import type { HotlineItem } from '../types/knowledge';

interface HotlineModalProps {
  hotlines: HotlineItem[];
  onClose: () => void;
}

export function HotlineModal({ hotlines, onClose }: HotlineModalProps) {
  const [filter, setFilter] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return hotlines;
    return hotlines.filter((h) =>
      `${h.number} ${h.name} ${h.agency} ${h.applicableTo} ${h.keywords.join(' ')}`
        .toLowerCase()
        .includes(q),
    );
  }, [hotlines, filter]);

  const handleCopy = async (id: string, num: string) => {
    await navigator.clipboard.writeText(num);
    setCopiedId(id);
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="hotline-modal-title"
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

        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:items-center sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
              <Phone className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="hotline-modal-title"
                className="text-sm font-bold text-[var(--ink-1)] sm:text-base"
              >
                全国官方维权热线速查台（{hotlines.length} 条）
              </h2>
              <p className="truncate text-xs text-[var(--ink-3)]">
                找准主管机关 + 避开前置退回坑 + 用对高分关键词
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭热线速查台"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--ink-3)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-1)] active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="搜索官方维权热线"
              placeholder="搜事由或号码：96110、反诈、快递、宽带、抽烟、超售、冻卡..."
              className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] py-2 pr-10 pl-10 text-base text-[var(--ink-1)] placeholder:text-sm placeholder:text-[var(--ink-3)] focus:border-[var(--accent-text)] focus:bg-[var(--surface-card)] focus:outline-none sm:text-sm"
            />
            {filter && (
              <button
                type="button"
                onClick={() => setFilter('')}
                aria-label="清空热线搜索"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-3)] hover:bg-[var(--surface-card)] hover:text-[var(--ink-1)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-5">
          {visible.length > 0 ? (
            visible.map((h) => {
              const isCopied = copiedId === h.id;
              return (
                <div
                  key={h.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-lg bg-[var(--accent)] px-2.5 py-1 font-mono text-sm font-bold text-white">
                        {h.number}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[var(--ink-1)]">
                          {h.name}
                        </h3>
                        <p className="text-xs text-[var(--ink-3)]">
                          主管机关：{h.agency} · 线上：{h.onlineChannel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${h.number}`}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[var(--sig-safe)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--sig-safe-hover)] active:scale-[0.98]"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        拨打
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(h.id, h.number)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-1)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] active:scale-[0.98]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[var(--sig-safe-text)]" />
                            已复制
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            复制
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-2)]">
                    <strong className="text-[var(--ink-1)]">适用痛点：</strong>
                    {h.applicableTo}
                  </p>

                  <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] px-3 py-2 text-xs leading-relaxed text-[var(--sig-warn-text)] sm:text-[13px]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      <strong>前置防踩坑：</strong>
                      {h.prerequisite}
                    </span>
                  </div>

                  {h.keywords.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-medium text-[var(--ink-3)]">
                        高分合规关键词：
                      </span>
                      {h.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md bg-[var(--accent-tint)] px-2 py-0.5 text-xs font-medium text-[var(--accent-text)]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center text-sm text-[var(--ink-2)]">
              未找到匹配「{filter}」的官方热线，可直接拨打通用政务热线 12345 咨询转办。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
