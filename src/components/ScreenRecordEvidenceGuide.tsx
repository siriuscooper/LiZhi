import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  ShieldCheck,
  Smartphone,
  Video,
} from 'lucide-react';

interface ScreenRecordEvidenceGuideProps {
  open: boolean;
  onToggle: () => void;
}

const QUICK_STEPS = [
  '从桌面点进官方 App',
  '先点头像录实名 / 原始 ID',
  '慢滑完整上下文不剪辑',
  '原手机原始记录绝不删',
];

export function ScreenRecordEvidenceGuide({
  open,
  onToggle,
}: ScreenRecordEvidenceGuideProps) {
  return (
    <section
      aria-labelledby="screen-record-guide-heading"
      className="mt-4 overflow-hidden rounded-2xl border border-[var(--accent-border)] border-l-4 border-l-[var(--accent)] bg-[var(--surface-card)] shadow-2xs"
    >
      {/* 顶栏折叠开关（未展开时也直接露出 4 步速览） */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="screen-record-guide-panel"
        onClick={onToggle}
        className="flex min-h-[60px] w-full flex-col gap-3 bg-[var(--accent-tint)] px-4 py-3.5 text-left transition hover:brightness-[0.98] sm:px-5"
      >
        <div className="flex w-full items-start justify-between gap-3 sm:items-center">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-2xs sm:mt-0"
            >
              <Video className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="screen-record-guide-heading"
                  className="text-[15px] font-extrabold leading-snug text-[var(--ink-1)] sm:text-base"
                >
                  手机取证铁律：先「一镜到底录屏 + 留原机」，别只靠单张截图
                </h3>
                <span className="rounded-full border border-[var(--accent-border)] bg-[var(--surface-card)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-text)]">
                  民事诉讼证据规定 · 第 14/15/93 条
                </span>
              </div>
            </div>
          </div>

          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-extrabold text-[var(--accent-text)] shadow-2xs sm:mt-0">
            {open ? '收起' : '展开 4 步法'}
            {open ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        </div>

        {/* 未展开也能一眼扫清的 4 步核心速览 */}
        <div className="grid w-full gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_STEPS.map((step, idx) => (
            <div
              key={step}
              className="flex items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--surface-card)] px-3 py-2 text-[13px] font-bold text-[var(--ink-1)] shadow-2xs"
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-extrabold text-white">
                {idx + 1}
              </span>
              <span className="leading-snug">{step}</span>
            </div>
          ))}
        </div>
      </button>

      {open && (
        <div
          id="screen-record-guide-panel"
          className="space-y-4 border-t border-[var(--accent-border)] p-4 sm:p-5"
        >
          {/* 为什么单张截图容易翻车 */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-[13px] leading-relaxed text-[var(--ink-2)] sm:text-sm">
            <strong className="font-bold text-[var(--ink-1)]">
              为什么不能只靠单张截图：
            </strong>
            依据《最高人民法院关于民事诉讼证据的若干规定》第 14、15、93
            条，法庭审查微信、企微/钉钉、网页与转账等电子数据重点核查
            <strong className="font-bold text-[var(--ink-1)]">
              真实性、完整性与原始载体
            </strong>
            。单张静态截图只露备注名、看不到上下文，对方一句「昵称可改、可能 P
            图或删过记录」就极易动摇证明力。
          </div>

          {/* 4 步标准录屏固证法 */}
          <div>
            <h4 className="text-sm font-extrabold text-[var(--ink-1)] sm:text-[15px]">
              一镜到底录屏固证 4 步实操（防封号、踢群、拉黑、下架）
            </h4>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--ink-1)]">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                    1
                  </span>
                  <span>先验时间，再从桌面亲手点进官方 App</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  开启手机录屏后，先展示联网时间或手机桌面，再亲手点开微信、钉钉、企业微信、银行或电商官方
                  App（切勿直接从相册图片起录），证明数据来源于真实软件。
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--ink-1)]">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                    2
                  </span>
                  <span>先点对方头像，拍清实名身份 / 原始账号 ID</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  先点进对方资料页，清楚录下
                  <strong className="font-bold text-[var(--ink-1)]">
                    原始微信号、企业微信实名认证与公司全称、手机号或对公户名
                  </strong>
                  （绝对不能只露一个自己改的「HR张姐 / 房东」备注名）。
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--ink-1)]">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                    3
                  </span>
                  <span>缓慢滑动完整上下文，点开语音条与转账详情</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  回到聊天界面从头到尾缓慢滑动关键段落，把
                  <strong className="font-bold text-[var(--ink-1)]">
                    语音条逐条点开播放、转账/红包点开看详情页、工作群点开成员列表
                  </strong>
                  ；全程一镜到底，绝不暂停剪辑或涂抹遮挡。
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--ink-1)]">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                    4
                  </span>
                  <span>千万保留原手机原始记录（原始载体绝不删）</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  录完后
                  <strong className="font-bold text-[var(--sig-danger-text)]">
                    绝不删除微信聊天记录、别清理缓存、别卸载原 App
                  </strong>
                  ，录屏原视频也同步备份到电脑/网盘。开庭或仲裁质证时，法官往往需要当庭核对原手机载体。
                </p>
              </div>
            </div>
          </div>

          {/* 三种取证手段分工 */}
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] p-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--sig-safe-text)] sm:text-[13px]">
                <Smartphone className="h-4 w-4 shrink-0" />
                <span>一镜到底录屏 + 原机</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                日常维权首选：抗住「P 图 / 断章取义」质疑，尤其适合公司封
                OA、踢企微或对方拉黑前的抢救固证。
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--ink-1)] sm:text-[13px]">
                <FileCheck2 className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                <span>截图打印（纸质递交）</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                截图不是没用——立案交纸质卷宗时仍需把关键页面按时间顺序截图打印成册，方便仲裁员/法官阅卷，开庭再配原机与录屏核验。
              </p>
            </div>

            <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] p-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--accent-text)] sm:text-[13px]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>大额 / 怕删帖：公证或时间戳</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                涉及数万元大额争议、网暴删帖或商家下架链接，可用公证处官方小程序或具备资质的可信时间戳/区块链取证工具录屏存证，证明力更强。
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-3)]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--sig-safe-text)]" />
            <span>
              一句话记住：纸质递交用截图排版，核验真假靠「原手机原始记录 + 一镜到底未剪辑录屏」。
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
