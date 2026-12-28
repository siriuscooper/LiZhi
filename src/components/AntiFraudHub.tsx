import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Eye,
  HeartHandshake,
  Image as ImageIcon,
  Phone,
  PhoneCall,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  CheckSquare,
  Users,
  X,
} from 'lucide-react';
import type { Scenario } from '../types/knowledge';
import {
  ANTIFRAUD_PHONE_GROUPS,
  ANTIFRAUD_SCENARIO_GUIDES,
  AUDIENCE_PROFILES,
  FAMILY_SHIELD_CHECKLIST,
  RED_FLAG_CHECKS,
  type AgeAudienceId,
  type PhoneGroupId,
} from '../data/antifraudData';
import { generateFamilyAntiFraudPoster } from '../utils/posterGenerator';
import { copyTextSafely } from '../utils/clipboard';
import { PosterModal } from './PosterModal';

interface AntiFraudHubProps {
  scenarios: Scenario[];
  largeText: boolean;
  onToggleLargeText: () => void;
  onSelectScenario: (scenario: Scenario) => void;
  onBackHome: () => void;
}

const STORAGE_SHIELD_KEY = 'lizhi:antifraudFamilyShield';

export function AntiFraudHub({
  scenarios,
  largeText,
  onToggleLargeText,
  onSelectScenario,
  onBackHome,
}: AntiFraudHubProps) {
  const [checkedRedFlags, setCheckedRedFlags] = useState<string[]>([]);
  const [selectedAudience, setSelectedAudience] = useState<AgeAudienceId>('all');
  const [activePhoneGroup, setActivePhoneGroup] = useState<PhoneGroupId | 'all'>('emergency');
  const [phoneQuery, setPhoneQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const [doneShieldIds, setDoneShieldIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SHIELD_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SHIELD_KEY, JSON.stringify(doneShieldIds));
    } catch {
      // ignore
    }
  }, [doneShieldIds]);

  const detectorRef = useRef<HTMLElement>(null);
  const emergencyRef = useRef<HTMLElement>(null);
  const phonebookRef = useRef<HTMLElement>(null);

  const scenarioById = useMemo(() => {
    const map = new Map<string, Scenario>();
    for (const sc of scenarios) map.set(sc.id, sc);
    return map;
  }, [scenarios]);

  const totalPhoneCount = useMemo(
    () => ANTIFRAUD_PHONE_GROUPS.reduce((sum, g) => sum + g.entries.length, 0),
    [],
  );

  const activeAudienceObj = useMemo(
    () => AUDIENCE_PROFILES.find((a) => a.id === selectedAudience) ?? AUDIENCE_PROFILES[0],
    [selectedAudience],
  );

  const visibleScenarios = useMemo(() => {
    return activeAudienceObj.scenarioIds
      .map((id) => scenarioById.get(id))
      .filter((s): s is Scenario => Boolean(s));
  }, [activeAudienceObj, scenarioById]);

  const matchedRedFlags = useMemo(
    () => RED_FLAG_CHECKS.filter((rf) => checkedRedFlags.includes(rf.id)),
    [checkedRedFlags],
  );

  const filteredPhoneGroups = useMemo(() => {
    const q = phoneQuery.trim().toLowerCase();
    const baseGroups =
      q || activePhoneGroup === 'all'
        ? ANTIFRAUD_PHONE_GROUPS
        : ANTIFRAUD_PHONE_GROUPS.filter((g) => g.id === activePhoneGroup);

    if (!q) return baseGroups;
    return baseGroups
      .map((g) => ({
        ...g,
        entries: g.entries.filter((e) =>
          `${e.name} ${e.number} ${e.note}`.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.entries.length > 0);
  }, [activePhoneGroup, phoneQuery]);

  const toggleRedFlag = (id: string) => {
    setCheckedRedFlags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleShield = (id: string) => {
    setDoneShieldIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleCopyNumber = async (key: string, num: string) => {
    const ok = await copyTextSafely(num);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    }
  };

  const handleShareFamily = async () => {
    const url = `${window.location.origin}${window.location.pathname}#antifraud`;
    const shareText = `【发给全家人的反诈急救指南】\n① 拿不准是不是骗子先打 96110 核实；\n② 刚转钱/黄金在路上立刻打 110 紧急止付；\n③ 微信/支付宝/抖音百万保障永久免费，手机黑屏立刻拔 SIM 卡 + 断 Wi-Fi 强制关机！\n点开免费看大字版识别与全套银行/快递电话：${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: '理直 · 全民反诈防骗急救专题', text: shareText, url });
        return;
      }
    } catch {
      // 用户取消系统分享或不支持，降级为安全复制
    }
    const ok = await copyTextSafely(shareText);
    if (ok) {
      setSharedCopied(true);
      setTimeout(() => setSharedCopied(false), 2200);
    }
  };

  const scrollTo = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 大字长辈模式字体尺寸辅助
  const bodySize = largeText ? 'text-base sm:text-lg leading-relaxed' : 'text-sm sm:text-[15px] leading-relaxed';
  const subSize = largeText ? 'text-sm sm:text-base leading-relaxed' : 'text-xs sm:text-sm leading-relaxed';
  const cardTitleSize = largeText ? 'text-lg sm:text-xl font-bold' : 'text-base sm:text-[17px] font-bold';

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
      {/* 顶部返回 + 大字模式开关 + 转发给家人 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2 text-sm font-semibold text-[var(--ink-1)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" />
          返回理直总首页
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition active:scale-[0.98] ${
              largeText
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-xs'
                : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-1)] hover:border-[var(--accent-border)]'
            }`}
          >
            <Eye className="h-4 w-4" />
            {largeText ? '大字长辈模式：已开' : '开启大字长辈模式'}
          </button>

          <button
            type="button"
            onClick={() => setPosterUrl(generateFamilyAntiFraudPoster())}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--sig-danger)] px-3.5 py-2 text-sm font-extrabold text-white shadow-xs transition hover:bg-[var(--sig-danger-hover)] active:scale-[0.98]"
          >
            <ImageIcon className="h-4 w-4" />
            生成全家防骗长图
          </button>

          <button
            type="button"
            onClick={handleShareFamily}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] px-3.5 py-2 text-sm font-bold text-[var(--sig-safe-text)] transition hover:opacity-90 active:scale-[0.98]"
          >
            {sharedCopied ? (
              <>
                <Check className="h-4 w-4" />
                已复制发给家人的提醒
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                转发给家人看
              </>
            )}
          </button>
        </div>
      </div>

      {/* 1. 全年龄反诈公益专题 Hero + 救命双直拨电话 */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] shadow-xs">
        <div className="border-b border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)] px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sig-danger)] px-3 py-1 text-xs font-bold text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              反诈与防骗公益专题 · 大白话参考
            </span>
            <span className="text-xs font-semibold text-[var(--sig-danger-text)]">
              尽量少用晦涩术语 · 常见骗局对照自查 · 官方核验与挂失电话直拨
            </span>
          </div>

          <h1
            className={`font-serif-cn mt-3 font-bold tracking-tight text-[var(--ink-1)] ${
              largeText ? 'text-2xl sm:text-4xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            先停 10 秒！别急着转钱，先对照查一查
          </h1>
          <p className={`mt-2 max-w-3xl text-[var(--ink-2)] ${bodySize}`}>
            不管你是帮家里爸妈防骗、教孩子识别免费领皮肤，还是自己刚接到可疑电话、甚至不小心已经转了钱——在这里都能立刻搞清<strong>「是不是诈骗」「现在马上做什么」「该打哪个真实电话」</strong>。
          </p>

          {/* 两个救命直拨大按钮 */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <a
              href="tel:110"
              className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--sig-danger)] px-5 py-4 text-white shadow-sm transition hover:bg-[var(--sig-danger-hover)] active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <PhoneCall className="h-6 w-6" />
                </span>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-extrabold tracking-tight">
                      110
                    </span>
                    <span className="text-sm font-bold">已被骗 / 刚转钱立刻打</span>
                  </div>
                  <p className="mt-0.5 text-xs text-white/90">
                    黄金 30 分钟内直接报「骗子收款卡号 + 金额 + 时间」启动紧急止付
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 opacity-90" />
            </a>

            <a
              href="tel:96110"
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[var(--sig-danger)] bg-[var(--surface-card)] px-5 py-4 text-[var(--ink-1)] shadow-xs transition hover:bg-[var(--surface-subtle)] active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--sig-danger-bg)] text-[var(--sig-danger-text)]">
                  <ShieldAlert className="h-6 w-6" />
                </span>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-extrabold tracking-tight text-[var(--sig-danger-text)]">
                      96110
                    </span>
                    <span className="text-sm font-bold text-[var(--ink-1)]">
                      全国反诈专线（免费核实）
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-2)]">
                    拿不准是不是骗局、劝不住家里老人立刻打；96110 打来一定接听！
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[var(--sig-danger-text)]" />
            </a>
          </div>
        </div>

        {/* 快速分流 3 个直达入口 */}
        <div className="grid divide-y divide-[var(--border-subtle)] bg-[var(--surface-card)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <button
            type="button"
            onClick={() => scrollTo(detectorRef)}
            className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[var(--surface-subtle)]"
          >
            <div>
              <div className="text-sm font-bold text-[var(--ink-1)]">
                ① 30 秒反诈照妖镜
              </div>
              <div className="mt-0.5 text-xs text-[var(--ink-3)]">
                点选对方说的话，一秒测出是不是骗子
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-3)]" />
          </button>

          <button
            type="button"
            onClick={() => scrollTo(emergencyRef)}
            className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[var(--surface-subtle)]"
          >
            <div>
              <div className="text-sm font-bold text-[var(--sig-danger-text)]">
                ② 已被骗 / 手机黑屏急救
              </div>
              <div className="mt-0.5 text-xs text-[var(--ink-3)]">
                10 秒断网拔卡 + 黄金 30 分钟止付步骤
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--sig-danger-text)]" />
          </button>

          <button
            type="button"
            onClick={() => scrollTo(phonebookRef)}
            className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[var(--surface-subtle)]"
          >
            <div>
              <div className="text-sm font-bold text-[var(--accent-text)]">
                ③ 全套真实官方电话本
              </div>
              <div className="mt-0.5 text-xs text-[var(--ink-3)]">
                15 家银行挂失 · 快递网约车 · 支付 · 运营商
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
          </button>
        </div>
      </section>

      {/* 2. 30 秒反诈照妖镜（互动识破核心） */}
      <section
        ref={detectorRef}
        className="mt-7 scroll-mt-20 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--sig-warn-bg)] px-2.5 py-1 text-xs font-bold text-[var(--sig-warn-text)]">
              <Sparkles className="h-3.5 w-3.5" />
              会识别 · 互动自测
            </span>
            <h2 className={`font-serif-cn mt-2 font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-xl sm:text-2xl'}`}>
              30 秒反诈照妖镜：你正在遇到下面哪一件事？
            </h2>
            <p className={`mt-1 text-[var(--ink-2)] ${subSize}`}>
              只要点中下面任意一条，立刻就能看到是不是诈骗、为什么是假的，以及现在马上该打什么电话。
            </p>
          </div>
          {checkedRedFlags.length > 0 && (
            <button
              type="button"
              onClick={() => setCheckedRedFlags([])}
              className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-2)] hover:bg-[var(--surface-subtle)]"
            >
              清空重测 ({checkedRedFlags.length})
            </button>
          )}
        </div>

        {/* 10 条大白话勾选卡片 */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {RED_FLAG_CHECKS.map((item) => {
            const checked = checkedRedFlags.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleRedFlag(item.id)}
                aria-pressed={checked}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99] sm:p-4 ${
                  checked
                    ? 'border-[var(--sig-danger)] bg-[var(--sig-danger-bg)] ring-1 ring-[var(--sig-danger-border)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-card)]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {checked ? (
                    <AlertOctagon className="h-5 w-5 text-[var(--sig-danger)]" />
                  ) : (
                    <Square className="h-5 w-5 text-[var(--ink-3)]" />
                  )}
                </span>
                <div className="min-w-0">
                  <span
                    className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                      checked
                        ? 'bg-[var(--sig-danger)] text-white'
                        : 'bg-[var(--surface-card)] text-[var(--ink-2)]'
                    }`}
                  >
                    {item.shortTag}
                  </span>
                  <p className={`mt-1.5 font-medium text-[var(--ink-1)] ${largeText ? 'text-base leading-relaxed' : 'text-sm leading-relaxed'}`}>
                    {item.label}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 实时照妖镜判定结果 */}
        {matchedRedFlags.length > 0 ? (
          <div className="mt-5 space-y-3.5 rounded-2xl border-2 border-[var(--sig-danger)] bg-[var(--sig-danger-bg)] p-4 sm:p-5">
            <div className="flex items-center gap-2.5 text-[var(--sig-danger-text)]">
              <AlertOctagon className="h-6 w-6 shrink-0" />
              <h3 className={largeText ? 'text-xl font-extrabold' : 'text-lg font-extrabold'}>
                警报！已命中 {matchedRedFlags.length} 条高危诈骗特征 —— 立刻停手，绝不转钱！
              </h3>
            </div>

            <div className="space-y-3">
              {matchedRedFlags.map((rf) => {
                const targetScenario = scenarioById.get(rf.scenarioId);
                return (
                  <div
                    key={rf.id}
                    className="rounded-2xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] p-4"
                  >
                    <div className={`font-extrabold text-[var(--sig-danger-text)] ${largeText ? 'text-lg' : 'text-base'}`}>
                      {rf.verdict}
                    </div>
                    <p className={`mt-1.5 text-[var(--ink-1)] ${bodySize}`}>
                      <strong>真相大白话：</strong>
                      {rf.truth}
                    </p>
                    <p className={`mt-1.5 rounded-xl bg-[var(--sig-safe-bg)] px-3.5 py-2.5 text-[var(--sig-safe-text)] ${bodySize}`}>
                      <strong>现在立刻怎么做：</strong>
                      {rf.immediateStep}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {rf.callNumbers.map((c) => (
                        <a
                          key={`${rf.id}-${c.number}`}
                          href={`tel:${c.number.replace(/[^0-9]/g, '')}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--sig-danger)] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[var(--sig-danger-hover)] active:scale-[0.98] sm:text-sm"
                        >
                          <PhoneCall className="h-4 w-4" />
                          {c.label}
                        </a>
                      ))}
                      {targetScenario && (
                        <button
                          type="button"
                          onClick={() => onSelectScenario(targetScenario)}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs font-bold text-[var(--accent-text)] transition hover:bg-[var(--accent)] hover:text-white sm:text-sm"
                        >
                          看完整防骗步骤与报案清单
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] px-4 py-3 text-[var(--sig-safe-text)]">
            <p className={subSize}>
              <strong>万能防骗口诀：</strong>
              就算上面 {RED_FLAG_CHECKS.length} 条都没遇到，只要陌生人让你<strong>「先转钱、下陌生会议软件、报短信验证码、买黄金或取现寄网约车」</strong>，立刻挂断！拿不准就花 1 分钟打{' '}
              <a href="tel:96110" className="font-mono font-extrabold underline">
                96110
              </a>{' '}
              问一声，免费又安心。
            </p>
          </div>
        )}
      </section>

      {/* 3. 黄金急救三板斧（已经转钱 / 手机黑屏 / 黄金在途，一眼看清立刻照做！） */}
      <section
        ref={emergencyRef}
        className="mt-7 scroll-mt-20 rounded-3xl border border-[var(--sig-danger-border)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-7"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[var(--sig-danger)] px-2.5 py-1 text-xs font-bold text-white">
            遇到之后怎么做 · 救命急救
          </span>
          <span className="text-xs font-semibold text-[var(--sig-danger-text)]">
            越慌越容易错失黄金 30 分钟，直接按下面 3 步做！
          </span>
        </div>

        <h2 className={`font-serif-cn mt-2.5 font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-xl sm:text-2xl'}`}>
          已经转钱 / 寄出黄金 / 手机黑屏被控？立刻做这 3 件事！
        </h2>

        <div className="mt-4 grid gap-3.5 lg:grid-cols-3">
          {/* 急救 1 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)] p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--sig-danger)] font-mono text-sm font-extrabold text-white">
                  1
                </span>
                <h3 className={`text-[var(--sig-danger-text)] ${cardTitleSize}`}>
                  手机黑屏/开屏幕共享：10 秒断网
                </h3>
              </div>
              <p className={`mt-2.5 text-[var(--ink-1)] ${bodySize}`}>
                别等「进度条」！立刻<strong>①拔出手机 SIM 卡 ②拔掉家里 Wi-Fi 路由器电源 ③长按电源键 10 秒强制关机</strong>。再用家人手机立刻打发卡行电话挂失锁卡！
              </p>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[var(--sig-danger-border)] pt-3">
              {[
                ['工行', '95588'],
                ['农行', '95599'],
                ['中行', '95566'],
                ['建行', '95533'],
                ['招行', '95555'],
                ['邮储', '95580'],
                ['微信', '95017'],
                ['支付宝', '95188'],
              ].map(([name, num]) => (
                <a
                  key={num}
                  href={`tel:${num}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink-1)] shadow-2xs transition hover:bg-[var(--sig-danger)] hover:text-white"
                >
                  <Phone className="h-3 w-3" />
                  {name} {num}
                </a>
              ))}
            </div>
          </div>

          {/* 急救 2 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--sig-warn-border)] bg-[var(--sig-warn-bg)] p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--sig-warn-text)] font-mono text-sm font-extrabold text-white">
                  2
                </span>
                <h3 className={`text-[var(--sig-warn-text)] ${cardTitleSize}`}>
                  刚转钱 / 黄金在途：30 分钟止付
                </h3>
              </div>
              <p className={`mt-2.5 text-[var(--ink-1)] ${bodySize}`}>
                第一秒打 <strong>110</strong>，直接报清：<strong>骗子收款银行卡号 + 户名 + 精确金额 + 精确到分钟的时间</strong>！如果黄金/现金刚寄出，立刻同时打快递/网约车客服让司机原地停车！
              </p>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[var(--sig-warn-border)] pt-3">
              {[
                ['报警止付', '110'],
                ['顺丰', '95338'],
                ['滴滴', '957659'],
                ['高德打车', '4008802252'],
                ['货拉拉', '95036'],
                ['京东物流', '950616'],
              ].map(([name, num]) => (
                <a
                  key={num}
                  href={`tel:${num}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink-1)] shadow-2xs transition hover:bg-[var(--sig-warn-text)] hover:text-white"
                >
                  <Phone className="h-3 w-3" />
                  {name} {num === '4008802252' ? '400-880-2252' : num}
                </a>
              ))}
            </div>
          </div>

          {/* 急救 3 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)] p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--sig-safe)] font-mono text-sm font-extrabold text-white">
                  3
                </span>
                <h3 className={`text-[var(--sig-safe-text)] ${cardTitleSize}`}>
                  不删记录 + 绝不信二次追款
                </h3>
              </div>
              <p className={`mt-2.5 text-[var(--ink-1)] ${bodySize}`}>
                <strong>绝不再转一分「解冻费」</strong>；千万别删聊天记录、假 App 和转账回单，带手机和身份证去最近派出所领<strong>《受案回执》</strong>。公安追赃 100% 免费，拉黑一切收费「黑客/假网警追款」！
              </p>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[var(--sig-safe-border)] pt-3">
              <a
                href="tel:96110"
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-bold text-[var(--sig-safe-text)] shadow-2xs transition hover:bg-[var(--sig-safe)] hover:text-white"
              >
                <Phone className="h-3 w-3" />
                96110 反诈咨询
              </a>
              <button
                type="button"
                onClick={() => scrollTo(phonebookRef)}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-bold text-[var(--accent-text)] shadow-2xs transition hover:bg-[var(--accent)] hover:text-white"
              >
                查看全部 {totalPhoneCount} 个官方电话 →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 按人群分龄浏览 7 大反诈防骗专题 */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)]">
              <Users className="h-4 w-4" />
              按人群查看常见骗局
            </span>
            <h2 className={`font-serif-cn mt-1 font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-xl sm:text-2xl'}`}>
              选一选你是谁，看最容易盯上你的骗局拆解
            </h2>
          </div>
        </div>

        {/* 人群切换按钮：窄屏工整 2x2 网格 + 顶栏「全部」，一眼看全无需横向滑动 */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {AUDIENCE_PROFILES.map((aud) => {
            const active = aud.id === selectedAudience;
            const isAll = aud.id === 'all';
            return (
              <button
                key={aud.id}
                type="button"
                onClick={() => setSelectedAudience(aud.id)}
                aria-pressed={active}
                className={`min-h-[44px] rounded-2xl border px-3.5 py-2 text-center text-sm font-bold transition active:scale-[0.98] sm:px-4 ${
                  isAll ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  active
                    ? 'border-[var(--sig-danger)] bg-[var(--sig-danger)] text-white shadow-xs'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-1)] hover:border-[var(--sig-danger-border)]'
                }`}
              >
                {aud.label}
              </button>
            );
          })}
        </div>

        {/* 当前人群专属白话叮嘱卡 */}
        <div className="mt-4 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-tint)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-white">
              {activeAudienceObj.badge}
            </span>
            <span className={`font-bold text-[var(--ink-1)] ${largeText ? 'text-base' : 'text-sm'}`}>
              {activeAudienceObj.headline}
            </span>
          </div>
          <ul className="mt-2.5 space-y-1.5">
            {activeAudienceObj.tips.map((tip, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-2 text-[var(--ink-1)] ${subSize}`}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 反诈专题卡片（全白话结构，告别冷冰冰法条统计） */}
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
          {visibleScenarios.map((sc) => {
            const guide = ANTIFRAUD_SCENARIO_GUIDES[sc.id];
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc)}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-left shadow-xs transition hover:border-[var(--sig-danger-border)] hover:shadow-sm active:scale-[0.99] sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[var(--sig-danger-bg)] px-2.5 py-0.5 text-xs font-bold text-[var(--sig-danger-text)]">
                      {guide?.audienceLabel ?? sc.shortTitle}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-hover:translate-x-0.5 group-hover:text-[var(--sig-danger-text)]" />
                  </div>

                  <h3 className={`mt-2.5 leading-snug text-[var(--ink-1)] group-hover:text-[var(--sig-danger-text)] ${cardTitleSize}`}>
                    {guide?.plainTitle ?? sc.title}
                  </h3>

                  <div className={`mt-2.5 rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5 text-[var(--ink-1)] ${subSize}`}>
                    <strong className="text-[var(--sig-danger-text)]">一句话看穿：</strong>
                    {guide?.oneLineVerdict ?? sc.summary}
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs font-bold text-[var(--accent-text)]">
                  <span>怎么识别 · 遇到怎么办 · 专属电话与报案单</span>
                  <span className="inline-flex items-center gap-0.5 text-[var(--sig-danger-text)]">
                    打开专题
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. 全套详细官方电话本（坚决不用 95xxx，全实号一键拨打 + 复制） */}
      <section
        ref={phonebookRef}
        className="mt-9 scroll-mt-20 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--sig-safe-bg)] px-2.5 py-1 text-xs font-bold text-[var(--sig-safe-text)]">
              <Phone className="h-3.5 w-3.5" />
              全套核验真号码 · 点击直接拨打
            </span>
            <h2 className={`font-serif-cn mt-2 font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-xl sm:text-2xl'}`}>
              反诈救急完整电话本（银行 · 支付 · 快递 · 网约车 · 运营商 · 航司）
            </h2>
            <p className={`mt-1 text-[var(--ink-2)] ${subSize}`}>
              遇到紧急情况不要去百度搜客服电话（容易搜到假客服广告！），直接在这里点官方真号码一键拨打。
            </p>
          </div>
        </div>

        {/* 电话本搜索框 */}
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" />
          <input
            type="search"
            value={phoneQuery}
            onChange={(e) => setPhoneQuery(e.target.value)}
            aria-label="搜索银行、快递、支付或官方反诈电话"
            placeholder="输关键词秒查号码，如：工商银行、招商、顺丰、滴滴、微信、移动、国航、征信..."
            className="min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] py-2.5 pr-11 pl-10 text-base text-[var(--ink-1)] placeholder:text-sm placeholder:text-[var(--ink-3)] focus:border-[var(--accent-text)] focus:bg-[var(--surface-card)] focus:outline-none"
          />
          {phoneQuery && (
            <button
              type="button"
              onClick={() => setPhoneQuery('')}
              aria-label="清空电话搜索"
              className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-3)] hover:bg-[var(--surface-card)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 电话分类标签：窄屏工整 2x3 网格 + 顶栏「全部展开」，一眼看全无需横向滑动 */}
        {!phoneQuery.trim() && (
          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={() => setActivePhoneGroup('all')}
              aria-pressed={activePhoneGroup === 'all'}
              className={`col-span-2 min-h-[42px] rounded-xl border px-3.5 py-2 text-center text-xs font-bold transition active:scale-[0.98] sm:col-span-1 sm:text-sm ${
                activePhoneGroup === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-2xs'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-2)] hover:text-[var(--ink-1)]'
              }`}
            >
              全部展开（{totalPhoneCount} 个号码）
            </button>
            {ANTIFRAUD_PHONE_GROUPS.map((g) => {
              const active = activePhoneGroup === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActivePhoneGroup(g.id)}
                  aria-pressed={active}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-center text-xs font-bold transition active:scale-[0.98] sm:px-3.5 sm:text-sm ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-2xs'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-2)] hover:text-[var(--ink-1)]'
                  }`}
                >
                  {g.id === 'emergency' && '公安与反诈'}
                  {g.id === 'banks' && '15 家银行挂失'}
                  {g.id === 'payments' && '微信/支付宝/电商'}
                  {g.id === 'couriers' && '快递与网约车'}
                  {g.id === 'telecom' && '三大运营商'}
                  {g.id === 'travelCredit' && '航司/征信/监管'}
                </button>
              );
            })}
          </div>
        )}

        {/* 号码清单 */}
        <div className="mt-4 space-y-5">
          {filteredPhoneGroups.length > 0 ? (
            filteredPhoneGroups.map((group) => (
              <div key={group.id}>
                <div className="mb-2.5 border-b border-[var(--border-subtle)] pb-2">
                  <h3 className={`font-bold text-[var(--ink-1)] ${largeText ? 'text-lg' : 'text-base'}`}>
                    {group.title}
                  </h3>
                  <p className={`mt-0.5 text-[var(--ink-3)] ${subSize}`}>
                    {group.subtitle}
                  </p>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {group.entries.map((entry) => {
                    const copyId = `${group.id}-${entry.number}`;
                    const isCopied = copiedKey === copyId;
                    return (
                      <div
                        key={copyId}
                        className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 ${
                          entry.urgent
                            ? 'border-[var(--sig-danger-border)] bg-[var(--sig-danger-bg)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className={`font-bold text-[var(--ink-1)] ${largeText ? 'text-base' : 'text-sm'}`}>
                              {entry.name}
                            </div>
                            <div
                              className={`mt-0.5 font-mono font-extrabold tracking-tight ${
                                entry.urgent
                                  ? 'text-[var(--sig-danger-text)]'
                                  : 'text-[var(--accent-text)]'
                              } ${largeText ? 'text-2xl' : 'text-xl'}`}
                            >
                              {entry.number}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <a
                              href={`tel:${entry.telHref}`}
                              className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-white transition active:scale-[0.98] ${
                                entry.urgent
                                  ? 'bg-[var(--sig-danger)] hover:bg-[var(--sig-danger-hover)]'
                                  : 'bg-[var(--sig-safe)] hover:bg-[var(--sig-safe-hover)]'
                              }`}
                            >
                              <PhoneCall className="h-3.5 w-3.5" />
                              拨打
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyNumber(copyId, entry.number)}
                              aria-label={`复制 ${entry.name} 电话 ${entry.number}`}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-1)] hover:border-[var(--accent-border)]"
                            >
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5 text-[var(--sig-safe-text)]" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              {isCopied ? '已复制' : '复制'}
                            </button>
                          </div>
                        </div>
                        <p className={`text-[var(--ink-2)] ${subSize}`}>
                          {entry.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--ink-2)]">
              没有搜到「{phoneQuery}」，可清空搜索查看全部官方电话，或直接拨打{' '}
              <a href="tel:96110" className="font-mono font-bold text-[var(--sig-danger-text)] underline">
                96110
              </a>{' '}
              咨询。
            </div>
          )}
        </div>
      </section>

      {/* 6. 全家人 3 分钟防骗护盾清单（事前防护，可打勾存本机） */}
      <section className="mt-8 rounded-3xl border border-[var(--sig-safe-border)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--sig-safe-text)]">
              <HeartHandshake className="h-4 w-4" />
              平时花 3 分钟做好，挡掉 90% 诈骗
            </span>
            <h2 className={`font-serif-cn mt-1 font-bold text-[var(--ink-1)] ${largeText ? 'text-2xl' : 'text-xl sm:text-2xl'}`}>
              全家防骗护盾打卡清单（已完成 {doneShieldIds.length} / {FAMILY_SHIELD_CHECKLIST.length}）
            </h2>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {FAMILY_SHIELD_CHECKLIST.map((item) => {
            const done = doneShieldIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition ${
                  done
                    ? 'border-[var(--sig-safe-border)] bg-[var(--sig-safe-bg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleShield(item.id)}
                    aria-pressed={done}
                    aria-label={done ? `取消完成：${item.title}` : `标记完成：${item.title}`}
                    className="mt-0.5 shrink-0 text-[var(--sig-safe)]"
                  >
                    {done ? (
                      <CheckSquare className="h-5 w-5" />
                    ) : (
                      <Square className="h-5 w-5 text-[var(--ink-3)]" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-[var(--surface-card)] px-2 py-0.5 text-xs font-bold text-[var(--sig-safe-text)]">
                      {item.who}
                    </span>
                    <h3
                      className={`mt-1.5 font-bold ${
                        done
                          ? 'text-[var(--sig-safe-text)] line-through opacity-80'
                          : 'text-[var(--ink-1)]'
                      } ${largeText ? 'text-lg' : 'text-base'}`}
                    >
                      {item.title}
                    </h3>
                    <p className={`mt-1 text-[var(--ink-2)] ${bodySize}`}>
                      {item.detail}
                    </p>
                    {item.phones && item.phones.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {item.phones.map((p) => (
                          <a
                            key={p.number}
                            href={`tel:${p.number}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--sig-safe)] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[var(--sig-safe-hover)]"
                          >
                            <PhoneCall className="h-3.5 w-3.5" />
                            直拨 {p.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {posterUrl && (
        <PosterModal
          title="发给全家人的反诈救命长图"
          fileName="理直_全家反诈救命长图"
          dataUrl={posterUrl}
          onClose={() => setPosterUrl(null)}
        />
      )}
    </div>
  );
}
