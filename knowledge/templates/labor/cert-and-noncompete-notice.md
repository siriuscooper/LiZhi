---
id: "tpl:labor:cert-and-noncompete-notice"
title: "关于限期依法出具离职证明 / 明确竞业限制及解除通知函"
level: "negotiate"
scenarioIds: ["scenario:labor:resignation-cert-and-noncompete"]
extraFields:
  - key: "applicantName"
    label: "你的姓名（留空手写）"
    optional: true
  - key: "companyName"
    label: "原用人单位工商全称"
    optional: true
  - key: "leaveDate"
    label: "离职日期（如 2026年12月20日）"
    optional: true
  - key: "jobTitle"
    label: "原任岗位"
    optional: true
deliveryTips:
  - "建议同时通过工作邮箱/微信发送 + 中国邮政 EMS 寄往公司注册地（面单内件品名写明函件名称），确保法律送达留痕！"
---
# 关于限期依法出具离职证明 / 明确竞业限制事宜的书面通知函

致 **{{companyName | blank}}** 人力资源部 / 负责人：

本人 **{{applicantName | blank}}**（原任岗位：{{jobTitle | blank}}）已于 **{{leaveDate | blank}}** 与贵司解除/终止劳动关系。现依据《中华人民共和国劳动合同法》第二十四条、第五十条及相关司法解释之规定，向贵司正式发函如下：

**一、关于依法出具离职证明及办理社保档案转移**  
请贵司于收到本函之日起 **3 个工作日内**，依法向本人出具符合法定格式（仅载明合同期限、解除日期、工作岗位及工作年限，不含任何负面评价）的《解除/终止劳动合同证明》，并在法定期限内办结社保停保及档案转移手续。如因贵司逾期拒开导致本人丧失新单位录用机会或产生工资损失，本人将依法全额追偿！

**二、关于竞业限制事宜的明确通知（如涉及）**  
本人系普通岗位员工，不属核心涉密人员；若贵司无意启动竞业限制，请书面出具《竞业限制解除通知书》。若贵司已启动竞业限制但累计三个月未依法按月支付经济补偿金，本人现正式通知解除双方之间的《竞业限制协议》，并保留追讨已履行期间经济补偿金的权利（参考法定月补偿标准测算如下）：

{{calcSummary}}

如逾期未获依法处理，本人将立即向 12333 劳动保障监察部门投诉并依法申请劳动仲裁。

发函人：{{applicantName | blank}}  
日期：{{today}}
