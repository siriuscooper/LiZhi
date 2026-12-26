---
id: "tpl:rent:deposit-demand"
title: "关于限期全额退还租房押金的正式催告函"
level: "negotiate"
scenarioIds:
  - "scenario:rent:deposit-withheld"
  - "scenario:rent:early-termination-penalty"
  - "scenario:rent:sublandlord-runaway"
  - "scenario:rent:renovation-hidden-costs"
extraFields:
  - key: "tenantName"
    label: "承租人姓名（你的姓名）"
    optional: true
  - key: "landlordName"
    label: "房东 / 中介公司名称"
    optional: true
  - key: "propertyAddress"
    label: "租赁房屋地址"
    optional: true
  - key: "checkoutDate"
    label: "退房交钥匙日期（如 2026年12月20日）"
    optional: true
  - key: "deadlineHours"
    label: "限定退款时限（小时）"
    defaultValue: "48"
    optional: true
deliveryTips:
  - "直接复制发微信并同步发一条短信给房东/中介，确保对方已读留痕。"
  - "同时可附上一张退房当天拍摄的全屋完好照片及水电结清截图。"
---
# 关于限期全额退还租房押金的正式催告函

致 **{{landlordName | blank}}**：

本人 **{{tenantName | blank}}** 承租的位于 **{{propertyAddress | blank}}** 的房屋，现就租赁款项退还/违约金结算事宜正式发函通知如下：

{{calcSummary}}

现正式提醒您注意以下法律规定：
1. 依据《中华人民共和国民法典》第七百零九条、第七百一十条之规定：**承租人按照约定的方法或者根据租赁物的性质使用租赁物，致使租赁物受到损耗的，不承担赔偿责任。** 日常居住产生的自然老化与轻微使用痕迹均属正常损耗，出租人无权以此克扣押金；
2. 依据《中华人民共和国民法典》第五百七十七条及第五百八十五条之规定，无故克扣押金构成违约，约定的违约金过分高于实际损失的依法应予适当调减。

请您务必于收到本催告函后 **{{deadlineHours}} 小时内** 妥善办理上述应退款项的原路退还事宜。

本人已完整保留租赁合同、转账回单、退房一镜到底视频及沟通记录。如逾期仍拒不退还，本人将依法向当地 12345 / 住建部门反映投诉，并直接通过「人民法院在线服务」提起小额诉讼，届时由此产生的诉讼费及逾期利息将依法由违约方承担。

发函人：{{tenantName | blank}}  
日期：{{today}}
