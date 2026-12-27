---
id: "tpl:rent:12345-complaint"
title: "12345 / 住建部门租房克扣押金投诉文本"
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
    label: "被投诉房东 / 中介机构全称"
    optional: true
  - key: "propertyAddress"
    label: "涉事房屋详细地址"
    optional: true
deliveryTips:
  - "如果对方是房产中介、二房东或长租公寓，在当地 12345 小程序提交此文本，由住建局/市场监管局介入调解非常高效。"
---
# 关于房屋租赁期满恶意克扣押金的投诉申请

**投诉人**：{{tenantName | blank}}  
**被投诉对象**：{{landlordName | blank}}  
**涉事房屋地址**：{{propertyAddress | blank}}

## 投诉事实与理由

本人在承租上述房屋过程中，被投诉方存在违规克扣押金、出租危及健康房屋、拒绝履行维修义务、恶意设置畸高违约金或跑路违约等严重侵害承租人合法权益的行为，具体涉及款项如下：

{{calcSummary}}

对方行为严重违反《中华人民共和国民法典》{{citedArticles}} 之规定。

**诉求**：恳请住建/市场监管等相关主管部门核查被投诉方的违规租赁行为，督促其依法退还本人上述合法款项。本人可随时提供租赁合同、转账凭证、CMA 报告或现场视频等完整证据。

投诉人：{{tenantName | blank}}  
日期：{{today}}
