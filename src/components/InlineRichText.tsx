import { Fragment } from 'react';

interface InlineRichTextProps {
  text: string;
  strongClassName?: string;
}

/**
 * 去除行内 Markdown 加粗标记（用于剪贴板复制、无障碍标签等纯文本场景）
 */
export function stripInlineMarkdown(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '$1');
}

/**
 * 安全解析行内 **加粗** 语法为语义化 <strong> 标签（纯 React 节点，零 innerHTML）
 */
export function InlineRichText({
  text,
  strongClassName = 'font-bold text-[var(--ink-1)]',
}: InlineRichTextProps) {
  if (!text.includes('**')) {
    return <>{text}</>;
  }

  const parts = text.split(/(\*\*[^*]+?\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} className={strongClassName}>
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}
