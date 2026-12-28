import { Component, type ErrorInfo, type ReactNode } from 'react';
import { PhoneCall, RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const msg = error?.message || '';
    const isChunkError =
      /Loading chunk|dynamically imported module|Failed to fetch|Importing a module script failed/i.test(
        msg,
      );
    return { hasError: true, isChunkError };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // 纯本地零上报，不向任何第三方发送报错遥测
  }

  handleRetry = () => {
    this.setState({ hasError: false, isChunkError: false });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <div
          role="alert"
          className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sig-warn-bg)] text-[var(--sig-warn-text)]">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--ink-1)] sm:text-lg">
                {this.state.isChunkError
                  ? '网络连接波动或版本刚更新，模块未能加载完成'
                  : '当前页面出现意外中断'}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                {this.state.isChunkError
                  ? '请检查网络后点击下方「刷新加载最新版」；如果你已将理直缓存到本地，刷新即可恢复正常使用。'
                  : '别担心，你在本机填写的维权进度仍安全保存在浏览器本地。点击下方按钮即可恢复。'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
            >
              <RefreshCw className="h-4 w-4" />
              刷新加载最新版
            </button>
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2 text-sm font-semibold text-[var(--ink-1)] transition hover:border-[var(--accent-border)] active:scale-[0.98]"
            >
              返回首页重试
            </button>
          </div>

          {/* 断网或故障时的紧急直拨兜底 */}
          <div className="mt-6 rounded-xl border border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)] p-4">
            <p className="text-xs font-bold text-[var(--sig-danger-text)] sm:text-sm">
              如遇诈骗或紧急人身财产险情，无需等待页面加载，直接拨打：
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              <a
                href="tel:110"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--sig-danger)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--sig-danger-hover)]"
              >
                <PhoneCall className="h-4 w-4" />
                拨打 110 紧急止付
              </a>
              <a
                href="tel:96110"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] px-4 py-2 text-sm font-bold text-[var(--sig-danger-text)]"
              >
                <PhoneCall className="h-4 w-4" />
                拨打 96110 反诈专线
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
