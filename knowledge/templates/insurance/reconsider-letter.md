---
id: "tpl:insurance:reconsider-letter"
title: "关于保险理赔异议及要求出具书面核定/复核的函"
level: "negotiate"
scenarioIds:
  - "scenario:insurance:motor-carpool-and-nonmedicare"
  - "scenario:insurance:health-non-disclosure"
  - "scenario:insurance:health-medicare-card-loan"
  - "scenario:insurance:health-external-drug"
  - "scenario:insurance:health-clause-delay"
  - "scenario:insurance:lifestyle-accident-sudden-death"
  - "scenario:insurance:lifestyle-delivery-rider"
  - "scenario:insurance:lifestyle-pet-insurance"
extraFields:
  - key: "insuredName"
    label: "投保人/被保险人姓名（留空手写）"
    optional: true
  - key: "insurerName"
    label: "保险公司全称"
    optional: true
  - key: "policyNo"
    label: "保单号"
    optional: true
  - key: "productName"
    label: "保险产品名称（如：XX重大疾病保险）"
    optional: true
  - key: "claimDate"
    label: "提交理赔资料日期（如 2026年11月10日）"
    optional: true
deliveryTips:
  - "通过保险公司官方客服邮箱发送，或抄送至其官方理赔投诉渠道，同时截图保存发送时间。"
  - "切记：在未拿到正式书面盖章的《拒赔通知书》前，绝不主动点击「撤回理赔申请」或「退保」！"
---
# 关于保险理赔异议及要求依法核定/复核的书面函

致 **{{insurerName | blank}}** 理赔部 / 消费者权益保护部：

本人 **{{insuredName | blank}}** 系贵司承保的 **{{productName | blank}}**（保单号：{{policyNo | blank}}）之投保人/被保险人。本人已于 **{{claimDate | blank}}** 依约提交理赔申请{{#if answers.claimAmount}}，涉及争议保额/理赔金额人民币 **{{answers.claimAmount}} 元**{{/if}}{{#if answers.repairCost}}，涉及争议定损/治疗赔偿金额人民币 **{{answers.repairCost}} 元**{{/if}}。

针对贵司近期口头推诿、逾期未核定或出具的拒赔意见，本人依法提出正式异议，并提请贵司严格核查以下事实与法定诉求：

{{calcSummary}}

依据{{citedArticles}}之规定，现要求贵司于收到本函之日起 **5 个工作日内** 履行以下法定义务：
1. 若尚未作出书面核定，请立即依法在法定三十日核定期限内作出正式核定；若坚持拒赔，请依法在三日内向本人出具**加盖公章的书面《拒绝赔偿/给付保险金通知书》**并逐项列明法律及事实依据；
2. 由贵司高级理赔核定及消保部门对本案重新复核，并依法履行保险金赔付义务。

如贵司仍违规拖延或无理拒赔，本人将整理完整证据材料，向**国家金融监督管理总局（12378 银行保险消费者投诉维权热线）**正式实名投诉，并保留依法向人民法院提起保险合同纠纷诉讼的权利。

发函人：{{insuredName | blank}}  
日期：{{today}}
