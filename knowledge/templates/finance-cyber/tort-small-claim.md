---
id: "tpl:finance-cyber:tort-small-claim"
title: "民事起诉状（名誉权 / 隐私权 / 肖像权与个人信息侵权纠纷）"
level: "legal"
scenarioIds:
  - "scenario:finance-cyber:online-insult-harassment"
  - "scenario:finance-cyber:online-defamation-ai-portrait"
  - "scenario:finance-cyber:cyberbullying-doxxing"
  - "scenario:finance-cyber:debt-collection-abuse"
extraFields:
  - key: "plaintiffName"
    label: "原告姓名（留空手写）"
    optional: true
  - key: "idCard"
    label: "原告身份证号（留空手写）"
    optional: true
  - key: "phone"
    label: "原告联系电话"
    optional: true
  - key: "defendantName"
    label: "被告名称（侵权人/网络平台运营方/持牌放贷机构及委外催收公司全称）"
    hint: "网暴开盒暂不知侵权人真名时，可先以网络平台运营公司为被告起诉申请披露实名注册信息后再追加真身"
    optional: true
  - key: "creditCode"
    label: "被告统一社会信用代码（自然人可留空）"
    optional: true
  - key: "tortSummary"
    label: "侵权核心事实简述（如：在某平台发帖造谣/开盒隐私，或某日多次向亲友发骚扰短信）"
    optional: true
  - key: "courtName"
    label: "管辖人民法院（原告住所地、侵权行为地法院或北京/杭州/广州互联网法院）"
    optional: true
deliveryTips:
  - "网络侵权与信息网络人格权纠纷，可通过微信「人民法院在线服务」或北京/杭州/广州互联网法院小程序全流程手机提交立案。"
  - "起诉前务必使用「权利卫士」「公证云」或官方可信区块链录屏工具固定侵权页面、账号 UID、来电短信及传播数据，防止对方删帖跑路！"
---
# 民事起诉状（人格权与个人信息侵权纠纷）

**原告**：{{plaintiffName | blank}}，身份证号：{{idCard | blank}}，联系电话：{{phone | blank}}  
**被告**：{{defendantName | blank}}（统一社会信用代码：{{creditCode | blank}}）

## 诉讼请求

依据{{citedArticles}}之规定，原告请求贵院依法判令：

1. 判令被告立即停止侵害原告名誉权、隐私权、肖像权及个人信息权益的违法侵权行为（包括立即删除全部侵权帖文/链接、停止向原告及亲友同事拨打骚扰恐吓电话及发送侵权短信，并依法披露涉案匿名侵权账号之实名注册与身份信息）；
2. 判令被告以书面或涉案原网络平台置顶公开方式向原告赔礼道歉、消除影响、恢复名誉；
3. 判令被告依法向原告赔偿维权合理开支、直接经济损失及精神损害抚慰金：
{{calcSummary}}
4. 本案全部诉讼费用由被告承担。

## 事实与理由

近期，被告实施了严重侵害原告人格尊严、隐私安宁与个人信息安全的违法行为：{{tortSummary | blank}}。

上述违法行为未经原告任何合法授权同意，公然泄露原告隐私信息、捏造传播不实贬损言论、未经许可使用/伪造原告肖像，或通过高频骚扰、爆通讯录、发送恐吓虚假司法文书等方式严重侵扰原告及亲友正常生活安宁，给原告造成了严重的名誉贬损、工作困扰与精神痛苦。经原告依法通知/投诉要求停止侵害后，被告仍拒不彻底纠正。

依据{{citedArticles}}之明确规定，自然人的名誉权、肖像权、隐私权、私人生活安宁及个人信息受法律严格保护，任何组织或者个人不得侵害。为维护原告合法权益，特依法向贵院提起诉讼，恳请贵院依法支持原告的全部诉讼请求！

此致

**{{courtName | blank}}** 人民法院

具状人（签字）：________________  
日期：{{today}}

---

## 附：证据清单（按你当前勾选自动生成）

{{evidenceTable}}
