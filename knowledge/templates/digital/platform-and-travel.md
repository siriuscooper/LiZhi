---
id: "tpl:digital:platform-and-travel"
title: "互联网平台纠纷申诉 / 民航局 12326 机酒退改交涉与实名披露申请函"
level: "complaint"
scenarioIds:
  - "scenario:digital:secondhand-refund-abuse"
  - "scenario:digital:flight-hotel-refund"
extraFields:
  - key: "userName"
    label: "你的姓名（留空手写）"
    optional: true
  - key: "phone"
    label: "联系电话"
    optional: true
  - key: "platformName"
    label: "涉事平台 / 航空公司 / 酒店名称"
    optional: true
  - key: "orderNo"
    label: "订单号 / 票号"
    optional: true
deliveryTips:
  - "机票退改纠纷直接提交微信「民航局消费者事务中心」或拨打 12326；闲鱼仅退款纠纷发给平台高级纠纷专员要求复核或依法申请涉诉实名披露！"
---
# 关于互联网平台交易/机酒退改纠纷的正式交涉与申诉函

**申诉人**：{{userName | blank}}，联系电话：{{phone | blank}}  
**涉事平台 / 航司 / 酒店**：{{platformName | blank}}  
**涉事订单号 / 票号**：{{orderNo | blank}}  
**涉及争议金额**：人民币 **{{answers.itemValue}} 元**

## 核心事实与法律依据

就上述订单争议，本人已完整保留原始交易快照、发货验机称重一镜到底视频（或医院二级以上公立病历/航司官方退改政策/双机同屏比价录屏）。

现依据《中华人民共和国民法典》第五百七十七条、第五百八十五条及《中华人民共和国消费者权益保护法》第二十六条、第五十五条之规定，严正提出以下诉求：

{{calcSummary}}

1. **如涉闲鱼「到手刀 / 恶意仅退款 / 调包」**：请求平台高级专员依据本人提交的完整发货编码视频撤销明显偏袒的错误裁决；若无法挽回，请贵平台依法履行《电子商务法》协助义务，向本人披露涉事买家实名身份及联系方式，本人将直接向互联网法院提起诉讼！
2. **如涉机票/酒店「概不退改 / 病退拒退 / 杀熟」**：请严格依据承运航司官方病退及退改规则办理退费，不得借「不可取消」格式条款扣取明显过高的畸高违约金或超额加收平台手续费！

如 3 个工作日内未获依法妥善解决，本人将携带全部铁证同步向中国民航局（12326）、属地 12315 / 12345 及互联网法院维权！

申诉人：{{userName | blank}}  
日期：{{today}}
