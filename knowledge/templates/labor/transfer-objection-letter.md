---
id: "tpl:labor:transfer-objection-letter"
title: "关于拒绝单方恶意调岗降薪 / 异地外派的书面异议函"
level: "negotiate"
scenarioIds: ["scenario:labor:malicious-transfer-paycut"]
extraFields:
  - key: "applicantName"
    label: "员工姓名（留空手写）"
    optional: true
  - key: "companyName"
    label: "用人单位工商全称"
    optional: true
  - key: "originalPost"
    label: "原劳动合同约定的岗位与工作地点"
    optional: true
  - key: "noticeDate"
    label: "收到公司调岗/外派通知日期（如 2026年12月25日）"
    optional: true
deliveryTips:
  - "立刻通过工作邮箱发给直属领导与 HR（抄送自己私人邮箱备份），同时微信文字发一份并截图，必要时同步寄 EMS！"
  - "发完本函后，务必继续每天按时到**原工作地点、原岗位**打卡上班留痕，绝不给公司反咬旷工的任何机会！"
---
# 关于拒绝单方变更工作岗位/工作地点/薪资的书面异议函

致 **{{companyName | blank}}** 人力资源部 / 负责人：

本人 **{{applicantName | blank}}**（原合同约定岗位及工作地点：**{{originalPost | blank}}**），于 **{{noticeDate | blank}}** 收到贵司单方发出的调岗/降薪/异地外派通知。

依据《中华人民共和国劳动合同法》第三十五条之规定：**用人单位与劳动者协商一致，可以变更劳动合同约定的内容。变更劳动合同，应当采用书面形式。**

本次贵司单方作出的调整未经本人协商同意，存在岗位跨度不合理/大幅降薪/跨城变更导致生活极大不便等明显损害劳动者合法权益的情形。现本人正式书面提出如下异议：
1. 本人**不认可、不同意**贵司本次单方调岗、降薪或异地外派决定；
2. 本人完全愿意继续履行原劳动合同，并将继续严格遵守考勤制度在**原工作地点、原岗位**正常出勤履职，绝不存在任何旷工或不服从合理工作安排之情形；
3. 恳请贵司依法收回上述不合理单方通知，按原合同约定正常提供劳动条件并足额发放劳动报酬（原月均工资约人民币 **{{answers.monthlySalary}} 元**）。若贵司单方克扣工资、撤回办公权限或借此违法解除劳动合同，本人将依法通过劳动监察与劳动仲裁维护合法权益！

发函人：{{applicantName | blank}}  
日期：{{today}}
