---
id: "tpl:consumer:medical-beauty-12320"
title: "卫健委（12320）+ 市监（12315）医美违规/非法行医双渠道实名举报信"
level: "complaint"
scenarioIds: ["scenario:consumer:medical-beauty-refund"]
extraFields:
  - key: "consumerName"
    label: "举报人姓名（留空手写）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "clinicName"
    label: "涉事美容院 / 医美机构工商全称"
    hint: "看付款账单里的收款商户全称（如个人收款可写明门店招牌及收款人姓名）"
    optional: true
  - key: "clinicAddress"
    label: "门店实际详细经营地址"
    hint: "方便卫生监督所和市监执法人员现场核查"
    optional: true
  - key: "projectDesc"
    label: "涉事医美项目名称及操作人称呼"
    optional: true
deliveryTips:
  - "同步向两部门提交：①拨打当地 12320 / 12345 要求转接「卫生健康综合监督执法机构」举报涉嫌无证行医/超范围诊疗；②在全国 12315 平台提交虚假宣传与霸王条款举报！"
---
# 关于美容/医美机构涉嫌违规开展医疗美容及消费欺诈的实名举报投诉书

**举报人**：{{consumerName | blank}}，联系电话：{{phone | blank}}  
**被举报机构**：{{clinicName | blank}}  
**实际经营地址**：{{clinicAddress | blank}}  
**涉事项目与金额**：{{projectDesc | blank}}（支付金额人民币 **{{answers.paidAmount}} 元**）

## 核心违规与欺诈事实

本人在被举报机构消费期间，对方通过「拼房体验」「保证疗效」等诱导话术促使本人支付人民币 **{{answers.paidAmount}} 元**，经核查及体验后发现存在以下严重违法违规嫌疑：
1. 涉嫌未取得《医疗机构执业许可证》或超范围违规开展注射、破皮、光电等医疗美容项目，且未能出示操作人员的《医师执业证书》及规范门诊病历；
2. 涉嫌使用来源不明、无国家药监局正规批号的假冒伪劣药品/美容仪器，并存在以「概不退费」「扣 30% 手续费」等不公平格式条款拒绝退费、不依法开具正规税务发票等侵害消费者合法权益的行为。

## 明确举报与投诉诉求

1. 恳请**卫生健康监督执法部门（12320）**依法上门核查被举报机构及操作人员的医疗执业资质、病历规范及所用医疗器械合规情况，如查实非法行医请依法严惩；
2. 恳请**市场监督管理部门（12315）**依法核查其虚假宣传与霸王格式条款，并责令被举报方依法履行以下退赔义务：
{{calcSummary}}

本人已留存付款账单、微信沟通记录、产品/现场照片及三甲医院检查记录（如有），随时配合执法部门核查！

举报人：{{consumerName | blank}}  
日期：{{today}}
