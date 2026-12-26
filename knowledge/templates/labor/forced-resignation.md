---
id: "tpl:labor:forced-resignation"
title: "被迫解除劳动关系通知书（EMS 邮寄专用版）"
level: "legal"
scenarioIds:
  - "scenario:labor:unpaid-wages"
  - "scenario:labor:malicious-transfer-paycut"
  - "scenario:labor:social-security-violation"
extraFields:
  - key: "applicantName"
    label: "劳动者姓名（留空可打印后手签）"
    optional: true
  - key: "idCard"
    label: "身份证号（留空可手写）"
    optional: true
  - key: "companyName"
    label: "用人单位工商全称"
    hint: "必须与营业执照完全一致"
    optional: true
  - key: "startDate"
    label: "入职日期（如 2025年03月01日）"
    optional: true
  - key: "jobTitle"
    label: "担任岗位"
    optional: true
deliveryTips:
  - "【极其重要】必须使用中国邮政 EMS 寄往公司营业执照上的「注册地址」（如实际办公地不同可各寄一份），并在快递面单「内件品名」栏清楚写明：《被迫解除劳动关系通知书》。"
  - "寄出前将通知书原件与快递面单放在一起拍照/录视频留证；保存好 EMS 底单及物流签收截图。"
  - "同步可通过工作邮箱/微信将本通知书拍照发给公司法定代表人或 HR，双重送达！"
---
# 被迫解除劳动关系通知书

**致：{{companyName | blank}}**

本人 **{{applicantName | blank}}**（身份证号：{{idCard | blank}}），于 **{{startDate | blank}}** 入职贵司，担任 **{{jobTitle | blank}}** 岗位，至今已工作 **{{answers.monthsWorked}} 个月**。

在职期间，贵司存在以下严重侵害本人合法权益的违法情形（具体以实际发生为准）：
{{#if answers.unpaidAmount}}
- 未及时足额支付劳动报酬（累计拖欠工资约人民币 **{{answers.unpaidAmount}} 元**）；
{{/if}}
{{#if answers.noSocialSecurity}}
- 未依法为本人缴纳社会保险费；
{{/if}}
{{#if !answers.hasWrittenContract}}
- 自用工之日起超过一个月未与本人订立书面劳动合同。
{{/if}}

现本人依据《中华人民共和国劳动合同法》第三十八条、第四十六条、第四十七条及第八十二条之规定，**正式通知贵司：自本通知书送达贵司之日起，本人被迫解除与贵司之间的劳动关系。**

请贵司在收到本通知书后，依法立即履行以下义务：
1. 足额结清全部拖欠及未发劳动报酬；
2. 依法支付解除劳动合同经济补偿（N）及其他法定赔偿/差额款项：

{{calcSummary}}

3. 依法为本人办理档案、社会保险关系转移手续，并出具《解除劳动合同证明》。

特此书面通知！

通知人（签字并按手印）：________________  
日期：{{today}}
