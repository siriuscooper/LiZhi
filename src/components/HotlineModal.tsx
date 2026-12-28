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
import {
  ANTIFRAUD_PHONE_GROUPS,
  INSURER_PHONE_GROUP,
} from '../data/antifraudData';
import { copyTextSafely } from '../utils/clipboard';

interface HotlineModalProps {
  hotlines: HotlineItem[];
  onClose: () => void;
}

type HotlineTab = 'regulatory' | 'institutions';

const INSTITUTION_GROUPS = [
  INSURER_PHONE_GROUP,
  ...ANTIFRAUD_PHONE_GROUPS.filter((g) => g.id !== 'emergency'),
];

export function HotlineModal({ hotlines, onClose }: HotlineModalProps) {
  const [activeTab, setActiveTab] = useState<HotlineTab>('regulatory');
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

  const totalInstitutionCount = useMemo(
    () => INSTITUTION_GROUPS.reduce((sum, g) => sum + g.entries.length, 0),
    [],
  );

  const visibleRegulatory = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return hotlines;
    return hotlines.filter((h) =>
      `${h.number} ${h.name} ${h.agency} ${h.applicableTo} ${h.keywords.join(' ')}`
        .toLowerCase()
        .includes(q),
    );
  }, [hotlines, filter]);

  const visibleInstitutions = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return INSTITUTION_GROUPS;
    return INSTITUTION_GROUPS.map((g) => ({
      ...g,
      entries: g.entries.filter((e) =>
        `${g.title} ${e.name} ${e.number} ${e.note}`.toLowerCase().includes(q),
      ),
    })).filter((g) => g.entries.length > 0);
  }, [filter]);

  const visibleInstitutionCount = useMemo(
    () => visibleInstitutions.reduce((sum, g) => sum + g.entries.length, 0),
    [visibleInstitutions],
  );

  const hasFilter = filter.trim().length > 0;

  const handleCopy = async (id: string, num: string) => {
    const ok = await copyTextSafely(num);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    }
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
                全国官方热线与机构直拨台
              </h2>
              <p className="truncate text-xs text-[var(--ink-3)]">
                14 条政府监管热线 + {totalInstitutionCount} 条银行/保险/快递/航司核验真号码
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭热线速查台"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--ink-3)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-1)] active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 space-y-2.5 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:px-5">
          {/* 分段控制器：监管热线 vs 银行/保险/快递直拨 */}
          <div
            role="tablist"
            aria-label="热线分类"
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-subtle)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'regulatory'}
              onClick={() => setActiveTab('regulatory')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                activeTab === 'regulatory'
                  ? 'bg-[var(--surface-card)] text-[var(--accent-text)] shadow-2xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink-1)]'
              }`}
            >
              政府与监管热线 ({hasFilter ? visibleRegulatory.length : hotlines.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'institutions'}
              onClick={() => setActiveTab('institutions')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                activeTab === 'institutions'
                  ? 'bg-[var(--surface-card)] text-[var(--accent-text)] shadow-2xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink-1)]'
              }`}
            >
              银行 / 保险 / 快递 / 航司 ({hasFilter ? visibleInstitutionCount : totalInstitutionCount})
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="搜索官方维权热线与机构电话"
              placeholder={
                activeTab === 'regulatory'
                  ? '搜监管事由或号码：96110、12378、快递、宽带、冻卡...'
                  : '搜银行、保险、快递或航司：人保、平安、工行、招行、顺丰、国航...'
              }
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
          {activeTab === 'regulatory' ? (
            visibleRegulatory.length > 0 ? (
              visibleRegulatory.map((h) => {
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
                <p>
                  未在监管热线中找到「{filter}」。
                </p>
                {visibleInstitutionCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('institutions')}
                    className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)] sm:text-sm"
                  >
                    在「银行/保险/快递/航司」中找到 {visibleInstitutionCount} 条匹配，立即查看 →
                  </button>
                ) : (
                  <p className="mt-1.5 text-xs text-[var(--ink-3)]">
                    可尝试更换关键词，或拨打 12345 政务便民热线咨询转办。
                  </p>
                )}
              </div>
            )
          ) : visibleInstitutions.length > 0 ? (
            visibleInstitutions.map((group) => (
              <div
                key={group.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-2xs"
              >
                <h3 className="text-sm font-bold text-[var(--ink-1)]">
                  {group.title}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--ink-3)]">
                  {group.subtitle}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {group.entries.map((entry) => {
                    const key = `${group.id}-${entry.number}`;
                    const isCopied = copiedId === key;
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[var(--ink-1)]">
                            {entry.name}
                          </div>
                          <div className="font-mono text-base font-extrabold text-[var(--accent-text)]">
                            {entry.number}
                          </div>
                          <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--ink-3)]">
                            {entry.note}
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col gap-1.5">
                          <a
                            href={`tel:${entry.telHref}`}
                            className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[var(--sig-safe)] px-2.5 py-1 text-xs font-bold text-white hover:bg-[var(--sig-safe-hover)]"
                          >
                            <PhoneCall className="h-3 w-3" />
                            拨打
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(key, entry.number)}
                            className="inline-flex min-h-[32px] items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-1)]"
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3 text-[var(--sig-safe-text)]" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            {isCopied ? '已复制' : '复制'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center text-sm text-[var(--ink-2)]">
              <p>
                未在银行、保险或平台直拨中找到「{filter}」。
              </p>
              {visibleRegulatory.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('regulatory')}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)] sm:text-sm"
                >
                  在「政府与监管热线」中找到 {visibleRegulatory.length} 条匹配，立即查看 →
                </button>
              ) : (
                <p className="mt-1.5 text-xs text-[var(--ink-3)]">
                  可尝试输入更短关键词（如「工行」「人保」「12315」）。
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
