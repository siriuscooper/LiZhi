---
id: "tpl:rent:health-termination-notice"
title: "因房屋甲醛超标危及健康依法解除租赁合同 / 限期维修通知函"
level: "legal"
scenarioIds: ["scenario:rent:formaldehyde-chuanchuan"]
extraFields:
  - key: "tenantName"
    label: "承租人姓名（留空手写）"
    optional: true
  - key: "landlordName"
    label: "出租方（房东 / 中介公司全称）"
    optional: true
  - key: "propertyAddress"
    label: "租赁房屋详细地址"
    optional: true
  - key: "reportNo"
    label: "CMA 检测报告编号（若为家电催修可留空）"
    optional: true
deliveryTips:
  - "务必通过微信/短信发送并同步用中国邮政 EMS 寄给房东或中介公司注册地址（内件品名写清通知书标题），正式固定法定解约送达日！"
---
# 关于因租赁房屋空气超标危及健康依法解除合同 / 限期履行维修义务的通知函

致 **{{landlordName | blank}}**：

本人 **{{tenantName | blank}}** 承租贵方位于 **{{propertyAddress | blank}}** 的房屋，已依约支付押金及租金（本次涉及主张退还/维修费用约人民币 **{{answers.depositAndPrepaid}} 元**）。

**一、若涉及室内甲醛/空气污染超标（依据《民法典》第七百三十一条）**  
本人入住后室内异味刺鼻导致身体明显不适，经具备国家 CMA 检验检测资质的第三方机构严格按 GB/T 18883-2022 国家标准采样检测（报告编号：{{reportNo | blank}}），室内空气污染物浓度严重超标，已直接危及承租人身体健康。

依据《中华人民共和国民法典》第七百三十一条之规定：**租赁物危及承租人的安全或者健康的，即使承租人订立合同时明知该租赁物质量不合格，承租人仍然可以随时解除合同。** 现本人正式通知贵方：**自本函送达之日起依法解除双方《房屋租赁合同》**，请贵方于 **3 个工作日内** 办理退房交接，并全额退还押金、剩余未居住租金，依法承担本次 CMA 检测费及合理搬家损失！

**二、若涉及空调/热水器/管道自然损坏拒修（依据《民法典》第七百一十二条）**  
房屋内附属设施系自然老化故障，非承租人人为损坏。请贵方于 **48 小时内** 履行出租人法定维修义务；如逾期不修，本人将依法自行委托正规维修方修复，并凭正规税务发票从房租中折抵相应合理费用。

如贵方逾期仍无理推诿，本人将立即向当地 12345 / 住建及市场监管部门实名举报，并直接通过「人民法院在线服务」提起诉讼！

发函人：{{tenantName | blank}}  
日期：{{today}}
