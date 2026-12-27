export interface SubCategory {
  id: string;
  name: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  color: string;
  hotline: string;
  subCategories?: SubCategory[];
}

export interface ExactPhraseRule {
  target: string;
  weight: number;
  phrases: string[];
}

export interface CoOccurrenceRule {
  target: string;
  weight: number;
  mustHaveAnyA: string[];
  mustHaveAnyB: string[];
}

export interface SynonymsConfig {
  stopWords: string[];
  exactPhrases: ExactPhraseRule[];
  coOccurrences: CoOccurrenceRule[];
  termExpansions: Record<string, string[]>;
}

export interface LawArticle {
  id: string;
  article: string;
  originalText: string;
  plainSummary: string;
  tags: string[];
  lawId: string;
  lawTitle: string;
  lawShortTitle: string;
  effectiveDate: string;
  lastVerifiedAt: string;
  sourceName: string;
  sourceUrl: string;
}

export interface LawFile {
  lawId: string;
  title: string;
  shortTitle: string;
  effectiveDate: string;
  lastVerifiedAt: string;
  sourceName: string;
  sourceUrl: string;
  articles: Array<{
    id: string;
    article: string;
    originalText: string;
    plainSummary: string;
    tags: string[];
  }>;
}

export interface CaseItem {
  id: string;
  category: string;
  title: string;
  source: string;
  sourceUrl: string;
  summary: string;
  keyEvidence: string;
  lawRefs: string[];
}

export interface ScenarioQuestion {
  id: string;
  label: string;
  type: 'single_choice' | 'boolean' | 'number';
  defaultValue: string | boolean | number;
  showIf?: string;
  options?: Array<{ value: string; label: string }>;
  min?: number;
  max?: number;
  unit?: string;
}

export interface ScenarioOutcome {
  id: string;
  when: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  lawRefs: string[];
  calculatorId?: string;
}

export interface ScenarioEvidence {
  id: string;
  name: string;
  purpose: string;
  level: 'required' | 'recommended';
  howToCollect: string;
}

export interface ActionStep {
  step: number;
  level: 'negotiate' | 'complaint' | 'legal';
  title: string;
  description: string;
  templateIds: string[];
}

export interface FirstAction {
  id: string;
  window: string;
  title: string;
  detail: string;
  why: string;
}

export interface FirstActionBranches {
  question: string;
  preparedLabel: string;
  preparedHint?: string;
  missedLabel: string;
  missedHint?: string;
  missedActions: FirstAction[];
}

export interface ConfrontationScript {
  id: string;
  stage?: 'evidence' | 'pressure';
  tag: string;
  channel: '现场/电话（建议录音）' | '微信/文字（截图留证）' | '现场/电话/微信通用';
  whenTheySay: string;
  sayThis: string;
  whyItWorks: string;
}

export interface Scenario {
  id: string;
  category: string;
  subCategory?: string;
  title: string;
  shortTitle: string;
  summary: string;
  lastVerifiedAt: string;
  searchTags: string[];
  statuteOfLimitations: {
    duration: string;
    note: string;
  };
  firstActions: FirstAction[];
  firstActionBranches?: FirstActionBranches;
  urgentWarnings: string[];
  confrontationScripts: ConfrontationScript[];
  lawRefs: string[];
  caseRefs: string[];
  questions: ScenarioQuestion[];
  outcomes: ScenarioOutcome[];
  evidences: ScenarioEvidence[];
  actionSteps: ActionStep[];
}

export interface DocumentTemplate {
  id: string;
  title: string;
  level: 'negotiate' | 'complaint' | 'legal';
  scenarioIds: string[];
  extraFields: Array<{
    key: string;
    label: string;
    hint?: string;
    defaultValue?: string;
    optional: boolean;
  }>;
  deliveryTips: string[];
  body: string;
}

export interface HotlineItem {
  id: string;
  number: string;
  name: string;
  agency: string;
  onlineChannel: string;
  applicableTo: string;
  prerequisite: string;
  keywords: string[];
}

export interface KnowledgeBundle {
  builtAt: string;
  categories: Category[];
  synonyms: SynonymsConfig;
  hotlines: HotlineItem[];
  regionDefault: {
    regionId: string;
    name: string;
    updatedAt: string;
    notes: string[];
    channels: Record<string, { name: string; hotline: string }>;
  };
  laws: LawFile[];
  articles: LawArticle[];
  cases: CaseItem[];
  scenarios: Scenario[];
  templates: DocumentTemplate[];
}

export type AnswerMap = Record<string, string | boolean | number>;

export interface CalculationLine {
  label: string;
  amount: number;
  formula: string;
  note?: string;
}

export interface EvaluatedOutcome {
  outcome: ScenarioOutcome;
  calculation: CalculationLine[];
  totalAmount: number;
}
