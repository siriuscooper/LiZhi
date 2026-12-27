# 理直 (LiZhi) 垂直场景 Schema 与校验速查清单

> 对应构建校验源码：`scripts/build-knowledge.mjs` 与 `src/types/knowledge.ts`。

## 1. 严格枚举白名单（写错将直接被 Zod 拦截）

| 字段 | 允许值 |
| --- | --- |
| `confrontationScripts[].channel` | `'现场/电话（建议录音）'` \| `'微信/文字（截图留证）'` \| `'现场/电话/微信通用'` |
| `questions[].type` | `'single_choice'` \| `'boolean'` \| `'number'` |
| `outcomes[].severity` | `'high'` \| `'medium'` \| `'low'` |
| `evidences[].level` | `'required'` \| `'recommended'` |
| `actionSteps[].level` / 模板 `level` | `'negotiate'` \| `'complaint'` \| `'legal'` |

## 2. 场景核心骨架模板

```yaml
id: "scenario:<category>:<slug>"
category: "<category>"
subCategory: "<subCategory>"
title: "完整直白场景标题（含核心痛点词）"
shortTitle: "6~9字精炼短标题"
summary: "一句话交代触发情形、常见对手套路与核心解决抓手。"
searchTags: ["口语高频词1", "口语高频词2", "主管热线"]

statuteOfLimitations:
  duration: "法定时效与黄金时间窗"
  note: "一句话提醒最容易错过的关键时间红线。"

firstActions:
  - id: "fa-<abbr>-1"
    window: "事发当场 / 5分钟内"
    title: "立刻执行的保命/止血动作标题"
    detail: "具体到点手机哪里、拍什么、问哪句话的落地指令。"
    why: "不先做这一步会踩什么败诉死穴。"
  # 至少 3 条，按时间先后排列

# 可选（凡涉及「事前关键动作」的场景强烈建议配置，避免给已踩坑用户“马后炮焦虑”）：
firstActionBranches:
  question: "一句话发问区分事前状态（如：退房交钥匙前拍了全屋原视频吗？）"
  preparedLabel: "事前做了 / 还没到这一步（顺风锁证）"
  preparedHint: "一句短提示"
  missedLabel: "事已发生，事前没做（补救打法）"
  missedHint: "一句安抚+破局提示"
  missedActions:
    - id: "fa-<abbr>-m1"
      window: "此刻立刻补救"
      title: "零马后炮的纯事后翻盘动作（举证倒置 / 替代铁证 / 二次补录）"
      detail: "具体落地步骤..."
      why: "为什么事前没做这样照样能赢。"
    # 至少 3 条，id 不可与 firstActions 冲突

urgentWarnings:
  - "【核心红线标题】具体避坑提醒..."
  # 至少 2 条

confrontationScripts:
  - id: "sc-<abbr>-1"
    tag: "一句话点明破哪句套路"
    channel: "现场/电话（建议录音）"
    whenTheySay: "「对方在社媒实录里最常说的原话」"
    sayThis: "冷静、合法、直接可照念的反击施压话术（带法条与监管路径）"
    whyItWorks: "戳中对方哪条考核/执法痛点 + 顺手固定了什么证据"
  # 至少 3 条

lawRefs:
  - "law:<lawId>:<articleNo>"

caseRefs:
  - "case:<category>:<slug>"

questions: []
outcomes: []
evidences: []
actionSteps: []
```

## 3. 文书模板可用变量（零残留占位符规则）

模板位于 `knowledge/templates/<category>/<slug>.md`，支持以下变量：
- `{{today}}`：当天中文日期
- `{{grandTotal}}`：精算器算出的总额（格式化千分位）
- `{{answers.<questionId>}}`：问卷答案实时值（务必核对 `questionId` 拼写！）
- `{{<extraFieldKey> | blank}}`：补填字段，留空自动渲染为手写下划线 `________`

> 任何未定义的 `{{...}}` 都会在 `npm run test:engine` 中直接断言失败。

## 4. 避免大白话搜索串台的 3 条经验

1. 同领域拆分出相邻场景时（如「机票病退退改」vs「航班延误超售行李」，或「改8元保号套餐/携号转网」vs「宽带销户/手机卡局停」），**不要把通用大词（如单独的 `12326`、`12300`）写进高权重的 `exactPhrases` 里争抢**，而应聚焦各自独有的动作短语（`病退` vs `超售/延误/行李摔坏`、`携号转网` vs `宽带销户/保护性停机`）。
2. 为每个新场景同时配齐 `exactPhrases`（权重 16~17）和二维 `coOccurrences`（主体词 A × 侵害动作词 B，权重 18~19），确保哪怕用户说的是完全没收录过的长句口语也能稳定首位命中。
3. 每次新增场景后，务必在 `scripts/test-engine.mjs` 添加至少 1 条模拟真实用户发帖口吻的长句测试，并同时验证已有 52+ 条回归用例无一掉出首位。
