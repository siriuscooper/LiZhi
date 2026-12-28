---
id: "tpl:rent:12345-complaint"
title: "12345 / 住建与市场监管居住维权投诉文本"
level: "complaint"
scenarioIds:
  - "scenario:rent:deposit-withheld"
  - "scenario:rent:formaldehyde-chuanchuan"
  - "scenario:rent:early-termination-penalty"
  - "scenario:rent:sublandlord-runaway"
  - "scenario:rent:property-power-cutoff"
  - "scenario:rent:renovation-hidden-costs"
  - "scenario:rent:ev-charger-property"
  - "scenario:rent:upstairs-leak-noise"
  - "scenario:rent:new-home-delivery-defect"
extraFields:
  - key: "tenantName"
    label: "投诉人姓名"
    optional: true
  - key: "landlordName"
    label: "被投诉方全称（房东 / 中介 / 物业 / 装修公司 / 开发商等）"
    optional: true
  - key: "propertyAddress"
    label: "涉事房屋详细地址"
    optional: true
deliveryTips:
  - "如果对方是房产中介、二房东或长租公寓，在当地 12345 小程序提交此文本，由住建局/市场监管局介入调解非常高效。"
---
# 关于居住、租赁或物业权益受损的投诉申请

**投诉人**：{{tenantName | blank}}  
**被投诉对象**：{{landlordName | blank}}  
**涉事房屋地址**：{{propertyAddress | blank}}

## 投诉事实与理由

本人在上述房屋居住、租赁或接受相关物业/装修/交付服务过程中，被投诉方存在侵害本人合法权益的违约或违规行为（包括但不限于无故克扣押金、出租危及健康房屋、物业违法断水断电或阻挠装充电桩、邻里漏水噪音拒不配合整改、装修违规增项或交付减配延期等），具体涉及事项及参考金额如下：

{{calcSummary}}

对方行为严重违反{{citedArticles}}之规定。

**诉求**：恳请住建、市场监管、生态环境或属地街道等相关主管部门核查被投诉方的违规行为，依法督促其限期整改并退还/赔偿本人上述合法款项。本人可随时提供合同、转账凭证、现场视频、检测报告或沟通记录等完整证据。

投诉人：{{tenantName | blank}}  
日期：{{today}}
