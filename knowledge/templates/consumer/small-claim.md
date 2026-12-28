---
id: "tpl:consumer:small-claim"
title: "民事起诉状（消费、合同与网络服务纠纷 · 互联网/小额诉讼版）"
level: "legal"
scenarioIds:
  - "scenario:consumer:prepaid-refund"
  - "scenario:consumer:food-safety-tenfold"
  - "scenario:consumer:concert-ticket-refund"
  - "scenario:consumer:medical-beauty-refund"
  - "scenario:consumer:training-loan-trap"
  - "scenario:consumer:appliance-repair-scam"
  - "scenario:consumer:car-rental-and-used-car"
  - "scenario:consumer:sick-pet-scam"
  - "scenario:consumer:elder-livestream-scam"
  - "scenario:consumer:dealer-deposit-trap"
  - "scenario:consumer:tour-shopping-hotel-fraud"
  - "scenario:consumer:matchmaking-emotion-scam"
  - "scenario:insurance:motor-tongchou-scam"
  - "scenario:digital:telecom-portability"
  - "scenario:digital:telecom-broadband-and-card-lock"
  - "scenario:digital:express-loss-valuation"
  - "scenario:digital:secondhand-refund-abuse"
  - "scenario:digital:flight-delay-overbooking"
  - "scenario:digital:flight-hotel-refund"
  - "scenario:digital:ridehailing-overcharge-ban"
  - "scenario:digital:powerbank-recall-overcharge"
  - "scenario:finance-cyber:bank-fee-and-wealth-mis-selling"
  - "scenario:finance-cyber:credit-report-and-card-cap"
  - "scenario:finance-cyber:game-account-ban"
extraFields:
  - key: "consumerName"
    label: "原告姓名（留空手写）"
    optional: true
  - key: "idCard"
    label: "原告身份证号（留空手写）"
    optional: true
  - key: "phone"
    label: "原告联系电话"
    optional: true
  - key: "merchantFullName"
    label: "被告工商注册全称"
    hint: "可在国家企业信用信息公示系统或企查查核对"
    optional: true
  - key: "creditCode"
    label: "被告统一社会信用代码"
    optional: true
  - key: "productDesc"
    label: "涉案商品、服务或合同事项名称"
    optional: true
  - key: "courtName"
    label: "管辖法院（互联网法院或被告住所地基层法院）"
    optional: true
deliveryTips:
  - "网购纠纷可优先检索是否属杭州/北京/广州互联网法院管辖，或通过微信「人民法院在线服务」提交立案。"
---
# 民事起诉状

**原告**：{{consumerName | blank}}，身份证号：{{idCard | blank}}，联系电话：{{phone | blank}}  
**被告**：{{merchantFullName | blank}}，统一社会信用代码：{{creditCode | blank}}

## 诉讼请求

依据{{citedArticles}}之规定，原告请求贵院依法判令：

{{calcSummary}}

并判令本案全部诉讼费用由被告承担。

## 事实与理由

原告与被告存在消费、网络或相关服务合同法律关系，涉及事项为 **{{productDesc | blank}}**{{#if answers.paidAmount}}，并依约支付费用人民币 **{{answers.paidAmount}} 元**{{/if}}。在交易及履约过程中，被告存在违约、未按约提供服务、违规扣费/封禁、拒不更正错误记录、限赔未提示或欺诈等侵害原告合法权益的违法行为，经原告多次交涉与投诉仍拒不依法退赔整改。

为维护自身合法权益，现依法向贵院提起民事诉讼，恳请贵院依法支持原告的全部诉讼请求！

此致

**{{courtName | blank}}** 人民法院

具状人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
