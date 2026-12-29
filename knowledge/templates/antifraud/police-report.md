---
id: "tpl:antifraud:police-report"
title: "电信网络诈骗报案暨黄金 30 分钟紧急止付核心信息清单"
level: "legal"
scenarioIds:
  - "scenario:antifraud:elder-family-rescue"
  - "scenario:antifraud:brushing-gold"
  - "scenario:antifraud:screen-share"
  - "scenario:antifraud:ai-impersonation"
  - "scenario:antifraud:fake-loan-campus"
  - "scenario:antifraud:game-skin-scam"
  - "scenario:antifraud:secondary-recovery-scam"
extraFields:
  - key: "victimName"
    label: "报案人姓名（留空手写）"
    optional: true
  - key: "victimPhone"
    label: "报案人联系电话（留空手写）"
    optional: true
  - key: "payerAccount"
    label: "本人转出银行卡号 / 支付宝或微信账号"
    optional: true
  - key: "scammerAccount"
    label: "【最关键】骗子收款银行卡号、户名及开户行（或网约车/快递单号）"
    hint: "这是民警录入国家反诈止付平台最急需的信息，请优先填准！"
    optional: true
  - key: "transferTime"
    label: "精确转账时间（如 2026年X月X日 14:23）"
    optional: true
  - key: "scamChannel"
    label: "涉诈来电号码、社交账号 ID、假 App 名称或钓鱼网址"
    optional: true
deliveryTips:
  - "【分秒必争！】请先立刻拨打 110（紧急止付）/ 96110（反诈专线）口头报出「骗子收款账号 + 精确金额 + 精确转账时间」启动紧急止付，同时携带本清单、身份证及原始手机（切勿删聊天记录和假 App！）火速前往最近派出所正式报案并领取《受案回执》！"
  - "【银行挂失电话】若曾开屏幕共享或泄露验证码，同步拨打发卡行 24 小时挂失：工行 95588 / 农行 95599 / 中行 95566 / 建行 95533 / 交行 95559 / 邮储 95580 / 招行 95555 / 平安 95511 / 微信支付 95017 / 支付宝 95188。"
  - "【黄金/现金在途拦截电话】一边打 110 一边立刻拨打：顺丰 95338 / 京东物流 950616 / 中通 95311 / 圆通 95554 / 申通 95543 / 韵达 95546 / 邮政 EMS 11183 / 滴滴 957659 / 高德打车 400-880-2252 / 货拉拉 95036，请司机原地停车配合民警拦截！"
---
# 电信网络诈骗报案暨涉案资金紧急止付信息清单

**报案人**：{{victimName | blank}}　　**联系电话**：{{victimPhone | blank}}  
**报案日期**：{{today}}  
**累计涉案损失金额**：{{#if answers.lostAmount}}人民币 **{{answers.lostAmount}} 元**{{/if}}{{#if !answers.lostAmount}}人民币 **________ 元**（如已转账请按银行电子回单逐笔填写，未转账填 0）{{/if}}

---

## 一、紧急止付最核心资金信息（请民警优先录入反诈平台！）

| 核查项目 | 详细记录（请对照银行电子回单逐字核对） |
| :--- | :--- |
| **本人转出账号** | {{payerAccount | blank}} |
| **骗子收款账号 / 户名（或在途单号）** | {{scammerAccount | blank}} |
| **精确转账/交付时间** | {{transferTime | blank}} |
| **涉案总金额** | {{#if answers.lostAmount}}人民币 **{{answers.lostAmount}} 元**{{/if}}{{#if !answers.lostAmount}}人民币 **________ 元**{{/if}} |
| **涉诈来电/社交号/假 App 或网址** | {{scamChannel | blank}} |

---

## 二、被骗经过简明陈述

本人于上述时间遭遇电信网络诈骗，在被欺骗误导下将上述资金转入涉诈账户（或交付实物黄金/现金）。

依据《中华人民共和国反电信网络诈骗法》第二十条及《中华人民共和国刑法》第二百六十六条，本人现正式向公安机关报案，恳请：
1. 立即对上述涉诈一级及关联收款账户启动**紧急止付、快速冻结**措施；
2. 依法刑事立案侦查涉诈团伙，并向本人出具《受案回执》；
3. 后续对依法冻结追回的涉案资金按国家法定程序免费原路返还。

---

## 三、随附原始证据目录（手机原始数据未删除）

{{evidenceTable}}

报案人（签字按手印）：________________  
日期：{{today}}
