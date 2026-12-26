---
id: "tpl:insurance:dividend-refund-12378"
title: "银行 / 代理人分红险销售误导「调取双录与 12378 投诉书」"
level: "complaint"
scenarioIds: ["scenario:insurance:misselling-dividend-refund"]
extraFields:
  - key: "insuredName"
    label: "投保人姓名（留空手写）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "insurerName"
    label: "承保保险公司全称"
    optional: true
  - key: "bankBranch"
    label: "代销银行网点名称或代理人姓名/工号"
    optional: true
  - key: "policyNo"
    label: "保单号"
    optional: true
deliveryTips:
  - "请通过 12378 官方免费渠道投诉，切勿轻信任何收取高额手续费的「代理退保黑产」！如还在 15 天犹豫期内，直接致电保司即可无损全退。"
---
# 关于银保/代理人销售误导申请调取双录及全额退保的投诉书（12378）

**投保人**：{{insuredName | blank}}，联系电话：{{phone | blank}}  
**被投诉保险公司**：{{insurerName | blank}}  
**涉事代销网点 / 销售人员**：{{bankBranch | blank}}  
**涉事保单号**：{{policyNo | blank}}  
**累计已交保费**：人民币 **{{answers.paidPremium}} 元**

## 销售误导事实与法律依据

涉事销售人员在向投保人推销上述长期分红/万能保险产品过程中，存在严重的违规销售误导行为：将保险产品包装成「高息定期存款/保本理财」、刻意隐瞒红利分配不确定性及中途退保仅能按极低现金价值退还的重大本金亏损风险（或存在未规范履行双录、非本人亲笔签名、教唆电话回访一律答「是」等重大违规）。

上述行为明显违反《中华人民共和国保险法》第十七条、第一百一十六条（欺骗投保人、隐瞒与保险合同有关的重要情况）及《中华人民共和国民法典》第一百四十八条之规定。

## 明确诉求

1. 正式申请调取投保当天的**完整「双录」（同步录音录像）资料、电子/纸质投保单签名页原件及电话回访完整录音**；
2. 恳请金融监管部门（12378）对涉事保险公司及代销网点的「存款化包装」销售误导行为立案核查，并督促保险公司依法与本人协商**解除合同并全额退还已交保费人民币 {{answers.paidPremium}} 元**！

投保人：{{insuredName | blank}}  
日期：{{today}}

---

## 附：已固定证据清单

{{evidenceTable}}
