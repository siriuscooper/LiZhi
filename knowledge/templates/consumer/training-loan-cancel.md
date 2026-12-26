---
id: "tpl:consumer:training-loan-cancel"
title: "「培训贷 / 先学后付」因欺诈撤销合同解约通知函及 12315/12378 投诉稿"
level: "complaint"
scenarioIds: ["scenario:consumer:training-loan-trap"]
extraFields:
  - key: "studentName"
    label: "学员姓名（留空手写）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "orgFullName"
    label: "涉事培训机构工商注册全称"
    hint: "看电子合同盖章名称，用于精准填写全国 12315 注册地"
    optional: true
  - key: "financePlatform"
    label: "关联分期平台 / 放款机构名称（如：诚学信付 / XX 消金）"
    optional: true
  - key: "contractNo"
    label: "电子培训合同/分期单号"
    optional: true
deliveryTips:
  - "先发给机构售后与分期平台客服留痕，同步直接复制到微信「全国 12315」小程序（选培训机构注册地提交投诉+举报）和「黑猫投诉」；若涉持牌银行/消金贷款，同步拨打 12378！"
---
# 关于因虚假宣传欺诈依法撤销培训及「先学后付/培训贷」分期协议的通知函 / 投诉书

**学员 / 投诉人**：{{studentName | blank}}，联系电话：{{phone | blank}}  
**涉事培训机构**：{{orgFullName | blank}}  
**关联分期平台**：{{financePlatform | blank}}（合同/单号：{{contractNo | blank}}）  
**涉及分期总金额**：人民币 **{{answers.paidAmount}} 元**

## 欺诈诱导事实与法律依据

被投诉培训机构招生人员在微信推销中，以「0 元入学」「0 基础边学边接单兼职赚钱」「随时可退」等严重失实的虚假宣传话术，诱导本人在违背真实意思表示的情况下签署了总价人民币 **{{answers.paidAmount}} 元** 的培训及关联分期付款协议。实际课程内容粗制滥造且毫无所承诺的接单变现渠道，本人提出退学消单时，机构竟援引霸王格式条款索要高额违约金及虚高课时费，并以「上征信/催收」恐吓施压！

依据《中华人民共和国民法典》第一百四十八条（受欺诈方有权撤销合同）及《中华人民共和国消费者权益保护法》第二十六条（霸王格式条款无效）、第五十三条、第五十五条之规定，该培训协议及关联分期安排依法应予撤销解除！

## 明确诉求

1. 正式通知撤销并解除上述培训合同及关联分期付款合约，要求涉事机构于 **48 小时内** 无条件办理退学消单、关闭后续全部自动代扣，并原路退还已扣费用（绝不接受任何霸王高额违约金）；
2. 恳请市场监管部门（12315）依法核查涉事机构虚假宣传诱导签「培训贷 / 先学后付」的违法行为，并请金融监管部门（12378，如涉持牌消金）核查违规放贷及催收行为！

本人已保存全部招生诱导聊天记录、语音、电子合同与账单截图，随时配合核查。

投诉人：{{studentName | blank}}  
日期：{{today}}
