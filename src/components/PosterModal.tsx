import { useEffect, useState } from 'react';
import { Check, Download, Image as ImageIcon, Share2, X } from 'lucide-react';

interface PosterModalProps {
  title: string;
  fileName: string;
  dataUrl: string;
  theme?: 'danger' | 'accent' | 'warm';
  shareText?: string;
  onClose: () => void;
}

export function PosterModal({
  title,
  fileName,
  dataUrl,
  theme = 'danger',
  shareText = '发给家人朋友的理直急救长图，建议保存相册！',
  onClose,
}: PosterModalProps) {
  const [downloaded, setDownloaded] = useState(false);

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

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${fileName.replace(/[\\/:*?"<>|]/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const handleNativeShareImage = async () => {
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File(
        [blob],
        `${fileName.replace(/[\\/:*?"<>|]/g, '_')}.png`,
        { type: 'image/png' },
      );
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title,
          text: shareText,
          files: [file],
        });
        return;
      }
    } catch {
      // 用户取消或系统不支持文件分享，降级直接下载
    }
    handleDownload();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="poster-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
      >
        {/* 移动端抓手 */}
        <div
          className="flex shrink-0 justify-center bg-[var(--surface-card)] pt-2.5 pb-1 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-9 rounded-full bg-[var(--grabber)]" />
        </div>

        {/* 顶栏 */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                theme === 'danger'
                  ? 'bg-[var(--sig-danger)] text-white'
                  : theme === 'warm'
                    ? 'bg-[var(--sig-warm-icon-bg)] text-[var(--sig-warm-icon-on)]'
                    : 'bg-[var(--accent)] text-white'
              }`}
            >
              <ImageIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="poster-modal-title"
                className="truncate text-sm font-bold text-[var(--ink-1)] sm:text-base"
              >
                {title}
              </h2>
              <p className="text-xs text-[var(--ink-3)]">
                纯本机高清生成 · 零隐私上传 · 微信内长按可直接转发
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭长图预览"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--ink-3)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-1)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 微信内长按保存提示条 */}
        <div className="shrink-0 border-b border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] px-4 py-2.5 text-center text-xs font-bold text-[var(--sig-safe-text)] sm:text-sm">
          微信 / 手机端：直接长按下方图片，即可保存相册或转发给朋友 / 微信群！
        </div>

        {/* 可滚动长图预览区 */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface-subtle)] p-3 sm:p-5">
          <img
            src={dataUrl}
            alt={title}
            className="mx-auto w-full max-w-[560px] rounded-2xl border border-[var(--border-subtle)] bg-white shadow-md"
          />
        </div>

        {/* 底部操作栏 */}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
          <button
            type="button"
            onClick={handleNativeShareImage}
            className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition active:scale-[0.98] sm:flex-none sm:text-sm ${
              theme === 'warm'
                ? 'border-[var(--sig-warm-border)] bg-[var(--sig-warm-bg)] text-[var(--sig-warm-text)] hover:bg-[var(--sig-warm-bg-soft)]'
                : 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-white'
            }`}
          >
            <Share2 className="h-4 w-4" />
            {theme === 'warm' ? '分享卡片给朋友' : '分享图片给家人'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-5 py-2 text-xs font-extrabold shadow-xs transition active:scale-[0.98] sm:flex-none sm:text-sm ${
              theme === 'danger'
                ? 'bg-[var(--sig-danger)] text-white hover:bg-[var(--sig-danger-hover)]'
                : theme === 'warm'
                  ? 'bg-[var(--sig-warm)] text-[var(--sig-warm-on)] hover:bg-[var(--sig-warm-hover)]'
                  : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
            }`}
          >
            {downloaded ? (
              <>
                <Check className="h-4 w-4" />
                已保存高清长图
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                下载高清 PNG 长图
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
