---
id: "tpl:rent:property-damage-lawsuit"
title: "民事起诉状（公共场所财产损害赔偿 / 监护人侵权责任纠纷）"
level: "legal"
scenarioIds:
  - "scenario:rent:public-property-damage"
extraFields:
  - key: "plaintiffName"
    label: "原告姓名（你的姓名，留空手写）"
    optional: true
  - key: "plaintiffId"
    label: "原告身份证号（留空手写）"
    optional: true
  - key: "plaintiffPhone"
    label: "原告联系电话"
    optional: true
  - key: "defendantName"
    label: "被告姓名（如侵权人为未成年人，列未成年人及/或其监护人姓名，可按当地立案指引核对）"
    optional: true
  - key: "guardianInfo"
    label: "法定代理人 / 监护人姓名、身份证号及联系电话（成年人侵权可留空划去）"
    optional: true
  - key: "incidentDate"
    label: "事发具体日期与时间"
    optional: true
  - key: "incidentPlace"
    label: "事发公共场所名称及详细地址"
    optional: true
  - key: "itemDesc"
    label: "受损财物品牌型号、序列号及具体损坏情况"
    optional: true
  - key: "courtName"
    label: "管辖法院（侵权行为地或被告住所地基层人民法院）"
    optional: true
deliveryTips:
  - "在微信搜索「人民法院在线服务」小程序，选择「我要立案」即可全程手机提交，按提示上传本起诉状、110 接警回执、购机发票与官方检测报价单。"
  - "如侵权人为未成年人，诉讼主体列明方式（单独列监护人或列未成年人为被告、父母为法定代理人）各地立案窗口习惯略有差异，提交时按法官/诉讼服务窗口指引微调即可。"
  - "涉案金额在当地小额诉讼标准内的适用小额诉讼程序，一审终审、周期更短、受理费更低。"
---
# 民事起诉状

**原告**：{{plaintiffName | blank}}，身份证号：{{plaintiffId | blank}}，联系电话：{{plaintiffPhone | blank}}  
**被告**：{{defendantName | blank}}  
**法定代理人 / 监护人**（如涉及未成年人侵权）：{{guardianInfo | blank}}

## 诉讼请求

1. 判令被告（及监护人依法承担赔偿责任）向原告赔偿财物损毁维修费及必要直接财产损失，参考合计 **¥{{grandTotal}}**（以法院结合官方维修单据及受损时市场现值最终核定为准）：
{{calcSummary}}
2. 本案全部诉讼费用由被告承担。

## 事实与理由

**{{incidentDate | blank}}**，原告在 **{{incidentPlace | blank}}** 正常使用个人合法财物（**{{itemDesc | blank}}**，购入原价 ¥{{answers.purchasePrice}}，已使用约 {{answers.usedMonths}} 个月）时，因被告（或其监护的未成年人）的过错行为致该财物当场严重损毁无法正常使用。事发后原告已报警留存警情记录，并将涉案物品送至品牌官方授权售后检测，官方维修报价为 ¥{{answers.officialRepairQuote}}（另产生必要直接费用 ¥{{answers.extraExpense}}）。

原告认为，涉案财物系精密贵重物品，在正常质保与原厂维护体系下原告有权拒绝非官方授权第三方拆修。双方多次沟通及调解未果。依据{{citedArticles}}之规定，被告依法应当承担相应的财产损害赔偿责任（未成年人侵权由其监护人依法承担责任）。

为维护原告合法财产权益，特向贵院提起诉讼，恳请依法判如所请！

此致

**{{courtName | blank}}** 人民法院

具状人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
