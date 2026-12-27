---
id: "tpl:consumer:tour-30day-refund"
title: "《旅游法》第 35 条「30 日内旅行社先行垫付退货」正式书面通知函"
level: "negotiate"
scenarioIds:
  - "scenario:consumer:tour-shopping-hotel-fraud"
extraFields:
  - key: "touristName"
    label: "旅游者姓名（留空手写）"
    optional: true
  - key: "agencyName"
    label: "签约组团旅行社工商全称"
    optional: true
  - key: "tourEndDate"
    label: "旅游行程结束日期"
    hint: "务必在行程结束后 30 日内送达本函！"
    optional: true
  - key: "itemDesc"
    label: "涉事购物商品名称及购物门店"
    optional: true
deliveryTips:
  - "【生死时效！】务必在旅游行程结束后 30 日内，通过微信发送给旅行社客服/签署人，同时用 EMS 邮政特快专递寄往旅行社营业执照注册地址并在快递面单注明「依据旅游法第35条要求办理退货及先行垫付通知函」！"
---
# 关于依据《旅游法》第三十五条要求办理退货并先行垫付货款的正式通知函

致 **{{agencyName | blank}}**：

本人 **{{touristName | blank}}** 参加贵司组织的旅游团队（行程结束日期：{{tourEndDate | blank}}）。在行程期间，贵司及地接导游存在违规安排指定购物场所/诱导消费等违反《中华人民共和国旅游法》第三十五条规定的情形，致使本人购入 **{{itemDesc | blank}}**，实付货款人民币 **{{answers.paidAmount}} 元**。

现正式提请贵司注意《中华人民共和国旅游法》第三十五条第三款之明确法律规定：
> **「发生违反前两款规定情形的，旅游者有权在旅游行程结束后三十日内，要求旅行社为其办理退货并先行垫付退货货款，或者退还另行付费旅游项目的费用。」**

目前距离本次旅游行程结束尚未届满三十日，所购商品及包装凭证完好。本人现依法正式要求贵司：
1. 自收到本通知函起 **5 个工作日内**，指定收货方式为本人办理上述商品退货手续；
2. 依法**先行垫付**并原路退还本人全部购物货款人民币 **{{answers.paidAmount}} 元**（切勿以「联系购物店核实」为由推诿拖过 30 日法定期限）。

如贵司逾期拒不履行法定垫付退货义务，本人将立即携带旅游合同、购物凭证、现场录音及本函送达回执，向 **12345 政务热线（指名转文旅局综合执法支队）** 及 **12315** 实名举报贵司涉嫌不合理低价游与违规指定购物，并依法向人民法院提起诉讼！

通知人：{{touristName | blank}}  
日期：{{today}}
