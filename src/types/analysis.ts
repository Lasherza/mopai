export interface SectionScore {
  score: number;
  findings: string[];
  recommendations: string[];
}

export const CHANGE_TYPES = [
  "Standard Change",
  "Work Order",
  "CAB Change"
] as const;

export type ChangeType = typeof CHANGE_TYPES[number];

export interface AnalysisResponse {
  title?: string;
  domain: string;
  system?: string;
  benefitOfChange?: string;
  changeType?: ChangeType;
  overallScore: number;
  preChecks: SectionScore;
  operationSteps: SectionScore;
  rollbackSteps: SectionScore;
  postChecks?: SectionScore;
  riskAssessment: string;
  summary: string;
  basicSummary: string;
}

export const TECHNOLOGY_DOMAINS = [
  "IPCORE",
  "Packet Core",
  "Billing and Revenue - Charging/Revenue Management",
  "Radio Network",
  "Transmission Network",
  "DevOps and Systems (OSS and BSS)",
  "IT",
  "Cyber Security",
  "Data Engineering"
] as const;

export type TechnologyDomain = typeof TECHNOLOGY_DOMAINS[number];
