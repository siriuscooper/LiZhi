---
id: "tpl:consumer:small-claim"
title: "民事起诉状（消费维权 / 预付卡退费 · 互联网/小额诉讼版）"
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
  - "scenario:digital:express-loss-valuation"
  - "scenario:digital:secondhand-refund-abuse"
  - "scenario:digital:flight-hotel-refund"
  - "scenario:digital:ridehailing-overcharge-ban"
  - "scenario:digital:powerbank-recall-overcharge"
  - "scenario:finance-cyber:bank-fee-and-wealth-mis-selling"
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
    label: "涉案商品或服务名称"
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

依据《中华人民共和国消费者权益保护法》{{citedArticles}} 之规定，原告请求贵院依法判令：

{{calcSummary}}

并判令本案全部诉讼费用由被告承担。

## 事实与理由

原告向被告购买或委托提供 **{{productDesc | blank}}**{{#if answers.paidAmount}}，并依约支付费用人民币 **{{answers.paidAmount}} 元**{{/if}}。交易及履约过程中，被告存在违约、未按约提供服务、限赔未提示或欺诈侵害原告合法权益的违法行为，经原告多次交涉与投诉仍拒不依法退赔。

为维护消费者合法权益，现依法向贵院提起民事诉讼，恳请贵院依法支持原告的全部诉讼请求！

此致

**{{courtName | blank}}** 人民法院

具状人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
