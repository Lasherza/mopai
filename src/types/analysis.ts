export interface SectionScore {
  score: number;
  findings: string[];
  recommendations: string[];
}

export interface AnalysisResponse {
  title?: string;
  domain: string;
  system?: string;
  benefitOfChange?: string;
  overallScore: number;
  preChecks: SectionScore;
  operationSteps: SectionScore;
  rollbackSteps: SectionScore;
  postChecks?: SectionScore;
  riskAssessment: string;
  summary: string;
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
