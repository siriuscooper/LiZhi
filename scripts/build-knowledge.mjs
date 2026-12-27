import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import matter from 'gray-matter';
import { z } from 'zod';

const ROOT = process.cwd();
const KNOWLEDGE_DIR = path.join(ROOT, 'knowledge');
const OUTPUT_DIR = path.join(ROOT, 'src', 'generated');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'knowledge.json');
const VALIDATE_ONLY = process.argv.includes('--validate-only');

// ---------------- Zod Schemas ----------------

const SubCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
});

const CategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  shortName: z.string().min(1),
  icon: z.string().min(1),
  description: z.string().min(1),
  color: z.string().min(1),
  hotline: z.string().min(1),
  subCategories: z.array(SubCategorySchema).default([]),
});

const TaxonomySchema = z.object({
  categories: z.array(CategorySchema).min(1),
});

const SynonymsSchema = z.object({
  stopWords: z.array(z.string()).default([]),
  exactPhrases: z
    .array(
      z.object({
        target: z.string().min(1),
        weight: z.number().default(14),
        phrases: z.array(z.string().min(1)).min(1),
      }),
    )
    .default([]),
  coOccurrences: z
    .array(
      z.object({
        target: z.string().min(1),
        weight: z.number().default(16),
        mustHaveAnyA: z.array(z.string().min(1)).min(1),
        mustHaveAnyB: z.array(z.string().min(1)).min(1),
      }),
    )
    .default([]),
  termExpansions: z.record(z.array(z.string().min(1))).default({}),
});

const LawArticleSchema = z.object({
  id: z.string().min(1),
  article: z.string().min(1),
  originalText: z.string().min(1),
  plainSummary: z.string().min(1),
  tags: z.array(z.string()).default([]),
});

const DEFAULT_VERIFIED_AT = '2026-12-27';

const LawFileSchema = z.object({
  lawId: z.string().min(1),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  effectiveDate: z.string().min(1),
  lastVerifiedAt: z.string().min(1).default(DEFAULT_VERIFIED_AT),
  sourceName: z.string().min(1),
  sourceUrl: z.string().url(),
  articles: z.array(LawArticleSchema).min(1),
});

const CaseItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  source: z.string().min(1),
  sourceUrl: z.string().url(),
  summary: z.string().min(1),
  keyEvidence: z.string().min(1),
  lawRefs: z.array(z.string().min(1)).min(1),
});

const CaseFileSchema = z.object({
  category: z.string().min(1),
  cases: z.array(CaseItemSchema).min(1),
});

const QuestionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['single_choice', 'boolean', 'number']),
  defaultValue: z.union([z.string(), z.boolean(), z.number()]),
  showIf: z.string().optional(),
  options: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
      }),
    )
    .optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  unit: z.string().optional(),
});

const OutcomeSchema = z.object({
  id: z.string().min(1),
  when: z.string().min(1),
  severity: z.enum(['high', 'medium', 'low']).default('high'),
  title: z.string().min(1),
  description: z.string().min(1),
  lawRefs: z.array(z.string().min(1)).default([]),
  calculatorId: z.string().optional(),
});

const EvidenceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  purpose: z.string().min(1),
  level: z.enum(['required', 'recommended']),
  howToCollect: z.string().min(1),
});

const ActionStepSchema = z.object({
  step: z.number().int().positive(),
  level: z.enum(['negotiate', 'complaint', 'legal']),
  title: z.string().min(1),
  description: z.string().min(1),
  templateIds: z.array(z.string().min(1)).default([]),
});

const FirstActionSchema = z.object({
  id: z.string().min(1),
  window: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
  why: z.string().min(1),
});

const FirstActionBranchesSchema = z.object({
  question: z.string().min(1),
  preparedLabel: z.string().min(1),
  preparedHint: z.string().optional(),
  missedLabel: z.string().min(1),
  missedHint: z.string().optional(),
  missedActions: z.array(FirstActionSchema).min(3),
});

const ConfrontationScriptSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(['evidence', 'pressure']).optional(),
  tag: z.string().min(1),
  channel: z.enum([
    '现场/电话（建议录音）',
    '微信/文字（截图留证）',
    '现场/电话/微信通用',
  ]),
  whenTheySay: z.string().min(1),
  sayThis: z.string().min(1),
  whyItWorks: z.string().min(1),
});

const ScenarioSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  subCategory: z.string().min(1).optional(),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  summary: z.string().min(1),
  lastVerifiedAt: z.string().min(1).default(DEFAULT_VERIFIED_AT),
  searchTags: z.array(z.string()).default([]),
  statuteOfLimitations: z.object({
    duration: z.string().min(1),
    note: z.string().min(1),
  }),
  firstActions: z.array(FirstActionSchema).min(3),
  firstActionBranches: FirstActionBranchesSchema.optional(),
  urgentWarnings: z.array(z.string().min(1)).min(1),
  confrontationScripts: z.array(ConfrontationScriptSchema).min(1),
  lawRefs: z.array(z.string().min(1)).min(1),
  caseRefs: z.array(z.string().min(1)).default([]),
  questions: z.array(QuestionSchema).min(1),
  outcomes: z.array(OutcomeSchema).min(1),
  evidences: z.array(EvidenceSchema).min(1),
  actionSteps: z.array(ActionStepSchema).min(1),
});

const TemplateFrontmatterSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: z.enum(['negotiate', 'complaint', 'legal']),
  scenarioIds: z.array(z.string().min(1)).min(1),
  extraFields: z
    .array(
      z.object({
        key: z.string().min(1),
        label: z.string().min(1),
        hint: z.string().optional(),
        defaultValue: z.string().optional(),
        optional: z.boolean().default(true),
      }),
    )
    .default([]),
  deliveryTips: z.array(z.string().min(1)).default([]),
});

const HotlinesFileSchema = z.object({
  hotlines: z
    .array(
      z.object({
        id: z.string().min(1),
        number: z.string().min(1),
        name: z.string().min(1),
        agency: z.string().min(1),
        onlineChannel: z.string().min(1),
        applicableTo: z.string().min(1),
        prerequisite: z.string().min(1),
        keywords: z.array(z.string().min(1)).default([]),
      }),
    )
    .min(1),
});

// ---------------- Helpers ----------------

function walkFiles(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, ext));
    } else if (entry.name.endsWith(ext)) {
      results.push(full);
    }
  }
  return results.sort();
}

function loadYaml(filePath, schema) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = yaml.load(raw);
  const res = schema.safeParse(parsed);
  if (!res.success) {
    const rel = path.relative(ROOT, filePath);
    console.error(`\n[Schema Error] ${rel}`);
    for (const issue of res.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }
  return res.data;
}

// ---------------- Main Build & Cross-Check ----------------

const taxonomy = loadYaml(path.join(KNOWLEDGE_DIR, 'taxonomy.yaml'), TaxonomySchema);
const synonyms = loadYaml(path.join(KNOWLEDGE_DIR, 'synonyms.yaml'), SynonymsSchema);
const hotlinesFile = loadYaml(
  path.join(KNOWLEDGE_DIR, 'hotlines.yaml'),
  HotlinesFileSchema,
);
const regionDefault = yaml.load(
  fs.readFileSync(path.join(KNOWLEDGE_DIR, 'regions', 'national-default.yaml'), 'utf-8'),
);

const lawFiles = walkFiles(path.join(KNOWLEDGE_DIR, 'laws'), '.yaml');
const laws = [];
const articleMap = new Map();

for (const file of lawFiles) {
  const law = loadYaml(file, LawFileSchema);
  laws.push(law);
  for (const art of law.articles) {
    if (articleMap.has(art.id)) {
      console.error(`[Duplicate Error] 重复的法条 ID: ${art.id}`);
      process.exit(1);
    }
    articleMap.set(art.id, {
      ...art,
      lawId: law.lawId,
      lawTitle: law.title,
      lawShortTitle: law.shortTitle,
      effectiveDate: law.effectiveDate,
      lastVerifiedAt: law.lastVerifiedAt,
      sourceName: law.sourceName,
      sourceUrl: law.sourceUrl,
    });
  }
}

const caseFiles = walkFiles(path.join(KNOWLEDGE_DIR, 'cases'), '.yaml');
const cases = [];
const caseMap = new Map();

for (const file of caseFiles) {
  const cf = loadYaml(file, CaseFileSchema);
  for (const c of cf.cases) {
    if (caseMap.has(c.id)) {
      console.error(`[Duplicate Error] 重复的案例 ID: ${c.id}`);
      process.exit(1);
    }
    const enriched = { ...c, category: cf.category };
    cases.push(enriched);
    caseMap.set(c.id, enriched);
  }
}

const templateFiles = walkFiles(path.join(KNOWLEDGE_DIR, 'templates'), '.md');
const templates = [];
const templateMap = new Map();

for (const file of templateFiles) {
  const raw = fs.readFileSync(file, 'utf-8');
  const parsed = matter(raw);
  const res = TemplateFrontmatterSchema.safeParse(parsed.data);
  if (!res.success) {
    console.error(`\n[Template Frontmatter Error] ${path.relative(ROOT, file)}`);
    for (const issue of res.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }
  const tpl = {
    ...res.data,
    body: parsed.content.trim(),
  };
  if (templateMap.has(tpl.id)) {
    console.error(`[Duplicate Error] 重复的文书模板 ID: ${tpl.id}`);
    process.exit(1);
  }
  templates.push(tpl);
  templateMap.set(tpl.id, tpl);
}

const scenarioFiles = walkFiles(path.join(KNOWLEDGE_DIR, 'scenarios'), '.yaml');
const scenarios = [];
const scenarioMap = new Map();

for (const file of scenarioFiles) {
  const sc = loadYaml(file, ScenarioSchema);
  if (scenarioMap.has(sc.id)) {
    console.error(`[Duplicate Error] 重复的场景 ID: ${sc.id}`);
    process.exit(1);
  }
  scenarios.push(sc);
  scenarioMap.set(sc.id, sc);
}

// ---------------- Referential Integrity Checks ----------------

const errors = [];
const categorySet = new Set(taxonomy.categories.map((c) => c.id));
const subCategoryMap = new Map(
  taxonomy.categories.map((c) => [
    c.id,
    new Set((c.subCategories ?? []).map((s) => s.id)),
  ]),
);

for (const c of cases) {
  if (!categorySet.has(c.category)) {
    errors.push(`案例 ${c.id} 引用了不存在的分类: ${c.category}`);
  }
  for (const lawId of c.lawRefs) {
    if (!articleMap.has(lawId)) {
      errors.push(`案例 ${c.id} 引用了不存在的法条: ${lawId}`);
    }
  }
}

for (const sc of scenarios) {
  if (!categorySet.has(sc.category)) {
    errors.push(`场景 ${sc.id} 引用了不存在的分类: ${sc.category}`);
  } else if (sc.subCategory && !subCategoryMap.get(sc.category)?.has(sc.subCategory)) {
    errors.push(`场景 ${sc.id} 引用了不存在的子专题: ${sc.category}/${sc.subCategory}`);
  }
  for (const lawId of sc.lawRefs) {
    if (!articleMap.has(lawId)) {
      errors.push(`场景 ${sc.id} 引用了不存在的法条: ${lawId}`);
    }
  }
  for (const caseId of sc.caseRefs) {
    if (!caseMap.has(caseId)) {
      errors.push(`场景 ${sc.id} 引用了不存在的案例: ${caseId}`);
    }
  }
  for (const out of sc.outcomes) {
    for (const lawId of out.lawRefs) {
      if (!articleMap.has(lawId)) {
        errors.push(`场景 ${sc.id} 结论 ${out.id} 引用了不存在的法条: ${lawId}`);
      }
    }
  }
  for (const step of sc.actionSteps) {
    for (const tplId of step.templateIds) {
      if (!templateMap.has(tplId)) {
        errors.push(`场景 ${sc.id} 步骤 ${step.step} 引用了不存在的文书模板: ${tplId}`);
      }
    }
  }
}

for (const tpl of templates) {
  for (const scId of tpl.scenarioIds) {
    if (!scenarioMap.has(scId)) {
      errors.push(`文书模板 ${tpl.id} 引用了不存在的场景: ${scId}`);
    }
  }
}

for (const item of [...synonyms.exactPhrases, ...synonyms.coOccurrences]) {
  if (!scenarioMap.has(item.target) && !articleMap.has(item.target)) {
    errors.push(`synonyms.yaml 指向了不存在的目标: ${item.target}`);
  }
}

if (errors.length > 0) {
  console.error('\n[Knowledge Integrity Failed] 发现断链或引用错误：');
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

const bundle = {
  builtAt: new Date().toISOString(),
  categories: taxonomy.categories,
  synonyms,
  hotlines: hotlinesFile.hotlines,
  regionDefault,
  laws,
  articles: Array.from(articleMap.values()),
  cases,
  scenarios,
  templates,
};

const totalScripts = scenarios.reduce(
  (sum, s) => sum + (s.confrontationScripts?.length ?? 0),
  0,
);
const totalFirstActions = scenarios.reduce(
  (sum, s) =>
    sum +
    (s.firstActions?.length ?? 0) +
    (s.firstActionBranches?.missedActions?.length ?? 0),
  0,
);
const totalBranchScenarios = scenarios.filter(
  (s) => Boolean(s.firstActionBranches),
).length;

console.log(
  `✓ 理直知识树质检通过: ${taxonomy.categories.length} 个领域 | ${laws.length} 部法律 (${articleMap.size} 条法条) | ${cases.length} 个案例 | ${scenarios.length} 个维权场景 (${totalFirstActions} 条首步保障·含 ${totalBranchScenarios} 个事前/补救双分支 · ${totalScripts} 条对峙话术) | ${templates.length} 份文书模板`,
);

if (!VALIDATE_ONLY) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  // 1. 完整单文件包（供本地单测及离线工具直接读取）
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(bundle, null, 2), 'utf-8');

  // 2. 轻量首屏核心包（去重 laws 内重复条文 + 剥离 47 份文书模板正文，显著减小首屏体积）
  const coreBundle = {
    builtAt: bundle.builtAt,
    categories: bundle.categories,
    synonyms: bundle.synonyms,
    hotlines: bundle.hotlines,
    regionDefault: bundle.regionDefault,
    articles: bundle.articles,
    cases: bundle.cases,
    scenarios: bundle.scenarios,
  };
  const coreFile = path.join(OUTPUT_DIR, 'knowledge-core.json');
  const templatesFile = path.join(OUTPUT_DIR, 'knowledge-templates.json');
  fs.writeFileSync(coreFile, JSON.stringify(coreBundle), 'utf-8');
  fs.writeFileSync(templatesFile, JSON.stringify(templates), 'utf-8');
  console.log(
    `✓ 已编译静态知识包至: ${path.relative(ROOT, OUTPUT_FILE)} (首屏核心包 + 模板按需分包已同步生成)`,
  );
}
