import type { ReactNode } from 'react';

interface MarkdownDocPreviewProps {
  markdown: string;
}

function renderInlineBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[var(--ink-1)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function MarkdownDocPreview({ markdown }: MarkdownDocPreviewProps) {
  const lines = markdown.split('\n');
  const blocks: ReactNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith('# ')) {
      blocks.push(
        <h1
          key={i}
          className="font-serif-cn mb-5 text-center text-xl font-bold tracking-wide text-[var(--ink-1)]"
        >
          {line.slice(2).trim()}
        </h1>,
      );
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h2
          key={i}
          className="font-serif-cn mt-5 mb-2.5 text-base font-bold text-[var(--ink-1)]"
        >
          {line.slice(3).trim()}
        </h2>,
      );
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push(
        <h3
          key={i}
          className="mt-4 mb-1.5 text-sm font-bold text-[var(--ink-1)]"
        >
          {line.slice(4).trim()}
        </h3>,
      );
      i++;
      continue;
    }

    if (line === '---') {
      blocks.push(
        <hr key={i} className="my-5 border-[var(--border-strong)]" />,
      );
      i++;
      continue;
    }

    if (line.startsWith('>')) {
      blocks.push(
        <blockquote
          key={i}
          className="my-3 rounded-r-xl border-l-4 border-[var(--accent)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm leading-7 text-[var(--ink-1)]"
        >
          {renderInlineBold(line.replace(/^>\s?/, '').trim())}
        </blockquote>,
      );
      i++;
      continue;
    }

    // Markdown 表格块（用于自动生成的证据清单）
    if (line.startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const rows = tableLines
        .filter((r) => !/^\|\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?$/.test(r))
        .map((r) =>
          r
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim()),
        );
      if (rows.length > 0) {
        const [header, ...bodyRows] = rows;
        blocks.push(
          <div key={`tbl-${i}`} className="my-3 overflow-x-auto">
            <table className="w-full border-collapse border border-[var(--border-strong)] text-sm">
              <thead>
                <tr className="bg-[var(--surface-subtle)]">
                  {header.map((cell, ci) => (
                    <th
                      key={ci}
                      className="border border-[var(--border-strong)] px-3 py-2 text-left font-semibold text-[var(--ink-1)]"
                    >
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className="border border-[var(--border-strong)] px-3 py-2 align-top text-[var(--ink-2)]"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
      }
      continue;
    }

    if (line.startsWith('- ')) {
      blocks.push(
        <p
          key={i}
          className="my-1.5 pl-4 text-sm leading-7 text-[var(--ink-2)]"
        >
          • {renderInlineBold(line.slice(2))}
        </p>,
      );
      i++;
      continue;
    }

    blocks.push(
      <p key={i} className="my-2 text-sm leading-7 text-[var(--ink-2)]">
        {renderInlineBold(line)}
      </p>,
    );
    i++;
  }

  return (
    <div className="print-only-sheet break-words rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 py-6 shadow-sm sm:px-10 sm:py-10">
      {blocks}
      <p className="mt-6 border-t border-dashed border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--ink-3)] sm:mt-8">
        注：本文书由免费开源工具「理直 (LiZhi)」在您的浏览器本地生成，仅提供法律条文整理与格式排版参考，不构成正式法律意见。
      </p>
    </div>
  );
}
