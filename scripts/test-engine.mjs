import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { searchKnowledge } from '../src/engine/searchEngine.ts';
import {
  calcLaborNMonths,
  evaluateScenario,
  runCalculator,
} from '../src/engine/ruleEngine.ts';
import {
  markdownToPlainText,
  renderDocumentMarkdown,
} from '../src/engine/templateEngine.ts';

const bundle = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), 'src', 'generated', 'knowledge.json'),
    'utf-8',
  ),
);

console.log(`--- 1. 测试全部 ${bundle.categories.length} 大领域 ${bundle.scenarios.length} 个垂直场景大白话搜索精准命中 ---`);

const allTestCases = [
  // 保险 13 场景
  ['摩托车去网点单买交强险被强制捆绑驾意险', 'scenario:insurance:motor-jiaoqiang-refusal'],
  ['微信买车险结果发来一份交通安全统筹单怎么退费', 'scenario:insurance:motor-tongchou-scam'],
  ['追尾对方全责当老赖不赔钱我想走代位追偿', 'scenario:insurance:motor-claim-subrogation'],
  ['下班顺路接顺风车出事保司说改变使用性质拒赔', 'scenario:insurance:motor-carpool-and-nonmedicare'],
  ['重疾险买了三年出险保司拿甲状腺结节未如实告知拒赔', 'scenario:insurance:health-non-disclosure'],
  ['理赔员上门让我签全国医疗资料调查授权书能签吗', 'scenario:insurance:health-non-disclosure'],
  ['以前借医保卡帮父母买降压药现在商业险拒赔怎么办', 'scenario:insurance:health-medicare-card-loan'],
  ['医生让去院外药房买抗癌靶向药百万医疗说不在指定药房拒赔', 'scenario:insurance:health-external-drug'],
  ['百万医疗理赔超过30天一直让补入院小结拖延不赔', 'scenario:insurance:health-clause-delay'],
  ['老人刷短视频点首月1元被微信自动扣费上千元怎么办', 'scenario:insurance:misselling-auto-deduct'],
  ['奶奶去银行存定期存款被忽悠买成五年分红险怎么全额退保', 'scenario:insurance:misselling-dividend-refund'],
  ['家人突发心梗意外险以猝死超过24小时拒赔', 'scenario:insurance:lifestyle-accident-sudden-death'],
  ['外卖骑手每天扣3元日结众包险刚下线出事保险公司拒赔', 'scenario:insurance:lifestyle-delivery-rider'],
  ['猫生病去治宠物医疗险说定点医院移出名单不给报销', 'scenario:insurance:lifestyle-pet-insurance'],
  // 职场 13 场景
  ['大厂HR会议室开超声波录音干扰器辞退怎么取证', 'scenario:labor:illegal-dismissal'],
  ['大厂HR会议室录音全是杂音怀疑开了录音屏蔽器怎么办', 'scenario:labor:illegal-dismissal'],
  ['外包员工被客户退回公司拿客观情况发生重大变化辞退怎么主张2N', 'scenario:labor:fake-contractor-outsourcing'],
  ['年终奖发放前被违法辞退公司以不在职拒发连续五年固定发放的年终奖', 'scenario:labor:year-end-bonus'],
  ['试用期第58天HR突然说不符合录用条件开除还逼签PIP', 'scenario:labor:probation-and-pip'],
  ['年前被裁员公司拿发放日不在职克扣我年终奖', 'scenario:labor:year-end-bonus'],
  ['离职时公司恶意扣押离职证明还拿基层竞业协议威胁', 'scenario:labor:resignation-cert-and-noncompete'],
  ['周末加班调休月底过期作废年底未休年假还清零怎么办', 'scenario:labor:overtime-and-annual-leave'],
  ['怀孕期间被公司调岗降薪辞退生育津贴还被截留', 'scenario:labor:maternity-protection'],
  ['下班途中出车祸交警定次责公司拖过30天不给报工伤', 'scenario:labor:work-injury'],
  ['生病住院还在法定医疗期内公司不批病假直接辞退', 'scenario:labor:medical-leave-protection'],
  ['公司恶意调岗把我外派到外省降薪不去就算旷工', 'scenario:labor:malicious-transfer-paycut'],
  ['入职逼签自愿放弃社保声明按最低基数交社保还不交公积金', 'scenario:labor:social-security-violation'],
  ['入职逼我注册个体工商户签合作协议每天打卡规避社保', 'scenario:labor:fake-contractor-outsourcing'],
  ['裸辞后新公司突然毁约取消Offer还有迟到罚款和培训费违约金', 'scenario:labor:offer-fine-training-trap'],
  // 租房 4 场景
  ['退房时房东提灯定损不退押金', 'scenario:rent:deposit-withheld'],
  ['咖啡店隔壁桌熊孩子把咖啡泼在两万五的电脑上无法开机家长嫌官方售后太贵只肯去路边摊修怎么办', 'scenario:rent:public-property-damage'],
  ['租到老小区网红串串房甲醛超标头晕怎么无条件退租', 'scenario:rent:formaldehyde-chuanchuan'],
  ['工作变动提前退租房东硬扣两个月天价违约金', 'scenario:rent:early-termination-penalty'],
  ['二房东卷款跑路原房东上门暴力换锁拉闸断电赶人', 'scenario:rent:sublandlord-runaway'],
  // 消费 8 场景
  ['健身房找职业闭店人跑路预付卡怎么退费', 'scenario:consumer:prepaid-refund'],
  ['超市买到过期食品外卖吃出虫子怎么主张十倍赔偿', 'scenario:consumer:food-safety-tenfold'],
  ['花一千多买演唱会柱子票被大柱子遮挡不给退票', 'scenario:consumer:concert-ticket-refund'],
  ['生活美容院无资质打水光针拼房套路骗钱怎么退费', 'scenario:consumer:medical-beauty-refund'],
  ['大学生被0元入学包接单诱骗签先学后付培训贷怎么退课', 'scenario:consumer:training-loan-trap'],
  ['上门修空调加氟遇到维修刺客小病大修收费1600怎么退费', 'scenario:consumer:appliance-repair-scam'],
  ['旅游租车还车被放大划痕索赔停运损失扣押金怎么办', 'scenario:consumer:car-rental-and-used-car'],
  ['买二手车查出调表事故车车商拿按现状交付拒赔', 'scenario:consumer:car-rental-and-used-car'],
  ['宠物店买狗回家三天确诊细小星期狗商家不退钱', 'scenario:consumer:sick-pet-scam'],
  // 居住物业新增 2 场景
  ['没交物业费物业直接停电断水锁车注销门禁卡怎么办', 'scenario:rent:property-power-cutoff'],
  ['装修低价全包砸完墙恶意增项三万不交就停工怎么办', 'scenario:rent:renovation-hidden-costs'],
  // 通信快递平台 4 场景
  ['移动10086拒绝老用户改8元保号套餐还拿隐藏合约阻挠携号转网', 'scenario:digital:telecom-portability'],
  ['寄快递买了保价丢件摔坏只愿赔3倍运费怎么办', 'scenario:digital:express-loss-valuation'],
  ['闲鱼卖手机买家收货后到手刀调包申请恶意仅退款怎么办', 'scenario:digital:secondhand-refund-abuse'],
  ['突发住院申请机票病退平台硬扣高额退票费还大数据杀熟', 'scenario:digital:flight-hotel-refund'],
  ['航班延误六小时经停备降不给免费住宿超售甩客行李箱摔坏怎么办', 'scenario:digital:flight-delay-overbooking'],
  ['宽带满期销户说自动续约收400违约金还强扣光猫费不给异地销户', 'scenario:digital:telecom-broadband-and-card-lock'],
  ['手机卡正常用突然被运营商保护性停机局停逼我跨省回原归属地复机', 'scenario:digital:telecom-broadband-and-card-lock'],
  ['在室内餐厅吃饭邻桌抽烟老板不管还放烟灰缸或高铁电梯有人抽烟怎么办', 'scenario:rent:public-smoking-secondhand'],
  // 金融财产、网络与执行 5 场景
  ['正常收货款银行卡无故被异地公安冻卡怎么申请限额冻结解冻', 'scenario:finance-cyber:bank-card-freeze'],
  ['银行卡没违法却被银行一刀切暂停非柜面日限额500怎么申诉', 'scenario:finance-cyber:bank-card-freeze'],
  ['银行无故非法冻结我工资卡柜台取自己钱还层层刁难不让取怎么办', 'scenario:finance-cyber:bank-card-freeze'],
  ['网贷逾期第三方暴力催收爆通讯录骚扰父母还发假法院传票', 'scenario:finance-cyber:debt-collection-abuse'],
  ['小红书评论区被陌生人莫名追着辱骂还连续私信恐吓挂我主页引流围攻怎么办', 'scenario:finance-cyber:online-insult-harassment'],
  ['被营销号盗用自拍照片AI换脸造黄谣浏览量破万怎么公证删帖报警', 'scenario:finance-cyber:online-defamation-ai-portrait'],
  ['在网上被人恶意开盒曝光真实姓名家庭住址身份证还遭遇短信轰炸怎么办', 'scenario:finance-cyber:cyberbullying-doxxing'],
  ['充值上万的游戏账号被系统误封十年客服甩最终解释权拒给作弊日志', 'scenario:finance-cyber:game-account-ban'],
  ['打赢官司胜诉拿不到钱老赖转移财产案件快终本怎么追究拒执罪', 'scenario:finance-cyber:judgment-enforcement'],
  // 新增 12 个深度垂直场景（覆盖消费+4、居住+3、金融+3、通信出行+2）
  ['家里老人被微信私域直播间免费领鸡蛋洗脑买了几千元普通压片糖果保健品怎么退', 'scenario:consumer:elder-livestream-scam'],
  ['在4S店交了一万块订金意向金现在反悔不买了店里拒退怎么办', 'scenario:consumer:dealer-deposit-trap'],
  ['4S店收了定金提车时强加一万二装潢还忽悠办高息高返车贷能双倍退定金吗', 'scenario:consumer:dealer-deposit-trap'],
  ['参加低价跟团游被导游洗脑买了一万八玉手镯回来十天怎么找旅行社30日内先行垫付退货', 'scenario:consumer:tour-shopping-hotel-fraud'],
  ['订的网红民宿酒店到店发霉图文不符货不对板平台说特价不可取消不给退', 'scenario:consumer:tour-shopping-hotel-fraud'],
  ['相亲机构小黑屋洗脑签了三万八高端婚介合同用婚托敷衍说见一面扣30%不退费', 'scenario:consumer:matchmaking-emotion-scam'],
  ['失恋找情感挽回导师交了两万全是模板话术根本没用怎么要求退费', 'scenario:consumer:matchmaking-emotion-scam'],
  ['买了新能源电车自有车位申请安装家用充电桩物业拿消防隐患电容不够拒盖允许施工证明', 'scenario:rent:ev-charger-property'],
  ['楼上卫生间漏水泡坏我家天花板吊顶推诿不修还不配合做闭水试验怎么办', 'scenario:rent:upstairs-leak-noise'],
  ['楼上深夜跑跳拖家具和小区的二次供水泵房低频噪音长期扰民睡不着觉怎么维权', 'scenario:rent:upstairs-leak-noise'],
  ['精装新房交付大面积空鼓品牌严重减配货不对板延期交房还逼先交物业费再验房', 'scenario:rent:new-home-delivery-defect'],
  ['熟人朋友微信转账借钱两万没写纸质借条现在装死拉黑怎么取证起诉追回', 'scenario:finance-cyber:private-loan-recovery'],
  ['银行误报非恶意年费逾期黑了征信怎么走免费个人征信异议和央行小额信用修复', 'scenario:finance-cyber:credit-report-and-card-cap'],
  ['信用卡分期利息加违约金综合年化超24%怎么合法申请息费核减协商分期', 'scenario:finance-cyber:credit-report-and-card-cap'],
  ['银行卡被悄悄扣了多年隐形年费短信费还有网点客户经理卖理财风险错配亏损怎么调取双录', 'scenario:finance-cyber:bank-fee-and-wealth-mis-selling'],
  ['打聚合网约车司机故意绕路虚加高速费还诱我线下扫码导致双倍扣费平台踢皮球', 'scenario:digital:ridehailing-overcharge-ban'],
  ['网约车合规司机正常接单被平台算法无故永久封号冻结余额拒不给证据怎么申诉', 'scenario:digital:ridehailing-overcharge-ban'],
  ['网购的充电宝没有3C认证又在国家召回名单不能上飞机商家说超7天找厂家不给退', 'scenario:digital:powerbank-recall-overcharge'],
  ['共享充电宝明明插回机柜了第二天还是被免密自动扣款99元买断费怎么退回来', 'scenario:digital:powerbank-recall-overcharge'],
  // 独立大板块：反诈与防骗（96110 公益专题 8 大全龄垂直场景）
  ['家里父母长辈被黄昏恋假明星或者假国家养老金补贴民族资产解冻洗脑劝不住怎么办', 'scenario:antifraud:elder-family-rescue'],
  ['爸妈接到冒充孙子出车祸被抓急需十万保释金的电话已经把养老钱转给骗子了怎么办', 'scenario:antifraud:elder-family-rescue'],
  ['遇到刷单返利联单卡单或者虚假投资导师让我去买金条叫网约车送过去怎么紧急止付', 'scenario:antifraud:brushing-gold'],
  ['家里人深陷杀猪盘交完钱骗子还让转3万解冻税个人所得税怎么办', 'scenario:antifraud:brushing-gold'],
  ['老人接到微信抖音百万保障到期每月扣2000电话开了屏幕共享手机突然黑屏被控怎么办', 'scenario:antifraud:screen-share'],
  ['接到冒充公检法刑侦说我洗钱发假逮捕令让把钱转进安全账户怎么办', 'scenario:antifraud:screen-share'],
  ['朋友用AI换脸视频突然找我急借三万块或者假老板拉财务进高管群催打款怎么辨别', 'scenario:antifraud:ai-impersonation'],
  ['接到自称航司说航班取消赔300块或快递丢件三倍理赔让我进网页填银行卡验证码是诈骗吗', 'scenario:antifraud:ai-impersonation'],
  ['假网贷App说我银行卡号填错资金冻结让先转一万解冻费否则上征信起诉是真的吗', 'scenario:antifraud:fake-loan-campus'],
  ['毕业接到冒充银保监会电话要求注销大学校园贷学生账户清空金条额度否则黑征信', 'scenario:antifraud:fake-loan-campus'],
  ['小学生刷短视频免费领蛋仔派对王者皮肤被骗子恐吓抓爸妈偷拿妈妈手机扫码转账', 'scenario:antifraud:game-skin-scam'],
  ['卖游戏账号对方让我去陌生担保网站提现说首次冻结要充同等解冻押金是诈骗吗', 'scenario:antifraud:game-skin-scam'],
  ['大学生看到日结800高薪兼职让出租闲置银行卡收货款或者代购黄金跑分会犯帮信罪吗', 'scenario:antifraud:bangxin-redline'],
  ['贷款中介让我提供银行卡帮他们转入陌生资金刷流水包装下款会不会涉嫌洗钱帮信', 'scenario:antifraud:bangxin-redline'],
  ['被骗后发帖求助有人私信自称假网警黑客技术团队先交2000能追回被骗款可信吗', 'scenario:antifraud:secondary-recovery-scam'],
  ['快递收到盖红章的教培机构清退回款公告扫码进群让先充钱买国库券对冲退费是二次诈骗吗', 'scenario:antifraud:secondary-recovery-scam'],
];

for (const [query, expectedId] of allTestCases) {
  const res = searchKnowledge(bundle, query);
  assert.equal(
    res.scenarios[0]?.scenario.id,
    expectedId,
    `查询「${query}」应首位命中 ${expectedId}，实际为 ${res.scenarios[0]?.scenario.id}`,
  );
  console.log(`✓ 「${query}」 -> ${res.scenarios[0].scenario.shortTitle}`);
}

console.log('\n--- 2. 测试跨场景复合委屈拆分与降噪 ---');
const rMulti = searchKnowledge(bundle, '干了半年没签合同，老板口头让我明天别来了');
assert.equal(rMulti.detectedMultiPoints, true);
const multiIds = rMulti.scenarios.map((s) => s.scenario.id);
assert.ok(multiIds.includes('scenario:labor:illegal-dismissal'));
assert.ok(multiIds.includes('scenario:labor:unpaid-wages'));
assert.ok(
  !multiIds.some((id) => id.startsWith('scenario:rent:')),
  `职场复合查询不应混入无关租房噪声场景，实际返回: ${multiIds.join(', ')}`,
);
console.log('✓ 复合委屈精准拆分（零跨领域噪声）:', multiIds.join(' + '));

console.log('\n--- 3. 测试全领域法律金额精算器 ---');
assert.equal(calcLaborNMonths(18), 2);
assert.equal(runCalculator('labor-2n', { monthsWorked: 18, monthlySalary: 10000 })[0].amount, 40000);
assert.equal(
  runCalculator('labor-2n', { monthsWorked: 180, monthlySalary: 50000, localSalaryCap3x: 35000 })[0].amount,
  840000,
  '工作15年(180月)月薪5万、当地3倍社平3.5万，2N应按3.5万且最高12年封顶: 2*12*35000=840000',
);
assert.equal(
  runCalculator('labor-n-plus-1', { monthsWorked: 36, monthlySalary: 45000, localSalaryCap3x: 35000 }).reduce((s, l) => s + l.amount, 0),
  150000,
  '工作3年月薪4.5万、3倍社平3.5万: N按3*35000=105000 + 代通知金45000 = 150000',
);
assert.equal(runCalculator('labor-bonus-prorated', { annualBonusAmount: 24000, workedMonthsInYear: 11 })[0].amount, 22000);
assert.equal(runCalculator('labor-noncompete-monthly', { monthlySalary: 12000 })[0].amount, 3600);
assert.equal(runCalculator('consumer-triple', { paidAmount: 100 })[1].amount, 500);
assert.equal(runCalculator('food-tenfold', { paidAmount: 48 })[1].amount, 1000, '食安 10 倍不足 1000 应保底 1000');
assert.equal(runCalculator('rent-penalty-reduction', { penaltyMonths: 2, monthlyRent: 3000, actualVacantDays: 10 })[1].amount, 4700);
assert.equal(
  runCalculator('labor-overtime-and-leave', {
    monthlySalary: 10875,
    weekendDays: 2,
    holidayDays: 1,
    unusedAnnualDays: 3,
  }).reduce((s, l) => s + l.amount, 0),
  6500,
  '日薪500: 周末2天(2000)+节假日1天(1500)+未休年假3天额外2倍(3000)=6500',
);
assert.equal(
  runCalculator('finance-frozen-amount', {
    totalFrozenAmount: 50000,
    involvedTxAmount: 3000,
  })[0].amount,
  47000,
  '冻卡总额5万涉案单笔3千应优先申请释放非涉案余额47000',
);
assert.equal(
  runCalculator('judicial-delay-interest', {
    principalAmount: 100000,
    overdueDays: 200,
  })[1].amount,
  3500,
  '10万逾期200天加倍迟延履行利息(日万分之1.75)应为3500',
);
assert.equal(
  runCalculator('flight-delay-claim', {
    flightEventType: 'delay_cancel',
    delayHours: 6,
    actualLoss: 500,
  }).reduce((s, l) => s + l.amount, 0),
  700,
  '延误6小时参考补偿200 + 实际损失500 = 700',
);
assert.equal(
  runCalculator('deposit-double-return', {
    carTrapType: 'dealer_breach_deposit',
    paidAmount: 10000,
  })[0].amount,
  20000,
  '4S店违约应双倍返还定金 20000',
);
assert.equal(
  runCalculator('new-home-delay-penalty', {
    housePrice: 2000000,
    delayDays: 100,
    defectLoss: 30000,
  }).reduce((s, l) => s + l.amount, 0),
  50000,
  '200万延期100天日万分之1违约金2万 + 减配修复3万 = 5万',
);
assert.equal(
  runCalculator('private-loan-recovery', {
    loanPrincipal: 100000,
    overdueMonths: 12,
    hasInterestAgreement: true,
  }).reduce((s, l) => s + l.amount, 0),
  112400,
  '10万借款满1年按4倍LPR参考上限12.4%合计112400',
);
assert.equal(
  runCalculator('credit-card-cap-check', {
    principalAmount: 30000,
    chargedFee: 11200,
    usedMonths: 12,
  })[0].amount,
  4000,
  '3万本金1年24%上限7200，实收11200可主张核减超额部分4000',
);
assert.equal(
  runCalculator('shared-powerbank-claim', {
    pbIssueType: 'fake_3c_fraud',
    paidAmount: 100,
  })[1].amount,
  500,
  '虚标假3C充电宝100元欺诈退一赔三保底500',
);
assert.deepEqual(
  runCalculator('public-property-damage', {
    purchasePrice: 25000,
    usedMonths: 6,
    officialRepairQuote: 18315,
    extraExpense: 500,
  }).map((l) => l.amount),
  [18315, 500],
  '买半年25000元电脑官方维修18315未超折旧现值，按官方维修费+合理附加支出试算',
);
assert.equal(
  runCalculator('public-property-damage', {
    purchasePrice: 25000,
    usedMonths: 36,
    officialRepairQuote: 18315,
    extraExpense: 0,
  })[0].amount,
  6250,
  '已用3年25000元电脑官方维修18315高于折旧现值6250，按现值上限试算防止修不如换超额主张',
);
console.log('✓ 全站核心法律精算器（含定金双倍、精装延期、4倍LPR借贷、24%息费核减、假3C保底500、财物损毁现值封顶）全部精确通过');

console.log('\n--- 4. 全量校验首步保障、场景话术与三级文书模板零残留占位符 ---');
let renderedCount = 0;
let scriptCount = 0;
let firstActionCount = 0;
let branchedCount = 0;
for (const sc of bundle.scenarios) {
  assert.ok(
    Array.isArray(sc.firstActions) && sc.firstActions.length >= 3,
    `场景 ${sc.id} 应至少包含 3 条遇事首步保障动作`,
  );
  firstActionCount += sc.firstActions.length;
  if (sc.firstActionBranches) {
    branchedCount++;
    assert.ok(
      sc.firstActionBranches.missedActions.length >= 3,
      `场景 ${sc.id} 的事前未做补救分支应至少包含 3 条动作`,
    );
    const idSet = new Set(sc.firstActions.map((a) => a.id));
    for (const ma of sc.firstActionBranches.missedActions) {
      assert.ok(
        !idSet.has(ma.id),
        `场景 ${sc.id} 的补救动作 id「${ma.id}」不应与主分支冲突`,
      );
      idSet.add(ma.id);
    }
    firstActionCount += sc.firstActionBranches.missedActions.length;
  }
  assert.ok(
    Array.isArray(sc.confrontationScripts) && sc.confrontationScripts.length >= 3,
    `场景 ${sc.id} 应至少包含 3 条对峙话术`,
  );
  if (sc.category !== 'antifraud') {
    const s1 = sc.confrontationScripts.filter((c) => c.stage === 'evidence').length;
    const s2 = sc.confrontationScripts.filter((c) => (c.stage ?? 'pressure') === 'pressure').length;
    assert.ok(s1 >= 1, `民事维权场景 ${sc.id} 必须显式包含至少 1 条阶段一（stage: "evidence"）温和套话留痕话术`);
    assert.ok(s2 >= 1, `民事维权场景 ${sc.id} 必须包含至少 1 条阶段二（正式施压）话术`);
  }
  scriptCount += sc.confrontationScripts.length;
  const defaultAns = Object.fromEntries(sc.questions.map((q) => [q.id, q.defaultValue]));
  const { allCalcLines, grandTotal } = evaluateScenario(sc, defaultAns);
  const citedLaws = bundle.articles.filter((a) => sc.lawRefs.includes(a.id));
  const tplIds = new Set(sc.actionSteps.flatMap((s) => s.templateIds));
  for (const tid of tplIds) {
    const tpl = bundle.templates.find((t) => t.id === tid);
    assert.ok(tpl, `模板 ${tid} 必须存在`);
    const md = renderDocumentMarkdown({
      scenario: sc,
      template: tpl,
      answers: defaultAns,
      extraFields: {},
      calcLines: allCalcLines,
      grandTotal,
      citedLaws,
      checkedEvidences: sc.evidences.slice(0, 1),
    });
    assert.ok(!md.includes('{{'), `模板 ${tid} 在场景 ${sc.id} 下存在未解析占位符`);
    assert.ok(!md.includes('《《') && !md.includes('》》'), `模板 ${tid} 在场景 ${sc.id} 下出现重复书名号`);
    assert.ok(
      !/》\s*《[^》]+》\s*第/.test(md) || md.includes('》、《'),
      `模板 ${tid} 在场景 ${sc.id} 下书名号拼接异常`,
    );
    assert.ok(
      !/(\*\*\s*(元|个月|天|年|%|倍|日)\*\*|人民币\s*\*{0,2}\s*元|共计\s*\*{0,2}\s*元)/.test(md),
      `模板 ${tid} 在场景 ${sc.id} 下出现空变量孤立单位`,
    );
    assert.ok(
      !/\b(NaN|undefined|null)\b|\[object Object\]/.test(md),
      `模板 ${tid} 在场景 ${sc.id} 下包含脏字面量`,
    );
    assert.ok(markdownToPlainText(md).length > 80);
    renderedCount++;
  }
}

// 校验全部模板 extraFields 双向一致（杜绝用户白填未引用字段或正文引用未定义字段）
const builtinTplVars = new Set(['citedArticles', 'calcSummary', 'evidenceTable', 'grandTotal', 'today']);
for (const tpl of bundle.templates) {
  const declared = new Set(tpl.extraFields.map((f) => f.key));
  const used = new Set();
  for (const m of tpl.body.matchAll(/\{\{(?:#if\s+!?)?\s*([a-zA-Z0-9_.]+)(?:\s*\|[^}]+)?\}\}/g)) {
    const key = m[1];
    if (key.startsWith('answers.') || builtinTplVars.has(key)) continue;
    used.add(key);
    assert.ok(declared.has(key), `模板 ${tpl.id} 正文引用了未声明的字段 {{${key}}}`);
  }
  for (const f of tpl.extraFields) {
    assert.ok(used.has(f.key), `模板 ${tpl.id} 的输入框 "${f.key}" 在正文从未引用`);
  }
}

// 校验全站精算器在 0 / 负数 / NaN / 超大数等极端输入下绝不出现 NaN / Infinity / 负数
const allCalcIds = [...new Set(bundle.scenarios.flatMap((s) => s.outcomes.map((o) => o.calculatorId)).filter(Boolean))];
for (const cid of allCalcIds) {
  for (const val of [0, -500, '', Number.NaN, 99999999]) {
    const fakeAns = new Proxy({}, { get: (_t, prop) => (prop === 'pbIssueType' ? 'fake_3c_fraud' : val) });
    for (const line of runCalculator(cid, fakeAns)) {
      assert.ok(Number.isFinite(line.amount) && line.amount >= 0, `精算器 ${cid} 在输入 ${String(val)} 时产出异常金额 ${line.amount}`);
      assert.ok(!/NaN|Infinity|undefined/.test(`${line.label} ${line.formula} ${line.note ?? ''}`), `精算器 ${cid} 文案出现 NaN/Infinity`);
    }
  }
}

// 校验全库零孤儿法条、孤儿模板与孤儿案例
const usedLawIds = new Set(bundle.scenarios.flatMap((s) => s.lawRefs));
const unusedLaws = bundle.articles.filter((a) => !usedLawIds.has(a.id));
assert.equal(unusedLaws.length, 0, `发现未绑定任何场景的孤儿法条: ${unusedLaws.map((a) => a.id).join(', ')}`);
const usedTplIds = new Set(bundle.scenarios.flatMap((s) => s.actionSteps.flatMap((st) => st.templateIds)));
const unusedTpls = bundle.templates.filter((t) => !usedTplIds.has(t.id));
assert.equal(unusedTpls.length, 0, `发现未绑定任何场景的孤儿模板: ${unusedTpls.map((t) => t.id).join(', ')}`);
// 校验模板 scenarioIds 与场景 actionSteps.templateIds 双向一致（杜绝单向悬空绑定）
const scById = new Map(bundle.scenarios.map((s) => [s.id, s]));
for (const tpl of bundle.templates) {
  for (const sid of tpl.scenarioIds) {
    const sc = scById.get(sid);
    assert.ok(sc, `模板 ${tpl.id} 声明了不存在的场景 ${sid}`);
    const bound = sc.actionSteps.some((st) => st.templateIds.includes(tpl.id));
    assert.ok(bound, `模板 ${tpl.id} 在 scenarioIds 列出了 ${sid}，但该场景 actionSteps 未引用它`);
  }
}
const usedCaseIds = new Set(bundle.scenarios.flatMap((s) => s.caseRefs));
const unusedCases = bundle.cases.filter((c) => !usedCaseIds.has(c.id));
assert.equal(unusedCases.length, 0, `发现未绑定任何场景的孤儿案例: ${unusedCases.map((c) => c.id).join(', ')}`);

console.log(`✓ 全部 ${bundle.scenarios.length} 个场景 × ${firstActionCount} 条首步保障（含 ${branchedCount} 个事前/补救双分支） × ${scriptCount} 条对峙话术 × ${renderedCount} 次模板渲染零残留/零错引通过`);

assert.ok(Array.isArray(bundle.hotlines) && bundle.hotlines.length >= 14, '应包含至少 14 条官方维权与反诈热线');
console.log(`✓ 官方维权与反诈热线速查台 (${bundle.hotlines.length} 条，含 96110 置顶) 校验通过`);
console.log(`\n🎉 全站 ${bundle.categories.length} 大领域 ${bundle.scenarios.length} 个垂直场景（独立 96110 反诈专题 + 8 大民事维权板块）校验与自测全部通过！`);
