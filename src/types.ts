export type AppView = 'landing' | 'workbench' | 'playbook';

export type ConfidenceStatus = 'High Confidence' | 'Needs Review' | 'Gap Detected';

export interface PolicyDoc {
  id: string;
  title: string;
  category: string;
  frameworkTags: string[];
  version: string;
  owner: string;
  lastUpdated: string;
  content: string;
}

export interface PolicyCitation {
  policyId: string;
  policyTitle: string;
  version: string;
  score: number;
  snippet: string;
}

export interface QuestionnaireItem {
  id: string;
  domain: string;
  frameworkRef?: string;
  question: string;
  status: ConfidenceStatus;
  confidence: number;
  draftAnswer: string;
  approved: boolean;
  approvedBy?: string;
  approvedAt?: string;
  citations: PolicyCitation[];
  llmEnhanced?: boolean;
}

export interface AuditRequest {
  id: string;
  companyName: string;
  workEmail: string;
  questionnaireType: string;
  region: string;
  selectedTier?: string;
  notes: string;
  submittedAt: string;
}

export interface ApiSettings {
  provider: 'openai' | 'openrouter';
  apiKey: string;
  model: string;
}

export interface PlaybookTask {
  id: string;
  day: string;
  phase: 'Foundation & Proof' | 'Outbound & Audit Offers' | 'Live Pilots & Demos' | 'Close & Retainer';
  title: string;
  detail: string;
  metric: string;
}
