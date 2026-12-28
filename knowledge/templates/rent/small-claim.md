---
id: "tpl:rent:small-claim"
title: "民事起诉状（居住、租赁、物业与相邻关系纠纷 · 小额诉讼版）"
level: "legal"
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
    label: "原告姓名（你的姓名，留空手写）"
    optional: true
  - key: "idCard"
    label: "原告身份证号（留空手写）"
    optional: true
  - key: "phone"
    label: "原告联系电话"
    optional: true
  - key: "landlordName"
    label: "被告姓名或公司全称（房东 / 中介 / 物业 / 开发商 / 相邻责任方）"
    optional: true
  - key: "landlordPhone"
    label: "被告联系电话"
    optional: true
  - key: "propertyAddress"
    label: "涉案房屋详细地址"
    optional: true
  - key: "courtName"
    label: "管辖法院（房屋所在地基层人民法院）"
    optional: true
deliveryTips:
  - "在微信搜索「人民法院在线服务」小程序，选择「我要立案」即可全程手机提交，无需请律师。"
  - "几千元标的的小额诉讼受理费通常仅 25~50 元，胜诉后由被告承担。"
---
# 民事起诉状

**原告**：{{tenantName | blank}}，身份证号：{{idCard | blank}}，联系电话：{{phone | blank}}  
**被告**：{{landlordName | blank}}，联系电话：{{landlordPhone | blank}}

## 诉讼请求

1. 判令被告依法履行以下退费、赔偿损失或停止侵害/排除妨害义务：
{{calcSummary}}
2. 判令被告向原告支付逾期退款/赔付的资金占用利息（按全国银行间同业拆借中心公布的一年期 LPR 计算）；
3. 本案全部诉讼费用由被告承担。

## 事实与理由

原告系位于 **{{propertyAddress | blank}}** 房屋的合法权利人/承租人。在房屋租赁、交付、装修、物业服务或相邻居住过程中，被告存在违约或侵权行为（如无故克扣押金、交付危及健康房屋、恶意收取过高违约金、违约跑路、违法断电阻挠装桩、漏水噪音拒不排障或交付减配延期等），严重侵害了原告的合法权益。依据{{citedArticles}}之规定，被告依法应当承担相应违约及侵权赔偿责任。

为维护原告合法权益，特向贵院提起诉讼，恳请依法判如所请！

此致

**{{courtName | blank}}** 人民法院

具状人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
