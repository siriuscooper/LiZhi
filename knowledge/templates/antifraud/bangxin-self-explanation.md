---
id: "tpl:antifraud:bangxin-self-explanation"
title: "疑似误入高薪兼职过账/两卡风险主动情况说明及上线线索清单"
level: "legal"
scenarioIds:
  - "scenario:antifraud:bangxin-redline"
extraFields:
  - key: "declarantName"
    label: "说明人姓名（留空手写）"
    optional: true
  - key: "declarantPhone"
    label: "联系电话（留空手写）"
    optional: true
  - key: "cardInfo"
    label: "涉事本人银行卡号 / 手机卡号及挂失时间"
    optional: true
  - key: "recruiterInfo"
    label: "招聘方/上线微信号、手机号、群名称及联系经过"
    optional: true
  - key: "commissionInfo"
    label: "已收受所谓「佣金/好处费」金额（无则写 0 元，准备全额退缴）"
    optional: true
deliveryTips:
  - "【绝不删聊天记录、绝不继续转第二笔！】如已不慎借卡或帮转过资金，务必先挂失卡片止损，完整保存受招聘广告蒙蔽的全部聊天截图和流水，携本清单主动前往当地派出所如实说明；如流经金额较大或已接警方传唤，请第一时间咨询专业执业刑事辩护律师！"
---
# 关于疑似误入涉诈兼职过账/两卡风险的主动情况说明暨线索清单

**说明人**：{{declarantName | blank}}　　**联系电话**：{{declarantPhone | blank}}  
**提交日期**：{{today}}

## 一、基本事实与主动止损说明

1. **受蒙蔽经过**：本人于近期接触到自称「{{recruiterInfo | blank}}」发布的所谓高薪兼职/代收货款/代购/贷款刷流水信息，在缺乏法律认知和被合法名义误导的情况下，涉事账户（{{cardInfo | blank}}）{{#if answers.involvedFlow}}累计流经陌生人资金约人民币 **{{answers.involvedFlow}} 元**{{/if}}{{#if !answers.involvedFlow}}暂未产生陌生资金流经（或按银行流水核对：人民币 **________ 元**）{{/if}}，收取所谓报酬/佣金：**{{commissionInfo | blank}}**。
2. **第一时间主动停止**：本人学习反诈普法后高度警觉该资金极可能系电信网络诈骗赃款，已于发现异常第一时间**全面停止一切操作、办理涉事卡片挂失并切断与上线联系**，且未删除任何聊天记录、招聘广告及交易流水。
3. **退赃与配合态度**：本人深刻认识到《中华人民共和国反电信网络诈骗法》第三十一条、第三十八条及《刑法》第二百八十七条之二关于严禁出租出借「两卡」及帮助信息网络犯罪的严肃法律红线，现主动向公安机关如实陈述全部经过、完整上交全部上线线索，并自愿全额退缴全部不当所得，全力配合公安机关依法核查与打击上游电诈团伙，恳请公安机关查明本人受蒙蔽情节并依法从宽处理。

## 二、提供给公安机关的上线线索与原始证据目录

{{evidenceTable}}

说明人（签字按手印）：________________  
日期：{{today}}
