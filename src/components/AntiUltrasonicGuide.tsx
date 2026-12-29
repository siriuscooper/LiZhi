import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Radio,
  ShieldCheck,
  VolumeX,
} from 'lucide-react';
import { copyTextSafely } from '../utils/clipboard';

interface AntiUltrasonicGuideProps {
  id?: string;
  categoryId: string;
  /**
   * 'guide': 位于第 1 步「先做保障与法条」，主打进门前自测与现场/硬件反制（若处于补救分支则自动置顶事后补救）
   * 'evidence': 位于第 4 步「证据自检」，主打纯事后补救（零马后炮），下一轮面谈防干扰折叠收在底部
   */
  placement: 'guide' | 'evidence';
  isMissedBranch?: boolean;
  open: boolean;
  onToggle: () => void;
  onCopied?: (msg: string) => void;
}

const LABOR_FOLLOWUP_TEMPLATE = `X经理/HR 您好，就今天 [时间] 在 [会议室名] 沟通的公司拟解除劳动关系（/调岗/PIP）事宜，为避免双方理解偏差，我书面确认如下：
1. 我本人从未主动提出离职，明天将继续按公司考勤制度正常到岗履职；
2. 如公司决定单方解除或变更劳动合同，请出具盖公章的书面通知或邮件，写明法定依据与补偿方案。
另因刚才会议室内现场音频出现明显异常噪声，为确保双方沟通准确留痕，后续沟通烦请统一以书面文字为准。`;

const CIVIL_FOLLOWUP_TEMPLATE = `您好，就今天 [时间] 在 [地点] 面对面沟通的 [退费/解约/赔付] 事宜，为避免后续理解偏差，我通过书面文字确认如下：
1. 刚才沟通中贵方口头答复的核心意见为：[简述对方答复]；
2. 本人明确不接受 [不合理要求/减损条款]，请贵方于 [日期] 前以书面方式给出正式处理方案。
另因刚才谈话室内现场音频存在明显异常干扰，为确保沟通记录清晰，后续协商烦请统一以书面文字为准。`;

export function AntiUltrasonicGuide({
  id = 'anti-ultrasonic-guide',
  categoryId,
  placement,
  isMissedBranch = false,
  open,
  onToggle,
  onCopied,
}: AntiUltrasonicGuideProps) {
  const [copied, setCopied] = useState(false);
  const [showNextRoundPrep, setShowNextRoundPrep] = useState(false);

  const isLabor = categoryId === 'labor';
  const recoveryFirst = placement === 'evidence' || isMissedBranch;
  const followupText = isLabor
    ? LABOR_FOLLOWUP_TEMPLATE
    : CIVIL_FOLLOWUP_TEMPLATE;
  const panelId = `${id}-panel`;
  const headingId = `${id}-heading`;

  const handleCopyTemplate = async () => {
    const ok = await copyTextSafely(followupText);
    if (ok) {
      setCopied(true);
      onCopied?.('已复制会后书面确认模板，请替换方括号内信息后发送');
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const preMeetingBlock = (
    <div className="space-y-5">
      {/* 一句话原理说明 */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-[13px] leading-relaxed text-[var(--ink-2)] sm:text-sm">
        <strong className="font-bold text-[var(--ink-1)]">为什么要防：</strong>
        部分公司在约谈室的纸巾盒、蓝牙音箱、空气净化器、路由器或桌下暗藏
        <strong className="font-bold text-[var(--ink-1)]">
          超声波录音屏蔽器
        </strong>
        ，持续发射 20kHz 以上人耳听不见的高频声波；手机与普通录音笔里的硅咪（MEMS）或电容麦受非线性失真影响，录出来整段都是刺耳「沙沙」白噪音，
        <strong className="font-bold text-[var(--sig-warn-text)]">
          后期软件基本无法降噪还原
        </strong>
        。
      </div>

      {/* 一、进门 3 步自测 */}
      <div>
        <h4 className="text-sm font-extrabold tracking-wide text-[var(--ink-1)] sm:text-[15px]">
          {recoveryFirst
            ? '下一轮面谈 · 进门先查有没有开干扰'
            : '一、进门先查有没有开干扰（零成本自测）'}
        </h4>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
            <div className="flex items-center gap-2 text-[13px] font-extrabold text-[var(--ink-1)] sm:text-sm">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                1
              </span>
              <span>落座先录 5 秒贴耳回放（最准）</span>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
              刚进会议室落座、对方还没开口前，用自带录音机录 3–5 秒，把音量调最低贴耳听。安静屋里若出现持续
              <strong className="font-bold text-[var(--ink-1)]">
                「沙沙 / 嗡嗡」噪点
              </strong>
              ，无论干扰源是 24kHz 还是 40kHz 都能直接测出来。
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
            <div className="flex items-center gap-2 text-[13px] font-extrabold text-[var(--ink-1)] sm:text-sm">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                2
              </span>
              <span>盯紧录音波形条，别迷信频谱 App</span>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
              安静不说话时打开自带录音机：正常波形近乎直线，若
              <strong className="font-bold text-[var(--ink-1)]">
                无人说话波形却持续剧烈跳动
              </strong>
              即为异常。注：普通手机采样上限仅 22–24kHz，频谱软件
              <strong className="font-bold text-[var(--ink-1)]">
                扫不到常见的 25–40kHz 超声波
              </strong>
              ，一切以实际波形和试听底噪为准。
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
            <div className="flex items-center gap-2 text-[13px] font-extrabold text-[var(--ink-1)] sm:text-sm">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                3
              </span>
              <span>扫视桌面与桌下异物</span>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
              留意正对你座位的
              <strong className="font-bold text-[var(--ink-1)]">
                纸巾盒、网孔密集小音箱/黑方盒、空气净化器、路由器
              </strong>
              ，以及会议桌下方粘贴的隐蔽装置。
            </p>
          </div>
        </div>
      </div>

      {/* 二、现场与硬件反制（核心突出：靠谱反制用高对比卡片独立拆条，无效偏方放旁对照） */}
      <div>
        <h4 className="text-sm font-extrabold tracking-wide text-[var(--ink-1)] sm:text-[15px]">
          {recoveryFirst
            ? '下一轮面谈 · 现场与硬件反制'
            : '二、现场与硬件反制（靠谱对策 vs 无效偏方）'}
        </h4>
        <div className="mt-2.5 grid gap-3 sm:grid-cols-12">
          {/* 实测靠谱的反制措施（占更大视觉权重与清晰独立卡片） */}
          <div className="rounded-xl border-2 border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] p-4 sm:col-span-7">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--sig-safe-text)] sm:text-[15px]">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <span>实测靠谱的 3 招反制措施</span>
            </div>
            <div className="mt-3 space-y-2.5">
              <div className="rounded-xl border border-[var(--sig-safe-border)] bg-[var(--surface-card)] p-3 shadow-2xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[var(--sig-safe)] px-2 py-0.5 text-xs font-bold text-white">
                    最稳反制
                  </span>
                  <span className="text-sm font-extrabold text-[var(--ink-1)]">
                    直接找理由换开放区谈，或坚持改书面沟通
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  超声波随距离衰减极快且依赖封闭小房间。一旦自测异常，以「屋里太闷 /
                  回工位看资料」为由提议去
                  <strong className="font-bold text-[var(--ink-1)]">
                    开放工位、茶水间或公共咖啡区
                  </strong>
                  谈，或坚持用企业微信/邮件文字确认。
                </p>
              </div>

              <div className="rounded-xl border border-[var(--sig-safe-border)] bg-[var(--surface-card)] p-3 shadow-2xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[var(--sig-safe)] px-2 py-0.5 text-xs font-bold text-white">
                    现场防线
                  </span>
                  <span className="text-sm font-extrabold text-[var(--ink-1)]">
                    手机绝不平放桌面：放厚内袋/皮包，用身体或电脑挡住
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  超声波沿直线定向发射、怕厚实遮挡。把手机放进
                  <strong className="font-bold text-[var(--ink-1)]">
                    厚外套内袋或皮包内侧
                  </strong>
                  ，并用身体躯干或合上的笔记本电脑挡在可疑摆件与手机之间；若有备用机/手表，放身体另一侧错位备份（厚遮挡会略微压低人声，建议提前试录）。
                </p>
              </div>

              <div className="rounded-xl border border-[var(--sig-safe-border)] bg-[var(--surface-card)] p-3 shadow-2xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[var(--sig-safe)] px-2 py-0.5 text-xs font-bold text-white">
                    硬件抗干扰
                  </span>
                  <span className="text-sm font-extrabold text-[var(--ink-1)]">
                    预判高对抗约谈：提前准备「传统动圈麦克风」
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  传统动圈麦因物理振膜较重、高频响应多截止在{' '}
                  <strong className="font-bold text-[var(--ink-1)]">
                    14–16kHz 以下
                  </strong>
                  ，对 20kHz+ 超声波天然具备较强的物理抗干扰能力（便携方案需提前准备并实测）。
                </p>
              </div>
            </div>
          </div>

          {/* 避坑：无效偏方 */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 sm:col-span-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--ink-1)] sm:text-[15px]">
              <VolumeX className="h-5 w-5 shrink-0 text-[var(--sig-warn-text)]" />
              <span>别轻信的无效偏方（避坑）</span>
            </div>
            <ul className="mt-3 space-y-3 text-[13px] leading-relaxed text-[var(--ink-2)]">
              <li className="rounded-lg bg-[var(--surface-card)] p-2.5 border border-[var(--border-subtle)]">
                <div className="font-extrabold text-[var(--ink-1)]">
                  ✕ 棉花、普通海绵、单层透明胶带基本无效
                </div>
                <p className="mt-1">
                  高能超声波会直接穿透薄海绵与单层胶带；封得太厚反而把正常人声也彻底闷糊。
                </p>
              </li>
              <li className="rounded-lg bg-[var(--surface-card)] p-2.5 border border-[var(--border-subtle)]">
                <div className="font-extrabold text-[var(--ink-1)]">
                  ✕ 普通微型录音笔 / 蓝牙耳机未必免疫
                </div>
                <p className="mt-1">
                  市面绝大多数轻薄录音笔与无线耳机同样采用硅咪（MEMS）或电容麦，直对大功率干扰源一样录成白噪音。
                </p>
              </li>
              <li className="rounded-lg bg-[var(--surface-card)] p-2.5 border border-[var(--border-subtle)]">
                <div className="font-extrabold text-[var(--ink-1)]">
                  ✕ 别指望事后靠「AI 降噪」救回
                </div>
                <p className="mt-1">
                  超声波干扰造成的是硬件前端互调失真，人声波形已被杂音覆盖，后期软件极难还原清晰内容。
                </p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const recoveryBlock = (
    <div className="rounded-xl border-2 border-[var(--accent-border)] bg-[var(--accent-tint)] p-4 sm:p-5">
      <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--accent-text)] sm:text-[15px]">
        <AlertTriangle className="h-5 w-5 shrink-0" />
        <span>
          {recoveryFirst
            ? '录音被干扰成「沙沙」白噪音？别删，按这 3 步照样固证'
            : '三、万一录音还是被干扰作废了？用这套法律证据链反制'}
        </span>
      </div>

      <ol className="mt-3 space-y-2.5">
        <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
              1
            </span>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[var(--ink-1)]">
                千万别删那段「沙沙白噪音」原始录音！
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                原封不动保留在原手机中，切勿剪辑、转码或覆盖。它能客观佐证「某年某月某日某时段双方确实在闭门会议室沟通，且现场存在异常声学干扰」，质证时可作为辅助材料指出对方刻意制造取证障碍。
              </p>
            </div>
          </div>
        </li>

        <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
              2
            </span>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[var(--ink-1)]">
                出门后「黄金 2 小时」立刻发书面文字确认（把口头逼成书面）
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                离开会议室后马上通过企业微信、钉钉、工作邮件或短信发一段客观克制的复盘文字。对方若回复「正在走流程 /
                按刚才说的办」即直接坐实事实；对方若已读不回，配合你正常打卡或留存现场视频，照样形成完整闭环。
              </p>
            </div>
          </div>
        </li>

        {isLabor && (
          <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                3
              </span>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[var(--ink-1)]">
                  劳资纠纷牢记法定「举证责任倒置」——绝不签字你就没输
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  依据《最高人民法院关于审理劳动争议案件适用法律问题的解释（一）》第
                  44 条及《劳动争议调解仲裁法》第 6 条，
                  <strong className="font-bold text-[var(--ink-1)]">
                    因用人单位作出开除、除名、辞退、解除劳动合同、减少劳动报酬等决定发生的争议，由用人单位负举证责任
                  </strong>
                  。只要你
                  <strong className="font-bold text-[var(--sig-danger-text)]">
                    死守底线绝不签署《自愿离职》等文件
                  </strong>
                  ，叠加「白噪音原件 + 书面确认消息 + 正常到岗/被踢群封号记录」，录音作废也绝不等于输。
                </p>
              </div>
            </div>
          </li>
        )}
      </ol>

      {/* 可直接一键复制的会后文字确认模板 */}
      <div className="mt-3.5 rounded-xl border border-[var(--accent-border)] bg-[var(--surface-card)] p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-extrabold text-[var(--ink-1)] sm:text-sm">
            会后书面确认参考模板（出门 2 小时内发送）
          </span>
          <button
            type="button"
            onClick={handleCopyTemplate}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                已复制模板
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                一键复制模板
              </>
            )}
          </button>
        </div>
        <pre className="mt-2.5 whitespace-pre-wrap rounded-lg bg-[var(--surface-subtle)] p-3 font-sans text-[13px] leading-relaxed text-[var(--ink-1)]">
          {followupText}
        </pre>
      </div>
    </div>
  );

  const headerTitle = recoveryFirst
    ? '录音被「超声波干扰器」毁成白噪音了？别删，3 步照样固证'
    : '进门谈话前必防 · 警惕「超声波录音干扰器」';

  const quickTips = recoveryFirst
    ? [
        '千万别删白噪音原文件',
        '出门 2 小时内发书面文字确认',
        isLabor ? '辞退/降薪依法由公司举证' : '固定书面回复与现场轨迹',
      ]
    : [
        '落座先录 5 秒贴耳自测',
        '不放桌面，放厚袋或换开放区',
        '高对抗提前备传统动圈麦',
      ];

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-[var(--sig-warn-border)] border-l-4 border-l-[var(--sig-warn)] bg-[var(--surface-card)] shadow-2xs"
    >
      {/* 顶栏折叠开关（未展开时也用醒目高亮要点条直接呈现核心反制动作） */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex min-h-[64px] w-full flex-col gap-3 bg-[var(--sig-warn-bg)] px-4 py-4 text-left transition hover:brightness-[0.98] sm:px-5"
      >
        <div className="flex w-full items-start justify-between gap-3 sm:items-center">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--sig-warn)] text-white shadow-2xs sm:mt-0"
            >
              <Radio className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id={headingId}
                  className="text-[15px] font-extrabold leading-snug text-[var(--ink-1)] sm:text-base"
                >
                  {headerTitle}
                </h3>
                {isLabor && (
                  <span className="rounded-full border border-[var(--sig-warn-border)] bg-[var(--surface-card)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--sig-warn-text)]">
                    {recoveryFirst ? '纯事后补救 · 零马后炮' : '大厂 / HR 约谈室高发'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--sig-warn-border)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-extrabold text-[var(--sig-warn-text)] shadow-2xs sm:mt-0">
            {open ? '收起' : recoveryFirst ? '展开补救' : '展开反制'}
            {open ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        </div>

        {/* 醒目的 3 条核心反制动作速览（未展开也能一眼抓住） */}
        <div className="grid w-full gap-2 sm:grid-cols-3">
          {quickTips.map((tip, idx) => (
            <div
              key={tip}
              className="flex items-center gap-2 rounded-xl border border-[var(--sig-warn-border)] bg-[var(--surface-card)] px-3 py-2 text-[13px] font-bold text-[var(--ink-1)] shadow-2xs"
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] text-xs font-extrabold text-[var(--sig-warn-text)]">
                {idx + 1}
              </span>
              <span className="leading-snug">{tip}</span>
            </div>
          ))}
        </div>
      </button>

      {open && (
        <div
          id={panelId}
          className="space-y-5 border-t border-[var(--sig-warn-border)] p-4 sm:p-5"
        >
          {recoveryFirst ? (
            <>
              {/* 事后补救优先（零马后炮） */}
              {recoveryBlock}

              {/* 如还有下一轮面谈，再按需展开事前自测与物理/硬件反制 */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
                <button
                  type="button"
                  aria-expanded={showNextRoundPrep}
                  onClick={() => setShowNextRoundPrep((v) => !v)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-[13px] font-bold text-[var(--ink-1)]"
                >
                  <span>
                    接下来还要进下一轮封闭会议室？展开「进门 5 秒自测与物理/硬件反制」
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[var(--accent-text)]">
                    {showNextRoundPrep ? '收起' : '展开'}
                    {showNextRoundPrep ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>
                {showNextRoundPrep && (
                  <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
                    {preMeetingBlock}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* 事前防干扰优先：先自测 + 物理/硬件反制，再附兜底补救 */}
              {preMeetingBlock}
              {recoveryBlock}
            </>
          )}
        </div>
      )}
    </section>
  );
}
