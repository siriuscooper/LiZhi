---
id: "tpl:insurance:12378-complaint"
title: "12378 金融监管（银行保险消费者）实名投诉材料"
level: "complaint"
scenarioIds:
  - "scenario:insurance:motor-claim-subrogation"
  - "scenario:insurance:motor-carpool-and-nonmedicare"
  - "scenario:insurance:health-non-disclosure"
  - "scenario:insurance:health-medicare-card-loan"
  - "scenario:insurance:health-external-drug"
  - "scenario:insurance:health-clause-delay"
  - "scenario:insurance:lifestyle-accident-sudden-death"
  - "scenario:insurance:lifestyle-delivery-rider"
  - "scenario:insurance:lifestyle-pet-insurance"
extraFields:
  - key: "insuredName"
    label: "投诉人姓名"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "insurerName"
    label: "被投诉保险公司全称（含省级分公司）"
    optional: true
  - key: "policyNo"
    label: "保单号"
    optional: true
  - key: "productName"
    label: "涉事险种名称"
    optional: true
  - key: "companyComplaintNo"
    label: "总公司官方客服（人保 95518 / 平安 95511 / 太平洋 95500 / 国寿 95519 / 泰康 95522 / 新华 95567 / 众安 1010-9955 等） 内部投诉流水号（前置提速神器！）"
    hint: "先拨打保司总公司客服正式投诉并拿到工单流水号，再打 12378 报此号可避免被退回内部处理白等 15 天！"
    optional: true
deliveryTips:
  - "【12378 前置通关密码】务必先拨打保司总公司官方客服做一次正式内部投诉并记下「投诉工单流水号」，再拨打 12378（工作日 9:00-17:00）直接报出流水号升级督办，效率翻倍！"
  - "表述多用「涉嫌违规」「未履行明确说明义务」「超期拖延核定」「拒绝出具盖章书面拒赔书」等合规关键词，监管督办力度最强！"
---
# 银行保险消费者维权投诉书（12378 适用）

**投诉人**：{{insuredName | blank}}，联系电话：{{phone | blank}}  
**被投诉机构**：{{insurerName | blank}}  
**涉事保单号**：{{policyNo | blank}}（险种：{{productName | blank}}）  
**前置总公司投诉流水号**：{{companyComplaintNo | blank}}（已向保司总公司正式反映但未获依法解决）

## 投诉核心事实与违规要点

本人作为上述保单合法投保人/被保险人，在发生合同约定的保险事故（或发现投保过程存在严重违法违规）后向被投诉机构主张合法权益，但对方存在违反《中华人民共和国保险法》{{citedArticles}} 的情形：

{{calcSummary}}

## 投诉诉求

1. 恳请金融监管部门依法督促被投诉机构严格遵守《中华人民共和国保险法》第十六条、第十七条、第二十三条、第三十条等相关规定，纠正违规拒赔/拖延核定/销售误导行为；
2. 责令被投诉机构尽快与本人正面沟通复核，依法履行赔付保险金（或退费）义务，并在法定期限内书面回复监管及本人。

本人已准备好电子保单、病历诊断证明、理赔提交截图及沟通记录，随时可配合提交。

投诉人：{{insuredName | blank}}  
日期：{{today}}
