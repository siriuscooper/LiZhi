---
id: "tpl:rent:renovation-demand"
title: "装修恶意增项拒绝通知暨限期按约复工/整改催告函"
level: "negotiate"
scenarioIds:
  - "scenario:rent:renovation-hidden-costs"
extraFields:
  - key: "ownerName"
    label: "业主姓名（留空手写）"
    optional: true
  - key: "companyName"
    label: "装修公司工商全称"
    optional: true
  - key: "propertyAddress"
    label: "装修房屋详细地址"
    optional: true
  - key: "contractDate"
    label: "装修合同签约日期（如 2026年10月15日）"
    optional: true
  - key: "deadlineDays"
    label: "限定复工/整改答复天数"
    defaultValue: "3"
    optional: true
deliveryTips:
  - "通过微信发送给装修公司项目经理及法定代表人/客服微信号并完整截图，同时建议用中国邮政 EMS 寄送一份纸质件至公司营业执照注册地址并保留签收回执！"
  - "切忌在未解决争议前继续向对方转账或补签任何「自愿增项确认单」！如对方持续停工，请每日拍摄带时间水印的工地空置视频锁定逾期天数。"
---
# 关于拒绝无理恶意增项及限期按约复工/整改的正式催告函

致 **{{companyName | blank}}** 负责人 / 工程部：

本人 **{{ownerName | blank}}** 与贵司于 **{{contractDate | blank}}** 签订《住宅室内装饰装修施工合同》，委托贵司对位于 **{{propertyAddress | blank}}** 的房屋进行装修施工，并已依约支付前期工程款项。

现贵司在施工过程中，违背双方签约前的明确约定与诚信原则，单方提出未经本人书面确认的恶意漏项加价（或存在偷换合同约定品牌材料、无故停工烂尾/严重逾期等根本违约行为），并以此要挟暂停施工。

依据{{citedArticles}}之规定，现正式通知贵司如下：

{{calcSummary}}

1. **坚决拒绝无理增项**：凡合同明确包干、或签约前贵司明知属基础必要工序却刻意漏报、且未经本人事前书面签字确认的所谓「增项费用」，本人依法不予认可；
2. **限期复工与按约整改**：请贵司于收到本催告函之日起 **{{deadlineDays}} 日内** 立即恢复正常施工，严格按原合同约定品牌、环保标准与工艺完成全部施工及不合格项目免费返工整改，并就已逾期工期按合同约定承担违约金；
3. **逾期违约后果**：如贵司逾期仍拒不复工整改或继续强行索要增项，本人将依法主张解除涉案装修合同，同时向当地 12315 市场监督管理部门及 12345 住建部门实名投诉举报贵司涉嫌虚假宣传/以次充好行为，并直接向人民法院提起装修合同纠纷诉讼及财产保全，要求退还多付工程款、赔偿返工与逾期损失及欺诈赔偿责任！

本人已固定装修合同、预算报价明细、「全包/零增项」沟通记录、付款回单及带时间戳工地现场视频。请贵司慎重对待，避免扩大损失。

业主（发函人）：{{ownerName | blank}}  
日期：{{today}}
