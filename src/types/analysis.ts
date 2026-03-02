export interface SectionScore {
  score: number;
  findings: string[];
  recommendations: string[];
}

// Embedded file types found in DOCX documents
export type EmbeddedFileType =
  | "script"      // .sh, .bat, .ps1, .py
  | "config"      // .cfg, .conf, .ini, .yaml, .yml, .json, .xml
  | "image"       // .png, .jpg, .jpeg, .gif, .bmp, .svg
  | "spreadsheet" // .xlsx, .csv, .xls
  | "document"    // .pdf, .doc, .docx
  | "diagram"     // .vsdx, .drawio
  | "other";

export interface EmbeddedFileInfo {
  name: string;
  type: EmbeddedFileType;
  size: number;
  content?: string;   // base64 for images/diagrams only (vision analysis)
  mimeType?: string;  // MIME type for images/diagrams (e.g., "image/png")
}

export interface EmbeddedFilesMetadata {
  fileCount: number;
  files: EmbeddedFileInfo[];
  hasScripts: boolean;
  hasConfigs: boolean;
  hasDiagrams: boolean;
  hasSpreadsheets: boolean;
  summary: string;
}

// Ad-hoc attachments that can be uploaded separately
export interface AdHocAttachment {
  id: string;
  name: string;
  type: EmbeddedFileType;
  size: number;
  content: string; // Base64 or text content
  description?: string; // Optional user description
}

export interface AdHocAttachmentsMetadata {
  attachmentCount: number;
  attachments: AdHocAttachment[];
  hasScripts: boolean;
  hasConfigs: boolean;
  summary: string;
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
  changeManagement?: ChangeManagementMetadata;
  rawPreChecks?: string;
  rawOperationSteps?: string;
  rawRollbackSteps?: string;
  rawPostChecks?: string;
  embeddedFiles?: EmbeddedFilesMetadata;
  adHocAttachments?: AdHocAttachmentsMetadata;
  originalDocument?: { name: string; content: string; mimeType: string };
}

// Change Management dropdown options

export const CHANGE_STATUSES = [
  "New",
  "Submitted",
  "Approved",
  "Rejected",
  "In Progress",
  "Completed",
  "Cancelled"
] as const;
export type ChangeStatus = typeof CHANGE_STATUSES[number];

export const CM_CATEGORIES = [
  "Radio Network",
  "Transmission Network",
  "IP Core",
  "Packet Core",
  "Core Security",
  "Software Engineering",
  "Billing and Revenue",
  "Systems and IT",
  "Data Engineering",
  "Cyber Security",
  "Digital Advertising",
  "Test"
] as const;
export type CMCategory = typeof CM_CATEGORIES[number];

export const IMPLEMENTERS = [
  "rain",
  "Huawei",
  "Nokia",
  "Tauspace",
  "DFA",
  "Liquid Telecoms",
  "WIOCC",
  "Vodacom",
  "FrogFoot",
  "Fefelethu",
  "ZTE",
  "LB Networks / OcularIP",
  "Unison",
  "iMobility",
  "Exomi",
  "FirstDMT"
] as const;
export type Implementer = typeof IMPLEMENTERS[number];

export const URGENCY_LEVELS = [
  "Low",
  "Medium",
  "High",
  "Emergency"
] as const;
export type UrgencyLevel = typeof URGENCY_LEVELS[number];

export const SERVICE_AFFECTING_OPTIONS = [
  "None",
  "4G",
  "5G",
  "Voice",
  "Data",
  "Other"
] as const;
export type ServiceAffecting = typeof SERVICE_AFFECTING_OPTIONS[number];

export const OTHER_IMPACT_OPTIONS = [
  "None",
  "Monitoring - Alarms / Network alarms (Non Service Affecting)",
  "Apigee / API",
  "DNS",
  "OSS - Grafana",
  "OSS - ORB",
  "OSS - U2020",
  "OSS - NetAct",
  "OSS - Nexus",
  "OSS - NCE",
  "OSS - OcularIP",
  "OSS - Snowflake",
  "OSS - RICA Portal",
  "IT - Outlook",
  "IT - Wifi",
  "IT - Printing",
  "IT - VPN / Cloudflare",
  "IT - Sage / Pastel",
  "SE - rain Website",
  "SE - askrain",
  "SE - rainMaker",
  "SE - rainGO",
  "SE - rainTalk",
  "SE - GitHub",
  "SE - GitLab Pipelines",
  "SE - n8n",
  "SE - AWS / DMS",
  "Unison",
  "Tx - CSR",
  "Tx - Agg Link",
  "Tx - ATN",
  "Tx - OcularIP",
  "Billing - Axiom",
  "SF Middleware",
  "Station",
  "Logistics",
  "Monitoring - DSS Camera Feed (Impacting)"
] as const;
export type OtherImpactOption = typeof OTHER_IMPACT_OPTIONS[number];

export const IMPACT_DESCRIPTIONS = [
  "No Impact",
  "Site Down",
  "Users Disconnected",
  "Site Reset",
  "Degradation in Service",
  "Alarms / Informational",
  "Application Unavailable / Reset / Restart"
] as const;
export type ImpactDescription = typeof IMPACT_DESCRIPTIONS[number];

export const YES_NO_OPTIONS = ["N/A", "Yes", "No"] as const;
export type YesNo = typeof YES_NO_OPTIONS[number];

export const STANDARD_CHANGE_LIST_OPTIONS = [
  "Not a Standard Change",
  "4G / 5G Site Maintenance on a live site",
  "4G / 5G Site Maintenance on a Non-Live",
  "IPCORE - Addition of NAP / INX peering partners / IX Peers Additions",
  "BSS Optimization",
  "Billing - Loading bulk Credits",
  "Billing - Loading SIM Data",
  "Billing Intermittent Suspension -WG24",
  "Billing Intermittent Suspension -WG8",
  "Site Battery / Rectifier Install",
  "Tx - Site Maintenance",
  "New 5G site TX commission",
  "Firewall Rule Creation",
  "IPCORE Physical Connection",
  "DFA Network Change",
  "Nokia Parameter Change (non service affecting)",
  "Router / Switch Housekeeping",
  "Deletions",
  "DC Cable Clean-up / Labelling",
  "DC Power Maintenance",
  "DNS Change",
  "eNodeB License Loading",
  "Huawei Parameter Change (non service affecting)",
  "Frogfoot Network Change",
  "Physical Server Build and Deploy",
  "RAN Optimization Change",
  "SSL Account Creation",
  "Systems Maintenance (non service affecting)",
  "CPE Firmware Management",
  "VM Creation / Migration",
  "Subnet changes",
  "VM Storage Upgrade",
  "Vodacom Planned Change",
  "VPN Account Creation",
  "Web Site - Cosmetic Change Only",
  "WIOCC Network Change",
  "OSS Optimization",
  "Site Reset",
  "OcularIP Maintenance",
  "Billing: Permanent Suspension",
  "Billing Intermittent Suspension – WG48",
  "Informational Change"
] as const;
export type StandardChangeItem = typeof STANDARD_CHANGE_LIST_OPTIONS[number];

export const DEV_TECH_CATEGORIES = [
  "n/a",
  "Backend (Java APIs)",
  "Web (Any Angular Application)",
  "Mobile App Related",
  "Database(s)"
] as const;
export type DevTechCategory = typeof DEV_TECH_CATEGORIES[number];

export interface ChangeManagementMetadata {
  changeStatus?: ChangeStatus;
  cmCategory?: CMCategory;
  submittedBy?: string;
  implementedBy?: Implementer;
  standardChangeItem?: StandardChangeItem;
  urgency?: UrgencyLevel;
  urgencyReason?: string;
  startDate?: string;
  startTime?: string;
  endDate?: string;
  endTime?: string;
  serviceAffecting?: ServiceAffecting[];
  otherImpact?: OtherImpactOption[];
  impactDescription?: ImpactDescription;
  impactDurationMinutes?: number;
  regionsAffected?: string;
  thirdPartyRef?: string;
  impactsRoamingSubscribers?: YesNo;
  testedInPreProd?: YesNo;
  passedQA?: YesNo;
  requiresAPIChange?: YesNo;
  devTechCategory?: DevTechCategory;
}
