import rawKnowledge from '../generated/knowledge.json';
import type { KnowledgeBundle } from '../types/knowledge';

export const knowledge = rawKnowledge as unknown as KnowledgeBundle;
