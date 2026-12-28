import type {
  AnswerMap,
  CalculationLine,
  DocumentTemplate,
  LawArticle,
  Scenario,
  ScenarioEvidence,
} from '../types/knowledge.ts';
import { formatYuan } from './ruleEngine.ts';

export interface RenderContext {
  scenario: Scenario;
  template: DocumentTemplate;
  answers: AnswerMap;
  extraFields: Record<string, string>;
  calcLines: CalculationLine[];
  grandTotal: number;
  citedLaws: LawArticle[];
  checkedEvidences: ScenarioEvidence[];
}

function getTodayZh(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}年${m}月${d}日`;
}

function resolvePath(pathStr: string, data: Record<string, unknown>): unknown {
  const parts = pathStr.trim().split('.');
  let cur: unknown = data;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return undefined;
    }
  }
  return cur;
}

function formatCitedArticles(citedLaws: LawArticle[]): string {
  if (citedLaws.length === 0) return '相关法律法规规定';
  const grouped = new Map<string, string[]>();
  for (const law of citedLaws) {
    const embedded = law.article.trim().match(/^《([^》]+)》\s*(.+)$/);
    const title = embedded ? embedded[1].trim() : law.lawTitle;
    const art = embedded ? embedded[2].trim() : law.article.trim();
    const list = grouped.get(title) ?? [];
    if (!list.includes(art)) {
      list.push(art);
    }
    grouped.set(title, list);
  }
  return Array.from(grouped.entries())
    .map(([title, articles]) => `《${title}》${articles.join('、')}`)
    .join('、');
}

export function renderDocumentMarkdown(ctx: RenderContext): string {
  const {
    answers,
    extraFields,
    calcLines,
    grandTotal,
    citedLaws,
    checkedEvidences,
    template,
  } = ctx;

  // 合并默认 extraFields
  const mergedFields: Record<string, string> = {};
  for (const f of template.extraFields) {
    mergedFields[f.key] = (extraFields[f.key] ?? f.defaultValue ?? '').trim();
  }

  // 构建按法典归类的权威法条引用文本（杜绝跨法律张冠李戴）
  const citedArticles = formatCitedArticles(citedLaws);

  // 构建精算明细文本
  const calcSummary =
    calcLines.length > 0
      ? calcLines
          .map(
            (line, i) =>
              `${i + 1}. **${line.label}**：约人民币 **${formatYuan(line.amount)} 元**（${line.formula}）；`,
          )
          .join('\n') +
        (calcLines.length > 1
          ? `\n- **参考合计总额**：约人民币 **${formatYuan(grandTotal)} 元**（最终以实际凭证及裁判核定为准）。`
          : '')
      : '请结合实际凭证核定具体金额与法定诉求。';

  // 构建证据清单 Markdown 表格
  const evidenceTable =
    checkedEvidences.length > 0
      ? [
          '| 序号 | 证据名称 | 证明目的 |',
          '| :---: | :--- | :--- |',
          ...checkedEvidences.map(
            (ev, idx) => `| ${idx + 1} | ${ev.name} | ${ev.purpose} |`,
          ),
        ].join('\n')
      : '（你尚未在「证据自检表」中勾选已准备好的证据，勾选后此处将自动生成规范证据目录表格。）';

  const dataBag: Record<string, unknown> = {
    ...mergedFields,
    answers,
    citedArticles,
    calcSummary,
    evidenceTable,
    grandTotal: formatYuan(grandTotal),
    today: getTodayZh(),
  };

  let output = template.body;

  // 1. 处理 {{#if expr}}...{{/if}} 条件块
  output = output.replace(
    /\{\{#if\s+([^}]+)\}\}([\s\S]*?)\{\{\/if\}\}/g,
    (_match, rawExpr: string, inner: string) => {
      const expr = rawExpr.trim();
      const neg = expr.startsWith('!');
      const key = neg ? expr.slice(1).trim() : expr;
      const val = resolvePath(key, dataBag);
      const truthy = Boolean(val) && val !== 0 && val !== '0';
      const show = neg ? !truthy : truthy;
      return show ? inner.trim() : '';
    },
  );

  // 2. 处理 {{var | blank}} 与 {{var}}
  output = output.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, rawExpr: string) => {
    const [rawKey, rawFilter] = rawExpr.split('|').map((s) => s.trim());
    const val = resolvePath(rawKey, dataBag);
    const str = val === undefined || val === null ? '' : String(val).trim();
    if (!str) {
      return rawFilter === 'blank' ? '________________' : '';
    }
    return str;
  });

  // 清理多余连续空行
  return output.replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * 转为适合直接粘贴到微信 / 12315 / 12333 表单的干净纯文本
 */
export function markdownToPlainText(md: string): string {
  return md
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\|\s*:?-+:?\s*\|.*$/gm, '')
    .replace(/^\|(.+)\|$/gm, (_m, row: string) =>
      row
        .split('|')
        .map((c) => c.trim())
        .join('  |  '),
    )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * 纯前端本地生成可编辑的标准 Word (.docx) 文档并触发下载
 */
export async function downloadAsDocx(title: string, markdown: string): Promise<void> {
  const {
    AlignmentType,
    Document,
    HeadingLevel,
    Packer,
    Paragraph,
    TextRun,
  } = await import('docx');
  const lines = markdown.split('\n');
  const paragraphs: InstanceType<typeof Paragraph>[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      paragraphs.push(new Paragraph({ text: '' }));
      continue;
    }

    if (line.startsWith('# ')) {
      paragraphs.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 240 },
          children: [
            new TextRun({
              text: line.slice(2).trim(),
              bold: true,
              size: 32,
              font: 'SimSun',
            }),
          ],
        }),
      );
      continue;
    }

    if (line.startsWith('## ')) {
      paragraphs.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 240, after: 120 },
          children: [
            new TextRun({
              text: line.slice(3).trim(),
              bold: true,
              size: 26,
              font: 'SimSun',
            }),
          ],
        }),
      );
      continue;
    }

    if (line.startsWith('### ')) {
      paragraphs.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 180, after: 80 },
          children: [
            new TextRun({
              text: line.slice(4).trim(),
              bold: true,
              size: 24,
              font: 'SimSun',
            }),
          ],
        }),
      );
      continue;
    }

    if (line === '---') {
      continue;
    }

    const isBlockquote = line.startsWith('>');
    const normalizedLine = isBlockquote ? line.replace(/^>\s?/, '').trim() : line;

    // 解析行内 **粗体**
    const cleanLine = normalizedLine.startsWith('|')
      ? normalizedLine
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
          .join('    ')
      : normalizedLine;

    if (/^:?-+:?(\s+:?-+:?)*$/.test(cleanLine)) continue;

    const runs: InstanceType<typeof TextRun>[] = [];
    const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('**') && part.endsWith('**')) {
        runs.push(
          new TextRun({
            text: part.slice(2, -2),
            bold: true,
            size: 24,
            font: 'SimSun',
          }),
        );
      } else {
        runs.push(
          new TextRun({
            text: part,
            size: 24,
            font: 'SimSun',
          }),
        );
      }
    }

    paragraphs.push(
      new Paragraph({
        indent: isBlockquote ? { left: 420 } : undefined,
        spacing: { line: 360, after: 120 },
        children: runs,
      }),
    );
  }

  // 底部免责说明
  paragraphs.push(
    new Paragraph({
      spacing: { before: 360 },
      children: [
        new TextRun({
          text: '注：本文书由开源工具「理直 (LiZhi)」纯本地生成，仅提供格式排版参考，不构成正式法律意见。递交前请务必核对真实事实与最新法律规定。',
          size: 18,
          color: '666666',
          font: 'SimSun',
        }),
      ],
    }),
  );

  const doc = new Document({
    sections: [{ properties: {}, children: paragraphs }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/[\\/:*?"<>|]/g, '_')}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // 延迟释放 Blob URL，避免 iOS Safari 同步撤销导致下载中断
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
