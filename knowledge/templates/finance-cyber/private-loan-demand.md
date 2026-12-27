---
id: "tpl:finance-cyber:private-loan-demand"
title: "民间借贷（无借条/逾期借款）正式书面还款催告函"
level: "negotiate"
scenarioIds:
  - "scenario:finance-cyber:private-loan-recovery"
extraFields:
  - key: "lenderName"
    label: "出借人姓名（留空手写）"
    optional: true
  - key: "borrowerName"
    label: "借款人真实姓名"
    optional: true
  - key: "loanDate"
    label: "借款交付日期及转账方式（如微信/银行转账）"
    optional: true
deliveryTips:
  - "通过微信发送给借款人并完整截图（同时可短信/EMS 寄送一份），既能依法中断 3 年诉讼时效，也能给对方最后和平还款期限！"
---
# 关于限期归还个人借款的正式催告函

致 **{{borrowerName | blank}}**：

本人 **{{lenderName | blank}}** 于 {{loanDate | blank}} 向你实际交付个人借款，截至目前你尚欠借款本金人民币 **{{answers.loanPrincipal}} 元**（已逾期约 **{{answers.overdueMonths}} 个月**），经多次友善沟通至今仍未归还。

依据《中华人民共和国民法典》第六百七十九条、第六百八十条及《最高人民法院关于审理民间借贷案件适用法律若干问题的规定》第十六条、第二十五条之规定，自然人之间的借款合同自款项实际交付时依法成立。本人已完整保存加盖公章的转账电子凭证及确认借款事实的聊天/录音等证据。

现正式书面催告你于收到本函之日起 **5 日内**，向本人结清下述法定应还款项：
{{calcSummary}}

如逾期仍拒不偿还或继续回避失联，本人将依法向人民法院提起民间借贷民事诉讼，并同步申请财产保全依法查封冻结你名下银行卡、微信支付及支付宝余额；生效判决仍不履行的，将依法申请强制执行并按日万分之 1.75 加收迟延履行债务利息及采取限制高消费等措施。望慎重对待，及时联系处理！

出借人：{{lenderName | blank}}  
日期：{{today}}
