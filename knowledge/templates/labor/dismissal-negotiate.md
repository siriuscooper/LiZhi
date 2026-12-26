---
id: "tpl:labor:dismissal-negotiate"
title: "关于依法支付解除劳动合同补偿/赔偿金的书面沟通函"
level: "negotiate"
scenarioIds:
  - "scenario:labor:illegal-dismissal"
  - "scenario:labor:probation-and-pip"
  - "scenario:labor:year-end-bonus"
  - "scenario:labor:overtime-and-annual-leave"
  - "scenario:labor:maternity-protection"
  - "scenario:labor:work-injury"
  - "scenario:labor:medical-leave-protection"
  - "scenario:labor:fake-contractor-outsourcing"
  - "scenario:labor:offer-fine-training-trap"
extraFields:
  - key: "applicantName"
    label: "你的姓名（留空则打印下划线手写）"
    optional: true
  - key: "companyName"
    label: "公司名称"
    hint: "建议填写工商注册全称"
    optional: true
  - key: "jobTitle"
    label: "你的岗位名称"
    optional: true
  - key: "deadlineDays"
    label: "限定回复天数"
    defaultValue: "3"
    optional: true
deliveryTips:
  - "建议通过企业微信、工作邮箱或微信文字发送，发送后完整截图留证。"
  - "语气保持克制理性，不争吵、不辱骂，直接摆出法条与金额明细最有威慑力。"
---
# 关于依法支付解除劳动合同补偿/赔偿金的沟通函

致 **{{companyName | blank}}** 人力资源部 / 负责人：

本人 **{{applicantName | blank}}**（岗位：{{jobTitle | blank}}）{{#if answers.monthsWorked}}，已在贵司持续工作 **{{answers.monthsWorked}} 个月**{{/if}}{{#if answers.monthlySalary}}，月均税前工资参考为人民币 **{{answers.monthlySalary}} 元**{{/if}}。

现就双方劳动用工及款项结算争议，依据现行《中华人民共和国劳动合同法》《中华人民共和国劳动法》及相关法规 {{citedArticles}} 之规定，经依法核算，贵司应当向本人履行/支付以下事项：

{{calcSummary}}

本着和平协商、高效解决纠纷的原则，请贵司于收到本函之日起 **{{deadlineDays}} 个工作日内** 与本人确认最终书面解除协议及款项支付时间，并依法为本人出具《解除/终止劳动合同证明》。

如逾期未能妥善协商解决，本人将依法向劳动人事争议仲裁委员会申请劳动仲裁，并保留向劳动监察部门反映相关违法用工情形的权利。

此致

敬礼！

发函人：{{applicantName | blank}}  
日期：{{today}}
