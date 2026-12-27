---
id: "tpl:finance-cyber:private-loan-lawsuit"
title: "民事起诉状（民间借贷追讨 · 微信转账无借条通用线上立案版）"
level: "legal"
scenarioIds:
  - "scenario:finance-cyber:private-loan-recovery"
extraFields:
  - key: "lenderName"
    label: "原告（出借人）姓名（留空手写）"
    optional: true
  - key: "lenderIdCard"
    label: "原告身份证号（留空手写）"
    optional: true
  - key: "lenderPhone"
    label: "原告联系电话"
    optional: true
  - key: "borrowerName"
    label: "被告（借款人）姓名"
    optional: true
  - key: "borrowerIdCard"
    label: "被告身份证号（如暂缺可填手机号并申请调取）"
    optional: true
  - key: "borrowerPhone"
    label: "被告联系电话"
    optional: true
  - key: "loanDate"
    label: "款项实际转出日期"
    optional: true
  - key: "courtName"
    label: "管辖法院（原告住所地基层人民法院即可！）"
    hint: "接收货币一方（出借人）住所地法院对民间借贷拥有法定管辖权，不用专门跑去外地起诉！"
    optional: true
deliveryTips:
  - "打开微信「人民法院在线服务」小程序 -> 我要立案 -> 民事一审 -> 上传本起诉状、双方身份信息、加盖财付通公章的《微信支付转账电子凭证》及聊天追认截图即可全程线上立案！"
---
# 民事起诉状

**原告**：{{lenderName | blank}}，身份证号：{{lenderIdCard | blank}}，联系电话：{{lenderPhone | blank}}  
**被告**：{{borrowerName | blank}}，身份证号：{{borrowerIdCard | blank}}，联系电话：{{borrowerPhone | blank}}

## 诉讼请求

1. 判令被告立即向原告偿还借款本金人民币 **{{answers.loanPrincipal}} 元** 及依法计算的合法利息/逾期资金占用利息：
{{calcSummary}}
2. 判令本案诉讼费、财产保全费等全部费用由被告承担。

## 事实与理由

{{loanDate | blank}}，被告因资金周转需要向原告提出借款请求，原告出于信任通过转账方式向被告实际交付了借款本金人民币 **{{answers.loanPrincipal}} 元**。借款到期后，原告多次向被告催讨，被告至今拖欠未还（已逾期约 **{{answers.overdueMonths}} 个月**）。

依据《中华人民共和国民法典》第六百七十九条、第六百八十条及《最高人民法院关于审理民间借贷案件适用法律若干问题的规定》第十六条、第二十五条之规定，原被告之间民间借贷法律关系合法有效，被告拖欠不还已构成严重违约。依据《民事诉讼法》及最高法关于合同履行地（接收货币一方所在地）之管辖规定，贵院对本案享有法定管辖权。

现原告依法提起诉讼，恳请贵院查明事实，判如所请！

此致

**{{courtName | blank}}** 人民法院

具状人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
