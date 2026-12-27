---
name: lizhi-vertical-research
description: >-
  Deeply researches real-world Chinese consumer, labor, insurance, housing,
  telecom, travel, finance, and judicial rights disputes across social media,
  regulatory bulletins, and court rulings, then converts them into verified,
  microscope-level vertical scenarios for the LiZhi (理直) knowledge tree. Use
  this skill whenever the user asks to research a domain deeply, split an
  existing category more vertically, turn a social media post/screenshot into
  a scenario, or expand LiZhi's knowledge base.
---

# 理直 (LiZhi) 垂类痛点深挖与场景落地 SOP

本 Skill 专用于将模糊的领域痛点或用户提供的一手社媒线索（小红书/知乎/微博/豆瓣/黑猫投诉帖子或截图），通过**五维深挖核验**转化为符合「理直」显微镜级垂直标准的知识树场景包，并完成端到端校验。

---

## 一、显微镜级垂直判定标准（拆解粒度红线）

在动手写任何场景前，先检查现有 `knowledge/taxonomy.yaml` 与 `knowledge/scenarios/`，遵守以下粒度准则：

1. **拒绝大杂烩，拆到具体陷阱**：一个合格的垂直场景必须同时具备 **具体的侵权套路 + 明确的对手方 + 专属首步保命动作 + 专属监管通道/法条武器**。
   - 正例：`医保卡外借拒赔`、`院外靶向药拒赔`、`宽带销户光猫与手机卡局停`、`航班延误超售与行李赔`。
   - 反例：`买保险被拒赔`、`网购纠纷`、`运营商服务差`（过于宽泛，必须继续拆分）。
2. **硬法域边界**：仅收录有明确国家法律、行政法规、司法解释或主管部门监管投诉通道支撑的硬维权场景；**不收录**缺乏硬法条抓手的教育/学术评价、职场软性隐性不公或纯人情灰区。
3. **严格合法合规**：
   - 本项目定位为公益开源公共法律信息查询与文书排版工具，绝不冒充律师执业或承诺胜诉结果。
   - 所有对峙话术必须**冷静、合法、克制**，严禁教唆敲诈勒索、索要法外赔偿、恶意逃废债或伪造证据。
   - 凡涉及可能引发人身冲突的现场场景（如室内吸烟、暴力换锁、上门催收、维修堵门），第一条急救动作必须明确**安全第一、切勿肢体冲突、优先报警或向管理方施压**。

---

## 二、五维深度调研矩阵（必须按序执行，严禁凭空编造）

每深挖一个领域或拆分新场景，依次通过 `search_web`（如用户提供了帖子截图/文案，先完整吸收一手线索再交叉验证）查透以下 5 个维度：

1. **维度 1 · 高频投诉榜单**：检索中消协、国家市场监管总局、金融监管总局、工信部、民航局、黑猫投诉近 1~2 年高频投诉细分类型，列出该领域最痛的 Top 3~6 个独立细分陷阱（若为开放式深挖，先列出细分清单与用户确认再批量落地）。
2. **维度 2 · 社媒一手套路与甩锅话术**：检索知乎、微博、小红书维权复盘帖，提取：
   - 对方最常说的 **3~4 句真实甩锅/恐吓/敷衍原话**（写入 `confrontationScripts[].whenTheySay`）；
   - 真实维权成功者用来一击破防的**法定反击话术与隐藏取证点**（写入 `sayThis` 与 `whyItWorks`）。
3. **维度 3 · 法院败诉死穴 → 逆推「遇事首步保障」**：检索人民法院案例库与律师实务总结，专门寻找普通人最常败诉的 3 个致命失误（如没在起飞前退座、先扔了过期食品、签了空白调查授权书、没做 CMA 检测就先退钥匙），逆向写成 **3 条带紧迫时间窗口的 `firstActions`**（`window` / `title` / `detail` / `why`）与 `urgentWarnings`。
4. **维度 4 · 国家权威法条逐字核验（绝对红线）**：
   - 每一条新增进 `knowledge/laws/*.yaml` 的法条，**必须**通过 `search_web` 逐字核验现行有效国家权威原文（优先锚定 `flk.npc.gov.cn`、全国人大、最高法、部委官网）。
   - **特别核验最新修正版条号**（例如 2023 修正《民事诉讼法》、2024 拒执罪司法解释、2025 预付式消费司法解释），绝不凭记忆默写或编造法条。
5. **维度 5 · 监管热线前置通关条件**：核实对应主管部门热线（12315 / 12333 / 12378 / 12300 / 12305 / 12326 / 12345 / 12320 / 12363 / 12368 / 12377 / 110）的**硬性前置条件**（如是否必须先向企业客服投诉留工单/满 7 天、是否需查清收款方工商注册地），同步更新 `knowledge/hotlines.yaml`。

---

## 三、知识树与代码接入 8 步闭环

详细字段 Schema、枚举白名单与模板语法见 [scenario-checklist.md](./references/scenario-checklist.md)，落地新场景时按以下顺序一次性补齐，确保零断链：

1. **分类树**：检查并按需更新 `knowledge/taxonomy.yaml` 的 `subCategories` 描述与计数说明。
2. **权威法条库**：扩充或新增 `knowledge/laws/<law>.yaml`，确认 `id` 全站唯一。
3. **参考案例库**：在 `knowledge/cases/<category>.yaml` 补充至少 1 个对应的脱敏裁判/监管参考案例，`lawRefs` 指向已收录法条。
4. **场景规则包**：创建 `knowledge/scenarios/<category>/<slug>.yaml`，严格包含：
   - `firstActions`（≥ 3 条，按时间先后排序）
   - `firstActionBranches`（**若 `firstActions` 涉及「事前关键动作」**如提车/退房前拍视频、起飞前退座、拉黑前录音、交房前拒签等，**必须配齐** `question` / `preparedLabel` / `missedLabel` / `missedActions`（≥ 3 条零马后炮的纯事后逆风补救动作），绝不让已踩坑用户看到“早该提前做”而焦虑！）
   - `urgentWarnings`（≥ 2 条，聚焦避坑红线）
   - `confrontationScripts`（≥ 3 条，`channel` 严守 Schema 枚举）
   - `questions`、`outcomes`、`evidences`、`actionSteps`（三级阶梯：`negotiate` → `complaint` → `legal`）
5. **专属文书模板**：新增 `knowledge/templates/<category>/<slug>.md`（或复用已完全契合的模板），确保全部 `{{answers.xxx}}`、`{{extraField | blank}}`、`{{today}}`、`{{grandTotal}}` 与场景字段严格一致。
6. **金额精算器（如需）**：若场景有独立算账公式，在 `src/engine/ruleEngine.ts` 新增纯函数 `case`，公式与法条一致，无金额争议时返回空数组 `[]` 不强行凑数。
7. **大白话搜索引擎与测试**：
   - 在 `knowledge/synonyms.yaml` 同步补充 `exactPhrases`、二维 `coOccurrences`（`mustHaveAnyA` × `mustHaveAnyB`）与 `termExpansions`，注意避免与同领域已有场景争抢首位命中。
   - 在 `scripts/test-engine.mjs` 为每个新场景补充至少 1 条真实口语查询首位命中测试，以及新精算器的精确数学断言。
8. **同步文档与热线**：如有新热线关键词同步至 `knowledge/hotlines.yaml`，如场景总数变动同步更新 `README.md` 与 `src/App.tsx` 相关提示（如 `DOMAIN_HINTS`）。

---

## 四、强制验证命令（缺一不可）

每次改动完成后，在项目根目录依次运行并确保全部退出码为 0（Windows PowerShell 5.1 语法）：

```powershell
npm run validate; if ($LASTEXITCODE -eq 0) { npm run build }; if ($LASTEXITCODE -eq 0) { npm run test:engine }
```

确认输出满足：
- `npm run validate`：零 Schema 错误、零断链引用；
- `npm run build`：`tsc -b && vite build` 零报错、零分包告警；
- `npm run test:engine`：全部大白话查询 100% 首位命中、复合委屈零跨领域噪声、所有模板渲染零 `{{` 占位符残留。
