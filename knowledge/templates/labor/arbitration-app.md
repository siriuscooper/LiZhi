---
id: "tpl:labor:arbitration-app"
title: "劳动争议仲裁申请书（含自动证据清单）"
level: "legal"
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
  - "scenario:labor:malicious-transfer-paycut"
  - "scenario:labor:fake-contractor-outsourcing"
  - "scenario:labor:offer-fine-training-trap"
extraFields:
  - key: "applicantName"
    label: "申请人姓名（留空可手写）"
    optional: true
  - key: "gender"
    label: "性别"
    optional: true
  - key: "idCard"
    label: "身份证号（留空可手写）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "address"
    label: "联系住址"
    optional: true
  - key: "companyName"
    label: "被申请人全称（公司工商注册全称）"
    hint: "务必在国家企业信用信息公示系统核对全称"
    optional: true
  - key: "creditCode"
    label: "统一社会信用代码"
    optional: true
  - key: "legalRep"
    label: "法定代表人姓名"
    optional: true
  - key: "companyAddress"
    label: "被申请人注册/办公地址"
    optional: true
  - key: "arbitrationCommittee"
    label: "受理仲裁委名称（如：XX市XX区）"
    optional: true
deliveryTips:
  - "劳动仲裁全程免费，不收取受理费。通常需准备一式两份申请书及证据复印件，另附本人身份证复印件、公司工商信息公示打印件。"
  - "提交前请核对所有金额计算是否与工资条/银行流水一致，本工具测算金额仅供参考。"
---
# 劳动争议仲裁申请书

**申请人**：{{applicantName | blank}}，性别：{{gender | blank}}，身份证号：{{idCard | blank}}  
联系电话：{{phone | blank}}，住址：{{address | blank}}

**被申请人**：{{companyName | blank}}  
统一社会信用代码：{{creditCode | blank}}，法定代表人：{{legalRep | blank}}  
住所地：{{companyAddress | blank}}

## 仲裁请求

依据《中华人民共和国劳动合同法》{{citedArticles}} 之规定，申请人依法请求贵委裁决被申请人支付以下各项费用（合计参考金额以最终核定为准）：

{{calcSummary}}

并请求裁决被申请人依法为申请人出具《解除/终止劳动合同证明》及办理社保、档案转移手续。

## 事实与理由

本人在被申请人处工作期间{{#if answers.monthsWorked}}（累计工作 **{{answers.monthsWorked}} 个月**）{{/if}}{{#if answers.monthlySalary}}，离职前 12 个月税前平均月工资约为人民币 **{{answers.monthlySalary}} 元**{{/if}}。

在职及离职过程中，被申请人严重违反国家劳动法律法规，单方侵害申请人的合法劳动权益，经沟通协商未果。为维护自身合法权益，特依据《中华人民共和国劳动争议调解仲裁法》及《中华人民共和国劳动合同法》相关规定，向贵委申请劳动仲裁，恳请贵委依法支持申请人的全部仲裁请求。

此致

**{{arbitrationCommittee | blank}}** 劳动人事争议仲裁委员会

申请人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
