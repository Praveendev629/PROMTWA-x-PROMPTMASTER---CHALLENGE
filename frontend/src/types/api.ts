export interface ApiErrorBody {
  code: string;
  message: string;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: ApiErrorBody;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthResult {
  token: string;
  user: User;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  created_at: string;
  document_count: number;
  run_count: number;
}

export interface LegalSection {
  section_id: string;
  jurisdiction: string;
  instrument: string;
  section_number: string;
  heading: string;
  exact_text: string;
  page_number?: number | null;
  source_url?: string | null;
  document_version?: string | null;
  retrieval_date?: string | null;
  verification_status?: string | null;
}

export interface CorpusDocument {
  id: string;
  title: string;
  jurisdiction?: string;
  issuing_authority?: string;
  source_url?: string | null;
  document_type?: string;
  created_at?: string;
  sections?: LegalSection[];
  section_count?: number;
}

export type ObligationType =
  | 'obligation'
  | 'right'
  | 'restriction'
  | 'permission'
  | 'exception';

export interface Obligation {
  id: string;
  obligation_type: ObligationType;
  text: string;
  jurisdiction: string;
  instrument: string;
  section_id: string;
  section_number: string;
  responsible_party?: string | null;
  deadline?: string | null;
  territorial_scope?: string | null;
  conditions?: string | null;
}

export type ClaimType =
  | 'evidence_supported_finding'
  | 'preliminary_legal_interpretation'
  | 'potential_conflict'
  | 'unresolved_legal_question'
  | 'technical_recommendation'
  | 'human_legal_review_required';

export interface Claim {
  claim_id: string;
  claim_text: string;
  jurisdiction: string;
  instrument: string;
  section_id: string;
  section_number: string;
  exact_quote: string;
  source_url?: string | null;
  document_version?: string | null;
  verification_status: string;
  verification_detail?: string | null;
  claim_type: ClaimType;
}

export type ConflictClassification =
  | 'DIRECT_CONFLICT'
  | 'APPARENT_CONFLICT'
  | 'CONDITIONAL_CONFLICT'
  | 'NO_CONFLICT_ESTABLISHED'
  | 'INSUFFICIENT_EVIDENCE';

export interface Conflict {
  conflict_id: string;
  regulation_a: string;
  regulation_b: string;
  jurisdiction_a: string;
  jurisdiction_b: string;
  section_a: string;
  section_b: string;
  quote_a: string;
  quote_b: string;
  obligation_a: string;
  obligation_b: string;
  applicable_conditions?: string | null;
  territorial_scope?: string | null;
  temporal_applicability?: string | null;
  responsible_entities?: string | null;
  potential_incompatibility: string;
  classification: ConflictClassification;
  applicable_exceptions?: string | null;
  reconciliation_possibilities?: string | null;
  technical_alternatives?: string | null;
  residual_legal_uncertainty?: string | null;
  evidence_verification_status: string;
  reasoning: string;
}

export interface ArchNodeData {
  label: string;
  kind: string;
  detail?: string;
  section_id?: string;
  control_id?: string;
  [key: string]: unknown;
}

export interface ArchNode {
  id: string;
  type?: { custom?: string } | string;
  position: { x: number; y: number };
  data: ArchNodeData;
  [key: string]: unknown;
}

export interface ArchEdge {
  id: string;
  source: string;
  target: string;
  data?: { label?: string };
  [key: string]: unknown;
}

export interface ArchControl {
  control_id: string;
  name: string;
  problem_addressed: string;
  statutory_evidence: string[];
  implementation: string;
  limitations?: string | null;
  residual_uncertainty?: string | null;
}

export interface ArchitectureSpec {
  nodes: ArchNode[];
  edges: ArchEdge[];
  controls: ArchControl[];
  data_flows: string[];
  residual_risks: string[];
  summary: string;
}

export type AgentStatus = 'ok' | 'error' | 'skipped' | 'running' | string;

export interface AgentLog {
  agent: string;
  status: AgentStatus;
  started_ms: number;
  duration_ms: number;
  summary: string;
}

export type RunStatus = 'completed' | 'failed' | 'running' | 'pending' | string;

export interface RunSummary {
  id: string;
  project_id: string;
  feature_description: string;
  jurisdictions: string[];
  status: RunStatus;
  created_at: string;
  conflict_count: number;
  claim_count: number;
}

export interface RunDetail extends RunSummary {
  obligations: Obligation[];
  claims: Claim[];
  conflicts: Conflict[];
  architecture: ArchitectureSpec;
  agent_logs: AgentLog[];
  evidence: LegalSection[];
}

export interface Amendment {
  id: string;
  run_id: string;
  section_id: string;
  label: string;
  simulated: boolean;
  created_at: string;
  old_text: string;
  new_text: string;
}

export interface Impact {
  amendment_id: string;
  changed_sections: string[];
  affected_obligations: string[];
  affected_conflicts: string[];
  affected_controls: string[];
  rerun_agents: string[];
  impact_report: string;
  before_after?: {
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
  };
}

export interface AmendmentResult {
  amendment: Amendment;
  impact: Impact;
}

export interface ReportSection {
  heading: string;
  html: string;
}

export interface Report {
  title: string;
  generated_at: string;
  sections: ReportSection[];
  disclaimer: string;
}

export interface HealthInfo {
  status: string;
  mode: 'gemini' | 'offline' | string;
  version: string;
}

export interface SettingsInfo {
  gemini_configured: boolean;
  mode: string;
  data_retention_days: number;
}

export interface VerifyClaimResult {
  verification_status: string;
  verification_detail: string;
  section_found: boolean;
  quote_matches: boolean;
}
