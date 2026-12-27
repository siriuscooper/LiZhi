export type PhoneGroupId =
  | 'emergency'
  | 'banks'
  | 'payments'
  | 'couriers'
  | 'telecom'
  | 'travelCredit';

export interface PhoneEntry {
  name: string;
  number: string;
  telHref: string;
  note: string;
  urgent?: boolean;
}

export interface PhoneGroup {
  id: PhoneGroupId;
  title: string;
  subtitle: string;
  entries: PhoneEntry[];
}

export interface RedFlagItem {
  id: string;
  label: string;
  shortTag: string;
  verdict: string;
  truth: string;
  immediateStep: string;
  callNumbers: Array<{ label: string; number: string }>;
  scenarioId: string;
}

export type AgeAudienceId = 'all' | 'elder' | 'teen-parent' | 'student' | 'adult';

export interface AudienceProfile {
  id: AgeAudienceId;
  label: string;
  badge: string;
  headline: string;
  tips: string[];
  scenarioIds: string[];
}

export interface FamilyShieldItem {
  id: string;
  who: string;
  title: string;
  detail: string;
  phones?: Array<{ label: string; number: string }>;
}

export interface ScenarioAntiFraudGuide {
  scenarioId: string;
  audiences: Exclude<AgeAudienceId, 'all'>[];
  audienceLabel: string;
  plainTitle: string;
  oneLineVerdict: string;
  scamSteps: Array<{
    step: string;
    title: string;
    detail: string;
  }>;
  redFlags: Array<{
    scammerSays: string;
    realTruth: string;
  }>;
  familyTipTitle: string;
  familyTipBody: string;
  relevantPhoneGroups: PhoneGroupId[];
  quickPhones: Array<{ label: string; number: string; when: string; urgent?: boolean }>;
  callReadAloudTitle: string;
  callReadAloudTarget: string;
  callReadAloudScript: string;
}

/**
 * 主流持牌保险公司全国官方客服电话（12378 投诉前置留工单号必备）
 */
export const INSURER_PHONE_GROUP: {
  id: string;
  title: string;
  subtitle: string;
  entries: PhoneEntry[];
} = {
  id: 'insurers',
  title: '7 家主流保险公司全国官方客服（12378 前置投诉必备）',
  subtitle: '拨打 12378 前先打承保保司总客服投诉并记下「内部投诉工单流水号」，避免被退回白等 15 天',
  entries: [
    { name: '中国人保（PICC）', number: '95518', telHref: '95518', note: '车险/交强险/健康险官方理赔与投诉建单' },
    { name: '中国平安', number: '95511', telHref: '95511', note: '平安产险/寿险/养老险/银行综合官方热线' },
    { name: '太平洋保险（CPIC）', number: '95500', telHref: '95500', note: '太保产险/寿险/健康险官方投诉与复核' },
    { name: '中国人寿', number: '95519', telHref: '95519', note: '国寿寿险/重疾/医疗险官方客服与退保核查' },
    { name: '泰康保险', number: '95522', telHref: '95522', note: '泰康人寿/泰康在线医疗险理赔与投诉' },
    { name: '新华保险', number: '95567', telHref: '95567', note: '新华人寿保单理赔、分红险退保官方投诉' },
    { name: '众安保险', number: '1010-9955', telHref: '10109955', note: '也可拨打 952299；百万医疗/宠物险/互联网险官方客服' },
  ],
};

/**
 * 全套经核验的真实官方电话本（坚决不用 95xxx 等模糊缩写）
 */
export const ANTIFRAUD_PHONE_GROUPS: PhoneGroup[] = [
  {
    id: 'emergency',
    title: '公安报警、反诈劝阻与法律求助（最先打！）',
    subtitle: '刚转钱先打 110 止付；拿不准是不是骗子先打 96110 免费核实',
    entries: [
      {
        name: '全国公安报警（紧急止付）',
        number: '110',
        telHref: '110',
        note: '已转钱、黄金/现金在途、正被威胁：第一秒拨打！直接报骗子收款卡号、精确金额、转账时间。',
        urgent: true,
      },
      {
        name: '全国反诈专用预警热线',
        number: '96110',
        telHref: '96110',
        note: '怀疑遇到诈骗、家里老人不听劝、核实假客服/假公检法：免费咨询；96110 打来一定要接！',
        urgent: true,
      },
      {
        name: '12321 诈骗电话/短信/网站举报',
        number: '010-12321',
        telHref: '01012321',
        note: '工信部网络不良与垃圾信息举报中心（手机也可直接编辑举报短信发至 12321）。',
      },
      {
        name: '公共法律服务 / 免费法律咨询',
        number: '12348',
        telHref: '12348',
        note: '误入兼职借卡/帮信罪风险、涉案法律程序疑问，可拨打 12348 免费咨询值班律师。',
      },
    ],
  },
  {
    id: 'banks',
    title: '15 家主流银行 24 小时官方挂失与锁卡电话',
    subtitle: '开了屏幕共享、输了卡号验证码、被盗刷，立刻打发卡行电话「口头挂失冻结」',
    entries: [
      { name: '中国工商银行', number: '95588', telHref: '95588', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '中国农业银行', number: '95599', telHref: '95599', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '中国银行', number: '95566', telHref: '95566', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '中国建设银行', number: '95533', telHref: '95533', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '交通银行', number: '95559', telHref: '95559', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '中国邮政储蓄银行', number: '95580', telHref: '95580', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '招商银行', number: '95555', telHref: '95555', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '平安银行', number: '95511', telHref: '95511', note: '按语音提示转银行挂失（平安综合金融）' },
      { name: '浦发银行', number: '95528', telHref: '95528', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '中信银行', number: '95558', telHref: '95558', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '中国光大银行', number: '95595', telHref: '95595', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '中国民生银行', number: '95568', telHref: '95568', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '兴业银行', number: '95561', telHref: '95561', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '广发银行', number: '95508', telHref: '95508', note: '24 小时紧急挂失 / 冻结银行卡' },
      { name: '华夏银行', number: '95577', telHref: '95577', note: '24 小时紧急挂失 / 冻结银行卡' },
    ],
  },
  {
    id: 'payments',
    title: '微信 / 支付宝 / 抖音 / 电商官方核实与拦截电话',
    subtitle: '核实「百万保障」免费真相、孩子误扫码代付紧急拦截发货、冻结被盗账户',
    entries: [
      {
        name: '微信支付 / 腾讯官方客服',
        number: '95017',
        telHref: '95017',
        note: '核实微信百万保障（永久免费）、冻结被盗微信、举报涉诈收款码',
        urgent: true,
      },
      {
        name: '支付宝官方客服',
        number: '95188',
        telHref: '95188',
        note: '支付宝安全保障永久免费；紧急挂失账号、举报涉诈转账/拦截风险支付',
        urgent: true,
      },
      {
        name: '抖音官方客服',
        number: '95152',
        telHref: '95152',
        note: '核实抖音电商/直播会员与百万保障（无到期强制扣费）、举报涉诈直播间',
      },
      {
        name: '京东官方客服',
        number: '950618',
        telHref: '950618',
        note: '孩子或本人被骗扫码京东代付（点卡/黄金/手机）：立刻报单号请求拦截发货',
      },
      {
        name: '淘宝 / 天猫官方客服',
        number: '9510211',
        telHref: '9510211',
        note: '核实假客服理赔电话、举报刷单/代付涉诈订单紧急拦截',
      },
      {
        name: '拼多多消费者热线',
        number: '021-53395288',
        telHref: '02153395288',
        note: '也可拨打 400-882-2528，核实涉诈代付订单与假冒理赔',
      },
    ],
  },
  {
    id: 'couriers',
    title: '在途黄金/现金拦截：快递与网约车紧急客服电话',
    subtitle: '如果刚把金条、现金交给快递员、网约车或货拉拉，一边打 110 一边立刻打这些电话拦停！',
    entries: [
      { name: '顺丰速运', number: '95338', telHref: '95338', note: '报快递单号说明「系涉诈黄金/现金包裹，已报 110 请立刻原路拦截」', urgent: true },
      { name: '滴滴出行（乘客紧急客服）', number: '957659', telHref: '957659', note: '也可拨打 400-000-0999，联动平台通知司机原地停车等 110', urgent: true },
      { name: '高德打车（打车专线）', number: '400-880-2252', telHref: '4008802252', note: '报订单号与车牌号，紧急联系网约车司机暂停交付包裹', urgent: true },
      { name: '货拉拉官方客服', number: '95036', telHref: '95036', note: '也可拨打 1010-3636，紧急拦截运送现金/黄金/烟酒的货车订单' },
      { name: '京东物流', number: '950616', telHref: '950616', note: '报运单号紧急拦截涉诈包裹，切勿交到收件「车手」手里' },
      { name: '中通快递', number: '95311', telHref: '95311', note: '报运单号申请涉诈包裹紧急截停' },
      { name: '圆通速递', number: '95554', telHref: '95554', note: '报运单号申请涉诈包裹紧急截停' },
      { name: '申通快递', number: '95543', telHref: '95543', note: '报运单号申请涉诈包裹紧急截停' },
      { name: '韵达快递', number: '95546', telHref: '95546', note: '报运单号申请涉诈包裹紧急截停' },
      { name: '中国邮政 EMS / 邮政包裹', number: '11183', telHref: '11183', note: 'EMS 特快拨 11183；普通邮政包裹拨 11185' },
    ],
  },
  {
    id: 'telecom',
    title: '三大运营商：2 分钟免费帮家人关闭「境外来电」',
    subtitle: '大部分假公检法、假百万保障电话都从境外打来，打一个电话免费全拦掉！',
    entries: [
      {
        name: '中国移动客服',
        number: '10086',
        telHref: '10086',
        note: '打 10086 要求「免费开通高频骚扰及国际/港澳台来电拦截」，或微信搜「中国移动高频骚扰电话防护」一键开启。',
      },
      {
        name: '中国联通客服',
        number: '10010',
        telHref: '10010',
        note: '打 10010 要求「免费开启境外来电拦截」，或微信搜「智慧沃服务」开启国际电话拦截。',
      },
      {
        name: '中国电信客服',
        number: '10000',
        telHref: '10000',
        note: '打 10000 要求「免费开通天翼防骚扰国际来电拦截」，保护老人少接 90% 诈骗电话。',
      },
    ],
  },
  {
    id: 'travelCredit',
    title: '机票退改签、征信、金融与清退真假官方核查电话',
    subtitle: '接到自称航司、征信中心、银保监会、机构清退电话：先挂断，自己拨这些真号码核实！',
    entries: [
      { name: '民航服务质量监督电话', number: '12326', telHref: '12326', note: '核实机票退改签纠纷与正规航司规则' },
      { name: '中国国航官方客服', number: '95583', telHref: '95583', note: '接到「航班取消赔 300」电话，挂断后自己打航司真号码核实' },
      { name: '中国东航官方客服', number: '95530', telHref: '95530', note: '核实东航航班是否真的取消，正规理赔绝不要验证码' },
      { name: '中国南航官方客服', number: '95539', telHref: '95539', note: '核实南航航班真实动态，切勿点短信陌生链接' },
      { name: '海南航空官方客服', number: '95339', telHref: '95339', note: '核实海航航班真实动态' },
      { name: '中国人民银行征信中心客服', number: '400-810-8866', telHref: '4008108866', note: '核实所谓「不注销校园贷就黑征信」纯属谣言，查征信认准官网 ipcrs.pbccrc.org.cn' },
      { name: '人民银行金融消费咨询', number: '12363', telHref: '12363', note: '核实征信与金融账户政策（加拨当地区号或直拨）' },
      { name: '国家金融监管投诉热线', number: '12378', telHref: '12378', note: '核实所谓「银保监会冻结红头文件」100% 是骗子 PS 假图' },
      { name: '市场监管消费者投诉热线', number: '12315', telHref: '12315', note: '核实收到「教培/理财机构官方清退红头文件」快递的真伪' },
      { name: '全国人社社保服务热线', number: '12333', telHref: '12333', note: '核实「国家养老金补贴 / 社保升级要交费」全系谣言，国家发养老金绝不让老人先掏钱' },
    ],
  },
];

/**
 * 30 秒反诈照妖镜：全年龄勾选任意 1 条，立刻给最清晰的大白话判定
 */
export const RED_FLAG_CHECKS: RedFlagItem[] = [
  {
    id: 'rf-elder-pension',
    shortTag: '父母被骗 / 假养老补贴 / 孙子出事',
    label: '家里父母/长辈迷上「黄昏恋/假明星/国家养老补贴/民族资产解冻」正要转钱，或接到「孙子出车祸/被抓急需十万现金别告诉爸妈」的电话',
    verdict: '100% 是专骗老人的电信诈骗！千万别吵架，立刻温和拦停并用官方电话戳破！',
    truth: '国家发养老金和补贴绝不会让老人先交手续费/办证费；真警察绝不会让私下拿现金去路边保释！骗子早就给老人洗脑「别告诉儿女」，子女硬吵只会把老人推向骗子！',
    immediateStep: '先抱住稳住爸妈「不怪您」；免提打 96110 请反诈民警劝阻，遇「孙子出事」直接打孩子原手机号视频确认！如果钱已转出，子女帮抄收款卡号 30 分钟内立刻陪报 110 止付！',
    callNumbers: [
      { label: '110 陪报紧急止付', number: '110' },
      { label: '96110 请民警劝阻老人', number: '96110' },
      { label: '人社 12333 核实养老金', number: '12333' },
    ],
    scenarioId: 'scenario:antifraud:elder-family-rescue',
  },
  {
    id: 'rf-screen-share',
    shortTag: '开屏幕共享 / 手机黑屏',
    label: '对方让我下载陌生会议软件、开启「屏幕共享」，或操作着手机突然黑屏了',
    verdict: '100% 是诈骗！对方正在偷看你的密码和验证码！',
    truth: '微信、支付宝、抖音、银行、警察永远不会让你下载陌生会议软件开「屏幕共享」来取消扣费或办案！',
    immediateStep: '还没下软件：立刻挂断！如果已经开了或手机黑屏：10 秒内拔出手机 SIM 卡 + 拔掉家里 Wi-Fi 电源 + 长按电源键 10 秒强制关机重启，再用家人手机打银行电话挂失！',
    callNumbers: [
      { label: '立刻报 110 止付', number: '110' },
      { label: '96110 反诈核实', number: '96110' },
      { label: '微信客服 95017', number: '95017' },
    ],
    scenarioId: 'scenario:antifraud:screen-share',
  },
  {
    id: 'rf-million',
    shortTag: '百万保障到期扣钱',
    label: '电话说我的微信 / 支付宝 / 抖音「百万保障」免费期到了，不关每月扣 800~2000 元',
    verdict: '100% 是诈骗！微信、支付宝、抖音的「百万保障」永久免费！',
    truth: '只要你没手动买保险，这三个软件自带的「百万保障」永远 0 元免费、绝不会到期扣钱，更不影响征信！',
    immediateStep: '立刻挂断拉黑！放心打开微信「我 -> 服务 -> 钱包 -> 消费者保护 -> 安全保障 -> 百万保障」，上面白纸黑字写着「完全免费」。',
    callNumbers: [
      { label: '96110 核实举报', number: '96110' },
      { label: '微信官方 95017', number: '95017' },
      { label: '抖音官方 95152', number: '95152' },
    ],
    scenarioId: 'scenario:antifraud:screen-share',
  },
  {
    id: 'rf-gold-cash',
    shortTag: '买黄金 / 网约车送现金',
    label: '网上的导师 / 刷单客服 / 网恋对象让我去金店买金条，或取现金叫网约车、快递送去「充值投资」',
    verdict: '100% 是电诈洗钱！一克黄金、一分现金都不要交出去！',
    truth: '骗子因为银行卡被国家风控盯死了，才诱骗你用实体黄金或现金走网约车/快递洗钱，送出去的瞬间就被「车手」拿走！',
    immediateStep: '还没寄：立刻停手！如果刚刚交给网约车或快递：立刻同时打 110 和快递/网约车官方电话，让司机原地停车等警察拦截！',
    callNumbers: [
      { label: '110 紧急拦车', number: '110' },
      { label: '96110 劝阻核实', number: '96110' },
      { label: '顺丰 95338', number: '95338' },
      { label: '滴滴 957659', number: '957659' },
    ],
    scenarioId: 'scenario:antifraud:brushing-gold',
  },
  {
    id: 'rf-brushing',
    shortTag: '刷单 / 联单 / 交税提现',
    label: '领完免费鸡蛋/做小任务返了几十块后，现在做大额联单卡住了，让我再转「解冻金/个人所得税」才能提现',
    verdict: '100% 是刷单/杀猪盘诈骗！绝不再转一分钱「解冻费」！',
    truth: '软件里显示赚了十几万全是骗子后台随手敲的假数字！前面的几十块只是鱼饵，你再补转多少钱都一分提不出来！',
    immediateStep: '立刻停手不再转下一笔！保存骗子收款银行卡号、转账时间和聊天记录，30 分钟内立刻打 110 启动紧急止付！',
    callNumbers: [
      { label: '110 紧急止付', number: '110' },
      { label: '96110 反诈中心', number: '96110' },
    ],
    scenarioId: 'scenario:antifraud:brushing-gold',
  },
  {
    id: 'rf-police',
    shortTag: '公检法 / 通缉令 / 安全账户',
    label: '自称警察/检察院/法院发来「逮捕令」，说我涉嫌洗钱，让我找没人房间接电话或转钱到「安全账户」',
    verdict: '100% 是假公检法！真警察绝不在电话里办案，也根本没有「安全账户」！',
    truth: '公检法机关绝不会通过微信、QQ 发通缉令，更不会叫你瞒着家人独自开房转账「自证清白」。',
    immediateStep: '直接挂断电话！不放心就自己拨打 110 或 96110，或者直接走去家门口最近的派出所当面问值班民警！',
    callNumbers: [
      { label: '110 当面核实', number: '110' },
      { label: '96110 反诈核实', number: '96110' },
    ],
    scenarioId: 'scenario:antifraud:screen-share',
  },
  {
    id: 'rf-ai-flight',
    shortTag: 'AI 视频借钱 / 假退改签',
    label: '好友/老板突然发短微信视频急着借钱给陌生卡；或来电精准报出航班号/快递号说「赔 300/赔三倍」要填验证码',
    verdict: '高度疑似 AI 换脸或精准数据诈骗！先挂断用原号码/官方 App 核实！',
    truth: '现在 AI 几秒就能模仿亲友的脸和声音；买来的泄露航班/快递信息只是为了骗你信任。正规理赔绝不要短信验证码！',
    immediateStep: '视频借钱：让对方手挡在脸前晃动 + 挂断后打你通讯录里原存的手机号！航班快递：回官方 App 或直接打航司/快递官方电话查！',
    callNumbers: [
      { label: '96110 核实', number: '96110' },
      { label: '民航 12326', number: '12326' },
      { label: '110 止付', number: '110' },
    ],
    scenarioId: 'scenario:antifraud:ai-impersonation',
  },
  {
    id: 'rf-loan-campus',
    shortTag: '贷款先交费 / 注销校园贷',
    label: '网贷放款前说我「卡号填错资金冻结」要先转解冻费；或有人打电话说「不注销大学校园贷就黑征信」',
    verdict: '100% 是诈骗！放款前先交钱全是骗子，国家根本没有「注销校园贷」！',
    truth: '钱没打到你卡里，那个假冻结红头文件是 PS 假图，绝对不会上真征信！而「注销校园贷」就是骗你去借呗/微粒贷借真钱转给骗子！',
    immediateStep: '直接卸载拉黑，一分钱别交！想查自己有没有贷款，自己打中国人民银行征信中心 400-810-8866 或登录官网免费查！',
    callNumbers: [
      { label: '96110 举报', number: '96110' },
      { label: '人行征信 400-810-8866', number: '4008108866' },
      { label: '110 止付', number: '110' },
    ],
    scenarioId: 'scenario:antifraud:fake-loan-campus',
  },
  {
    id: 'rf-kid-skin',
    shortTag: '免费领皮肤 / 恐吓抓爸妈',
    label: '孩子刷到免费送蛋仔/王者皮肤，加 QQ 后对方吓唬「账户冻结，不拿爸妈手机扫码就抓爸妈坐牢」',
    verdict: '100% 是专骗孩子的电诈！警察和游戏公司绝不会恐吓小朋友偷拿家长手机！',
    truth: '骗子专门吓唬孩子不敢告诉家长，然后一步步哄孩子偷拿父母手机扫码或给电商/点卡代付洗钱！',
    immediateStep: '千万别打骂孩子！立刻抱住安抚、接过手机挂断！马上查微信/支付宝账单：转个人立刻打 110 止付，扫了电商代付立刻打京东 950618 / 淘宝 9510211 拦截发货！',
    callNumbers: [
      { label: '110 紧急止付', number: '110' },
      { label: '微信 95017', number: '95017' },
      { label: '支付宝 95188', number: '95188' },
    ],
    scenarioId: 'scenario:antifraud:game-skin-scam',
  },
  {
    id: 'rf-bangxin',
    shortTag: '高薪借卡 / 跑分 / 代买黄金',
    label: '有人给日结 500~2000 元，让我出租银行卡/电话卡、用自己卡帮收货款转走、拿别人钱去买黄金或刷流水办贷款',
    verdict: '极度危险！这是帮电诈洗钱，会犯「帮信罪」坐牢和断卡惩戒 5 年！',
    truth: '天上绝不会掉借卡过账日赚上千的馅饼！只要电诈赃款从你卡里过一遍，你就是替罪羊，案底毁掉一辈子前途！',
    immediateStep: '还没做：立刻拉黑并向 96110 举报！已经不小心借过卡或转过一次：立刻挂失停手、千万别删聊天记录，保留受骗证据主动联系警方或打 12348 咨询律师！',
    callNumbers: [
      { label: '96110 举报核实', number: '96110' },
      { label: '免费法律咨询 12348', number: '12348' },
      { label: '110 主动说明', number: '110' },
    ],
    scenarioId: 'scenario:antifraud:bangxin-redline',
  },
  {
    id: 'rf-secondary',
    shortTag: '假网警追款 / 假机构清退',
    label: '被骗后有人私信自称「网警/黑客」收费帮追回被骗款；或收到快递「教培/理财清退公告」让进群买国库券对冲退费',
    verdict: '100% 是二次诈骗！专割受害人的第二把镰刀！',
    truth: '公安机关追赃返还 100% 免费！真正的机构退费都是原路退回，绝不会让你先交技术费或再掏钱买什么「国库券」！',
    immediateStep: '立刻拉黑，把假红头文件快递单留作证据！查被骗案子进度，只打原立案派出所民警电话，别在抖音/小红书找任何收费追款人！',
    callNumbers: [
      { label: '96110 举报', number: '96110' },
      { label: '110 并案止付', number: '110' },
      { label: '市场监管 12315', number: '12315' },
    ],
    scenarioId: 'scenario:antifraud:secondary-recovery-scam',
  },
];

/**
 * 全年龄四大重点人群防骗导航
 */
export const AUDIENCE_PROFILES: AudienceProfile[] = [
  {
    id: 'all',
    label: '全部反诈专题',
    badge: '8 大全龄高发骗局',
    headline: '覆盖父母长辈被骗急救、孩子游戏皮肤、大学生帮信排雷、上班族与防二次收割的全场景护盾',
    tips: [
      '记住 2 个救命电话：已转钱立刻打 110 紧急止付，拿不准是不是骗子或劝不住老人先打 96110 免费核实！',
      '记住 3 条铁律：不听陌生人开屏幕共享、绝不买黄金/取现寄网约车、放款/领补贴/退费前绝不先转钱！',
    ],
    scenarioIds: [
      'scenario:antifraud:elder-family-rescue',
      'scenario:antifraud:brushing-gold',
      'scenario:antifraud:screen-share',
      'scenario:antifraud:ai-impersonation',
      'scenario:antifraud:fake-loan-campus',
      'scenario:antifraud:game-skin-scam',
      'scenario:antifraud:bangxin-redline',
      'scenario:antifraud:secondary-recovery-scam',
    ],
  },
  {
    id: 'elder',
    label: '父母长辈必防',
    badge: '适老白话 · 子女必存',
    headline: '专攻爸妈长辈最易中招的 5 大场景：父母被骗子女急救、百万保障扣费、养老理财邮寄黄金、AI 假儿女借钱、假清退快递',
    tips: [
      '发现父母正在被骗或已经转钱，第一句千万别骂「你怎么这么笨」！先温柔安抚再借 96110 民警权威劝阻，已转钱子女 30 分钟内帮报 110 止付！',
      '一定帮爸妈打 10086 / 10010 / 10000 免费关闭「境外来电」，再亲手翻给爸妈看微信「百万保障完全免费」！',
    ],
    scenarioIds: [
      'scenario:antifraud:elder-family-rescue',
      'scenario:antifraud:screen-share',
      'scenario:antifraud:brushing-gold',
      'scenario:antifraud:ai-impersonation',
      'scenario:antifraud:secondary-recovery-scam',
    ],
  },
  {
    id: 'teen-parent',
    label: '孩子与家长必防',
    badge: '守护未成年人',
    headline: '防骗子拿「免费领蛋仔/王者皮肤」恐吓孩子偷拿爸妈手机扫码，以及游戏买号担保骗局',
    tips: [
      '提前温柔跟孩子约定：「网上任何人说要报警抓爸爸妈妈，100% 是骗子！马上告诉爸妈，绝对不骂你！」',
      '家长手机立刻关闭微信/支付宝「小额免密支付」，支付密码绝不设为生日，身份证别随手乱放！',
    ],
    scenarioIds: [
      'scenario:antifraud:game-skin-scam',
      'scenario:antifraud:screen-share',
      'scenario:antifraud:ai-impersonation',
    ],
  },
  {
    id: 'student',
    label: '大学生与求职者',
    badge: '守住清白与钱包',
    headline: '远离高薪借卡跑分「帮信罪」坐牢红线、注销校园贷骗局、假刷单与假游戏交易',
    tips: [
      '银行卡、电话卡、实名微信号绝不借给任何人（包括同学老乡）过账，日结 500 换来的是 5 年断卡甚至坐牢案底！',
      '国家根本没有「注销校园贷/学生账户」政策，放款前要交解冻费的网贷 100% 是诈骗！',
    ],
    scenarioIds: [
      'scenario:antifraud:bangxin-redline',
      'scenario:antifraud:fake-loan-campus',
      'scenario:antifraud:brushing-gold',
      'scenario:antifraud:game-skin-scam',
    ],
  },
  {
    id: 'adult',
    label: '上班族与财务人员',
    badge: '防精准数据与二次收割',
    headline: '识破 AI 换脸假老板群催打款、假航班延误赔 300、假网贷以及被骗后找黑客追损的二次诈骗',
    tips: [
      '财务遇领导微信/QQ 群急催打款：一律先打老板通讯录原手机号核实，真老板绝不怪你多打 10 秒确认电话！',
      '不幸被骗只认原立案派出所主办民警免费追赃，社交媒体私信自称「网警/黑客收费追款」100% 是二次骗子！',
    ],
    scenarioIds: [
      'scenario:antifraud:elder-family-rescue',
      'scenario:antifraud:ai-impersonation',
      'scenario:antifraud:brushing-gold',
      'scenario:antifraud:fake-loan-campus',
      'scenario:antifraud:secondary-recovery-scam',
    ],
  },
];

/**
 * 家庭 3 分钟防骗护盾清单（全家人一起打勾做完，挡掉 90% 诈骗）
 */
export const FAMILY_SHIELD_CHECKLIST: FamilyShieldItem[] = [
  {
    id: 'shield-overseas',
    who: '帮爸妈做（2 分钟）',
    title: '免费关闭手机「境外来电」与「境外短信」拦截',
    detail: '家里没有海外亲友的话，打运营商客服 1 分钟免费开启国际来电拦截，直接挡掉绝大部分假公检法与假客服电话。',
    phones: [
      { label: '移动 10086', number: '10086' },
      { label: '联通 10010', number: '10010' },
      { label: '电信 10000', number: '10000' },
    ],
  },
  {
    id: 'shield-app',
    who: '全家人一起做（1 分钟）',
    title: '在正规应用商店下载「国家反诈中心」App，记住 96110 来电务必接听',
    detail: '打开 App 里的「来电预警」和「App 自检」。一旦收到 96110 来电或 12381 预警短信，说明你可能正接触骗子，千万别挂！',
    phones: [{ label: '96110 反诈专线', number: '96110' }],
  },
  {
    id: 'shield-parent-pay',
    who: '有孩子的家庭必做（1 分钟）',
    title: '关闭父母手机免密支付，并和孩子做好「不怕恐吓」的家庭约定',
    detail: '把微信/支付宝支付密码改掉、关掉免密，同时温柔告诉孩子：「网上任何人说要报警抓爸妈，都是大骗子，马上告诉爸妈绝不骂你！」',
  },
  {
    id: 'shield-codeword',
    who: '防 AI 换脸必做（30 秒）',
    title: '全家人约好一个「防 AI 换脸家庭暗语」（如老家小狗名字/上次聚餐饭馆）',
    detail: '以后哪怕视频里长得、声音一模一样的人急着借钱，只要答不出家庭暗语、不愿原手机号回拨，一律是 AI 诈骗！',
  },
];

/**
 * 7 个反诈专题的「全年龄一看就懂」专属白话拆解数据
 */
export const ANTIFRAUD_SCENARIO_GUIDES: Record<string, ScenarioAntiFraudGuide> = {
  'scenario:antifraud:elder-family-rescue': {
    scenarioId: 'scenario:antifraud:elder-family-rescue',
    audiences: ['elder', 'adult'],
    audienceLabel: '子女必存 · 父母长辈专属救急',
    plainTitle: '发现家里父母/长辈被骗了怎么办？（劝醒爸妈 · 黄金止付 · 情绪安抚）',
    oneLineVerdict: '发现父母被骗千万别一上来就骂「老糊涂」！先温柔抱住安抚、稳住老人情绪防隐瞒，未转钱打 96110 请民警劝阻，已转钱子女立刻锁卡并在 30 分钟内陪报 110 止付！',
    scamSteps: [
      {
        step: '第 1 步 · 专挑孤独与恐慌',
        title: '每天嘘寒问暖（假明星/黄昏恋/假导师），或专挑老两口在家打来恐吓电话',
        detail: '骗子比子女嘴还甜，天天早安晚安把老人哄成「亲人」，并提前洗脑「千万别告诉儿女，儿女嫌你老」；另一类则冒充孙子哭喊「我撞车打架被抓了，急需十万现金保释千万别告诉爸妈」！',
      },
      {
        step: '第 2 步 · 假红头文件画大饼',
        title: '用「国家养老金补贴 / 民族资产解冻 / 精准扶贫领 80 万」诱老人先交办证费',
        detail: '发来 PS 的国家部委红头文件、假国务院津贴卡，或者把老人拉进全是托儿晒领钱截图的微信群，哄老人交几千上万「解冻金、激活费、税费」或者去买金条寄走。',
      },
      {
        step: '第 3 步 · 掏空养老钱，最怕雪上加霜',
        title: '老人发现被骗后自责难安，最怕儿女责骂，容易隐瞒真相或情绪崩溃',
        detail: '父母一辈子省吃俭用，突然损失养老钱内心本就万分自责。如果子女这时还痛骂指责，轻则老人把剩下的事瞒死不报警错过止付，重则引发血压飙升、心脑血管意外，甚至一时想不开！',
      },
    ],
    redFlags: [
      {
        scammerSays: '「国家给老年人发 80 万养老补贴/民族资产解冻，先交 2 万办证费激活卡，千万别告诉儿女！」',
        realTruth: '100% 是诈骗！国家发养老金和补贴绝不会让老人先掏一分钱！免提打人社热线 12333 或 96110 一问即知真假！',
      },
      {
        scammerSays: '「奶奶/爷爷我是你孙子！我开车撞人/打架被派出所抓了，千万别告诉爸妈，快取 8 万现金交给门口来的律师！」',
        realTruth: '100% 是专骗老人的冒充亲属诈骗！真警察绝不会让私下拿现金给路边陌生人保释！立刻挂断，自己打孙子/儿女原来存的手机号视频核实！',
      },
      {
        scammerSays: '「姐/大哥，我在国外当将军/大老板，寄了箱美金给你，你先给海关打 5 万清关税，到了咱俩就结婚养老！」',
        realTruth: '100% 是针对中老年的「黄昏恋杀猪盘」！屏幕对面根本不是什么明星、将军或富豪，而是照着剧本同时聊几百个老人的电诈团伙！',
      },
    ],
    familyTipTitle: '给子女最重要的一段话：被骗后怎么说，能护住父母一辈子？',
    familyTipBody:
      '请一定先抱一抱爸妈，温和且坚定地说：「爸/妈，这事真的一点都不怪您！这帮骗子都是专门研究心理学的职业犯罪团伙，连大学教授和银行行长都被骗过。人平平安安比钱重要一万倍，损失的钱咱们一家人一起扛！咱现在不哭也不删记录，我陪您把收款账号抄下来打 110 止付，剩下咱们慢慢过！」—— 你的不责怪，就是老人渡过至暗时刻最大的救命稻草。',
    relevantPhoneGroups: ['emergency', 'banks', 'couriers', 'telecom', 'travelCredit'],
    quickPhones: [
      { label: '110 子女陪报紧急止付', number: '110', when: '父母已转钱或现金/黄金刚交出去，30 分钟内替老人报清收款卡号启动止付！', urgent: true },
      { label: '96110 请民警劝阻爸妈', number: '96110', when: '爸妈听不进子女劝、执意要去银行转账取现：免提打 96110 请反诈民警劝阻！', urgent: true },
      { label: '人社官方 12333', number: '12333', when: '当着老人面免提拨打，戳穿「假养老金补贴 / 社保升级收费」骗局' },
      { label: '工行 95588 / 农行 95599 / 邮储 95580', number: '95580', when: '老人常用银行卡挂失锁卡（完整 15 家银行号码可点下方展开一键拨打）' },
      { label: '微信 95017 / 支付宝 95188', number: '95017', when: '协助老人查微信/支付宝扣款商户、冻结账户并关闭小额免密支付' },
      { label: '移动 10086 / 联通 10010 / 电信 10000', number: '10086', when: '事后 2 分钟帮爸妈免费关闭「境外来电」，挡掉 90% 诈骗电话' },
    ],
    callReadAloudTitle: '子女发现父母已被骗，帮老人打 110 / 96110 照着念',
    callReadAloudTarget: '老人慌乱说不清时，由子女冷静帮抄好骗子收款卡号，拨打 110 或 96110 直接念',
    callReadAloudScript:
      '警官您好！我家父母（长辈）刚刚遭遇电信网络诈骗（养老补贴 / 黄昏恋投资 / 冒充孙子出事 / 假客服），老人现在情绪比较激动，由我替老人第一时间报紧急止付！转账刚刚过去 ____ 分钟：①老人转出的银行卡号是 ________；②骗子收款银行卡号是 ________、户名是 ____（若是快递/网约车送现金黄金，单号是 ________）；③金额 ____ 元，时间是今天 __ 点 __ 分。老人手机里的微信群和软件我都没删，我现在立刻陪老人带身份证去最近派出所！',
  },

  'scenario:antifraud:brushing-gold': {
    scenarioId: 'scenario:antifraud:brushing-gold',
    audiences: ['elder', 'student', 'adult'],
    audienceLabel: '长辈 · 上班族 · 全家高发榜首',
    plainTitle: '刷单返利、杀猪盘投资 & 骗你「买黄金 / 叫网约车送现金」',
    oneLineVerdict: '凡是垫钱刷单、稳赚不赔带飞投资、或让你去金店买黄金/取现金找网约车送货「充值」的，100% 是诈骗！',
    scamSteps: [
      {
        step: '第 1 步 · 下鱼饵',
        title: '免费领鸡蛋、快递小卡片、温柔网恋或「股神老师」主动找上门',
        detail: '先让你做几单点点赞、关注的小任务，立刻给你发 18 元、38 元真红包，或者拉你进一个 50 人的群——其实群里 49 个都是骗子小号在晒假赚钱截图！',
      },
      {
        step: '第 2 步 · 越陷越深',
        title: '用假软件显示「已赚十几万」，再用「联单卡单 / 交解冻税」卡死你',
        detail: '等你投进大钱，软件里看着赚了钱却提不出来！客服说你「操作失误/信用分不够」，逼你再补转 3 万、5 万才能把本金和利润一起提出来。',
      },
      {
        step: '第 3 步 · 最新变种洗钱',
        title: '借口「银行卡限额」，哄你去金店买金条或取现金叫网约车/快递寄走',
        detail: '这是 2025–2026 最毒的变种！骗子让你把真金白银装进盒子里交给闪送、货拉拉、网约车或快递，送到指定地点被「取货车手」拿走，瞬间蒸发！',
      },
    ],
    redFlags: [
      {
        scammerSays: '「再补转最后 3 万块解冻金/个人所得税，前面投的 18 万立刻全额到账！」',
        realTruth: '正规平台交税都是直接从收益里扣，绝不会让你自己再掏真钱转给个人卡！那个 18 万只是骗子后台手敲的假数字！',
      },
      {
        scammerSays: '「线上转账限额了，你去金店买 100 克金条包好，叫个网约车送到财务处就能上分！」',
        realTruth: '没有任何正规投资或银行会让你买实体黄金、取现金找网约车送去充值！这就是典型的电诈洗钱！',
      },
      {
        scammerSays: '「别告诉家里人和警察，银行柜员问起买黄金干嘛，你就说是给孩子结婚用的！」',
        realTruth: '凡是教你对家人、银行和警察撒谎瞒报的，100% 是正在掏空你家底的大骗子！',
      },
    ],
    familyTipTitle: '家里爸妈正在被「老师」洗脑，怎么劝才听得进去？',
    familyTipBody:
      '千万不要一上来就骂「你怎么这么蠢被骗了」（老人一赌气反而偷偷躲起来继续转钱）。温柔跟爸妈说：「咱不吵架，就试一个办法——你让老师直接从你账户那 18 万利润里扣 3 万税，把剩下 15 万转回来，咱一分不先掏；顺便咱一起给 96110 反诈警察打个免提电话核查一下这软件！」通常 2 分钟老人就会清醒！',
    relevantPhoneGroups: ['emergency', 'couriers', 'banks'],
    quickPhones: [
      { label: '110 紧急止付 / 拦车', number: '110', when: '刚转完钱，或黄金/现金已经在网约车、快递路上，第一秒打 110！', urgent: true },
      { label: '96110 反诈劝阻核实', number: '96110', when: '拿不准是不是骗局，或家里老人执迷不悟请民警劝阻', urgent: true },
      { label: '顺丰速运拦截', number: '95338', when: '黄金/现金刚寄顺丰，立刻报单号说明涉诈请原地截停' },
      { label: '滴滴出行紧急客服', number: '957659', when: '刚叫滴滴送包裹，立刻联系平台让司机原地停车等 110（或打 400-000-0999）' },
      { label: '高德打车专线', number: '400-880-2252', when: '高德打车送现金/黄金包裹在途，立刻报车牌号紧急拦停' },
      { label: '货拉拉紧急客服', number: '95036', when: '货拉拉运送现金/烟酒/黄金在途，立刻拦截（或打 1010-3636）' },
    ],
    callReadAloudTitle: '打给 110 启动「黄金 30 分钟紧急止付」照着念',
    callReadAloudTarget: '拨打 110 后第一句话直接念（别先长篇哭诉浪费时间！）',
    callReadAloudScript:
      '警官您好！我刚刚遭遇电信诈骗（刷单 / 虚假投资 / 邮寄黄金），距离转账只过去 ____ 分钟，请立刻帮我启动紧急止付！①我转出的银行卡号是 ________；②骗子收款银行卡号是 ________、户名是 ____（或快递/网约车单号 ________，目前还在路上请紧急拦截！）；③精准金额 ____ 元，转账时间是今天 __ 点 __ 分。聊天记录和假软件我都没删，现在立刻去最近派出所！',
  },

  'scenario:antifraud:screen-share': {
    scenarioId: 'scenario:antifraud:screen-share',
    audiences: ['elder', 'teen-parent', 'adult'],
    audienceLabel: '爸妈长辈最易中招 · 10 秒急救',
    plainTitle: '假冒「百万保障」扣费 / 假公检法 & 手机「屏幕共享」黑屏急救',
    oneLineVerdict: '微信、支付宝、抖音的「百万保障」永远免费绝不扣钱！公检法绝不网上办案！手机一黑屏立刻拔 SIM 卡 + 断 Wi-Fi + 强关机！',
    scamSteps: [
      {
        step: '第 1 步 · 吓破胆',
        title: '用境外电话吓唬你「每月自动扣 2000」或发假逮捕令说你「涉嫌洗钱」',
        detail: '对方往往能准确叫出你的名字和身份证号，把你吓得大脑一片空白，还会命令你「去没人的房间锁上门接电话，绝不能告诉家人」。',
      },
      {
        step: '第 2 步 · 诱导远控',
        title: '让你点陌生链接下载「银联会议 / 云视听 / 远程协助」并开启屏幕共享',
        detail: '只要你点开屏幕共享或给了手机「无障碍权限」，你在手机上点的一切、输入的银行卡密码和短信验证码，骗子那边像看电视直播一样清清楚楚！',
      },
      {
        step: '第 3 步 · 黑屏盗刷',
        title: '骗子远程把你手机调成「黑屏更新中」，后台疯狂转光存款和网贷额度',
        detail: '很多老人以为手机卡死了傻傻等着「升级进度条走完」，其实那 3 分钟里骗子已经把你名下所有卡、微粒贷、借呗全刷空了！',
      },
    ],
    redFlags: [
      {
        scammerSays: '「您的微信/抖音百万保障免费期今天到期了，不取消今晚自动从银行卡扣 2000 元！」',
        realTruth: '大骗子！微信、支付宝、抖音的「百万保障」都是官方自带安全服务，永久 0 元免费，绝不会到期扣费！',
      },
      {
        scammerSays: '「我们是公安局，你涉嫌洗钱，下载这个会议软件开屏幕共享做笔录，把钱转进安全账户清查！」',
        realTruth: '100% 假警察！真公检法绝不通过电话视频发逮捕令，更不存在什么「国家安全账户」！',
      },
      {
        scammerSays: '「现在正在系统核验，屏幕变黑不要动手机，也不要挂断电话，等 5 分钟就好！」',
        realTruth: '黑屏就是远控木马正在偷转你的钱！一秒都别等，立刻拔 SIM 卡、拔家里路由器电源、长按电源键 10 秒强制关机！',
      },
    ],
    familyTipTitle: '花 2 分钟给爸妈做一次「免疫演练」，一辈子不怕假客服',
    familyTipBody:
      '今晚就拿爸妈手机做三件事：①打 10086 / 10010 / 10000 免费关掉「境外来电」；②点开微信「我 -> 服务 -> 钱包 -> 消费者保护 -> 安全保障 -> 百万保障」，让爸妈亲眼看到上面写着「完全免费」；③苹果手机在设置里关掉不常用的 FaceTime，并告诉爸妈：「手机只要突然黑屏不受控制，立刻把手机卡拔了、把家里路由器插头拔了！」',
    relevantPhoneGroups: ['emergency', 'banks', 'payments', 'telecom'],
    quickPhones: [
      { label: '110 紧急止付报警', number: '110', when: '发现已经被盗刷转钱，黄金 30 分钟内立刻打 110！', urgent: true },
      { label: '96110 反诈核实', number: '96110', when: '接到假公检法、假百万保障电话，挂断立刻打 96110 核实', urgent: true },
      { label: '微信官方 95017', number: '95017', when: '核实微信百万保障完全免费，或紧急冻结被盗微信支付' },
      { label: '支付宝官方 95188', number: '95188', when: '支付宝紧急挂失锁死账户与借呗/花呗' },
      { label: '抖音官方 95152', number: '95152', when: '核实「抖音百万保障/直播会员扣费」全系假客服诈骗' },
      { label: '移动 10086 / 联通 10010 / 电信 10000', number: '10086', when: '帮父母免费开启境外来电拦截（详见下方运营商栏）' },
    ],
    callReadAloudTitle: '拔卡断网后，用家人手机打「银行挂失电话」照着念',
    callReadAloudTarget: '拨打下方发卡行 24 小时电话（如工行 95588、农行 95599、中行 95566、建行 95533、招行 95555、邮储 95580）',
    callReadAloudScript:
      '您好，紧急求助！我刚才遭遇电信诈骗误开了手机屏幕共享（手机刚被远程黑屏控制），我的银行卡号/密码/验证码可能已泄露！请立刻帮我办理名下所有借记卡和信用卡的「紧急口头挂失 / 全面冻结止付」，防止骗子继续盗刷和套现网贷！我本人身份证号是 ________，现在立刻核对刚有没有异常转出并报 110！',
  },

  'scenario:antifraud:ai-impersonation': {
    scenarioId: 'scenario:antifraud:ai-impersonation',
    audiences: ['elder', 'teen-parent', 'adult'],
    audienceLabel: '全家必看 · 企业财务高危',
    plainTitle: 'AI 换脸/拟声视频借钱、假老板高管群 & 假机票退改签/快递理赔',
    oneLineVerdict: 'AI 时代眼见不一定为实！熟人/老板视频急着借钱，必须「手挡脸晃动测试 + 打原手机号回拨」；航班/快递理赔绝不要短信验证码！',
    scamSteps: [
      {
        step: '第 1 步 · 盗号或买数据',
        title: '盗走亲友微信、扒走朋友圈小视频，或买来你的真实航班/快递订单信息',
        detail: '骗子能用几秒视频克隆出你朋友/儿女的脸和声音，也能一字不差报出你明天几点飞哪里、刚买了哪件快递，让你瞬间放下戒心。',
      },
      {
        step: '第 2 步 · 制造十万火急',
        title: '打 5 秒超短视频就挂断，或催着「半小时内不理赔 300 元就过期」',
        detail: '视频借钱的绝招是「不方便用自己卡，你马上转到我表弟/合作方这张陌生卡」；假老板会直接把财务拉进全是假头像的「高管微信群」催命打款。',
      },
      {
        step: '第 3 步 · 钓鱼偷验证码',
        title: '假航司/假快递发来钓鱼网页，骗你输入银行卡号、余额和短信验证码',
        detail: '你以为在领 300 元延误赔款或三倍丢件赔偿，其实你刚把短信验证码填进去，卡里的钱下一秒就被刷走了！',
      },
    ],
    redFlags: [
      {
        scammerSays: '（微信视频里长得像好友的人急着说）「兄弟救急转 3 万，我卡限额了，直接转我朋友这张卡！」',
        realTruth: '可能是 AI 换脸！马上让对方把五根手指放鼻子前晃两下，再直接挂断，拨打你手机通讯录里原存的电话号码核实！',
      },
      {
        scammerSays: '「我是 XX 航空客服，您明天航班故障取消赔 300 元，请打开这个网址填银行卡和收到的验证码！」',
        realTruth: '100% 诈骗！真正的航空延误赔偿和快递理赔都是原路自动退回，绝不会让你进陌生网页填银行卡密码和短信验证码！',
      },
      {
        scammerSays: '（新拉的公司高管微信群里「老板」说）「我正在谈大单不能接电话，10 分钟内立刻打 48 万保证金，审批下午补！」',
        realTruth: '典型假老板财务诈骗！不管群里多逼真，凡是大额转款，必须亲自拨打老板原手机号或当面确认，真老板绝不怪你！',
      },
    ],
    familyTipTitle: '30 秒和全家约定一个「防 AI 换脸暗语」',
    familyTipBody:
      '全家人现在就约好一个只有自己人知道的小暗语（比如「咱家以前养的小狗叫啥名」「去年中秋在哪吃的饭」）。告诉爸妈和孩子：以后就算视频里看着是儿女/爸妈在哭着借钱，只要不答暗语、收款卡不是本人名字，一律挂断重打原来存的手机号！',
    relevantPhoneGroups: ['emergency', 'travelCredit', 'couriers', 'banks'],
    quickPhones: [
      { label: '110 紧急止付', number: '110', when: '已经误转钱或刚在钓鱼网页填了验证码被扣款，立刻打 110！', urgent: true },
      { label: '96110 反诈核实', number: '96110', when: '拿不准是不是假退改签、假快递或 AI 冒充，免费核实', urgent: true },
      { label: '国航 95583', number: '95583', when: '接到国航取消赔 300 电话，挂断自己拨真号码核实' },
      { label: '东航 95530', number: '95530', when: '接到东航取消赔 300 电话，挂断自己拨真号码核实' },
      { label: '南航 95539', number: '95539', when: '接到南航取消赔 300 电话，挂断自己拨真号码核实' },
      { label: '海航 95339 / 民航 12326', number: '12326', when: '核实海航（95339）或民航官方退改签规则（12326）' },
    ],
    callReadAloudTitle: '在假退改签/快递网页输了卡号验证码？1 分钟内打银行照着念',
    callReadAloudTarget: '立刻拨打发卡行 24 小时官方电话（工行 95588 / 农行 95599 / 中行 95566 / 建行 95533 / 招行 95555 等）',
    callReadAloudScript:
      '您好！我刚才误点了假冒机票退改签/快递理赔的钓鱼网站，把银行卡号和短信验证码填进去了！请您立刻帮我办理银行卡「紧急口头挂失 / 冻结网上支付」，帮我查一下最近 10 分钟有没有异常扣款，如果有请立刻告诉我对方收款账号，我现在马上拨打 110 报案止付！',
  },

  'scenario:antifraud:fake-loan-campus': {
    scenarioId: 'scenario:antifraud:fake-loan-campus',
    audiences: ['student', 'adult'],
    audienceLabel: '大学生 · 毕业生 · 急需用钱必防',
    plainTitle: '虚假低息网贷「交解冻费」& 冒充银保监会「注销校园贷」',
    oneLineVerdict: '凡是放款前让你先交一分钱（解冻费/保证金/刷流水）的，100% 是诈骗！国家根本没有「注销校园贷 / 学生账户」这回事！',
    scamSteps: [
      {
        step: '第 1 步 · 盯准痛点',
        title: '短信推「无抵押秒放款」，或精准报出你毕业学校称「校园贷未注销」',
        detail: '急需周转的人看到「低息秒批」点进了假贷款 App；刚毕业的年轻人接到精准报出学历和学号的电话，吓得以为真要黑征信。',
      },
      {
        step: '第 2 步 · 假红头文件恐吓',
        title: '偷偷改错你的银行卡号发 PS「银保监会冻结单」，威胁坐牢黑征信',
        detail: '其实你一分钱都没借到手，但骗子发来印着红章的假冻结通知书，吓唬说不交 20% 解冻费不仅要按月还假贷款，还要起诉拉黑征信！',
      },
      {
        step: '第 3 步 · 掏空真额度',
        title: '注销校园贷更毒：哄你去借呗、微粒贷、京东金条借真钱转给骗子',
        detail: '骗子谎称要把正规网贷额度「借出来转到对公清零账户就能注销」，结果钱一转走骗子消失，你自己白白背上几万十几万真实合法网贷！',
      },
    ],
    redFlags: [
      {
        scammerSays: '「您填错银行卡号导致 5 万贷款被冻结，请先转 1 万元认证解冻金，否则照常还款还黑征信！」',
        realTruth: '全是 PS 假图！正规银行和贷款平台放款前绝不收一分钱！一分钱没到你卡里的假合同彻底作废，绝对不会上真征信！',
      },
      {
        scammerSays: '「按银保监会规定，今天必须注销您大学期间的学生账户，请打开借呗/微粒贷把额度借出来转到对接账户！」',
        realTruth: '100% 是诈骗！国家从未要求注销所谓校园贷学生账户，对方只是骗你借出真钱转进骗子私人卡里！',
      },
    ],
    familyTipTitle: '给刚毕业孩子和急需周转家人的真心提醒',
    familyTipBody:
      '千万别因为怕被父母骂而偷偷点陌生短信里的「无抵押低息贷」！真缺钱只去正规持牌银行手机银行或线下网点问；想知道自己名下有没有贷款、征信有没有问题，自己拨打中国人民银行征信中心官方电话 400-810-8866 或登录官网（ipcrs.pbccrc.org.cn）免费一查就清楚，绝不信任何主动打来的陌生「客服」！',
    relevantPhoneGroups: ['emergency', 'travelCredit', 'banks'],
    quickPhones: [
      { label: '110 紧急止付', number: '110', when: '已经转了解冻费，或已从正规网贷套现转给了骗子，30 分钟内打 110！', urgent: true },
      { label: '96110 反诈核实', number: '96110', when: '收到假冻结红头文件、注销校园贷电话，立刻免费核实举报', urgent: true },
      { label: '人行征信中心', number: '400-810-8866', when: '官方核实个人征信真伪，戳穿「不注销就黑征信」谎言' },
      { label: '金融监管 12378', number: '12378', when: '官方核实所谓「银保监会红头文件冻结」纯属造假' },
      { label: '央行金融消保 12363', number: '12363', when: '个人征信与正规金融政策咨询' },
    ],
    callReadAloudTitle: '已转「解冻费」或套现转给假客服？打 110 止付照着念',
    callReadAloudTarget: '立刻停止继续转账！拨打 110 直接念下面这段话',
    callReadAloudScript:
      '警官您好！我刚刚遭遇虚假网贷解冻费 / 冒充注销校园贷电信诈骗，转账刚刚过去 ____ 分钟，请立刻帮我启动紧急止付！骗子收款银行卡号是 ________、户名是 ____，我转出了 ____ 元，精确时间是今天 __ 点 __ 分。假贷款 App、假红头文件截图和聊天记录我全保留在手机里没删，现在立刻赶去最近派出所报案！',
  },

  'scenario:antifraud:game-skin-scam': {
    scenarioId: 'scenario:antifraud:game-skin-scam',
    audiences: ['teen-parent', 'student'],
    audienceLabel: '中小学生 · 家长 · 游戏玩家必防',
    plainTitle: '「免费领蛋仔/王者皮肤」恐吓孩子拿家长手机扫码 & 游戏买号假担保',
    oneLineVerdict: '网上免费送限定皮肤全是骗局！警察和游戏公司绝不会恐吓孩子「不拿爸妈手机扫码就抓爸妈」！买卖游戏号绝不先交「解冻费」！',
    scamSteps: [
      {
        step: '第 1 步 · 诱惑孩子',
        title: '短视频/游戏公屏发「免费送蛋仔派对/王者/和平精英绝版皮肤」，引导加 QQ',
        detail: '孩子出于好奇加了对方 QQ 或微信，扫了对方发来的二维码领皮肤。',
      },
      {
        step: '第 2 步 · 恶毒恐吓',
        title: '发一张 PS 红字假通告，吓唬孩子「你触发未成年人冻结，30 分钟内要抓你爸妈坐牢！」',
        detail: '孩子吓哭了、最怕连累爸爸妈妈，又不敢告诉大人，于是按照「假警察/假客服」视频一步步偷拿爸妈手机扫码、输验证码甚至对着睡着的家长刷脸！',
      },
      {
        step: '第 3 步 · 电商代付洗钱（及成年玩家买号陷阱）',
        title: '哄孩子扫电商/黄金/点卡「代付码」；或骗成年玩家进假担保站充「解冻押金」',
        detail: '很多骗子不是让孩子直接转钱，而是让孩子替自己在京东/淘宝/话费商城扫码代付下单！如果家长发现得早，立刻联系电商拦截发货能救回一大半！',
      },
    ],
    redFlags: [
      {
        scammerSays: '「小朋友你领皮肤触发了公安警报，30 分钟内不拿妈妈手机扫码解封，警察马上上门抓你爸妈！」',
        realTruth: '100% 是大坏蛋骗子！警察叔叔和游戏公司绝对不会在 QQ 里恐吓小朋友偷拿爸爸妈妈手机转钱！立刻告诉爸妈！',
      },
      {
        scammerSays: '「买你游戏账号的 3000 元已打到担保网站，你是新用户首次提现被锁，先充 3000 解冻马上退 6000！」',
        realTruth: '100% 是假钓鱼网站！正规平台交易从来不需要卖家自己先充钱才能提现，里面的余额全是骗子后台改的假数字！',
      },
    ],
    familyTipTitle: '请爸妈用最温柔的语气，把这 3 句话亲口告诉孩子',
    familyTipBody:
      '「宝贝，爸爸妈妈跟你拉钩：①网上说免费送皮肤、免费领点券的，都是骗子设的圈套；②不管网上谁发警察照片、说要抓爸爸妈妈坐牢，全都是假的，你第一时间把手机拿给爸妈看，爸妈夸你机灵，绝对不会骂你；③平时别乱扫陌生二维码，也别把家里的验证码念给陌生人听！」',
    relevantPhoneGroups: ['emergency', 'payments', 'banks'],
    quickPhones: [
      { label: '110 紧急止付', number: '110', when: '发现孩子已经把钱转走或扫了码，立刻一边打 110 一边查账单！', urgent: true },
      { label: '96110 反诈核实', number: '96110', when: '核实假警官/假客服恐吓，举报涉诈 QQ 号与假担保网站', urgent: true },
      { label: '微信支付 95017', number: '95017', when: '查微信扫码扣款商户、举报涉诈收款方并紧急关免密' },
      { label: '支付宝 95188', number: '95188', when: '查支付宝扣款去向、申请涉诈交易风险拦截' },
      { label: '京东客服 950618', number: '950618', when: '账单显示给京东商品/点卡/黄金代付：火速报单号请求拦截发货！' },
      { label: '淘宝客服 9510211 / 拼多多 021-53395288', number: '9510211', when: '账单显示给淘宝或拼多多商户代付：立刻联系客服截单退款！' },
    ],
    callReadAloudTitle: '发现孩子扫了「电商/点卡代付码」？火速打平台客服照着念',
    callReadAloudTarget: '看微信/支付宝账单收款商户名称，立刻拨打京东 950618 / 淘宝 9510211 / 拼多多 021-53395288',
    callReadAloudScript:
      '客服您好，紧急求助！刚才 __ 点 __ 分我微信/支付宝扣款的这笔订单（商户单号 ________，金额 ____ 元），是我家未成年孩子遭遇「免费送游戏皮肤」电信诈骗被诱导扫码代付的涉诈订单！我已同步拨打 110 报警，恳请贵平台立刻启动涉诈应急拦截，千万不要发货、不要核销卡密，协助原路拦截退回！我马上把派出所受案回执发给您！',
  },

  'scenario:antifraud:bangxin-redline': {
    scenarioId: 'scenario:antifraud:bangxin-redline',
    audiences: ['student', 'adult'],
    audienceLabel: '大学生 · 求职者刑事排雷',
    plainTitle: '高薪「兼职借卡跑分 / 代买黄金 / 手机口」：一碰就可能犯帮信罪坐牢！',
    oneLineVerdict: '银行卡、电话卡、实名微信号绝不出租出借！拿陌生人打来的钱去买黄金、取现金、帮过账日结几百块，都是在帮电诈洗钱，轻则拘留断卡 5 年，重则坐牢留案底！',
    scamSteps: [
      {
        step: '第 1 步 · 高薪诱惑',
        title: '兼职群/陌生私信发「日结 500~2000，动动手指用银行卡收货款 / 代买金条 / 插两台手机当客服」',
        detail: '对方会用特别像真的借口骗你：「公司正规跨境电商避税」「线下跑腿代购」「帮刷流水包装给你办 20 万低息贷款」。',
      },
      {
        step: '第 2 步 · 把你当替罪羊',
        title: '把千里之外受害人被骗的血汗钱直接打进你的银行卡，再让你取现或买金条交给陌生人',
        detail: '真正的幕后电诈老板藏在境外拿走了干净钱，留下你的实名银行卡、人脸识别和监控录像作为「一级涉诈洗钱嫌疑人」面对警察！',
      },
      {
        step: '第 3 步 · 毁掉人生',
        title: '几百块好处费，换来拘留罚款、5 年全网断卡惩戒（不能办手机卡网银），甚至判刑留案底',
        detail: '一旦留下帮信罪或掩隐罪刑事案底，不仅坐牢，还会严重影响考公、考研、求职及未来信用生活！',
      },
    ],
    redFlags: [
      {
        scammerSays: '「不用你掏一分钱，借你闲置银行卡收几笔货款再转走，或者拿钱去金店买金条交给跑腿，日结 800！」',
        realTruth: '100% 是电诈洗钱（跑分）！正规企业绝不可能花高薪借陌生人的私人银行卡过账买黄金！',
      },
      {
        scammerSays: '「你征信太花批不了贷款，我们往你卡里打 10 万刷流水，你取现还给我们，明天就给你下款 30 万！」',
        realTruth: '100% 是洗钱黑产陷阱！打进你卡里的 10 万就是别人被骗的赃款，你取现交出去瞬间变帮信罪嫌疑人，贷款一分也下不来！',
      },
      {
        scammerSays: '「在家插两台手机用音频线连起来帮我们转接客服电话，一小时 150 元！」',
        realTruth: '这叫「手机口 / GOIP」涉诈犯罪！你正在把境外骗子的诈骗电话伪装成国内本地手机号码打给老人！抓到直接涉刑！',
      },
    ],
    familyTipTitle: '如果不小心已经被忽悠借过卡或转过一次，记住这两句救命话！',
    familyTipBody:
      '第一：立刻挂失卡片彻底停手，哪怕对方恐吓或给高额尾款，绝不再帮转第二笔！第二：千万不要因为害怕把聊天记录删光！删除聊天反而会被认定为「心虚毁证、明知是犯罪」；保留对方用「正规招聘/正规贷款」哄骗你的完整聊天记录，主动说明、上交上线线索并退缴佣金，才是法律框架下最能保护自己清白和自由的做法！',
    relevantPhoneGroups: ['emergency', 'banks', 'telecom'],
    quickPhones: [
      { label: '96110 核实举报涉诈兼职', number: '96110', when: '看到高薪借卡、跑分、代购黄金、手机口兼职广告，立刻核实举报！', urgent: true },
      { label: '12348 免费法律咨询', number: '12348', when: '如果不慎已经借卡/帮转过账心里没底，立刻免费咨询专业值班律师！', urgent: true },
      { label: '110 主动投案说明', number: '110', when: '已误入并停止操作，主动向公安说明受蒙蔽经过、上交上线线索' },
      { label: '三大运营商挂失电话卡', number: '10086', when: '曾把手机卡借出去：立刻打移动 10086 / 联通 10010 / 电信 10000 紧急停机注销！' },
    ],
    callReadAloudTitle: '已误入想主动向警方说明？坦诚不慌照着念',
    callReadAloudTarget: '先挂失涉事银行卡/手机卡，保留全部受骗聊天记录，再拨打 110 或到派出所说明',
    callReadAloudScript:
      '警官您好，我是主动来说明情况的。前几天我在 ____ 平台看到声称「正规电商收款 / 贷款刷流水」的广告，在不知情下用本人银行卡代收并转出了一笔 ____ 元资金（收了 ____ 元佣金）。今天看到反诈宣传立刻意识到对方涉嫌电诈洗钱，我已第一时间挂失银行卡彻底停手，一条聊天记录和流水都没删，愿全额退缴佣金并把全部上线联系方式交给警方核查，恳请依法从宽处理。',
  },

  'scenario:antifraud:secondary-recovery-scam': {
    scenarioId: 'scenario:antifraud:secondary-recovery-scam',
    audiences: ['elder', 'adult'],
    audienceLabel: '曾被骗人群 · 教培/理财旧学员必防',
    plainTitle: '防二次诈骗：假「网警/黑客收费追回被骗款」& 假「机构清退买国库券退费」',
    oneLineVerdict: '公安机关追赃返还 100% 免费！网上私信说收费帮你追回被骗款的、或快递红头文件让你进群先充钱买「国库券」退学费的，100% 是第二波骗子！',
    scamSteps: [
      {
        step: '第 1 步 · 盯准急病乱投医',
        title: '专盯小红书/抖音发帖说「我被骗了怎么办」的人，或给旧教培/理财学员寄假红头文件快递',
        detail: '骗子冒充「和你一样被骗过、找技术团队 24 小时追回来了」的热心网友，或者直接花钱在搜索引擎买广告装成「网络报警追损中心」。',
      },
      {
        step: '第 2 步 · 假警官证与托儿群',
        title: '发 PS 警官证、盖假红章的「全额清退公告」，拉进全是托儿晒退费截图的群',
        detail: '群里几十个骗子小号一唱一和晒「我刚退回 18000 元！感谢国家清退！」，让你以为真遇到救星了。',
      },
      {
        step: '第 3 步 · 挥下第二把镰刀',
        title: '让你先交「黑客技术费/保证金」，或下载假 App 充值买「国库券」对冲退费',
        detail: '本质就是换了一层皮的刷单杀猪盘！你不仅追不回第一笔钱，还会把手里最后一点生活费也赔进去！',
      },
    ],
    redFlags: [
      {
        scammerSays: '「我是专业黑客/网警追损团队，先交 2000 元技术费，24 小时把骗子卡里的钱原路划回你账上！」',
        realTruth: '100% 二次诈骗！全世界只有立案公安机关依法免费返还涉案冻结资金，没有任何民间黑客或个人能跨行划回电诈款！',
      },
      {
        scammerSays: '「按国家清退政策，您当初交的 1.8 万学费现在通过充值买国库券赚 20% 盈利分批全额退还！」',
        realTruth: '100% 假清退诈骗！真正的退费都是直接原路退回原账户，哪有退钱还要你先自己掏新钱买理财做任务的？！',
      },
    ],
    familyTipTitle: '被骗过一次心急如焚？记住唯一靠谱的查进度方式',
    familyTipBody:
      '千万不要在抖音、小红书、贴吧求助帖底下留自己的手机号或微信号，也千万别信陌生私信！查询你之前被骗案子的追赃和返还进度，唯一真实靠谱的办法就是：拿出派出所给你的《受案回执》，直接打电话给原立案派出所的主办民警！',
    relevantPhoneGroups: ['emergency', 'travelCredit', 'banks'],
    quickPhones: [
      { label: '110 二次被骗立刻并案止付', number: '110', when: '不幸又给假网警或假清退群转了钱，黄金 30 分钟内立刻打 110 并案止付！', urgent: true },
      { label: '96110 核实举报假清退/假网警', number: '96110', when: '收到教培/理财清退红头文件快递或私信追款，打 96110 一秒核实！', urgent: true },
      { label: '市场监管 12315', number: '12315', when: '核实旧教培、健身房等消费机构是否有官方退费通道' },
      { label: '金融监管 12378', number: '12378', when: '核实金融/理财产品清退公告真伪' },
    ],
    callReadAloudTitle: '已遭遇二次诈骗？打 110 请求紧急止付并并案照着念',
    callReadAloudTarget: '留好假清退快递包装袋和寄件单原件（抓源头大线索！），立刻拨打 110',
    callReadAloudScript:
      '警官您好！我之前报过电信诈骗案（原受案回执号 ________），刚才又遭遇假冒网警追款 / 假教培机构清退买国库券的二次诈骗，刚转账 ____ 分钟，请立刻启动紧急止付并并案核查！这次骗子收款卡号是 ________、户名 ____、金额 ____ 元、时间 __ 点 __ 分，对方寄来的假红头文件纸质快递单原件我也完整留着，马上带去派出所！',
  },
};
