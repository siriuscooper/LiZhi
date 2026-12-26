---
id: "tpl:digital:12300-telecom"
title: "工信部 12300 电信用户申诉书（改保号套餐 / 携号转网 / 静默扣费）"
level: "complaint"
scenarioIds: ["scenario:digital:telecom-portability"]
extraFields:
  - key: "userName"
    label: "机主姓名（留空手写）"
    optional: true
  - key: "mobileNumber"
    label: "涉事手机号码"
    optional: true
  - key: "carrierName"
    label: "涉事运营商（如：中国移动/中国联通/中国电信 XX 分公司）"
    optional: true
  - key: "firstComplainTime"
    label: "此前向运营商 10086/10010/10000 投诉的日期与客服工号"
    hint: "12300 申诉前置必填：先打运营商官方客服投诉未解决再提交！"
    optional: true
deliveryTips:
  - "微信搜索「工信部 12300」小程序，直接把下面正文粘贴进申诉内容栏，并上传话费账单或合约截图，通常 2~3 天省级运营商专员就会主动回电办妥！"
---
# 电信用户正式申诉书（工信部 12300 适用）

**申诉人（机主）**：{{userName | blank}}，涉事号码：**{{mobileNumber | blank}}**  
**被申诉企业**：{{carrierName | blank}}  
**前期向企业投诉时间与工号**：{{firstComplainTime | blank}}（企业未予妥善解决）

## 申诉事实与违规要点

本人系被申诉运营商的合法实名老用户。前期本人已致电官方客服提出合理诉求，然被申诉企业存在以下明确侵害电信用户合法权益的违规行为（具体以勾选/实际发生为准）：
1. 违反《消费者权益保护法》第九条自主选择权及工信部资费监管规定，以「仅限新用户 / 系统已下架」等理由拒绝本人更改当地在售的 8 元 / 5 元低价保号套餐；
2. 违反工信部《携号转网服务管理规定》，以未经本人明确二次确认告知的「赠送流量/隐藏合约」或畸高违约金阻挠本人正常办理携号转网；
3. 未经本人明确二次确认即静默开通收费增值业务包并持续扣除话费（涉及争议金额约人民币 **{{answers.overchargedAmount}} 元**）。

## 明确申诉诉求

1. 恳请工信部电信用户申诉受理中心依法督办被申诉企业，立即为本人涉事号码免费办结 8 元 / 5 元低价保号套餐变更（或无条件免费解除隐藏合约、下发携号转网授权码）；
2. 若存在未经二次确认的静默扣费，请责令被申诉企业出具本人明确订购凭证，无法举证的请立即全额退还已扣除的全部费用人民币 **{{answers.overchargedAmount}} 元**！

本人已保存官方客服通话录音及 App 账单/合约截图，随时配合核查。

申诉人：{{userName | blank}}  
日期：{{today}}
