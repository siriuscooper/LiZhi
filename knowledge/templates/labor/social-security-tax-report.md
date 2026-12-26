---
id: "tpl:labor:social-security-tax-report"
title: "社保少缴（税务局稽查）/ 住房公积金补缴实名举报申请书"
level: "complaint"
scenarioIds:
  - "scenario:labor:social-security-violation"
  - "scenario:labor:fake-contractor-outsourcing"
extraFields:
  - key: "applicantName"
    label: "投诉人姓名（留空手写）"
    optional: true
  - key: "idCard"
    label: "身份证号（留空手写）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "companyName"
    label: "被举报公司工商注册全称"
    hint: "必须与营业执照、个税 App 扣缴义务人全称完全一致"
    optional: true
  - key: "creditCode"
    label: "统一社会信用代码"
    optional: true
  - key: "workPeriod"
    label: "在职起止时间（如 2024年01月至2026年12月）"
    optional: true
deliveryTips:
  - "【精准分流提交】社保未缴/按最低基数少缴 → 提交至公司注册地「国家税务总局 XX 税务局社保非税部门 / 社保稽核中心」；公积金未缴/少缴 → 提交至当地「住房公积金管理中心」投诉窗口！"
  - "必备附件：劳动合同复印件、带红章银行工资流水、个税 App 收入明细截图、社保/公积金缴存明细。"
---
# 关于用人单位未依法按实际工资基数缴纳社保 / 住房公积金的实名投诉追缴书

**投诉人**：{{applicantName | blank}}，身份证号：{{idCard | blank}}，联系电话：{{phone | blank}}  
**被投诉单位**：{{companyName | blank}}  
**统一社会信用代码**：{{creditCode | blank}}  
**在职工作期间**：{{workPeriod | blank}}（累计约 **{{answers.monthsWorked}} 个月**）

## 违法欠缴 / 少缴事实与测算

本人在上述期间系被投诉单位在职员工，实际税前月平均工资约为人民币 **{{answers.monthlySalary}} 元**。然被投诉单位严重违反《中华人民共和国社会保险法》及国务院《住房公积金管理条例》之强制性规定，长期存在未依法办理参保登记、逼签无效《自愿放弃社保声明》、按最低基数虚假申报社保基数或拒不为职工缴存住房公积金等违法行为：

{{calcSummary}}

## 明确投诉与追缴诉求

1. 恳请主管税务机关 / 社保稽核部门依法核查被投诉单位的工资发放台账与个税申报数据，责令其依法为本人足额补缴在职期间欠缴及少缴的全部社会保险费差额；
2. 恳请当地住房公积金管理中心依法立案核查，责令被投诉单位依法为本人补缴在职期间全部应缴未缴的住房公积金（直接划入本人个人公积金账户）！

本人已备齐劳动合同、银行实发工资流水、个税 App 申报截图及社保/公积金明细，随时可现场提交配合稽查！

投诉人（签字）：________________  
日期：{{today}}

---

## 附：已准备证据清单

{{evidenceTable}}
