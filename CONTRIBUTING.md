# 参与共建理直 (Contributing to LiZhi)

感谢你愿意一起把 **理直 (LiZhi)** 做成一份真正能帮到普通人的开源法律武器库！

本项目采用 **「代码引擎与法律知识库彻底解耦」** 的架构——即使你完全不会写前端代码，只要熟悉法律条文、打赢过维权、或发现某个大白话搜不到，都可以直接修改 `knowledge/` 下的 YAML / Markdown 文件提交 PR！

## 你可以如何贡献？

1. **补充大白话口语词典 (`knowledge/synonyms.yaml`)**
   - 发现搜某个日常委屈（如“房东拉黑不回消息”）没搜到对应场景？在 `exactPhrases` 或 `coOccurrences` 中加一行即可！
2. **补充或校对法律条文 (`knowledge/laws/*.yaml`)**
   - 所有法条原文**必须严格核对国家法律法规数据库 (`https://flk.npc.gov.cn/`) 或上游 `LawRefBook/Laws`**，严禁凭记忆手打或由 AI 自由编造。
   - 每条法条必须注明：`lawId`、法律全称、条款号、现行生效日期及官方参考链接。
3. **新增维权场景包 (`knowledge/scenarios/<category>/*.yaml`)**
   - 参照现有 75 个场景规则包，补齐标准模块（时效与急救红线、首步保障 `firstActions`、两阶段交涉话术 `confrontationScripts` 须含阶段一 `stage: "evidence"` 与阶段二 `pressure`、法条与案例 ID 引用、决策问题、结论规则、证据清单、阶梯行动路线）。
4. **新增/优化文书模板 (`knowledge/templates/<category>/*.md`)**
   - 遵循三级阶梯（`negotiate` 协商催告 / `complaint` 行政投诉 / `legal` 仲裁或诉讼），保持克制、专业、要件完整。
5. **补充省市地域差异 (`knowledge/regions/`)**
   - 补充各省市线上投诉/仲裁立案入口、社平工资上限等本地实操信息。

## 提交 PR 前的强制规范

1. **必须通过自动化质检**：提交前在本地运行 `npm run validate`，确保所有 YAML 语法正确，且无断链（引用的 `lawRefs`、`caseRefs`、`templateIds` 均存在）。
2. **严禁违规内容**：拒绝任何教唆伪造证据、碰瓷式维权、恶意骚扰、以及夹带商业广告/案源引流链接的 PR。
3. **案例必须脱敏且有据可查**：优先引用「人民法院案例库」(`https://rmfyalk.court.gov.cn/`) 或最高法/人社部/市场监管总局公开发布的典型案例，严禁包含未脱敏的个人真实姓名、手机号、身份证号等隐私信息。
