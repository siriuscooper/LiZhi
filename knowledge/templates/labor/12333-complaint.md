---
id: "tpl:labor:12333-complaint"
title: "12333 / 劳动监察违法用工举报投诉要点"
level: "complaint"
scenarioIds:
  - "scenario:labor:illegal-dismissal"
  - "scenario:labor:unpaid-wages"
  - "scenario:labor:probation-and-pip"
  - "scenario:labor:year-end-bonus"
  - "scenario:labor:resignation-cert-and-noncompete"
  - "scenario:labor:overtime-and-annual-leave"
  - "scenario:labor:maternity-protection"
  - "scenario:labor:work-injury"
  - "scenario:labor:medical-leave-protection"
  - "scenario:labor:offer-fine-training-trap"
extraFields:
  - key: "applicantName"
    label: "投诉人姓名（留空则生成下划线）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "companyName"
    label: "被投诉公司工商全称"
    hint: "在国家企业信用信息公示系统查营业执照全称"
    optional: true
  - key: "companyAddress"
    label: "公司实际办公地址"
    hint: "方便劳动监察大队上门核查"
    optional: true
deliveryTips:
  - "可直接复制正文粘贴至「全国根治欠薪线索反映平台」（微信搜国务院客户端小程序）或拨打 12333 按此要点口述。"
---
# 劳动保障监察举报投诉书（12333 适用）

**投诉人**：{{applicantName | blank}}，联系电话：{{phone | blank}}  
**被投诉单位**：{{companyName | blank}}  
**实际办公地址**：{{companyAddress | blank}}

## 投诉事实与请求

本人在被投诉单位工作期间{{#if answers.monthsWorked}}（累计工作 **{{answers.monthsWorked}} 个月**）{{/if}}{{#if answers.monthlySalary}}，月均税前工资约为 **{{answers.monthlySalary}} 元**{{/if}}。现被投诉单位存在严重违反国家劳动保障法律法规（{{citedArticles}}）的违法用工行为：

{{calcSummary}}

**核心诉求**：
1. 恳请贵部门依法对被投诉单位的违法用工行为开展劳动保障监察调查；
2. 责令被投诉单位依法足额支付拖欠/克扣的劳动报酬及相应法定款项，并依法补缴社会保险费、出具离职证明。

本人已整理好劳动关系证明、工资流水及沟通记录等证据材料，随时可配合贵部门核查提交。

投诉人：{{applicantName | blank}}  
日期：{{today}}
