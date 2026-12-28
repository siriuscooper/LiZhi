interface WorkbenchSkeletonProps {
  variant?: 'scenario' | 'antifraud' | 'warmth';
}

export function WorkbenchSkeleton({
  variant = 'scenario',
}: WorkbenchSkeletonProps) {
  const isAntiFraud = variant === 'antifraud';
  const isWarmth = variant === 'warmth';

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={
        isAntiFraud
          ? '正在打开全民反诈公益专题'
          : isWarmth
            ? '正在打开暖心托底专题'
            : '正在打开维权急救工作台'
      }
      className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8"
    >
      {/* 顶部返回与操作占位 */}
      <div className="mb-4 flex items-center justify-between gap-2" aria-hidden="true">
        <div className="lz-skeleton-breathe h-9 w-24 rounded-xl bg-[var(--surface-subtle)]" />
        <div className="flex items-center gap-2">
          <div className="lz-skeleton-breathe h-9 w-20 rounded-xl bg-[var(--surface-subtle)]" />
          <div className="lz-skeleton-breathe h-9 w-20 rounded-xl bg-[var(--surface-subtle)]" />
        </div>
      </div>

      {/* 标题与步骤卡骨架 */}
      <div
        aria-hidden="true"
        className={`rounded-2xl border p-5 sm:p-6 ${
          isAntiFraud
            ? 'border-[var(--sig-danger-border)] border-l-4 border-l-[var(--sig-danger)] bg-[var(--sig-danger-bg)]'
            : isWarmth
              ? 'border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-card)]'
        }`}
      >
        <div className="flex flex-wrap gap-2">
          <span className="lz-skeleton-breathe h-6 w-24 rounded-full bg-[var(--surface-subtle)]" />
          <span className="lz-skeleton-breathe h-6 w-44 rounded-full bg-[var(--surface-subtle)]" />
        </div>
        <div className="lz-skeleton-breathe mt-4 h-7 w-3/4 max-w-md rounded-lg bg-[var(--surface-subtle)]" />
        <div className="lz-skeleton-breathe mt-3 h-4 w-full max-w-2xl rounded bg-[var(--surface-subtle)]" />
        <div className="lz-skeleton-breathe mt-2 h-4 w-2/3 max-w-lg rounded bg-[var(--surface-subtle)]" />

        <div
          className={`mt-5 grid gap-2.5 ${
            isAntiFraud ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-5'
          }`}
        >
          {Array.from({ length: isAntiFraud ? 3 : 5 }).map((_, i) => (
            <div
              key={i}
              className="lz-skeleton-breathe h-14 rounded-xl bg-[var(--surface-subtle)]"
            />
          ))}
        </div>
      </div>

      {/* 正文主卡片骨架 */}
      <div
        aria-hidden="true"
        className="mt-4 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6"
      >
        <div className="lz-skeleton-breathe h-5 w-48 rounded bg-[var(--surface-subtle)]" />
        <div className="lz-skeleton-breathe h-20 w-full rounded-xl bg-[var(--surface-subtle)]" />
        <div className="lz-skeleton-breathe h-20 w-full rounded-xl bg-[var(--surface-subtle)]" />
      </div>
    </div>
  );
}
