---
id: "tpl:insurance:lawsuit-draft"
title: "民事起诉状（人身/财产保险合同纠纷参考稿）"
level: "legal"
scenarioIds:
  - "scenario:insurance:motor-claim-subrogation"
  - "scenario:insurance:motor-carpool-and-nonmedicare"
  - "scenario:insurance:health-non-disclosure"
  - "scenario:insurance:health-medicare-card-loan"
  - "scenario:insurance:health-external-drug"
  - "scenario:insurance:health-clause-delay"
  - "scenario:insurance:misselling-auto-deduct"
  - "scenario:insurance:misselling-dividend-refund"
  - "scenario:insurance:lifestyle-accident-sudden-death"
  - "scenario:insurance:lifestyle-delivery-rider"
  - "scenario:insurance:lifestyle-pet-insurance"
extraFields:
  - key: "insuredName"
    label: "原告姓名（留空手写）"
    optional: true
  - key: "idCard"
    label: "原告身份证号（留空手写）"
    optional: true
  - key: "phone"
    label: "原告联系电话"
    optional: true
  - key: "insurerName"
    label: "被告保险公司全称"
    optional: true
  - key: "policyNo"
    label: "涉案保单号"
    optional: true
  - key: "productName"
    label: "涉案险种名称"
    optional: true
  - key: "courtName"
    label: "管辖人民法院（被告住所地或保险标的物所在地法院）"
    optional: true
deliveryTips:
  - "保险合同纠纷若争议保额较大（如数万至数十万元），本起诉状可作为前期整理核心思路与证据目录的初稿，强烈建议立案前同步咨询当地专业执业律师核查医学鉴定与管辖细节。"
---
# 民事起诉状（保险合同纠纷）

**原告**：{{insuredName | blank}}，身份证号：{{idCard | blank}}，联系电话：{{phone | blank}}  
**被告**：{{insurerName | blank}}

## 诉讼请求

1. 判令被告依据涉案保险合同（保单号：{{policyNo | blank}}，险种：{{productName | blank}}）依法履行以下赔付/退费义务：
{{calcSummary}}
2. 判令被告向原告支付逾期理赔/退款资金占用利息（按全国银行间同业拆借中心公布的一年期 LPR 计算）；
3. 本案全部诉讼费用由被告承担。

## 事实与理由

原告与被告依法订立 **{{productName | blank}}** 保险合同（保单号：{{policyNo | blank}}），原告已依约履行缴纳保费义务，保险合同合法有效。

保险期间内，被保险人发生符合合同约定的保险事故，原告依法向被告提交完整理赔材料。然被告无视《中华人民共和国保险法》{{citedArticles}} 之强制性规定，无理拒赔/拖延核定，严重侵害原告的合法保险权益：

{{calcSummary}}

为维护原告合法权益，特依法向贵院提起诉讼，恳请贵院依法判如所请！

此致

**{{courtName | blank}}** 人民法院

具状人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
