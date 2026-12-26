import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Phone, PhoneCall, Search, X } from 'lucide-react';
import type { HotlineItem } from '../types/knowledge';

interface HotlineModalProps {
  hotlines: HotlineItem[];
  onClose: () => void;
}

export function HotlineModal({ hotlines, onClose }: HotlineModalProps) {
  const [filter, setFilter] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-[#fafaf8] shadow-2xl sm:max-h-[88vh] sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-2 border-b border-[#e5e2da] bg-white px-4 py-3.5 sm:items-center sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1e3a5f] text-white sm:h-9 sm:w-9">
              <Phone className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                全国官方维权热线速查台（{hotlines.length} 条）
              </h2>
              <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                找准主管机关 + 避开前置退回坑 + 用对高分关键词
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭热线速查台"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#e5e2da] bg-white px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="搜事由或号码：快递、宽带、抽烟、超售、冻卡..."
              className="w-full rounded-xl border border-slate-300 bg-[#fafaf8] py-2 pr-9 pl-10 text-base text-slate-900 placeholder:text-sm focus:border-[#1e3a5f] focus:bg-white focus:outline-none sm:text-sm"
            />
            {filter && (
              <button
                type="button"
                onClick={() => setFilter('')}
                aria-label="清空热线搜索"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-3.5 sm:p-5">
          {visible.length > 0 ? (
            visible.map((h) => {
              const isCopied = copiedId === h.id;
              return (
                <div
                  key={h.id}
                  className="rounded-xl border border-[#e5e2da] bg-white p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono rounded-lg bg-[#1e3a5f] px-2.5 py-1 text-sm font-bold text-white">
                        {h.number}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {h.name}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          主管机关：{h.agency} · 线上通道：{h.onlineChannel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${h.number}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        拨打
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(h.id, h.number)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-[#fafaf8] px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#1e3a5f] hover:text-[#1e3a5f]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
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

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">适用痛点：</strong>
                    {h.applicableTo}
                  </p>

                  <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs leading-relaxed text-amber-950">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>
                      <strong className="text-amber-900">前置防踩坑：</strong>
                      {h.prerequisite}
                    </span>
                  </div>

                  {h.keywords.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-slate-400">
                        有效合规关键词：
                      </span>
                      {h.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md bg-[#1e3a5f]/8 px-2 py-0.5 text-[11px] font-medium text-[#1e3a5f]"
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
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              未找到匹配「{filter}」的官方热线，可直接拨打通用政务热线 12345 咨询转办。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
