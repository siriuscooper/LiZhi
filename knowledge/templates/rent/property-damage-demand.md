---
id: "tpl:rent:property-damage-demand"
title: "公共场所财物损毁赔偿协商与书面催告函（亦可用于派出所/人民调解）"
level: "negotiate"
scenarioIds:
  - "scenario:rent:public-property-damage"
extraFields:
  - key: "victimName"
    label: "受害人姓名（留空手写）"
    optional: true
  - key: "respondentName"
    label: "对方姓名（如侵权人为未成年人，填写其监护人姓名）"
    optional: true
  - key: "incidentDate"
    label: "事发具体日期与时间（如 2026年X月X日 15时）"
    optional: true
  - key: "incidentPlace"
    label: "事发公共场所名称及详细地址"
    optional: true
  - key: "itemDesc"
    label: "受损财物品牌型号、购入时间及损坏情况"
    optional: true
  - key: "serviceCenter"
    label: "品牌官方授权售后检测门店名称"
    optional: true
deliveryTips:
  - "通过微信发送给对方（或其监护人）并截图留痕，同步附上购机发票与官方售后检测报价单照片。"
  - "若走派出所或人民调解委员会调解，可直接打印两份带至现场作为书面诉求清单。"
---
# 关于公共场所个人财物损毁赔偿事宜的书面协商与催告函

致 **{{respondentName | blank}}**：

**{{incidentDate | blank}}**，本人在 **{{incidentPlace | blank}}** 正常使用个人财物（**{{itemDesc | blank}}**，原购入价 ¥{{answers.purchasePrice}}，已使用约 {{answers.usedMonths}} 个月）期间，因贵方（或贵方监护的未成年人）的过错行为导致该物品当场严重受损。上述事实已有事发现场记录、监控线索及沟通记录在案可查。

事发后，本人已将该受损物品送至品牌官方授权售后（**{{serviceCenter | blank}}**）进行专业检测，官方出具的维修报价为 **¥{{answers.officialRepairQuote}}**（另产生必要数据恢复/交通/替代支出等直接费用 **¥{{answers.extraExpense}}**）。因涉案物品系精密电子/贵重设备，交由非官方授权的第三方维修店私自拆修将直接导致丧失原厂质保并留下隐性故障隐患，本人依法无法接受非官方维修方案。

依据《中华人民共和国民法典》第一千一百六十五条、第一千一百八十四条及第一千一百八十八条之规定，行为人因过错侵害他人财产权益的应当承担侵权赔偿责任，未成年人造成他人损害的依法由监护人承担侵权责任，财产损失按照损失发生时的市场价格或者其他合理方式计算。现结合官方检测报价与参考现值，列明赔偿协商参考明细如下：

{{calcSummary}}

本着理性高效化解纠纷的诚意，请贵方自收到本函之日起 **3 日内** 与本人就官方售后维修及合理损失赔付方案达成书面协议（或共同配合派出所/人民调解委员会完成调解）。如逾期仍拒不配合或一再拖延，本人将依法持报警记录、监控线索、购机发票及官方检测报价单向有管辖权的人民法院提起民事诉讼，届时由此产生的诉讼费用及合法合理损失将依法由责任方承担。

催告人：{{victimName | blank}}  
日期：{{today}}
