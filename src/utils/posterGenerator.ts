import type { Category, LawArticle, Scenario } from '../types/knowledge';
import type { ScenarioAntiFraudGuide } from '../data/antifraudData';
import type { ComfortCard } from '../data/warmthData';
import { stripInlineMarkdown } from '../components/InlineRichText';

const LOGICAL_WIDTH = 900;
const SCALE = 2; // 1800px 视网膜高清输出，微信转发依然字字锐利
const PAD_X = 48;
const CONTENT_W = LOGICAL_WIDTH - PAD_X * 2;
const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const FONT_MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", monospace';

function setFont(
  ctx: CanvasRenderingContext2D,
  size: number,
  weight: 400 | 600 | 700 | 800 = 400,
  mono = false,
) {
  ctx.font = `${weight} ${size}px ${mono ? FONT_MONO : FONT_SANS}`;
}

/**
 * 中英文混排自动换行（按字符精确测量宽度，绝不裁切越界）
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  maxWidth: number,
): string[] {
  const text = stripInlineMarkdown(rawText).replace(/\r\n/g, '\n');
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of Array.from(para)) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  startY: number,
  lineHeight: number,
): number {
  let y = startY;
  for (const line of lines) {
    if (line) {
      ctx.fillText(line, x, y);
    }
    y += lineHeight;
  }
  return y;
}

function createMeasureContext(): CanvasRenderingContext2D {
  const c = document.createElement('canvas');
  c.width = 10;
  c.height = 10;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('当前浏览器不支持 Canvas 绘图');
  return ctx;
}

function renderToDataUrl(
  totalHeight: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): string {
  const canvas = document.createElement('canvas');
  canvas.width = LOGICAL_WIDTH * SCALE;
  canvas.height = Math.ceil(totalHeight) * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('当前浏览器不支持 Canvas 绘图');
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = 'top';
  paint(ctx);
  return canvas.toDataURL('image/png');
}

/**
 * 1. 生成《发给全家人的反诈急救长图》（适合直接发家族微信群、爸妈保存相册）
 */
export function generateFamilyAntiFraudPoster(): string {
  const mctx = createMeasureContext();

  const ironRules = [
    {
      num: '1',
      title: '微信 / 支付宝 / 抖音「百万保障」永久免费！',
      desc: '凡打电话说免费期到期每月扣 800~2000 元、让下载会议软件关闭的，100% 是骗子，立刻挂断！',
    },
    {
      num: '2',
      title: '手机突然黑屏或开了「屏幕共享」：10 秒物理断网！',
      desc: '别等进度条！立刻 ①拔出手机 SIM 卡 ②拔掉家里 Wi-Fi 电源 ③长按电源键 10 秒强关机，再用家人手机打银行电话挂失！',
    },
    {
      num: '3',
      title: '凡让买黄金 / 取现金叫网约车或快递送货「充值投资」，100% 是诈骗！',
      desc: '一切刷单都是诈骗！若黄金/现金已在路上，立刻同时打 110 和快递/网约车客服让司机原地停车拦截！',
    },
    {
      num: '4',
      title: 'AI 换脸视频借钱 / 「孙子出车祸要十万现金别告诉爸妈」',
      desc: '立刻挂断！亲自拨打孩子或亲友原来存的手机号视频确认，真警察绝不会让私下拿现金去路边保释！',
    },
    {
      num: '5',
      title: '放款前、领国家养老补贴前、追回被骗款前要你先交钱 = 100% 诈骗！',
      desc: '国家发养老金、公安追赃返还全程 0 元免费；发现父母被骗千万别骂，先温和安抚，30 分钟内陪报 110 止付！',
    },
  ];

  const phoneCards: Array<{ group: string; items: string[] }> = [
    {
      group: '主流银行 24 小时挂失锁卡（输了验证码/被盗刷立刻打）',
      items: [
        '工行 95588   ·   农行 95599   ·   中行 95566   ·   建行 95533',
        '交行 95559   ·   邮储 95580   ·   招行 95555   ·   平安 95511',
        '浦发 95528   ·   中信 95558   ·   光大 95595   ·   民生 95568',
      ],
    },
    {
      group: '支付平台 / 在途黄金拦截 / 免费关境外来电',
      items: [
        '微信支付 95017   ·   支付宝 95188   ·   抖音客服 95152',
        '顺丰 95338   ·   滴滴 957659   ·   高德打车 400-880-2252   ·   货拉拉 95036',
        '免费关境外来电：移动 10086   ·   联通 10010   ·   电信 10000',
      ],
    },
  ];

  // 第一遍测量高度
  const ruleLayouts = ironRules.map((r) => {
    setFont(mctx, 27, 800);
    const titleLines = wrapText(mctx, r.title, CONTENT_W - 104);
    setFont(mctx, 23, 400);
    const descLines = wrapText(mctx, r.desc, CONTENT_W - 104);
    const boxH = 26 + titleLines.length * 36 + 10 + descLines.length * 33 + 24;
    return { ...r, titleLines, descLines, boxH };
  });

  const phoneLayouts = phoneCards.map((p) => {
    const itemLines: string[][] = [];
    setFont(mctx, 22, 700, true);
    for (const row of p.items) {
      itemLines.push(wrapText(mctx, row, CONTENT_W - 56));
    }
    const lineCount = itemLines.reduce((s, arr) => s + arr.length, 0);
    const boxH = 24 + 34 + 14 + lineCount * 36 + 20;
    return { ...p, itemLines, boxH };
  });

  const headerH = 250;
  const emergencyH = 216;
  const rulesHeaderH = 66;
  const rulesTotalH =
    ruleLayouts.reduce((s, r) => s + r.boxH, 0) + (ruleLayouts.length - 1) * 18;
  const phonesHeaderH = 66;
  const phonesTotalH =
    phoneLayouts.reduce((s, p) => s + p.boxH, 0) +
    (phoneLayouts.length - 1) * 18;
  const footerH = 128;

  const totalH =
    headerH +
    32 +
    emergencyH +
    36 +
    rulesHeaderH +
    rulesTotalH +
    36 +
    phonesHeaderH +
    phonesTotalH +
    36 +
    footerH;

  return renderToDataUrl(totalH, (ctx) => {
    // 纸感暖白底
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, totalH);

    // 1. 顶部深红醒目公益头图
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, headerH);

    // 顶部胶囊徽标（按文字实测宽度动态贴合，绝不溢边）
    const topBadge = '理直 LiZhi · 全民反诈公益长图';
    setFont(ctx, 21, 700);
    const topBadgeW = Math.min(CONTENT_W, Math.ceil(ctx.measureText(topBadge).width) + 44);
    drawRoundedRect(ctx, PAD_X, 34, topBadgeW, 42, 21);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(topBadge, PAD_X + 22, 44);

    setFont(ctx, 48, 800);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('发给全家人的反诈救命图', PAD_X, 98);

    setFont(ctx, 25, 400);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText('建议爸妈存到手机相册 · 遇事别慌，先停 10 秒对照看！', PAD_X, 166);

    let y = headerH + 32;

    // 2. 两个超大救命电话卡片（110 & 96110）
    const gap = 22;
    const halfW = (CONTENT_W - gap) / 2;

    // 110 卡片
    drawRoundedRect(ctx, PAD_X, y, halfW, emergencyH, 24);
    ctx.fillStyle = '#FEF2F2';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();

    setFont(ctx, 56, 800, true);
    ctx.fillStyle = '#B91C1C';
    ctx.fillText('110', PAD_X + 28, y + 24);
    setFont(ctx, 24, 800);
    ctx.fillStyle = '#991B1B';
    ctx.fillText('已转钱 / 黄金在途立刻打', PAD_X + 28, y + 96);
    setFont(ctx, 20, 400);
    ctx.fillStyle = '#374151';
    const d110 = wrapText(
      ctx,
      '黄金 30 分钟内直接报：骗子收款卡号 + 精确金额 + 转账时间！',
      halfW - 56,
    );
    drawLines(ctx, d110, PAD_X + 28, y + 136, 28);

    // 96110 卡片
    const rightX = PAD_X + halfW + gap;
    drawRoundedRect(ctx, rightX, y, halfW, emergencyH, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1E3A5F';
    ctx.stroke();

    setFont(ctx, 56, 800, true);
    ctx.fillStyle = '#1E3A5F';
    ctx.fillText('96110', rightX + 28, y + 24);
    setFont(ctx, 24, 800);
    ctx.fillStyle = '#111827';
    ctx.fillText('全国反诈专线（免费核实）', rightX + 28, y + 96);
    setFont(ctx, 20, 400);
    ctx.fillStyle = '#374151';
    const d96110 = wrapText(
      ctx,
      '拿不准是不是骗子、劝不住老人立刻打！96110 来电一定接听！',
      halfW - 56,
    );
    drawLines(ctx, d96110, rightX + 28, y + 136, 28);

    y += emergencyH + 36;

    // 3. 5 条必背反诈铁律
    setFont(ctx, 32, 800);
    ctx.fillStyle = '#111827';
    ctx.fillText('一、全家人必背 5 条防骗铁律（大白话）', PAD_X, y + 8);
    y += rulesHeaderH;

    for (const r of ruleLayouts) {
      drawRoundedRect(ctx, PAD_X, y, CONTENT_W, r.boxH, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#E5E7EB';
      ctx.stroke();

      // 序号圆徽章
      ctx.beginPath();
      ctx.arc(PAD_X + 42, y + 46, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#B91C1C';
      ctx.fill();
      setFont(ctx, 24, 800, true);
      ctx.fillStyle = '#FFFFFF';
      const nw = ctx.measureText(r.num).width;
      ctx.fillText(r.num, PAD_X + 42 - nw / 2, y + 33);

      setFont(ctx, 27, 800);
      ctx.fillStyle = '#111827';
      let ty = drawLines(ctx, r.titleLines, PAD_X + 80, y + 26, 36);
      ty += 10;
      setFont(ctx, 23, 400);
      ctx.fillStyle = '#374151';
      drawLines(ctx, r.descLines, PAD_X + 80, ty, 33);

      y += r.boxH + 18;
    }

    y += 18;

    // 4. 官方真实急救电话速查卡
    setFont(ctx, 32, 800);
    ctx.fillStyle = '#111827';
    ctx.fillText('二、官方真实挂失与拦截电话（别百度搜假客服！）', PAD_X, y + 8);
    y += phonesHeaderH;

    for (const p of phoneLayouts) {
      drawRoundedRect(ctx, PAD_X, y, CONTENT_W, p.boxH, 20);
      ctx.fillStyle = '#ECFDF5';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#A7F3D0';
      ctx.stroke();

      setFont(ctx, 24, 800);
      ctx.fillStyle = '#065F46';
      ctx.fillText(p.group, PAD_X + 28, y + 24);

      let py = y + 72;
      setFont(ctx, 22, 700, true);
      ctx.fillStyle = '#111827';
      for (const wrapped of p.itemLines) {
        py = drawLines(ctx, wrapped, PAD_X + 28, py, 36);
      }
      y += p.boxH + 18;
    }

    y += 18;

    // 5. 底部公益署名
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(0, y, LOGICAL_WIDTH, footerH);
    setFont(ctx, 24, 700);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('理直 (LiZhi) · 免费开源（AGPL-3.0）· 纯本地运行零隐私上传', PAD_X, y + 28);
    setFont(ctx, 20, 400);
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.fillText(
      '多一次转发，可能就帮家人保住一辈子积蓄 · 线上工具：siriuscooper.github.io/LiZhi',
      PAD_X,
      y + 72,
    );
  });
}

/**
 * 2. 生成单个反诈专题的《大字防骗长图》（支持全部 8 篇反诈专题）
 */
export function generateScenarioAntiFraudPoster(
  scenario: Scenario,
  guide: ScenarioAntiFraudGuide | undefined,
): string {
  const mctx = createMeasureContext();

  const title = guide?.plainTitle ?? scenario.title;
  const audience = guide?.audienceLabel ?? '全民反诈专题';
  const verdict = guide?.oneLineVerdict ?? scenario.summary;
  const scamSteps = guide?.scamSteps ?? [];
  const rescueActions =
    scenario.firstActionBranches?.missedActions ?? scenario.firstActions;
  const phones = guide?.quickPhones ?? [
    { label: '110 紧急止付报警', number: '110', when: '已转钱或黄金在途立刻拨打', urgent: true },
    { label: '96110 全国反诈专线', number: '96110', when: '拿不准先免费核实', urgent: true },
  ];

  // 第一遍测量
  setFont(mctx, 40, 800);
  const titleLines = wrapText(mctx, title, CONTENT_W);
  const headerH = 98 + titleLines.length * 52 + 44;

  setFont(mctx, 26, 800);
  const verdictLines = wrapText(mctx, verdict, CONTENT_W - 60);
  const verdictH = 26 + 34 + 12 + verdictLines.length * 38 + 26;

  const stepLayouts = scamSteps.map((st) => {
    setFont(mctx, 25, 800);
    const tLines = wrapText(mctx, `${st.step}：${st.title}`, CONTENT_W - 56);
    setFont(mctx, 22, 400);
    const dLines = wrapText(mctx, st.detail, CONTENT_W - 56);
    const h = 22 + tLines.length * 34 + 8 + dLines.length * 32 + 22;
    return { tLines, dLines, h };
  });

  const rescueLayouts = rescueActions.slice(0, 3).map((act, idx) => {
    setFont(mctx, 24, 800);
    const tLines = wrapText(
      mctx,
      `${idx + 1}. ${act.title}`,
      CONTENT_W - 56,
    );
    setFont(mctx, 21, 400);
    const dLines = wrapText(mctx, act.detail, CONTENT_W - 56);
    const h = 22 + tLines.length * 33 + 8 + dLines.length * 30 + 20;
    return { window: act.window, tLines, dLines, h };
  });

  const phoneLayouts = phones.slice(0, 6).map((p) => {
    const labelAlreadyHasNumber = p.label.includes(p.number);
    const headFullText = labelAlreadyHasNumber
      ? p.label
      : `${p.label}：${p.number}`;
    setFont(mctx, 25, 800);
    const headLines = wrapText(mctx, headFullText, CONTENT_W - 56);
    setFont(mctx, 21, 400);
    const wLines = wrapText(mctx, p.when, CONTENT_W - 56);
    const h = 20 + headLines.length * 34 + 8 + wLines.length * 29 + 18;
    return { ...p, labelAlreadyHasNumber, headLines, wLines, h };
  });

  const secTitleH = 56;
  const stepsTotalH =
    stepLayouts.length > 0
      ? secTitleH +
        stepLayouts.reduce((s, x) => s + x.h, 0) +
        (stepLayouts.length - 1) * 14 +
        30
      : 0;
  const rescueTotalH =
    secTitleH +
    rescueLayouts.reduce((s, x) => s + x.h, 0) +
    (rescueLayouts.length - 1) * 14 +
    30;
  const phonesTotalH =
    secTitleH +
    phoneLayouts.reduce((s, x) => s + x.h, 0) +
    (phoneLayouts.length - 1) * 12 +
    30;
  const footerH = 122;

  const totalH =
    headerH +
    28 +
    verdictH +
    30 +
    stepsTotalH +
    rescueTotalH +
    phonesTotalH +
    footerH;

  return renderToDataUrl(totalH, (ctx) => {
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, totalH);

    // 1. 顶部标题带
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, headerH);

    const afBadgeText = `理直反诈专题 · ${audience}`;
    setFont(ctx, 20, 700);
    const afBadgeW = Math.min(
      CONTENT_W,
      Math.ceil(ctx.measureText(afBadgeText).width) + 40,
    );
    drawRoundedRect(ctx, PAD_X, 30, afBadgeW, 40, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(afBadgeText, PAD_X + 20, 40);

    setFont(ctx, 40, 800);
    ctx.fillStyle = '#FFFFFF';
    drawLines(ctx, titleLines, PAD_X, 94, 52);

    let y = headerH + 28;

    // 2. 一句话记住就能防住（高亮铁律卡）
    drawRoundedRect(ctx, PAD_X, y, CONTENT_W, verdictH, 22);
    ctx.fillStyle = '#FEF2F2';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();

    setFont(ctx, 22, 800);
    ctx.fillStyle = '#B91C1C';
    ctx.fillText('★ 一句话记住就能防住（建议发给家人看）', PAD_X + 30, y + 24);
    setFont(ctx, 26, 800);
    ctx.fillStyle = '#111827';
    drawLines(ctx, verdictLines, PAD_X + 30, y + 66, 38);

    y += verdictH + 30;

    // 3. 骗子怎么一步步下套
    if (stepLayouts.length > 0) {
      setFont(ctx, 30, 800);
      ctx.fillStyle = '#111827';
      ctx.fillText('一、看清套路：骗子怎么一步步下套', PAD_X, y + 6);
      y += secTitleH;

      for (const st of stepLayouts) {
        drawRoundedRect(ctx, PAD_X, y, CONTENT_W, st.h, 18);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#E5E7EB';
        ctx.stroke();

        setFont(ctx, 25, 800);
        ctx.fillStyle = '#991B1B';
        let sy = drawLines(ctx, st.tLines, PAD_X + 28, y + 22, 34);
        sy += 8;
        setFont(ctx, 22, 400);
        ctx.fillStyle = '#374151';
        drawLines(ctx, st.dLines, PAD_X + 28, sy, 32);
        y += st.h + 14;
      }
      y += 16;
    }

    // 4. 遇到之后立刻照做（黄金急救步骤）
    setFont(ctx, 30, 800);
    ctx.fillStyle = '#111827';
    ctx.fillText('二、万一遇上/已转钱：黄金急救 3 步照着做', PAD_X, y + 6);
    y += secTitleH;

    for (const act of rescueLayouts) {
      drawRoundedRect(ctx, PAD_X, y, CONTENT_W, act.h, 18);
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#FCD34D';
      ctx.stroke();

      setFont(ctx, 24, 800);
      ctx.fillStyle = '#92400E';
      let ay = drawLines(ctx, act.tLines, PAD_X + 28, y + 22, 33);
      ay += 8;
      setFont(ctx, 21, 400);
      ctx.fillStyle = '#1F2937';
      drawLines(ctx, act.dLines, PAD_X + 28, ay, 30);
      y += act.h + 14;
    }
    y += 16;

    // 5. 本篇核心官方真实电话
    setFont(ctx, 30, 800);
    ctx.fillStyle = '#111827';
    ctx.fillText('三、本篇必存真实官方电话（切勿搜假客服）', PAD_X, y + 6);
    y += secTitleH;

    for (const p of phoneLayouts) {
      drawRoundedRect(ctx, PAD_X, y, CONTENT_W, p.h, 16);
      ctx.fillStyle = p.urgent ? '#FEF2F2' : '#ECFDF5';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = p.urgent ? '#FCA5A5' : '#A7F3D0';
      ctx.stroke();

      let py = y + 20;
      if (p.headLines.length === 1 && !p.labelAlreadyHasNumber) {
        setFont(ctx, 25, 800);
        ctx.fillStyle = p.urgent ? '#B91C1C' : '#065F46';
        const labelText = `${p.label}：`;
        ctx.fillText(labelText, PAD_X + 28, py);
        const labelW = ctx.measureText(labelText).width;
        setFont(ctx, 26, 800, true);
        ctx.fillStyle = '#111827';
        ctx.fillText(p.number, PAD_X + 28 + labelW, py - 1);
        py += 34;
      } else {
        setFont(ctx, 25, 800);
        ctx.fillStyle = p.urgent ? '#B91C1C' : '#065F46';
        py = drawLines(ctx, p.headLines, PAD_X + 28, py, 34);
      }

      setFont(ctx, 21, 400);
      ctx.fillStyle = '#374151';
      drawLines(ctx, p.wLines, PAD_X + 28, py + 8, 29);
      y += p.h + 12;
    }
    y += 18;

    // 6. 底部公益署名
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(0, y, LOGICAL_WIDTH, footerH);
    setFont(ctx, 23, 700);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('理直 (LiZhi) · 全民反诈免费开源公益工具（AGPL-3.0）', PAD_X, y + 26);
    setFont(ctx, 19, 400);
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.fillText(
      '已转钱立刻打 110 · 拿不准先打 96110 · 纯前端本地生成，零隐私上传',
      PAD_X,
      y + 68,
    );
  });
}

/**
 * 3. 生成任意维权场景的《维权急救长图》（覆盖职场、保险、消费、居住、通信出行、金融执行全部场景）
 */
export function generateScenarioLegalPoster(
  scenario: Scenario,
  category: Category | undefined,
  laws: LawArticle[],
  isMissedBranch: boolean,
): string {
  const mctx = createMeasureContext();

  const actions = (
    isMissedBranch && scenario.firstActionBranches
      ? scenario.firstActionBranches.missedActions
      : scenario.firstActions
  ).slice(0, 3);
  const warnings = scenario.urgentWarnings.slice(0, 3);
  const topLaws = laws.slice(0, 3);
  const preferredScript =
    scenario.confrontationScripts.find((s) => s.stage === 'evidence') ??
    scenario.confrontationScripts[0];

  const badgeText = `${category?.name ?? '维权急救箱'} · ${isMissedBranch ? '事前没做补救版' : '遇事急救长图'}`;
  const hotlineLine = category?.hotline ? `官方热线：${category.hotline}` : '';

  // 第一遍测量
  setFont(mctx, 38, 800);
  const titleLines = wrapText(mctx, scenario.title, CONTENT_W);
  setFont(mctx, 21, 600);
  const metaLines = wrapText(
    mctx,
    `法定时效：${scenario.statuteOfLimitations.duration}${hotlineLine ? `  |  ${hotlineLine}` : ''}`,
    CONTENT_W,
  );
  const headerH = 92 + titleLines.length * 50 + 14 + metaLines.length * 30 + 34;

  const secTitleH = 54;

  const actionLayouts = actions.map((act, idx) => {
    setFont(mctx, 19, 700);
    const winLines = wrapText(mctx, act.window, CONTENT_W - 56);
    setFont(mctx, 24, 800);
    const tLines = wrapText(mctx, `${idx + 1}. ${act.title}`, CONTENT_W - 56);
    setFont(mctx, 20, 400);
    const dLines = wrapText(mctx, act.detail, CONTENT_W - 56);
    const h =
      20 +
      winLines.length * 26 +
      10 +
      tLines.length * 33 +
      8 +
      dLines.length * 29 +
      20;
    return { winLines, tLines, dLines, h };
  });

  const warningLayouts = warnings.map((w, idx) => {
    setFont(mctx, 21, 600);
    const lines = wrapText(mctx, `${idx + 1}. ${w}`, CONTENT_W - 56);
    return lines;
  });
  const warningsBoxH =
    26 +
    warningLayouts.reduce((s, l) => s + l.length * 31 + 10, 0) +
    16;

  const lawLayouts = topLaws.map((law) => {
    setFont(mctx, 22, 800);
    const lawHeading = law.article.trim().startsWith('《')
      ? law.article.trim()
      : `《${law.lawShortTitle}》${law.article}`;
    const headLines = wrapText(mctx, lawHeading, CONTENT_W - 56);
    setFont(mctx, 20, 400);
    const sumLines = wrapText(mctx, law.plainSummary, CONTENT_W - 56);
    const h = 20 + headLines.length * 30 + 6 + sumLines.length * 29 + 18;
    return { headLines, sumLines, h };
  });

  let scriptLayout: { tagLines: string[]; sayLines: string[]; h: number } | null = null;
  if (preferredScript) {
    setFont(mctx, 20, 800);
    const tagLines = wrapText(mctx, preferredScript.tag, CONTENT_W - 56);
    setFont(mctx, 21, 600);
    const sayLines = wrapText(
      mctx,
      `“${preferredScript.sayThis}”`,
      CONTENT_W - 56,
    );
    scriptLayout = {
      tagLines,
      sayLines,
      h: 22 + tagLines.length * 28 + 10 + sayLines.length * 31 + 22,
    };
  }

  setFont(mctx, 18, 400);
  const legalFooterSubLines = wrapText(
    mctx,
    '纯前端本地生成零隐私上传 · 仅作公开法律科普参考，各地裁审口径可能存在差异 · siriuscooper.github.io/LiZhi',
    CONTENT_W,
  );
  const footerH = 68 + legalFooterSubLines.length * 26 + 24;

  const actionsTotalH =
    secTitleH +
    actionLayouts.reduce((s, a) => s + a.h, 0) +
    (actionLayouts.length - 1) * 14 +
    28;
  const warningsTotalH = secTitleH + warningsBoxH + 28;
  const lawsTotalH =
    lawLayouts.length > 0
      ? secTitleH +
        lawLayouts.reduce((s, l) => s + l.h, 0) +
        (lawLayouts.length - 1) * 12 +
        28
      : 0;
  const scriptTotalH = scriptLayout ? secTitleH + scriptLayout.h + 28 : 0;

  const totalH =
    headerH +
    28 +
    actionsTotalH +
    warningsTotalH +
    lawsTotalH +
    scriptTotalH +
    footerH;

  return renderToDataUrl(totalH, (ctx) => {
    ctx.fillStyle = '#F5F5F3';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, totalH);

    // 1. 顶部法务深蓝卷宗头图
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, headerH);

    const legalBadgeFull = `理直 LiZhi · ${badgeText}`;
    setFont(ctx, 19, 700);
    const legalBadgeW = Math.min(
      CONTENT_W,
      Math.ceil(ctx.measureText(legalBadgeFull).width) + 40,
    );
    drawRoundedRect(ctx, PAD_X, 28, legalBadgeW, 38, 19);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(legalBadgeFull, PAD_X + 20, 37);

    setFont(ctx, 38, 800);
    ctx.fillStyle = '#FFFFFF';
    let hy = drawLines(ctx, titleLines, PAD_X, 88, 50);
    hy += 10;
    setFont(ctx, 21, 600);
    ctx.fillStyle = '#FDE68A';
    drawLines(ctx, metaLines, PAD_X, hy, 30);

    let y = headerH + 28;

    // 2. 第一时间先做 3 件事
    setFont(ctx, 28, 800);
    ctx.fillStyle = '#111827';
    ctx.fillText(
      isMissedBranch
        ? '一、事前没做也别慌：立刻按这 3 步补救翻盘'
        : '一、遇到之后，立刻先做这 3 件事做保障',
      PAD_X,
      y + 6,
    );
    y += secTitleH;

    for (const act of actionLayouts) {
      drawRoundedRect(ctx, PAD_X, y, CONTENT_W, act.h, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isMissedBranch ? '#FCD34D' : '#A7F3D0';
      ctx.stroke();

      setFont(ctx, 19, 700);
      ctx.fillStyle = isMissedBranch ? '#92400E' : '#065F46';
      let ay = drawLines(ctx, act.winLines, PAD_X + 28, y + 20, 26);
      ay += 10;

      setFont(ctx, 24, 800);
      ctx.fillStyle = '#111827';
      ay = drawLines(ctx, act.tLines, PAD_X + 28, ay, 33);
      ay += 8;
      setFont(ctx, 20, 400);
      ctx.fillStyle = '#374151';
      drawLines(ctx, act.dLines, PAD_X + 28, ay, 29);

      y += act.h + 14;
    }
    y += 14;

    // 3. 急救红线（千万别踩坑）
    setFont(ctx, 28, 800);
    ctx.fillStyle = '#991B1B';
    ctx.fillText('二、此刻急救红线（千万别踩这些坑）', PAD_X, y + 6);
    y += secTitleH;

    drawRoundedRect(ctx, PAD_X, y, CONTENT_W, warningsBoxH, 18);
    ctx.fillStyle = '#FEF2F2';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FCA5A5';
    ctx.stroke();

    let wy = y + 24;
    setFont(ctx, 21, 600);
    ctx.fillStyle = '#7F1D1D';
    for (const wLines of warningLayouts) {
      wy = drawLines(ctx, wLines, PAD_X + 28, wy, 31);
      wy += 10;
    }
    y += warningsBoxH + 28;

    // 4. 可直接拿出的权威法律依据
    if (lawLayouts.length > 0) {
      setFont(ctx, 28, 800);
      ctx.fillStyle = '#111827';
      ctx.fillText('三、可直接拿出的权威法律武器', PAD_X, y + 6);
      y += secTitleH;

      for (const l of lawLayouts) {
        drawRoundedRect(ctx, PAD_X, y, CONTENT_W, l.h, 16);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#CBD5E1';
        ctx.stroke();

        setFont(ctx, 22, 800);
        ctx.fillStyle = '#1E3A5F';
        let ly = drawLines(ctx, l.headLines, PAD_X + 28, y + 20, 30);
        ly += 6;
        setFont(ctx, 20, 400);
        ctx.fillStyle = '#374151';
        drawLines(ctx, l.sumLines, PAD_X + 28, ly, 29);
        y += l.h + 12;
      }
      y += 16;
    }

    // 5. 实用沟通话术参考
    if (scriptLayout) {
      setFont(ctx, 28, 800);
      ctx.fillStyle = '#111827';
      ctx.fillText('四、冷静取证 / 沟通话术参考（可直接照念）', PAD_X, y + 6);
      y += secTitleH;

      drawRoundedRect(ctx, PAD_X, y, CONTENT_W, scriptLayout.h, 18);
      ctx.fillStyle = '#ECFDF5';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#6EE7B7';
      ctx.stroke();

      setFont(ctx, 20, 800);
      ctx.fillStyle = '#065F46';
      let scy = drawLines(ctx, scriptLayout.tagLines, PAD_X + 28, y + 22, 28);
      scy += 10;

      setFont(ctx, 21, 600);
      ctx.fillStyle = '#111827';
      drawLines(ctx, scriptLayout.sayLines, PAD_X + 28, scy, 31);
      y += scriptLayout.h + 28;
    }

    // 6. 底部开源与免责署名
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(0, y, LOGICAL_WIDTH, footerH);
    setFont(ctx, 23, 700);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(
      `理直 (LiZhi) · 免费开源（AGPL-3.0）· 最后核验：${scenario.lastVerifiedAt}`,
      PAD_X,
      y + 24,
    );
    setFont(ctx, 18, 400);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    drawLines(ctx, legalFooterSubLines, PAD_X, y + 66, 26);
  });
}

/**
 * 4. 暖心驿站 · 暖阳宽慰长图卡片（纯本地 Canvas 高清生成，适合保存留给自己或发给低谷中的朋友）
 */
export function generateWarmthCardPoster(card: ComfortCard): string {
  const mctx = createMeasureContext();
  const cardPadX = 44;
  const innerW = CONTENT_W - cardPadX * 2;

  setFont(mctx, 20, 700);
  const sitLines = wrapText(mctx, `此刻的你：${card.situation}`, innerW);

  setFont(mctx, 36, 800);
  const headLines = wrapText(mctx, card.headline, innerW);

  setFont(mctx, 23, 400);
  const paraBlocks = card.paragraphs.map((p) => wrapText(mctx, p, innerW));

  setFont(mctx, 25, 700);
  const quoteLines = wrapText(mctx, `「${card.posterQuote}」`, innerW - 48);

  setFont(mctx, 21, 600);
  const stepLines = wrapText(mctx, card.gentleStep, innerW - 40);

  setFont(mctx, 18, 400);
  const hotlineLines = wrapText(
    mctx,
    '如果已连续几周严重失眠、心悸或吃不下饭，请优先去正规三甲医院「睡眠门诊 / 心身医学科」，像发烧看医生一样照顾自己——世界比一间写字楼大得多。',
    innerW,
  );

  const topBannerH = 152;
  const bodyCardTopGap = 32;
  const sitH = sitLines.length * 30;
  const headH = headLines.length * 50;
  const parasH = paraBlocks.reduce((sum, ls) => sum + ls.length * 38 + 20, 0);
  const quoteBoxH = 28 + quoteLines.length * 38 + 28;
  const stepBoxH = 56 + stepLines.length * 32 + 24;
  const mainCardH =
    40 + sitH + 22 + headH + 26 + parasH + 14 + quoteBoxH + 24 + stepBoxH + 36;
  const hotlineBoxH = 26 + hotlineLines.length * 28 + 24;
  const footerH = 104;

  const totalHeight =
    topBannerH + bodyCardTopGap + mainCardH + 24 + hotlineBoxH + 32 + footerH;

  return renderToDataUrl(totalHeight, (ctx) => {
    // 柔和林间鼠尾草薄雾纸底
    ctx.fillStyle = '#F1F6F1';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, totalHeight);

    // 顶部沉稳森林鼠尾草横幅（松弛舒缓、高质感）
    ctx.fillStyle = '#3D6B45';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, topBannerH);

    // 顶部温和标签
    const badgeText = `理直 · 慢一点，你没有错 · ${card.tag}`;
    setFont(ctx, 20, 700);
    const badgeW = Math.min(CONTENT_W, mctx.measureText(badgeText).width + 36);
    drawRoundedRect(ctx, PAD_X, 34, badgeW, 38, 19);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(badgeText, PAD_X + 18, 44);

    setFont(ctx, 28, 700);
    ctx.fillStyle = '#F1F6F1';
    ctx.fillText('把这段安静的话存下来，难受的时候翻开看看', PAD_X, 94);

    let y = topBannerH + bodyCardTopGap;

    // 主体素雅暖白信纸卡片
    drawRoundedRect(ctx, PAD_X, y, CONTENT_W, mainCardH, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#C3DCC6';
    ctx.stroke();

    let cy = y + 40;
    const textX = PAD_X + cardPadX;

    setFont(ctx, 20, 700);
    ctx.fillStyle = '#2C5233';
    cy = drawLines(ctx, sitLines, textX, cy, 30);
    cy += 22;

    setFont(ctx, 36, 800);
    ctx.fillStyle = '#111827';
    cy = drawLines(ctx, headLines, textX, cy, 50);
    cy += 26;

    setFont(ctx, 23, 400);
    ctx.fillStyle = '#374151';
    for (const block of paraBlocks) {
      cy = drawLines(ctx, block, textX, cy, 38);
      cy += 20;
    }
    cy += 14;

    // 金句引用块
    drawRoundedRect(ctx, textX, cy, innerW, quoteBoxH, 16);
    ctx.fillStyle = '#F1F6F1';
    ctx.fill();
    ctx.fillStyle = '#3D6B45';
    ctx.fillRect(textX, cy + 16, 6, quoteBoxH - 32);

    setFont(ctx, 25, 700);
    ctx.fillStyle = '#2C5233';
    drawLines(ctx, quoteLines, textX + 26, cy + 28, 38);
    cy += quoteBoxH + 24;

    // 今天的一件小小止损动作
    drawRoundedRect(ctx, textX, cy, innerW, stepBoxH, 16);
    ctx.fillStyle = '#F7F6F2';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#D6D3CB';
    ctx.stroke();

    setFont(ctx, 19, 800);
    ctx.fillStyle = '#2C5233';
    ctx.fillText('今天你只需要做的一件小事', textX + 20, cy + 22);

    setFont(ctx, 21, 600);
    ctx.fillStyle = '#1F2937';
    drawLines(ctx, stepLines, textX + 20, cy + 56, 32);

    y += mainCardH + 24;

    // 底部客观护身提示条
    drawRoundedRect(ctx, PAD_X, y, CONTENT_W, hotlineBoxH, 18);
    ctx.fillStyle = '#DFECE0';
    ctx.fill();
    setFont(ctx, 18, 600);
    ctx.fillStyle = '#25472B';
    drawLines(ctx, hotlineLines, PAD_X + cardPadX, y + 26, 28);

    y += hotlineBoxH + 32;

    // 深鼠尾草底栏
    ctx.fillStyle = '#25472B';
    ctx.fillRect(0, y, LOGICAL_WIDTH, footerH);
    setFont(ctx, 22, 700);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('理直 (LiZhi) · 免费开源（AGPL-3.0）· 纯本地零隐私上传', PAD_X, y + 26);
    setFont(ctx, 18, 400);
    ctx.fillStyle = 'rgba(241,246,241,0.88)';
    ctx.fillText('先护好自己，再慢慢走。遇到不公时，你永远不是孤立无援的一个人。', PAD_X, y + 62);
  });
}
