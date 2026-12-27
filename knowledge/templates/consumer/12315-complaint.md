---
id: "tpl:consumer:12315-complaint"
title: "全国 12315 平台精准「投诉 + 举报」正文"
level: "complaint"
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
  - key: "merchantFullName"
    label: "被投诉商家工商注册全称"
    hint: "看微信/支付宝付款账单里的「商户全称」，切勿只写招牌简称"
    optional: true
  - key: "orderNo"
    label: "交易订单号 / 凭证号"
    optional: true
  - key: "productDesc"
    label: "涉事商品或预付卡名称"
    optional: true
deliveryTips:
  - "打开微信「全国 12315」小程序，先提交「我要投诉」（解决退钱赔钱），再提交「我要举报」（要求市监局查处其违法行为），双管齐下施压效果最好！"
---
# 12315 消费者投诉与违法行为举报材料

**被投诉/举报主体**：{{merchantFullName | blank}}  
**涉事商品/服务**：{{productDesc | blank}}（单号：{{orderNo | blank}}）  
**涉及金额**：人民币 **{{answers.paidAmount}} 元**

## 事实与法律依据

被投诉方在向本人提供上述商品/服务过程中，存在严重侵害消费者合法权益的行为，且经协商拒不依法处理。

依据《中华人民共和国消费者权益保护法》{{citedArticles}} 之规定，经营者以预收款方式未按约提供服务的应当退回预付款并承担利息，存在消费欺诈行为的依法应承担「退一赔三（增加赔偿不足 500 元按 500 元计算）」责任，且单方「概不退费」等霸王格式条款依法无效。

## 具体诉求

1. 恳请市场监督管理部门依法组织调解，责令被投诉方履行以下退款/赔偿义务：
{{calcSummary}}
2. 恳请依法核查被投诉方涉嫌虚假宣传/售假欺诈或违规使用不公平格式条款的行为，如查实请依法予以行政处罚并书面回复处理结果。

本人已保存订单、付款账单、宣传页面录屏及沟通记录，随时可配合上传补充。
