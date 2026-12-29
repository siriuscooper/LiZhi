import type {
  AnswerMap,
  CalculationLine,
  EvaluatedOutcome,
  Scenario,
} from '../types/knowledge';

/**
 * 安全的声明式条件求值器（绝不使用 eval / new Function）
 * 支持: ==, !=, >=, <=, >, <, &&, ||
 */
export function evaluateCondition(expr: string, answers: AnswerMap): boolean {
  if (!expr || !expr.trim()) return true;

  // 处理逻辑或 ||
  const orParts = expr.split('||').map((s) => s.trim());
  if (orParts.length > 1) {
    return orParts.some((part) => evaluateCondition(part, answers));
  }

  // 处理逻辑与 &&
  const andParts = expr.split('&&').map((s) => s.trim());
  if (andParts.length > 1) {
    return andParts.every((part) => evaluateCondition(part, answers));
  }

  // 解析单个比较式: key op value
  const match = expr.match(/^([a-zA-Z0-9_]+)\s*(==|!=|>=|<=|>|<)\s*(.+)$/);
  if (!match) {
    // 单个布尔变量或取反 !key
    const neg = expr.startsWith('!');
    const key = neg ? expr.slice(1).trim() : expr.trim();
    const val = Boolean(answers[key]);
    return neg ? !val : val;
  }

  const [, key, op, rawRight] = match;
  const left = answers[key];
  let right: string | boolean | number = rawRight.trim();

  if (
    (right.startsWith("'") && right.endsWith("'")) ||
    (right.startsWith('"') && right.endsWith('"'))
  ) {
    right = right.slice(1, -1);
  } else if (right === 'true') {
    right = true;
  } else if (right === 'false') {
    right = false;
  } else if (!Number.isNaN(Number(right))) {
    right = Number(right);
  }

  switch (op) {
    case '==':
      return left === right;
    case '!=':
      return left !== right;
    case '>=':
      return Number(left) >= Number(right);
    case '<=':
      return Number(left) <= Number(right);
    case '>':
      return Number(left) > Number(right);
    case '<':
      return Number(left) < Number(right);
    default:
      return false;
  }
}

/**
 * 依据《劳动合同法》第四十七条折算 N 系数：
 * 每满 1 年支付 1 个月工资；6 个月以上不满 1 年按 1 年算；不满 6 个月按 0.5 个月算。
 */
export function calcLaborNMonths(monthsWorked: number): number {
  const m = Math.max(0, Number(monthsWorked) || 0);
  const fullYears = Math.floor(m / 12);
  const remainder = m % 12;
  if (remainder === 0) return fullYears;
  if (remainder >= 6) return fullYears + 1;
  return fullYears + 0.5;
}

export const LABOR_CAP_CALCULATORS = new Set([
  'labor-2n',
  'labor-n',
  'labor-n-plus-1',
  'labor-unpaid-and-n',
  'labor-ss-gjj-gap',
]);

/**
 * 依据《劳动合同法》第四十七条第二款核算经济补偿基数与年限封顶：
 * 若月薪高于当地上年度社平工资 3 倍（用户手动填入 localSalaryCap3x > 0），
 * 则月工资按 3 倍封顶，且经济补偿年限最高不超过 12 年。
 */
export function calcCappedLaborBase(
  monthsWorked: number,
  monthlySalary: number,
  localSalaryCap3x: number,
): {
  rawN: number;
  effectiveN: number;
  effectiveMonthly: number;
  isCapped: boolean;
  isYearsCapped: boolean;
} {
  const rawN = calcLaborNMonths(monthsWorked);
  const cap = Math.max(0, Number(localSalaryCap3x) || 0);
  const isCapped = cap > 0 && monthlySalary > cap;
  const effectiveMonthly = isCapped ? cap : monthlySalary;
  const isYearsCapped = isCapped && rawN > 12;
  const effectiveN = isYearsCapped ? 12 : rawN;
  return { rawN, effectiveN, effectiveMonthly, isCapped, isYearsCapped };
}

export function formatYuan(amount: number): string {
  return Math.round(amount).toLocaleString('zh-CN');
}

export function runCalculator(
  calculatorId: string | undefined,
  answers: AnswerMap,
): CalculationLine[] {
  if (!calculatorId) return [];

  const monthsWorked = Math.max(0, Number(answers.monthsWorked) || 0);
  const monthlySalary = Math.max(0, Number(answers.monthlySalary) || 0);
  const localSalaryCap3x = Math.max(0, Number(answers.localSalaryCap3x) || 0);
  const { rawN, effectiveN, effectiveMonthly, isCapped, isYearsCapped } =
    calcCappedLaborBase(monthsWorked, monthlySalary, localSalaryCap3x);

  switch (calculatorId) {
    case 'labor-2n': {
      const amount = Math.round(2 * effectiveN * effectiveMonthly);
      return [
        {
          label: isCapped
            ? '违法解除劳动合同赔偿金（2N · 已按 3 倍社平封顶）'
            : '违法解除劳动合同赔偿金（2N）',
          amount,
          formula: isCapped
            ? `2 × ${effectiveN} 个月${isYearsCapped ? `（原折算 ${rawN} 个月，高薪上限 12 年）` : `（工作 ${monthsWorked} 个月折算）`} × ¥${formatYuan(effectiveMonthly)}/月（已按当地 3 倍社平封顶）`
            : `2 × ${effectiveN} 个月（工作 ${monthsWorked} 个月折算）× ¥${formatYuan(effectiveMonthly)}/月`,
          note: isCapped
            ? '依据《劳动合同法》第 47 条第 2 款、第 87 条，已应用当地 3 倍社平与最高 12 年封顶；各地（如北上广深）对 2N 是否分段计算或年终奖计入基数存在裁审口径差异，请结合当地标准核对。'
            : '依据《劳动合同法》第 47 条、第 87 条（默认未触发封顶）；如月薪高于当地上年度社平工资 3 倍，请在左侧填入封顶基数。各地裁审口径可能存在差异。',
        },
      ];
    }

    case 'labor-n': {
      const amount = Math.round(effectiveN * effectiveMonthly);
      return [
        {
          label: isCapped
            ? '解除劳动合同经济补偿金（N · 已按 3 倍社平封顶）'
            : '解除劳动合同经济补偿金（N）',
          amount,
          formula: isCapped
            ? `${effectiveN} 个月${isYearsCapped ? `（原折算 ${rawN} 个月，高薪上限 12 年）` : `（工作 ${monthsWorked} 个月折算）`} × ¥${formatYuan(effectiveMonthly)}/月（已按当地 3 倍社平封顶）`
            : `${effectiveN} 个月（工作 ${monthsWorked} 个月折算）× ¥${formatYuan(effectiveMonthly)}/月`,
          note: isCapped
            ? '依据《劳动合同法》第 46 条、第 47 条第 2 款，已按 3 倍社平及 12 年封顶；各地对税前/年终奖计入基数口径可能不同。'
            : '依据《劳动合同法》第 46 条、第 47 条（默认按实发应得月薪计算，未触发封顶）；高薪人群可在左侧填入当地 3 倍社平封顶基数。',
        },
      ];
    }

    case 'labor-n-plus-1': {
      const amountN = Math.round(effectiveN * effectiveMonthly);
      const amount1 = Math.round(monthlySalary);
      return [
        {
          label: isCapped
            ? '解除劳动合同经济补偿金（N · 已按 3 倍社平封顶）'
            : '解除劳动合同经济补偿金（N）',
          amount: amountN,
          formula: isCapped
            ? `${effectiveN} 个月${isYearsCapped ? `（高薪上限 12 年）` : ''} × ¥${formatYuan(effectiveMonthly)}/月（已按 3 倍社平封顶）`
            : `${effectiveN} 个月 × ¥${formatYuan(effectiveMonthly)}/月`,
        },
        {
          label: '未提前 30 日书面通知代通知金（+1）',
          amount: amount1,
          formula: `1 个月 × ¥${formatYuan(monthlySalary)}/月（上月工资标准，通常不适用 3 倍封顶）`,
          note: '依据《劳动合同法》第 40 条及《实施条例》第 20 条；多数地区（如京沪）代通知金按上月实发标准不受 3 倍封顶限制，但各地仲裁口径仍有差异。',
        },
      ];
    }

    case 'labor-double-wage': {
      const penaltyMonths = Math.min(11, Math.max(0, monthsWorked - 1));
      const amount = Math.round(penaltyMonths * monthlySalary);
      return [
        {
          label: '未签书面劳动合同二倍工资差额',
          amount,
          formula: `${penaltyMonths} 个月（自第 2 个月起算，上限 11 个月）× ¥${formatYuan(monthlySalary)}/月`,
          note: '依据《劳动合同法》第 82 条；部分城市对二倍工资差额逐月计算 1 年仲裁时效且计算基数口径不同，请尽快主张。',
        },
      ];
    }

    case 'labor-unpaid-and-n': {
      const unpaid = Math.max(0, Number(answers.unpaidAmount) || 0);
      const amountN = Math.round(effectiveN * effectiveMonthly);
      const lines: CalculationLine[] = [];
      if (unpaid > 0) {
        lines.push({
          label: '拖欠 / 克扣的劳动报酬（欠薪本金）',
          amount: Math.round(unpaid),
          formula: `按实际拖欠薪资核计：¥${formatYuan(unpaid)}`,
        });
      }
      lines.push({
        label: isCapped
          ? '被迫解除劳动合同经济补偿金（N · 已按 3 倍社平封顶）'
          : '被迫解除劳动合同经济补偿金（N）',
        amount: amountN,
        formula: isCapped
          ? `${effectiveN} 个月${isYearsCapped ? `（高薪上限 12 年）` : `（工作 ${monthsWorked} 个月折算）`} × ¥${formatYuan(effectiveMonthly)}/月（已按 3 倍社平封顶）`
          : `${effectiveN} 个月（工作 ${monthsWorked} 个月折算）× ¥${formatYuan(effectiveMonthly)}/月`,
        note: '须依法邮寄《被迫解除劳动关系通知书》，切勿主动签「个人原因离职」；各地对欠薪被迫解除的认定口径存在细微差异。',
      });
      return lines;
    }

    case 'rent-deposit': {
      const withheld = Math.max(0, Number(answers.withheldAmount) || 0);
      return [
        {
          label: '应全额退还的租房押金',
          amount: Math.round(withheld),
          formula: `被无理克扣押金本金 ¥${formatYuan(withheld)}（另可主张逾期 LPR 资金占用利息）`,
          note: '依据《民法典》第 710 条，正常居住损耗不承担赔偿责任。',
        },
      ];
    }

    case 'consumer-triple': {
      const paid = Math.max(0, Number(answers.paidAmount) || 0);
      const tripleRaw = Math.round(paid * 3);
      const penalty = Math.max(500, tripleRaw);
      return [
        {
          label: '退还商品/服务全部价款（退一）',
          amount: Math.round(paid),
          formula: `原价款 ¥${formatYuan(paid)}`,
        },
        {
          label: '消费欺诈惩罚性赔偿（赔三，保底 500 元）',
          amount: penalty,
          formula:
            tripleRaw < 500
              ? `3 × ¥${formatYuan(paid)} = ¥${formatYuan(tripleRaw)}（不足 500 元，依法按保底 ¥500 计算）`
              : `3 × ¥${formatYuan(paid)} = ¥${formatYuan(penalty)}`,
          note: '依据《消费者权益保护法》第 55 条。',
        },
      ];
    }

    case 'consumer-refund-only': {
      const paid = Math.max(0, Number(answers.paidAmount) || 0);
      return [
        {
          label: '应退回未消费预付款余额',
          amount: Math.round(paid),
          formula: `剩余未消费余额 ¥${formatYuan(paid)}（另可主张预付款利息及合理维权费用）`,
          note: '依据《消费者权益保护法》第 53 条。',
        },
      ];
    }

    case 'insurance-claim': {
      const claim = Math.max(0, Number(answers.claimAmount) || 0);
      return [
        {
          label: '依法主张赔付的保险金 / 报销参考标的',
          amount: Math.round(claim),
          formula: `涉案争议保额/医疗费 ¥${formatYuan(claim)}（如逾期拖赔可另行主张逾期 LPR 利息）`,
          note: '具体赔付标准须核对保单条款及医院诊断结论，大额重疾/身故保单建议同步咨询专业保险律师。',
        },
      ];
    }

    case 'motor-bundling-save': {
      const fee = Math.max(0, Number(answers.bundledFee) || 0);
      return [
        {
          label: '可依法拒绝支付的违规搭售/捆绑费用',
          amount: Math.round(fee),
          formula: `被强制搭售的驾意险/附加险费用 ¥${formatYuan(fee)}（依法单买交强险可省 ¥${formatYuan(fee)}）`,
          note: '依据《交强险条例》第 10 条、第 13 条，险企违规拒保或强制搭售最高可面临 5 万~30 万元监管罚款。',
        },
      ];
    }

    case 'tongchou-refund': {
      const paid = Math.max(0, Number(answers.paidAmount) || 0);
      return [
        {
          label: '依法主张撤销合同全额退还的「统筹费」',
          amount: Math.round(paid),
          formula: `已支付统筹服务费本金 ¥${formatYuan(paid)}（拒绝扣所谓 30% 退保违约金）`,
          note: '统筹公司非持牌保司，不走 12378，应向收款公司注册地 12315 举报虚假宣传并起诉撤销合同。',
        },
      ];
    }

    case 'motor-claim-amount': {
      const cost = Math.max(0, Number(answers.repairCost) || 0);
      return [
        {
          label: '主张依法定损赔付 / 代位追偿参考金额',
          amount: Math.round(cost),
          formula: `实际正规维修费 / 争议差价 ¥${formatYuan(cost)}`,
          note: '提醒：启用自家车损险「代位追偿」通常会记 1 次出险影响次年保费折扣，请结合金额权衡。',
        },
      ];
    }

    case 'auto-deduct-refund': {
      const total = Math.max(0, Number(answers.totalDeducted) || 0);
      const months = Math.max(1, Number(answers.monthsDeducted) || 1);
      return [
        {
          label: '坚决主张全额退还的累计不知情自动扣款',
          amount: Math.round(total),
          formula: `累计被悄悄扣费 ${months} 个月，共 ¥${formatYuan(total)}（不接受仅停保不退前期保费）`,
          note: '第一步务必先在老人微信/支付宝支付设置里关闭自动续费止血，再同步黑猫 + 12378 追讨。',
        },
      ];
    }

    case 'dividend-refund-amount': {
      const prem = Math.max(0, Number(answers.paidPremium) || 0);
      return [
        {
          label: '主张犹豫期全退 / 销售误导全额退保参考金额',
          amount: Math.round(prem),
          formula: `累计已交保费 ¥${formatYuan(prem)}`,
          note: '红线警示：切勿花钱找短视频「代理退保黑产」，先走免费官方 12378 调取双录维权！',
        },
      ];
    }

    case 'labor-bonus-prorated': {
      const base = Math.max(0, Number(answers.annualBonusAmount) || 0);
      const months = Math.min(12, Math.max(1, Number(answers.workedMonthsInYear) || 12));
      const prorated = Math.round((base * months) / 12);
      return [
        {
          label: '按在职月份比例折算应发年终奖 / 十三薪',
          amount: prorated,
          formula: `¥${formatYuan(base)} × (${months} 个月 ÷ 12 个月) = ¥${formatYuan(prorated)}`,
          note: '参考最高法指导性案例第 183 号精神：非本人过错离职且考核达标，可主张按比例折算年终奖。',
        },
      ];
    }

    case 'labor-noncompete-monthly': {
      const salary = Math.max(0, Number(answers.monthlySalary) || 0);
      const monthlyComp = Math.round(salary * 0.3);
      return [
        {
          label: '竞业限制法定月度最低参考补偿（离职前月薪 30%）',
          amount: monthlyComp,
          formula: `¥${formatYuan(salary)} × 30% = ¥${formatYuan(monthlyComp)}/月（若拖欠满 3 个月，累计 ¥${formatYuan(monthlyComp * 3)} 且有权书面解约）`,
          note: '依据最高法劳动争议司法解释（一）第 36/38 条，且月补偿不得低于当地最低工资标准。',
        },
      ];
    }

    case 'rent-refund-total': {
      const total = Math.max(0, Number(answers.depositAndPrepaid) || 0);
      return [
        {
          label: '主张全额退还的押金、剩余租金 / 维修费用',
          amount: Math.round(total),
          formula: `涉及款项本金 ¥${formatYuan(total)}（甲醛超标场景另可主张 CMA 检测费及合理搬家费）`,
          note: '依据《民法典》第 731 条（危及健康随时无条件解约）或第 712 条（房东维修义务）。',
        },
      ];
    }

    case 'rent-penalty-reduction': {
      const pMonths = Math.max(1, Number(answers.penaltyMonths) || 2);
      const rent = Math.max(0, Number(answers.monthlyRent) || 0);
      const vacantDays = Math.max(0, Number(answers.actualVacantDays) || 10);
      const claimedPenalty = Math.round(pMonths * rent);
      const actualLoss = Math.round((rent / 30) * vacantDays);
      const reasonableCap = Math.min(claimedPenalty, Math.round(actualLoss * 1.3));
      const refundable = Math.max(0, claimedPenalty - reasonableCap);
      return [
        {
          label: '对方强扣的高额违约金总额',
          amount: claimedPenalty,
          formula: `${pMonths} 个月 × ¥${formatYuan(rent)}/月 = ¥${formatYuan(claimedPenalty)}`,
        },
        {
          label: '按实际空置损失估算可依法争取调减退回金额',
          amount: refundable,
          formula: `实际空置 ${vacantDays} 天损失约 ¥${formatYuan(actualLoss)}（按 130% 合理上限约 ¥${formatYuan(reasonableCap)}），差额约 ¥${formatYuan(refundable)}`,
          note: '依据《民法典》第 585 条，违约金过分高于实际损失的可请求法院依法调减（具体比例以个案裁量为准）。',
        },
      ];
    }

    case 'rent-lost-amount': {
      const lost = Math.max(0, Number(answers.lostAmount) || 0);
      return [
        {
          label: '向跑路二房东/公寓追偿的未住租金与押金',
          amount: Math.round(lost),
          formula: `已支付尚未居住租金及押金共计 ¥${formatYuan(lost)}`,
          note: '遇原房东暴力换锁断水电第一时间打 110 保护居住权；涉集体跑路立即联名报案并起诉保全！',
        },
      ];
    }

    case 'food-tenfold': {
      const paid = Math.max(0, Number(answers.paidAmount) || 0);
      const tenRaw = Math.round(paid * 10);
      const penalty = Math.max(1000, tenRaw);
      return [
        {
          label: '退还涉事食品全部货款（退一）',
          amount: Math.round(paid),
          formula: `原订单价款 ¥${formatYuan(paid)}`,
        },
        {
          label: '食品安全惩罚性赔偿（赔十，保底 1000 元）',
          amount: penalty,
          formula:
            tenRaw < 1000
              ? `10 × ¥${formatYuan(paid)} = ¥${formatYuan(tenRaw)}（不足 1000 元，依法按保底 ¥1,000 计算）`
              : `10 × ¥${formatYuan(paid)} = ¥${formatYuan(penalty)}`,
          note: '依据《食品安全法》第 148 条（仅适用实质不安全食品，单纯不影响安全的标签小瑕疵除外）。',
        },
      ];
    }

    case 'labor-overtime-and-leave': {
      const daily = monthlySalary / 21.75;
      const weekendDays = Math.max(0, Number(answers.weekendDays) || 0);
      const holidayDays = Math.max(0, Number(answers.holidayDays) || 0);
      const unusedAnnual = Math.max(0, Number(answers.unusedAnnualDays) || 0);
      const lines: CalculationLine[] = [];
      if (weekendDays > 0) {
        const amt = Math.round(daily * 2 * weekendDays);
        lines.push({
          label: '周末休息日加班费（200%）',
          amount: amt,
          formula: `日薪 ¥${formatYuan(daily)}（月薪÷21.75）× 200% × ${weekendDays} 天`,
        });
      }
      if (holidayDays > 0) {
        const amt = Math.round(daily * 3 * holidayDays);
        lines.push({
          label: '法定节假日加班费（300%，不可调休抵消）',
          amount: amt,
          formula: `日薪 ¥${formatYuan(daily)} × 300% × ${holidayDays} 天`,
        });
      }
      if (unusedAnnual > 0) {
        const amt = Math.round(daily * 2 * unusedAnnual);
        lines.push({
          label: '未休法定带薪年休假额外工资报酬（额外 200%）',
          amount: amt,
          formula: `日薪 ¥${formatYuan(daily)} × 200%（已含正常 100% 工资，额外补 2 倍）× ${unusedAnnual} 天`,
          note: '依据《职工带薪年休假条例》第 5 条，公司拿不出你签字「自愿放弃年假」即须赔付。',
        });
      }
      return lines;
    }

    case 'labor-maternity-allowance': {
      const base98 = Math.round((monthlySalary / 30) * 98);
      return [
        {
          label: '法定基础产假 98 天产假工资 / 生育津贴参考基准',
          amount: base98,
          formula: `月薪 ¥${formatYuan(monthlySalary)} ÷ 30 × 98 天（不含各省额外 30~60 天奖励假）`,
          note: '执行「就高原则」：若医保局实拨生育津贴高于你产假实领工资，公司必须把差额全额补发给你！',
        },
      ];
    }

    case 'labor-work-injury-ref': {
      const grade10 = Math.round(monthlySalary * 7);
      return [
        {
          label: '停工留薪期月工资标准（原工资福利 100% 照发）',
          amount: Math.round(monthlySalary),
          formula: `按受伤前正常月薪 ¥${formatYuan(monthlySalary)}/月全额发放（不可按病假打折）`,
        },
        {
          label: '最低十级伤残「一次性伤残补助金」参考（7 个月本人工资）',
          amount: grade10,
          formula: `7 × ¥${formatYuan(monthlySalary)} = ¥${formatYuan(grade10)}（另不含离职时的一次性工伤医疗补助金与就业补助金）`,
          note: '等级越高（如九级 9 个月、八级 11 个月）赔付越高！务必等评残结果出来再谈赔偿，切勿提前低价私了！',
        },
      ];
    }

    case 'labor-ss-gjj-gap': {
      const declared = Math.max(0, Number(answers.actualDeclaredBase) || 0);
      const baseGap = Math.max(0, monthlySalary - declared);
      const gjjMinEmployer = Math.round(baseGap * 0.05 * monthsWorked);
      const lines: CalculationLine[] = [];
      if (baseGap > 0) {
        lines.push({
          label: '仅按最低 5% 比例估算公司应补缴公积金单边差额（实际直入你个人账户）',
          amount: gjjMinEmployer,
          formula: `月基数差 ¥${formatYuan(baseGap)} × 5%（单位部分，若按 8%~12% 更高）× ${monthsWorked} 个月`,
          note: '注意：追缴住房公积金时个人部分按规定同步补缴，但单位+个人两笔钱最终 100% 归你个人公积金账户所有！',
        });
      }
      if (answers.ssProblem === 'no_ss_at_all') {
        const amountN = Math.round(effectiveN * effectiveMonthly);
        lines.push({
          label: isCapped
            ? '完全未缴社保发《被迫解除通知书》可主张经济补偿（N · 已按 3 倍社平封顶）'
            : '完全未缴社保发《被迫解除通知书》可主张经济补偿（N）',
          amount: amountN,
          formula: isCapped
            ? `${effectiveN} 个月${isYearsCapped ? '（高薪上限 12 年）' : ''} × ¥${formatYuan(effectiveMonthly)}/月（已按当地 3 倍社平封顶）`
            : `${effectiveN} 个月 × ¥${formatYuan(effectiveMonthly)}/月`,
        });
      }
      return lines;
    }

    case 'labor-involved-amount': {
      const amt = Math.max(0, Number(answers.involvedAmount) || 0);
      return [
        {
          label: '依法主张追回 / 拒绝支付的争议金额',
          amount: Math.round(amt),
          formula: `涉案金额 ¥${formatYuan(amt)}`,
          note: '普通岗前培训违约金与企业迟到罚款依法无效；Offer 毁约凭原离职证明走民事缔约过失索赔。',
        },
      ];
    }

    case 'digital-claim-amount': {
      const amt = Math.max(0, Number(answers.overchargedAmount) || 0);
      if (amt <= 0) return [];
      return [
        {
          label: '主张退还的静默扣费 / 拒绝支付的霸王违约金',
          amount: Math.round(amt),
          formula: `涉案争议费用 ¥${formatYuan(amt)}`,
          note: '运营商无法出示本人二次确认订购凭证的，依法须全额退费！',
        },
      ];
    }

    case 'digital-item-value': {
      const val = Math.max(0, Number(answers.itemValue) || 0);
      return [
        {
          label: '依法主张照价赔偿 / 全额退费参考金额',
          amount: Math.round(val),
          formula: `快件保价/物品价值或订单退改争议额 ¥${formatYuan(val)}`,
          note: '快递 12305 须先向企业投诉满 7 天或已拒绝低价方案；机票病退务必在起飞前先取消订座！',
        },
      ];
    }

    case 'rent-property-loss': {
      const loss = Math.max(0, Number(answers.lossAmount) || 0);
      if (loss <= 0) return [];
      return [
        {
          label: '因物业违法断水断电/锁车产生的直接财产损失索赔',
          amount: Math.round(loss),
          formula: `食物变质、外出住宿、交通打车等实际损失 ¥${formatYuan(loss)}`,
          note: '依据《民法典》第 944 条，物业绝对禁止断水断电催费，保留发票可依法起诉索赔！',
        },
      ];
    }

    case 'rent-reno-amount': {
      const amt = Math.max(0, Number(answers.involvedAmount) || 0);
      return [
        {
          label: '拒绝支付的恶意增项 / 追回多付工程款及返工损失',
          amount: Math.round(amt),
          formula: `涉案装修争议金额 ¥${formatYuan(amt)}`,
          note: '未经业主书面签字同意的单方恶意增项无效；恶意停工可同步按合同计算每日逾期违约金。',
        },
      ];
    }

    case 'finance-frozen-amount': {
      const total = Math.max(0, Number(answers.totalFrozenAmount) || 0);
      const involved = Math.max(0, Number(answers.involvedTxAmount) || 0);
      const releasable = Math.max(0, total - involved);
      const lines: CalculationLine[] = [];
      if (releasable > 0) {
        lines.push({
          label: '依法应申请优先释放的非涉案合法余额（单笔限额冻结策略）',
          amount: Math.round(releasable),
          formula: `卡内被冻总额 ¥${formatYuan(total)} − 疑似涉案单笔 ¥${formatYuan(involved)} = ¥${formatYuan(releasable)}`,
          note: '依据《反电信网络诈骗法》第 20 条，善意收款人有权提交完整交易与流水证明，主张仅对涉案单笔限额冻结并先行释放其余正常生活资金。',
        });
      } else if (total > 0) {
        lines.push({
          label: '申请核查解冻 / 恢复非柜面权限的账户资金余额',
          amount: Math.round(total),
          formula: `受限资金总额 ¥${formatYuan(total)}`,
        });
      }
      return lines;
    }

    case 'finance-claim-amount': {
      const amt = Math.max(
        0,
        Number(answers.disputedFee ?? answers.directLoss) || 0,
      );
      if (amt <= 0) return [];
      return [
        {
          label: '主张核查退减的争议费用 / 已产生直接维权损失',
          amount: Math.round(amt),
          formula: `涉案争议费用或取证损失 ¥${formatYuan(amt)}（另可依法主张精神损害抚慰金及赔礼道歉）`,
          note: '保留通话录音、短信端口截图、区块链存证发票作为投诉与起诉铁证。',
        },
      ];
    }

    case 'finance-virtual-value': {
      const amt = Math.max(0, Number(answers.rechargedAmount) || 0);
      if (amt <= 0) return [];
      return [
        {
          label: '涉案网络虚拟财产 / 账号累计充值参考价值',
          amount: Math.round(amt),
          formula: `已投入充值或争议金额 ¥${formatYuan(amt)}`,
          note: '依据《民法典》第 127、497 条，运营商单方封禁高价值账号须承担实质举证责任，霸王格式免责条款无效。',
        },
      ];
    }

    case 'judicial-delay-interest': {
      const principal = Math.max(0, Number(answers.principalAmount) || 0);
      const days = Math.max(0, Number(answers.overdueDays) || 0);
      const delayInterest = Math.round(principal * 0.000175 * days);
      return [
        {
          label: '生效裁判确定对方尚未支付的本金',
          amount: Math.round(principal),
          formula: `未付本金 ¥${formatYuan(principal)}`,
        },
        {
          label: '依法额外加收「加倍部分迟延履行债务利息」（日万分之 1.75）',
          amount: delayInterest,
          formula: `¥${formatYuan(principal)} × 0.0175% × 逾期 ${days} 天 = ¥${formatYuan(delayInterest)}（约年化 6.39%，不含原判决正常利息）`,
          note: '依据《民事诉讼法》（2023修正）第 264 条，老赖每拖延一天自动叠加此笔法定罚息，务必写进强制执行申请书！',
        },
      ];
    }

    case 'flight-delay-claim': {
      const delayHours = Math.max(0, Number(answers.delayHours) || 0);
      const actualLoss = Math.max(0, Number(answers.actualLoss) || 0);
      const lines: CalculationLine[] = [];
      if (answers.flightEventType === 'delay_cancel' && delayHours >= 4) {
        const refComp = delayHours >= 8 ? 400 : 200;
        lines.push({
          label: '主流航司自身原因延误公示现金补偿参考（具体以该航司运输总条件为准）',
          amount: refComp,
          formula: `延误 ${delayHours} 小时（参照主流航司 4~8 小时 ¥200 / ≥8 小时 ¥400 现金补偿标准）`,
          note: '低成本航司标准可能不同，但若另有信用卡/第三方延误险可叠加理赔，与航司补偿互不冲突！',
        });
      }
      if (actualLoss > 0) {
        lines.push({
          label: '主张航司赔付的垫付食宿 / 重购机票差价 / 受损行李重置维修费用',
          amount: Math.round(actualLoss),
          formula: `实际直接损失凭证合计 ¥${formatYuan(actualLoss)}`,
          note: '保留《延误/超售证明》或《行李运输事故记录》与发票订单，向民航局 12326 投诉督办。',
        });
      }
      return lines;
    }

    case 'telecom-broadband-claim': {
      const amt = Math.max(0, Number(answers.disputedAmount) || 0);
      if (amt <= 0) return [];
      return [
        {
          label: '主张免除/退还的无理宽带违约金、光猫费或网速不达标争议宽带费',
          amount: Math.round(amt),
          formula: `涉案争议费用 ¥${formatYuan(amt)}`,
          note: '依据《电信条例》第 40 条，先向 10086/10010/10000 投诉留痕，未果直接上工信部 12300 申诉！',
        },
      ];
    }

    case 'deposit-double-return': {
      const paid = Math.max(0, Number(answers.paidAmount) || 0);
      if (paid <= 0) return [];
      const isStatutoryDeposit = answers.carTrapType === 'dealer_breach_deposit';
      if (isStatutoryDeposit) {
        const doubled = Math.round(paid * 2);
        return [
          {
            label: '4S 店违约应「双倍返还定金」参考总额',
            amount: doubled,
            formula: `2 × 已交法定定金 ¥${formatYuan(paid)} = ¥${formatYuan(doubled)}`,
            note: '依据《民法典》第 586、587 条：定金数额不得超购车总价 20%，超额部分按原额退还、不适用双倍罚则。',
          },
        ];
      }
      return [
        {
          label: '主张全额退还的「订金/意向金」或违规加装/金融差价款',
          amount: Math.round(paid),
          formula: `已付订金/意向金或违规加价款 ¥${formatYuan(paid)}`,
          note: '「订金/意向金/认购金」并非法定定金，依法不产生没收效力，协商不成可退还全款！',
        },
      ];
    }

    case 'new-home-delay-penalty': {
      const delayDays = Math.max(0, Number(answers.delayDays) || 0);
      const housePrice = Math.max(0, Number(answers.housePrice) || 0);
      const defectLoss = Math.max(0, Number(answers.defectLoss) || 0);
      const lines: CalculationLine[] = [];
      if (delayDays > 0 && housePrice > 0) {
        const penalty = Math.round(housePrice * 0.0001 * delayDays);
        lines.push({
          label: '逾期交房参考违约金（按常见日万分之 1 基准测算，具体以合同或同地段租金为准）',
          amount: penalty,
          formula: `购房总价 ¥${formatYuan(housePrice)} × 0.01%/日 × 逾期 ${delayDays} 天 = ¥${formatYuan(penalty)}`,
          note: '依据《商品房买卖司法解释》第 13 条，合同未约定的可按同地段同类房屋市场租金标准索赔；约定过低的也可请求调增。',
        });
      }
      if (defectLoss > 0) {
        lines.push({
          label: '精装减配差价 / 空鼓渗水修复或退差价参考标的',
          amount: Math.round(defectLoss),
          formula: `第三方验房核估减配差价与整改维修损失 ¥${formatYuan(defectLoss)}`,
          note: '依据《民法典》第 582 条与《商品房买卖司法解释》第 3 条，开发商须限期整改或按减配差价赔偿。',
        });
      }
      return lines;
    }

    case 'private-loan-recovery': {
      const principal = Math.max(0, Number(answers.loanPrincipal) || 0);
      const months = Math.max(0, Number(answers.overdueMonths) || 0);
      const lines: CalculationLine[] = [];
      if (principal > 0) {
        lines.push({
          label: '应全额偿还的借款本金',
          amount: Math.round(principal),
          formula: `实际交付本金 ¥${formatYuan(principal)}`,
        });
      }
      if (principal > 0 && months > 0) {
        if (answers.hasInterestAgreement === true) {
          const capInterest = Math.round(principal * 0.124 * (months / 12));
          lines.push({
            label: '约定利息司法保护上限参考（按 4 倍 1 年期 LPR 约 12.4%/年测算）',
            amount: capInterest,
            formula: `¥${formatYuan(principal)} × 12.4% × (${months} 个月 ÷ 12) ≈ ¥${formatYuan(capInterest)}`,
            note: '依据《民间借贷司法解释》第 25 条，最终精确上限以「借款成立当月」央行发布的 1 年期 LPR × 4 为准。',
          });
        } else {
          const overdueInterest = Math.round(principal * 0.031 * (months / 12));
          lines.push({
            label: '未约定利息时可主张的逾期资金占用利息（按 1 年期 LPR 约 3.1%/年测算）',
            amount: overdueInterest,
            formula: `¥${formatYuan(principal)} × 3.1% × (逾期 ${months} 个月 ÷ 12) ≈ ¥${formatYuan(overdueInterest)}`,
            note: '依据《民法典》第 680 条，自然人未约定借期内利息视为无息，但逾期未还后依法可主张 LPR 逾期利息！',
          });
        }
      }
      return lines;
    }

    case 'credit-card-cap-check': {
      const principal = Math.max(0, Number(answers.principalAmount) || 0);
      const chargedFee = Math.max(0, Number(answers.chargedFee) || 0);
      const usedMonths = Math.max(1, Number(answers.usedMonths) || 12);
      if (chargedFee <= 0) return [];
      const cap24 = Math.round(principal * 0.24 * (usedMonths / 12));
      const excess = Math.max(0, Math.round(chargedFee - cap24));
      const lines: CalculationLine[] = [];
      if (excess > 0) {
        lines.push({
          label: '超出年化 24% 司法保护参考红线、可主张核减/退还的综合息费',
          amount: excess,
          formula: `实收/被索综合息费 ¥${formatYuan(chargedFee)} − 24% 红线基准 ¥${formatYuan(cap24)}（本金 ¥${formatYuan(principal)} × 24% × ${usedMonths}/12 月）= ¥${formatYuan(excess)}`,
          note: '参照最高法金融审判精神，持牌金融机构利息、复利、罚息与违约金等总计一般以年化 24% 为司法保护上限，超出部分可重点协商核减！',
        });
      } else {
        lines.push({
          label: '当前核对综合息费暂未超过年化 24% 参考上限（可重点核查隐形年费或申请个性化分期）',
          amount: Math.round(chargedFee),
          formula: `当前息费 ¥${formatYuan(chargedFee)}（同周期 24% 参考基准为 ¥${formatYuan(cap24)}）`,
          note: '若涉及无故误报征信或符合央行一次性小额信用修复政策，请优先走免费官方征信异议通道！',
        });
      }
      return lines;
    }

    case 'public-property-damage': {
      const purchasePrice = Math.max(0, Number(answers.purchasePrice) || 0);
      const usedMonths = Math.max(0, Number(answers.usedMonths) || 0);
      const officialRepairQuote = Math.max(
        0,
        Number(answers.officialRepairQuote) || 0,
      );
      const extraExpense = Math.max(0, Number(answers.extraExpense) || 0);
      const lines: CalculationLine[] = [];

      // 电子产品/个人财物按常见 48 个月折旧、20% 残值底线估算受损时市场现值参考上限（遵循民法典第 1184 条填平原则）
      const residualRatio = Math.max(0.2, 1 - usedMonths / 48);
      const refResidualValue =
        purchasePrice > 0 ? Math.round(purchasePrice * residualRatio) : 0;

      if (officialRepairQuote > 0) {
        if (refResidualValue > 0 && officialRepairQuote > refResidualValue) {
          lines.push({
            label: '受损财物参考现值上限（官方维修报价已高于折旧参考现值）',
            amount: refResidualValue,
            formula: `原价 ¥${formatYuan(purchasePrice)} × 参考成新率 ${Math.round(residualRatio * 100)}%（已用 ${usedMonths} 个月按 48 个月线性参考折旧）≈ ¥${formatYuan(refResidualValue)}（低于官方报价 ¥${formatYuan(officialRepairQuote)}）`,
            note: '依据《民法典》第 1184 条与司法「填平原则」，当维修费高于受损时二手市场现值时，法院一般按现值核定上限而不判赔超额维修费；建议同时核对同配置二手行情作为调解依据。',
          });
        } else {
          lines.push({
            label: '品牌官方授权售后合理维修费（未超参考现值，可依法主张）',
            amount: Math.round(officialRepairQuote),
            formula:
              refResidualValue > 0
                ? `官方检测报价 ¥${formatYuan(officialRepairQuote)}（低于购入价 ¥${formatYuan(purchasePrice)} 折旧参考现值约 ¥${formatYuan(refResidualValue)}）`
                : `官方检测报价 ¥${formatYuan(officialRepairQuote)}`,
            note: '依据《民法典》第 1184、1188 条，精密电子设备在质保期或购入不久时，受害人有权拒绝非官方路边摊拆修；但最终数额仍可能由法院结合新旧折旧酌定，以上试算仅供参考。',
          });
        }
      }

      if (extraExpense > 0) {
        lines.push({
          label: '必要直接附加支出（数据恢复 / 交通 / 临时租机，须附正规发票）',
          amount: Math.round(extraExpense),
          formula: `凭正规发票主张合理直接支出 ¥${formatYuan(extraExpense)}`,
          note: '提醒：财产损害纠纷中普通上班族通常较难获赔「误工费」，仅自由职业或有严密项目合同与实际违约扣款凭证时才可能酌情考量。',
        });
      }
      return lines;
    }

    case 'shared-powerbank-claim': {
      const amt = Math.max(0, Number(answers.paidAmount) || 0);
      if (amt <= 0) return [];
      if (answers.pbIssueType === 'fake_3c_fraud') {
        const tripleRaw = Math.round(amt * 3);
        const penalty = Math.max(500, tripleRaw);
        return [
          {
            label: '退还无 3C / 冒充 3C 认证充电宝货款（退一）',
            amount: Math.round(amt),
            formula: `原购货价款 ¥${formatYuan(amt)}`,
          },
          {
            label: '虚标伪造 3C 认证构成欺诈惩罚性赔偿（赔三，保底 500 元）',
            amount: penalty,
            formula:
              tripleRaw < 500
                ? `3 × ¥${formatYuan(amt)} = ¥${formatYuan(tripleRaw)}（不足 500 元，依法按保底 ¥500 计算）`
                : `3 × ¥${formatYuan(amt)} = ¥${formatYuan(penalty)}`,
            note: '依据《消法》第 55 条与《产品质量法》第 26、40 条；如仅为召回瑕疵非恶意伪造，至少可依法无条件全额退货且商家承担运费。',
          },
        ];
      }
      return [
        {
          label: '主张全额退还的召回缺陷充电宝货款 / 共享充电宝多扣买断费',
          amount: Math.round(amt),
          formula: `涉案货款或被扣买断费 ¥${formatYuan(amt)}（退货运费依法由商家承担）`,
          note: '依据《产品质量法》第 40 条与《消保法实施条例》第 17 条，归还失败自动扣 99 元买断可提供机柜现场图全额退回多扣部分！',
        },
      ];
    }

    default:
      return [];
  }
}

export function getDefaultAnswers(scenario: Scenario): AnswerMap {
  const map: AnswerMap = {};
  for (const q of scenario.questions) {
    map[q.id] = q.defaultValue;
  }
  return map;
}

export function evaluateScenario(
  scenario: Scenario,
  answers: AnswerMap,
): {
  evaluatedOutcomes: EvaluatedOutcome[];
  grandTotal: number;
  allCalcLines: CalculationLine[];
} {
  const evaluatedOutcomes: EvaluatedOutcome[] = [];
  const allCalcLines: CalculationLine[] = [];

  for (const outcome of scenario.outcomes) {
    if (evaluateCondition(outcome.when, answers)) {
      const calculation = runCalculator(outcome.calculatorId, answers);
      const totalAmount = calculation.reduce((sum, line) => sum + line.amount, 0);
      evaluatedOutcomes.push({ outcome, calculation, totalAmount });
      allCalcLines.push(...calculation);
    }
  }

  const grandTotal = allCalcLines.reduce((sum, line) => sum + line.amount, 0);
  return { evaluatedOutcomes, grandTotal, allCalcLines };
}
