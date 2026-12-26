---
id: "tpl:insurance:auto-deduct-refund"
title: "「首月 1 元」诱导老人无感自动扣费全额退费交涉函 / 黑猫与 12378 投诉稿"
level: "complaint"
scenarioIds: ["scenario:insurance:misselling-auto-deduct"]
extraFields:
  - key: "insuredName"
    label: "被扣费投保人姓名（老人姓名，留空手写）"
    optional: true
  - key: "phone"
    label: "家属联系电话"
    optional: true
  - key: "platformAndInsurer"
    label: "涉事推广平台及背后持牌承保保险公司名称"
    hint: "看微信/支付宝账单及电子保单上的「承保公司全称」，直接投诉持牌保司最管用！"
    optional: true
  - key: "policyNo"
    label: "电子保单号"
    optional: true
deliveryTips:
  - "发投诉前，务必先在老人手机微信/支付宝的「自动续费 / 免密代扣」里关闭该项扣费止血！"
  - "本稿可直接同步复制到「黑猫投诉」并致电 12378 照念，切勿妥协于「只停保不退前期扣费」的话术！"
---
# 关于「首月1元」诱导中老年人不知情开通自动扣费要求全额退费的投诉书

**投保人**：{{insuredName | blank}}，联系电话：{{phone | blank}}  
**被投诉机构**：{{platformAndInsurer | blank}}  
**涉事保单号**：{{policyNo | blank}}  
**累计不知情扣费**：已连续扣款 **{{answers.monthsDeducted}} 个月**，合计人民币 **{{answers.totalDeducted}} 元**

## 违规诱导事实与法律依据

涉事平台及承保机构通过短视频/网页弹窗投放「首月 1 元」「0 元领百万保障」等低价诱饵广告，诱导不熟悉智能手机操作的中老年人在完全不知情的情况下输入个人信息并默认开通微信/支付宝免密自动扣费，随后自次月起每月悄悄扣除远高于首月金额的高额保费，直至家人查账方才发现已被持续扣款人民币 **{{answers.totalDeducted}} 元**。

上述行为严重违反《中华人民共和国保险法》第十七条（未履行合同内容及关键扣费规则明确说明义务）、《中华人民共和国消费者权益保护法》第二十六条及《中华人民共和国民法典》第一百四十八条之规定，严重侵害老年金融消费者的知情权与自主选择权。

## 明确投诉诉求

1. 坚决拒绝「仅停止后续扣费但不退还前期保费」的推诿方案，要求涉事保险机构自收到投诉起 **3 个工作日内**，将前期不知情自动扣除的全部保费共计人民币 **{{answers.totalDeducted}} 元** 原路全额退还；
2. 恳请金融监管部门（12378）及平台核查涉事机构利用低价诱饵暗设自动续费侵害老年人合法权益的违规营销行为并依法督办！

本人已留存微信/支付宝逐月自动扣款交易截图及电子保单截图，随时可提交核验。

投诉人/家属：{{insuredName | blank}}  
日期：{{today}}
