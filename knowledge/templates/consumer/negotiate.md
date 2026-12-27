---
id: "tpl:consumer:negotiate"
title: "消费者依法退费 / 索赔书面交涉函"
level: "negotiate"
scenarioIds:
  - "scenario:consumer:prepaid-refund"
  - "scenario:consumer:food-safety-tenfold"
  - "scenario:consumer:concert-ticket-refund"
  - "scenario:consumer:medical-beauty-refund"
  - "scenario:consumer:appliance-repair-scam"
  - "scenario:consumer:car-rental-and-used-car"
  - "scenario:consumer:sick-pet-scam"
  - "scenario:consumer:elder-livestream-scam"
  - "scenario:consumer:dealer-deposit-trap"
  - "scenario:consumer:tour-shopping-hotel-fraud"
  - "scenario:consumer:matchmaking-emotion-scam"
  - "scenario:digital:powerbank-recall-overcharge"
extraFields:
  - key: "consumerName"
    label: "消费者姓名（留空手写）"
    optional: true
  - key: "merchantName"
    label: "商家 / 店铺名称"
    optional: true
  - key: "orderNo"
    label: "订单号 / 会员卡号"
    optional: true
  - key: "productDesc"
    label: "商品名称或预付卡服务内容"
    optional: true
deliveryTips:
  - "网购直接在平台官方客服窗口发送并截图；线下预付卡发给店长/官方客服微信号留痕。"
---
# 关于依法办理退费/赔偿的正式交涉通知

致 **{{merchantName | blank}}** 负责人 / 客服中心：

本人 **{{consumerName | blank}}** 于贵司处消费购买 **{{productDesc | blank}}**（订单/卡号：{{orderNo | blank}}），涉及金额人民币 **{{answers.paidAmount}} 元**。

贵司目前存在侵害消费者合法权益的违约/欺诈情形。依据《中华人民共和国消费者权益保护法》{{citedArticles}} 之规定：

{{calcSummary}}

{{#if answers.hasUnfairClause}}
同时提请贵司注意：依据《消费者权益保护法》第二十六条，合同或店堂告示中所谓「概不退费」「最终解释权归本店」等排除消费者权利的格式条款依法无效。
{{/if}}

请贵司于收到本通知后 **3 个工作日内** 妥善办理上述退款/赔偿事宜。如逾期未予解决，本人将向全国 12315 市场监督管理平台提交实名「投诉 + 举报」，并依法通过互联网法院/基层人民法院提起诉讼维权。

消费者：{{consumerName | blank}}  
日期：{{today}}
