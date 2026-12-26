---
id: "tpl:digital:12305-postal"
title: "国家邮政局 12305 快递丢件 / 保价缩水 / 违规代签收申诉书"
level: "complaint"
scenarioIds: ["scenario:digital:express-loss-valuation"]
extraFields:
  - key: "senderName"
    label: "申诉人姓名（留空手写）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "courierCompany"
    label: "涉事快递公司全称（如：顺丰 / 韵达 / 中通 / 圆通 / 极兔 / 邮政）"
    optional: true
  - key: "trackingNo"
    label: "快递运单号"
    optional: true
  - key: "firstComplainDate"
    label: "首次向快递官方客服投诉日期（须满 7 天或已拒绝对方低价方案）"
    hint: "12305 硬性前置条件：先找快递官方客服投诉并记录日期！"
    optional: true
deliveryTips:
  - "微信搜索「邮政业消费者申诉」小程序（即 12305），填写运单号与首次投诉日期，将正文复制粘贴并上传购买凭证截图及破损照片！"
---
# 邮政业消费者正式申诉书（国家邮政局 12305 适用）

**申诉人**：{{senderName | blank}}，联系电话：{{phone | blank}}  
**被申诉快递企业**：{{courierCompany | blank}}  
**涉事快递运单号**：{{trackingNo | blank}}  
**首次向企业投诉日期**：{{firstComplainDate | blank}}（已超 7 日未解决 / 本人已明确拒绝企业极低赔付方案）

## 申诉事实与法律依据

本人通过被申诉快递企业寄递/接收上述快件（货物实际价值/保价额约为人民币 **{{answers.itemValue}} 元**），在运输及派送过程中发生快件丢失、严重损毁或未经收件人同意违规代签收放驿站导致丢件的严重违约情形。

被申诉快递企业在理赔中刻意刁难索要原始纸质发票、拒绝按保价额全赔，或援引寄件时从未显著提示说明的「未保价仅赔 3 倍运费」霸王限赔条款敷衍推诿。

依据《中华人民共和国邮政法》第四十七条及《中华人民共和国民法典》第八百三十二条、第八百三十三条之规定：
1. 保价快件丢失或全毁的，依法应当按照保价额及实际价值予以赔偿；
2. 快递企业未以足以引起寄件人注意的方式显著提示限赔条款的，该格式限赔条款无效，依法应按货物到达地实际市场价格赔偿！

## 明确申诉诉求

恳请国家邮政局申诉中心依法核查督办，责令被申诉快递企业停止推诿与霸王限赔，依据电商订单/交易凭证向本人足额赔偿实际损失人民币 **{{answers.itemValue}} 元**（并对未经同意虚假签收违规行为依法查处）！

申诉人：{{senderName | blank}}  
日期：{{today}}
