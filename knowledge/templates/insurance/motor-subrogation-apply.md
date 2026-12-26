---
id: "tpl:insurance:motor-subrogation-apply"
title: "车险「代位追偿申请书」与「定损核损异议函」"
level: "negotiate"
scenarioIds:
  - "scenario:insurance:motor-claim-subrogation"
  - "scenario:insurance:motor-carpool-and-nonmedicare"
extraFields:
  - key: "ownerName"
    label: "被保险人（车主）姓名（留空手写）"
    optional: true
  - key: "insurerName"
    label: "承保保险公司全称"
    optional: true
  - key: "policyNo"
    label: "车损险保单号 / 报案号"
    optional: true
  - key: "accidentDate"
    label: "事故发生日期（如 2026年12月15日）"
    optional: true
  - key: "liableParty"
    label: "全责/主责对方姓名及车牌号（若为定损压价纠纷可留空）"
    optional: true
deliveryTips:
  - "附交警《道路交通事故认定书》与 4S 店正规拆解报价单，一并发送至承保保险公司官方理赔邮箱或 App 理赔专员。"
  - "如自家保司理赔员推诿拒绝代位追偿，或坚持强推副厂件压价，立刻将本函及录音提交 12378 投诉！"
---
# 机动车保险「代位追偿申请书 / 定损核损异议函」

致 **{{insurerName | blank}}** 车险理赔部 / 核损中心：

本人 **{{ownerName | blank}}** 系贵司承保的机动车损失保险之被保险人（保单/报案号：{{policyNo | blank}}）。本人车辆于 **{{accidentDate | blank}}** 发生道路交通事故，实际合理维修费用/争议金额约为人民币 **{{answers.repairCost}} 元**。

现就本次事故理赔正式提出以下书面申请与异议：

{{calcSummary}}

{{#if answers.hasOwnDamageIns}}
**一、关于依法启动「代位追偿」的正式申请（若对方全责/主责拒赔）**  
本次事故经交警部门出具正式《道路交通事故认定书》认定由第三方（{{liableParty | blank}}）承担相应责任，因责任方拖延拒赔或无力赔偿，本人现依据《中华人民共和国保险法》第六十条之规定，**正式申请贵司先行在车损险责任范围内向本人赔付车辆维修费用，并依法取得向责任方代位追偿的权利**。本人承诺全力配合签署权益转让书并移交事故认定书等相关证据。
{{/if}}

**二、关于定损配件与核损时限的严正声明**  
本人不同意任何低于正规 4S 店合理修复标准、强行使用劣质副厂件或拆车件的定损方案。请贵司严格依据《中华人民共和国保险法》第二十三条之规定，在法定时限内出具加盖公章的书面《核损通知书》或推进代位追偿赔付流程；如贵司无故推诿拖延，本人将依法向国家金融监督管理总局（12378）实名投诉并保留诉讼权利。

申请人：{{ownerName | blank}}  
日期：{{today}}

---

## 附：已准备证据清单

{{evidenceTable}}
