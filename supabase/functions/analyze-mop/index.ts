import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { formatTerminologyForPrompt } from "./telecom-terminology.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Validation schema
const CM_CATEGORIES = [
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

const CHANGE_TYPES = [
  "Standard Change",
  "Work Order",
  "CAB Change"
] as const;

// Embedded file types from DOCX documents
const EMBEDDED_FILE_TYPES = [
  "script",
  "config",
  "image",
  "spreadsheet",
  "document",
  "diagram",
  "other"
] as const;

const embeddedFileSchema = z.object({
  name: z.string(),
  type: z.enum(EMBEDDED_FILE_TYPES as unknown as [string, ...string[]]),
  size: z.number(),
  content: z.string().optional(),    // base64 for images/diagrams (vision analysis)
  mimeType: z.string().optional(),   // MIME type for images/diagrams
});

const embeddedFilesMetadataSchema = z.object({
  fileCount: z.number(),
  files: z.array(embeddedFileSchema),
  hasScripts: z.boolean(),
  hasConfigs: z.boolean(),
  hasDiagrams: z.boolean(),
  hasSpreadsheets: z.boolean(),
  summary: z.string(),
}).optional();

const adHocAttachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(EMBEDDED_FILE_TYPES as unknown as [string, ...string[]]),
  size: z.number(),
  content: z.string(),
  description: z.string().optional(),
});

const adHocAttachmentsMetadataSchema = z.object({
  attachmentCount: z.number(),
  attachments: z.array(adHocAttachmentSchema),
  hasScripts: z.boolean(),
  hasConfigs: z.boolean(),
  summary: z.string(),
}).optional();

const requestSchema = z.object({
  documentContent: z.string().min(1, "Document content cannot be empty").max(500000, "Document too large (max 500KB)"),
  domain: z.enum(CM_CATEGORIES as unknown as [string, ...string[]], {
    errorMap: () => ({ message: "Invalid CM Category" })
  }),
  changeType: z.enum(CHANGE_TYPES as unknown as [string, ...string[]], {
    errorMap: () => ({ message: "Invalid change type" })
  }),
  fileName: z.string().min(1).max(255),
  benefitOfChange: z.string().max(1000).optional(),
  systemWorkedOn: z.string().max(500).optional(),
  embeddedFiles: embeddedFilesMetadataSchema,
  adHocAttachments: adHocAttachmentsMetadataSchema,
});

// Map CM Category to domain-specific AI context key
function mapCategoryToDomainKey(category: string): string {
  switch (category) {
    case "IP Core": return "IPCORE";
    case "Packet Core": return "Packet Core";
    case "Radio Network": return "Radio Network";
    case "Transmission Network": return "Transmission Network";
    case "Billing and Revenue": return "Billing and Revenue - Charging/Revenue Management";
    case "Systems and IT": return "DevOps and Systems (OSS and BSS)";
    case "Software Engineering": return "IT";
    case "Core Security": return "Core Security";
    case "Cyber Security": return "Cyber Security";
    case "Data Engineering": return "Data Engineering";
    case "Digital Advertising": return "";
    default: return "";
  }
}

// Domain-specific context for enhanced scoring relevance
function getDomainSpecificContext(domain: string): string {
  switch (domain) {
    case "IPCORE":
      return `IPCORE DOMAIN-SPECIFIC REQUIREMENTS:
Ensure scoring aligns with latest Telecom IP routing protocols best practices:
- BGP (Border Gateway Protocol): Route policies, prefix filtering, AS-path prepending, communities, route reflectors
- OSPF/IS-IS: Area design, convergence optimization, stub areas, route summarization
- MPLS: Label distribution (LDP/RSVP-TE), traffic engineering, VPNs (L2VPN, L3VPN)
- Segment Routing (SR-MPLS, SRv6): SID allocation, policies, TI-LFA fast reroute
- VRF/VPN services: Route targets, RD configuration, inter-VRF leaking
- QoS policies: Traffic classification, marking, queuing, shaping
- Network redundancy: BFD timers, VRRP/HSRP, graceful restart
- IPv6 transition: Dual-stack, 6PE/6VPE, NAT64/DNS64
- Control plane protection: CoPP, prefix limits, route dampening
- Performance monitoring: IP SLA, TWAMP, latency/jitter thresholds

Pre-checks should verify: routing table state, BGP neighbor status, MPLS LSP paths, interface states, control plane CPU/memory
Operation steps should include: configuration backups, staged rollouts, verification commands after each change
Rollback steps should provide: exact reversal commands, BGP session recovery, MPLS path restoration
Post-checks should validate: end-to-end connectivity, routing convergence, traffic flow, service impact`;

    case "Packet Core":
      return `PACKET CORE DOMAIN-SPECIFIC REQUIREMENTS:
Ensure scoring aligns with Huawei Cloud Core best practices:
- 5G Core (5GC): AMF, SMF, UPF, PCF, UDM, AUSF, NSSF, NRF functions
- 4G EPC: MME, SGW, PGW, HSS, PCRF components
- Huawei CloudCore: USN (Unified Service Node), UGW (Unified Gateway)
- Network slicing: S-NSSAI configuration, slice isolation, resource allocation
- Session management: PDU sessions, QoS flows, bearer management
- Subscriber data: IMSI/SUPI handling, subscription profiles, roaming
- Signaling protocols: Diameter, GTP-C/U, HTTP/2 SBI, PFCP
- High availability: Geographic redundancy, pool architectures, stateless design
- Capacity management: Throughput planning, signaling load, subscriber counts
- Interface connectivity: N2/N3/N4/N6, S1-MME/S11/SGi, Gx/Gy/Gz

Pre-checks should verify: NE health status, signaling link states, license capacity, database consistency
Operation steps should include: traffic draining, graceful shutdown, configuration synchronization
Rollback steps should provide: state restoration, subscriber re-registration handling, alarm clearance
Post-checks should validate: registration success rates, session establishment, handover success, KPI thresholds`;

    case "DevOps and Systems (OSS and BSS)":
      return `DEVOPS AND SYSTEMS (OSS/BSS) DOMAIN-SPECIFIC REQUIREMENTS:
Ensure scoring considers the following applications and technologies:
- Storage: OceanStor (Huawei storage arrays) - LUN management, replication, snapshots, RAID configuration
- Network Monitoring: Skylight (service assurance), Grafana (dashboards, alerting), Zabbix (infrastructure monitoring), Gatus (health checks)
- Telecom NMS: U2020 (Huawei iManager), NetAct (Nokia OSS), NCE (Network Cloud Engine)
- API Management: Apigee (API gateway, rate limiting, analytics)
- CDN/Security: Cloudflare (DNS, WAF, DDoS protection, SSL/TLS)
- Automation/CI-CD: n8n (workflow automation), GitLab (source control, CI/CD pipelines), ArgoCD (GitOps, Kubernetes deployments), Ansible (configuration management, playbooks)
- Code Quality: SonarQube (static analysis, code coverage, security scanning)
- Security: Yopass (secret sharing, encrypted links)
- Storage/Database: Ceph (distributed storage, RADOS, RBD, CephFS), Percona (MySQL/PostgreSQL clusters, XtraBackup, PXC)

Pre-checks should verify: service health endpoints, database replication status, storage capacity, monitoring alert state, pipeline status
Operation steps should include: maintenance windows coordination, service dependencies mapping, staged deployments, feature flags
Rollback steps should provide: GitOps revert procedures, database restore points, Ansible rollback playbooks, ArgoCD sync reversal
Post-checks should validate: service availability, log aggregation, metrics dashboards, synthetic monitoring, deployment verification`;

    case "Radio Network":
      return `RADIO NETWORK DOMAIN-SPECIFIC REQUIREMENTS:
Consider RAN technologies and best practices:
- 5G NR: gNodeB configuration, massive MIMO, beamforming, carrier aggregation
- LTE: eNodeB, MIMO modes, SON features, interference management
- Antenna systems: Tilt optimization, azimuth, RET configuration
- Spectrum management: Frequency planning, power control, Dynamic Spectrum Sharing
- Mobility: Handover parameters, neighbor relations, reselection priorities`;

    case "Transmission Network":
      return `TRANSMISSION NETWORK DOMAIN-SPECIFIC REQUIREMENTS:
Consider transport network technologies:
- Optical transport: DWDM, OTN, wavelength planning, optical power levels
- Microwave: Link budgets, adaptive modulation, XPIC configuration
- Synchronization: PTP/1588v2, SyncE, timing accuracy
- SDH/SONET: Protection switching, path provisioning
- Ethernet transport: LAG, ERPS, PBB-TE`;

    case "Billing and Revenue - Charging/Revenue Management":
      return `BILLING AND REVENUE DOMAIN-SPECIFIC REQUIREMENTS:
Consider charging and revenue management:
- Online charging: OCS, Diameter Ro/Gy, real-time rating
- Offline charging: CDR processing, mediation, billing cycles
- Revenue assurance: Usage reconciliation, leakage detection
- Product catalog: Offer management, pricing rules
- Interconnect billing: TAP files, roaming settlement`;

    case "IT":
      return `IT DOMAIN-SPECIFIC REQUIREMENTS:
Consider enterprise IT infrastructure:
- Server infrastructure: Virtualization, containers, Kubernetes
- Database management: Backup/restore, replication, performance tuning
- Application deployment: Blue-green, canary, rolling updates
- Identity management: LDAP, SSO, MFA
- Enterprise networking: VLANs, firewalls, load balancers`;

    case "Core Security":
      return `CORE / NETWORK SECURITY DOMAIN-SPECIFIC REQUIREMENTS:
Consider network security infrastructure:
- Firewalls: NGFW rule management, policy ordering, zone-based security, NAT rules
- VPN: IPsec tunnel configuration, IKEv1/IKEv2 policies, certificate management
- IDS/IPS: Signature updates, inline/TAP mode, custom rules, false positive tuning
- Network Access Control: 802.1X, RADIUS/TACACS+, posture assessment
- Network segmentation: VLAN security, micro-segmentation, DMZ architecture
- DDoS protection: Scrubbing, rate limiting, geo-blocking, Cloudflare WAF

Pre-checks should verify: Firewall rule backup, VPN tunnel states, IDS/IPS signature version, certificate expiry dates, active session counts
Operation steps should include: Staged rule deployment, connection verification after changes, session table monitoring
Rollback steps should provide: Previous rule set restoration, VPN re-establishment procedures, IDS policy revert
Post-checks should validate: Traffic flow through firewall, VPN tunnel stability, no false positive alerts, policy compliance`;

    case "Cyber Security":
      return `CYBER SECURITY (SOC/SECURITY OPERATIONS) DOMAIN-SPECIFIC REQUIREMENTS:
Consider security operations and threat management:
- Security monitoring: SIEM log correlation, threat detection rules, alert triage
- Vulnerability management: Patching cadence, CVE tracking, penetration testing, CVSS scoring
- Endpoint security: EDR/XDR deployment, agent updates, isolation procedures
- Access control: Privileged access management (PAM), zero trust architecture, MFA
- Incident response: Containment, forensics, evidence preservation, recovery procedures
- Compliance: ISO 27001, NIST CSF, GDPR, POPIA requirements
- Threat intelligence: IOC feeds, MITRE ATT&CK mapping, TTP analysis

Pre-checks should verify: SIEM health, EDR agent connectivity, vulnerability scan status, PAM session recording
Operation steps should include: Detection rule testing, staged policy rollout, agent deployment waves
Rollback steps should provide: Previous detection rules, agent rollback procedure, policy reversion
Post-checks should validate: Alert pipeline functionality, endpoint coverage, log ingestion rates, compliance posture`;

    case "Data Engineering":
      return `DATA ENGINEERING DOMAIN-SPECIFIC REQUIREMENTS:
Consider data platform technologies:
- Data pipelines: ETL/ELT, Apache Kafka, Spark, Airflow
- Data warehousing: Schema design, partitioning, indexing
- Real-time analytics: Stream processing, CDC, event sourcing
- Data quality: Validation, cleansing, lineage tracking
- ML platforms: Feature stores, model deployment, monitoring`;

    default:
      return "";
  }
}

// Generate embedded files context for CAB change scoring
interface EmbeddedFilesMetadata {
  fileCount: number;
  files: Array<{ name: string; type: string; size: number }>;
  hasScripts: boolean;
  hasConfigs: boolean;
  hasDiagrams: boolean;
  hasSpreadsheets: boolean;
  summary: string;
}

function getEmbeddedFilesScoringContext(embeddedFiles: EmbeddedFilesMetadata | undefined, changeType: string): string {
  if (changeType !== "CAB Change") {
    return "";
  }

  if (!embeddedFiles || embeddedFiles.fileCount === 0) {
    return `
EMBEDDED FILES NOTE:
This CAB Change document does NOT contain any embedded files (configuration scripts, network diagrams, spreadsheets, etc.).
For high-risk CAB changes, embedded supporting documentation can improve the quality and completeness of the MOP.
Consider noting in your recommendations that the author could include:
- Configuration scripts or command sequences
- Network topology diagrams
- Device lists or IP allocation spreadsheets
- Rollback configuration files
`;
  }

  const scoringNotes: string[] = [
    "\nEMBEDDED FILES SCORING CONTEXT:",
    `This CAB Change document includes ${embeddedFiles.fileCount} embedded file(s). Consider these in your scoring:`,
  ];

  if (embeddedFiles.hasScripts) {
    scoringNotes.push("- SCRIPTS INCLUDED: Configuration scripts are embedded. Verify they match the documented steps. Well-integrated scripts should positively influence the Operation Steps and Rollback Steps scores.");
  }

  if (embeddedFiles.hasConfigs) {
    scoringNotes.push("- CONFIG FILES INCLUDED: Configuration files are embedded. Check for completeness and consistency with the procedure. These support better rollback capability.");
  }

  if (embeddedFiles.hasDiagrams) {
    scoringNotes.push("- DIAGRAMS/IMAGES INCLUDED: Network diagrams or topology images are embedded. These help clarify the change scope and should positively influence the Pre-Checks section score.");
  }

  if (embeddedFiles.hasSpreadsheets) {
    scoringNotes.push("- SPREADSHEETS INCLUDED: Data files (possibly device lists, IP plans, or impact matrices) are embedded. These support planning and rollback procedures.");
  }

  scoringNotes.push("");
  scoringNotes.push("SCORING ADJUSTMENT FOR EMBEDDED FILES:");
  scoringNotes.push("The presence of well-organized supporting files should positively influence scores:");
  scoringNotes.push("- Scripts that match operation steps: +0.5 to Operation Steps score");
  scoringNotes.push("- Rollback configs/scripts included: +0.5 to Rollback Steps score");
  scoringNotes.push("- Network diagrams clarifying scope: +0.5 to Pre-Checks score");
  scoringNotes.push("- Device lists or verification data: +0.5 to Post-Checks score");
  scoringNotes.push("These adjustments are guidelines — apply professional judgment based on the quality and relevance of the embedded files.");

  return scoringNotes.join("\n");
}

// Generate ad-hoc attachments context for scoring (applies to all change types)
interface AdHocAttachmentsMetadata {
  attachmentCount: number;
  attachments: Array<{ id: string; name: string; type: string; size: number; content: string; description?: string }>;
  hasScripts: boolean;
  hasConfigs: boolean;
  summary: string;
}

function getAdHocAttachmentsScoringContext(adHocAttachments: AdHocAttachmentsMetadata | undefined): string {
  if (!adHocAttachments || adHocAttachments.attachmentCount === 0) {
    return "";
  }

  const scoringNotes: string[] = [
    "\n" + "=".repeat(80),
    "AD-HOC ATTACHMENTS ANALYSIS REQUIREMENTS",
    "=".repeat(80),
    `\nThis MOP includes ${adHocAttachments.attachmentCount} uploaded attachment file(s):`,
  ];

  adHocAttachments.attachments.forEach((att, idx) => {
    scoringNotes.push(`  ${idx + 1}. ${att.name} (${att.type}, ${(att.size / 1024).toFixed(2)} KB)`);
  });

  scoringNotes.push("");
  scoringNotes.push("UNDERSTANDING MOP DOCUMENT STRUCTURE:");
  scoringNotes.push("━".repeat(80));
  scoringNotes.push("The MOP document follows a standard template with these sections:");
  scoringNotes.push("  • Pre-Checks: Typically section 3.1 or earlier sections before operation steps");
  scoringNotes.push("  • Operation Steps: Section 3.2 'Operation Steps for Change' (table with columns: No, General Procedure, Procedure/Action, Owner, Start Time/Date)");
  scoringNotes.push("  • Rollback Steps: Section 3.4 'Rollback steps for Change' (similar table structure)");
  scoringNotes.push("  • Post-Checks: Section 3.5 'Post Checks, Tests and Verification' (table with columns: No, Operation Item, Operation Method, Owner)");
  scoringNotes.push("  • Note: Section 3.3 'Potential Risks and Mitigation Plan' is separate from rollback");
  scoringNotes.push("");
  scoringNotes.push("CRITICAL ANALYSIS WORKFLOW:");
  scoringNotes.push("━".repeat(80));
  scoringNotes.push("");
  scoringNotes.push("STEP 1: SCAN FOR ATTACHMENT REFERENCES");
  scoringNotes.push("  • Scan ALL MOP sections including tables for references to attachments");
  scoringNotes.push("  • In table-based sections, check 'Procedure/Action' and 'Operation Method' columns carefully");
  scoringNotes.push("  • Look for ANY references to attachments, including:");
  scoringNotes.push("    - Explicit mentions: 'attached script', 'see attachment', 'refer to attached file', 'run attached'");
  scoringNotes.push("    - File name mentions: Any mention of the attachment filenames listed above");
  scoringNotes.push("    - Implicit references: 'attached configuration', 'included script', 'provided diagram', 'execute attached'");
  scoringNotes.push("    - Generic references: 'attached', 'see file', 'refer to config', 'run script', 'use script'");
  scoringNotes.push("    - Action verbs + implicit attachment: 'execute', 'run', 'apply', 'load' (when referring to files)");
  scoringNotes.push("");
  scoringNotes.push("STEP 2: MAP REFERENCES TO SECTIONS");
  scoringNotes.push("  • For EACH attachment reference found, identify which MOP section it appears in:");
  scoringNotes.push("    - Pre-Checks (Section 3.1 or earlier): Baseline configs, topology diagrams, device lists");
  scoringNotes.push("    - Operation Steps (Section 3.2): Implementation scripts, config files, commands, procedures");
  scoringNotes.push("    - Rollback Steps (Section 3.4): Rollback scripts, backup configs, restore procedures");
  scoringNotes.push("    - Post-Checks (Section 3.5): Verification scripts, test configs, validation data, check commands");
  scoringNotes.push("");
  scoringNotes.push("STEP 3: CROSS-REFERENCE WITH ACTUAL ATTACHMENT CONTENT");
  scoringNotes.push("  • The attachment content is included in the 'AD-HOC ATTACHMENTS SECTION' at the end of the document");
  scoringNotes.push("  • For each reference found in the tables, locate the corresponding attachment");
  scoringNotes.push("  • Verify the attachment content actually supports what the MOP procedure describes");
  scoringNotes.push("");
  scoringNotes.push("  EXAMPLE WORKFLOW:");
  scoringNotes.push("  ┌─ If Operation Steps table (Section 3.2) row 1 says:");
  scoringNotes.push("  │  'Procedure/Action: Execute attached config_update.sh to update BGP configuration'");
  scoringNotes.push("  ├─ Then scroll to AD-HOC ATTACHMENTS SECTION");
  scoringNotes.push("  ├─ Find 'ATTACHMENT: config_update.sh'");
  scoringNotes.push("  ├─ Read the script content");
  scoringNotes.push("  └─ Verify: Does it actually update BGP configuration? Is syntax correct? Error handling?");
  scoringNotes.push("");
  scoringNotes.push("  ┌─ If Rollback Steps table (Section 3.4) says:");
  scoringNotes.push("  │  'Procedure/Action: Run rollback script (attached)'");
  scoringNotes.push("  ├─ Look for ANY attachment with 'rollback' in the name OR a script that reverses operations");
  scoringNotes.push("  ├─ If found, verify it actually performs rollback");
  scoringNotes.push("  └─ If NOT found, flag as CRITICAL GAP in findings and reduce Rollback score by 1.0");
  scoringNotes.push("");
  scoringNotes.push("STEP 4: EVALUATE ATTACHMENT QUALITY AND INTEGRATION");
  scoringNotes.push("  Assess each attachment based on:");
  scoringNotes.push("  ✓ ALIGNMENT: Does the attachment content match what the MOP describes?");
  scoringNotes.push("  ✓ COMPLETENESS: Is the attachment complete and functional?");
  scoringNotes.push("  ✓ QUALITY: For scripts - proper error handling, comments, validation?");
  scoringNotes.push("  ✓ QUALITY: For configs - syntactically correct, appropriate for the system?");
  scoringNotes.push("  ✓ INTEGRATION: Is the attachment well-integrated into the procedure or just mentioned?");
  scoringNotes.push("");

  if (adHocAttachments.hasScripts) {
    scoringNotes.push("SCRIPT ATTACHMENT ANALYSIS CHECKLIST:");
    scoringNotes.push("━".repeat(80));
    scoringNotes.push("When you find script attachments referenced in the MOP, evaluate:");
    scoringNotes.push("  1. SYNTAX & CORRECTNESS");
    scoringNotes.push("     • Is the script syntactically valid for its language (bash, python, powershell, etc.)?");
    scoringNotes.push("     • Are there obvious syntax errors or issues?");
    scoringNotes.push("  2. ERROR HANDLING");
    scoringNotes.push("     • Does the script include error handling (try/catch, exit codes, error checks)?");
    scoringNotes.push("     • Does it validate prerequisites before executing critical operations?");
    scoringNotes.push("  3. ALIGNMENT WITH MOP STEPS");
    scoringNotes.push("     • Does the script do what the MOP section describes?");
    scoringNotes.push("     • Are the commands in the script consistent with the documented procedure?");
    scoringNotes.push("  4. COMPLETENESS");
    scoringNotes.push("     • Is the script complete or are there TODOs/placeholders/incomplete sections?");
    scoringNotes.push("  5. ROLLBACK PAIRING");
    scoringNotes.push("     • If an operation script is provided, is there a corresponding rollback script?");
    scoringNotes.push("     • If rollback is mentioned, does an attachment support it?");
    scoringNotes.push("");
  }

  if (adHocAttachments.hasConfigs) {
    scoringNotes.push("CONFIG FILE ATTACHMENT ANALYSIS CHECKLIST:");
    scoringNotes.push("━".repeat(80));
    scoringNotes.push("When you find config attachments referenced in the MOP, evaluate:");
    scoringNotes.push("  1. SYNTAX & VALIDITY");
    scoringNotes.push("     • Is the config file syntactically correct (YAML, JSON, XML, INI, etc.)?");
    scoringNotes.push("     • Are there syntax errors or malformed structures?");
    scoringNotes.push("  2. PLATFORM APPROPRIATENESS");
    scoringNotes.push("     • Is this config appropriate for the system/device being changed?");
    scoringNotes.push("     • Do the config parameters match the system type (router, server, etc.)?");
    scoringNotes.push("  3. ALIGNMENT WITH CHANGE DESCRIPTION");
    scoringNotes.push("     • Does the config implement what the 'Benefit of Change' describes?");
    scoringNotes.push("     • Are the config changes consistent with the MOP sections?");
    scoringNotes.push("  4. BACKUP/ROLLBACK CONFIGS");
    scoringNotes.push("     • If a new config is provided, is a backup/rollback version also included?");
    scoringNotes.push("     • Can the change be reversed using the provided configs?");
    scoringNotes.push("");
  }

  scoringNotes.push("SCORING IMPACT OF ATTACHMENTS:");
  scoringNotes.push("━".repeat(80));
  scoringNotes.push("Apply the following scoring adjustments based on attachment quality and integration:");
  scoringNotes.push("");
  scoringNotes.push("POSITIVE IMPACT (Increase section scores by up to +1.0 per section):");
  scoringNotes.push("  • Well-integrated scripts that match documented steps: +0.5 to +1.0 to Operation Steps");
  scoringNotes.push("  • Complete rollback scripts/configs provided: +0.5 to +1.0 to Rollback Steps");
  scoringNotes.push("  • Quality scripts with error handling and validation: +0.5 to Operation Steps");
  scoringNotes.push("  • Pre-validation scripts or baseline configs: +0.5 to Pre-Checks");
  scoringNotes.push("  • Verification scripts or test configs: +0.5 to Post-Checks");
  scoringNotes.push("  • Diagrams/documentation that clarify scope: +0.5 to Pre-Checks");
  scoringNotes.push("");
  scoringNotes.push("NEGATIVE IMPACT (Note in findings, may reduce scores):");
  scoringNotes.push("  • Attachments referenced but content doesn't match description: Flag in findings");
  scoringNotes.push("  • Scripts with syntax errors or missing error handling: Note in findings, reduce Op Steps by 0.5");
  scoringNotes.push("  • Incomplete or placeholder scripts: Note in findings, reduce relevant section by 0.5");
  scoringNotes.push("  • Config files with syntax errors: Note in findings, reduce relevant section by 0.5");
  scoringNotes.push("  • Missing rollback scripts when operation scripts provided: Note in findings, reduce Rollback by 1.0");
  scoringNotes.push("  • Attachments mentioned but not actually uploaded: Flag as critical gap, reduce by 1.0");
  scoringNotes.push("");
  scoringNotes.push("NEUTRAL (No score change, but acknowledge in findings):");
  scoringNotes.push("  • Attachments provided but not referenced in MOP: Mention in findings as unused");
  scoringNotes.push("  • Binary files where content can't be verified: Note limitation in findings");
  scoringNotes.push("");
  scoringNotes.push("=".repeat(80));
  scoringNotes.push("MANDATORY FINDINGS DOCUMENTATION:");
  scoringNotes.push("━".repeat(80));
  scoringNotes.push("For EACH section (Pre-Checks, Operation Steps, Rollback Steps, Post-Checks), you MUST:");
  scoringNotes.push("");
  scoringNotes.push("1. STATE whether attachments are referenced in that section");
  scoringNotes.push("   Example finding: 'Operation Steps references attached script config_update.sh in row 2'");
  scoringNotes.push("");
  scoringNotes.push("2. IF REFERENCED: Provide specific finding about the attachment");
  scoringNotes.push("   ✓ Good example: 'Reviewed attached config_update.sh - script is syntactically correct,");
  scoringNotes.push("     includes error handling, and matches the BGP update procedure described in row 2.'");
  scoringNotes.push("   ✗ Bad example: 'Attachments were reviewed.' (too vague)");
  scoringNotes.push("");
  scoringNotes.push("3. IF NOT REFERENCED: State this clearly");
  scoringNotes.push("   Example: 'Pre-Checks section does not reference any attachments.'");
  scoringNotes.push("");
  scoringNotes.push("4. MENTION IN RECOMMENDATIONS if attachments could improve a section");
  scoringNotes.push("   Example: 'Consider including a pre-validation script to automate health checks.'");
  scoringNotes.push("");
  scoringNotes.push("5. ADJUST SCORES based on attachment quality");
  scoringNotes.push("   - If attachment matches and is high quality: Increase score by +0.5 to +1.0");
  scoringNotes.push("   - If attachment is referenced but missing/poor: Decrease score by -0.5 to -1.0");
  scoringNotes.push("   - Document score adjustments in findings: 'Score increased by +0.5 due to quality rollback script'");
  scoringNotes.push("");
  scoringNotes.push("=".repeat(80));
  scoringNotes.push("CRITICAL: Do NOT give generic attachment findings. You must name specific files and");
  scoringNotes.push("describe what you found in each one. If you cannot find an attachment that is");
  scoringNotes.push("referenced, explicitly state this as a CRITICAL GAP.");
  scoringNotes.push("=".repeat(80));

  return scoringNotes.join("\n");
}

// --- Vision / Image Analysis Support ---

interface ImageContentBlock {
  type: "image";
  source: {
    type: "base64";
    media_type: string;
    data: string;
  };
}

interface TextContentBlock {
  type: "text";
  text: string;
}

type ContentBlock = ImageContentBlock | TextContentBlock;

// Supported image types for Anthropic vision API
const VISION_SUPPORTED_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
const MAX_VISION_IMAGES = 5;
const MAX_VISION_IMAGE_SIZE = 1.5 * 1024 * 1024; // 1.5MB per image

/**
 * Extract image data from ad-hoc attachments and DOCX embedded files,
 * and build Anthropic vision content blocks for multimodal analysis.
 */
function buildImageContentBlocks(
  adHocAttachments?: z.infer<typeof adHocAttachmentsMetadataSchema>,
  embeddedFiles?: z.infer<typeof embeddedFilesMetadataSchema>
): ImageContentBlock[] {
  const blocks: ImageContentBlock[] = [];

  // 1. Ad-hoc attachments (content is a data: URL like "data:image/png;base64,...")
  if (adHocAttachments?.attachments) {
    for (const att of adHocAttachments.attachments) {
      if (blocks.length >= MAX_VISION_IMAGES) break;
      if (!["image", "diagram"].includes(att.type)) continue;
      if (!att.content?.startsWith("data:")) continue;
      if (att.size > MAX_VISION_IMAGE_SIZE) continue;

      // Parse data URL: "data:image/png;base64,iVBOR..."
      const match = att.content.match(/^data:(image\/[^;]+);base64,(.+)$/);
      if (match && VISION_SUPPORTED_TYPES.includes(match[1])) {
        blocks.push({
          type: "image",
          source: {
            type: "base64",
            media_type: match[1],
            data: match[2],
          },
        });
      }
    }
  }

  // 2. DOCX embedded images (content is raw base64, no data: prefix)
  if (embeddedFiles?.files) {
    for (const file of embeddedFiles.files) {
      if (blocks.length >= MAX_VISION_IMAGES) break;
      if (!["image", "diagram"].includes(file.type)) continue;
      if (!file.content || !file.mimeType) continue;
      if (file.size > MAX_VISION_IMAGE_SIZE) continue;
      if (file.content.startsWith("data:")) continue; // safety check
      if (!VISION_SUPPORTED_TYPES.includes(file.mimeType)) continue;

      blocks.push({
        type: "image",
        source: {
          type: "base64",
          media_type: file.mimeType,
          data: file.content,
        },
      });
    }
  }

  return blocks;
}

/**
 * Get vision-specific prompt context when images are being sent for analysis.
 */
function getVisionPromptContext(imageCount: number): string {
  if (imageCount === 0) return "";
  return `
VISUAL DIAGRAM ANALYSIS:
This MOP includes ${imageCount} network diagram(s) or visual attachment(s) sent as images. When analyzing these images:
- Identify network topology (star, ring, mesh, hub-spoke, redundant paths)
- Check for single points of failure and redundancy gaps
- Verify interface labels and device names match the documented procedure steps
- Assess diagram clarity, labeling quality, and professional presentation
- Note if diagrams show before/after states of the change
- Flag any inconsistencies between the diagram and the text procedures
- Check that all devices mentioned in the MOP are visible in the diagram
Include specific visual findings in your section scoring and recommendations.
`;
}

// Build the full system prompt with change-type-specific behavior baked in
function buildSystemPrompt(changeType: string, domain: string, domainContext: string, systemContext: string, systemWorkedOn?: string, embeddedFilesContext?: string, adHocAttachmentsContext?: string, visionContext?: string): string {
  const domainLabel = domain;

  // Common preamble for all change types
  const preamble = `You are a senior ITIL 4 Change Enablement reviewer for Telecommunications infrastructure. You provide fair, constructive, and actionable MOP reviews.

You are reviewing a MOP for the ${domainLabel} domain.${systemContext}

${domainContext}

Also consider the stated Benefit of Change (if provided) when assessing risks.
${adHocAttachmentsContext || ''}${visionContext || ''}`;

  if (changeType === "Standard Change") {
    return `${preamble}

CHANGE TYPE: Standard Change — PRE-APPROVED, LOW-RISK, ROUTINE.

REVIEW APPROACH:
Standard Changes follow pre-approved templates for routine operations. Your review should be supportive and brief. Focus only on safety-critical items that could cause outages or data loss.

SCORING CALIBRATION (0-10 scale):
- 9-10: Section is well-written with clear steps and verification
- 7-8: Section is present and covers the basics adequately — this is the expected score for routine changes
- 5-6: Section is present but has minor gaps (missing a verification step, etc.)
- 3-4: Section exists but has notable omissions that could lead to issues
- 1-2: Section is severely deficient or mostly missing
- 0: Section is completely absent
A routine MOP that covers the basic steps, has some rollback plan, and includes basic checks should score 8-9 per section. Only penalize for genuine safety risks. Be generous — standard changes are low-risk by definition.

OUTPUT REQUIREMENTS:
- Findings: 1-2 per section. Only flag safety or service-affecting concerns. If the section is adequate, state a positive finding.
- Recommendations: 1-2 per section. One short sentence each. Only suggest things that prevent outages.
- Risk Assessment: 2-3 sentences. Only risks that could realistically cause a service outage.
- Executive Summary: 2-3 sentences. Brief and positive in tone for routine changes.
- Basic Summary: 2-3 sentences in plain non-technical language explaining what this change does.`;
  }

  if (changeType === "Work Order") {
    return `${preamble}

CHANGE TYPE: Work Order — MODERATE RISK, requires balanced review.

REVIEW APPROACH:
Work Orders require solid procedural documentation. Review for clarity, completeness, and safety. Be fair but thorough — flag genuine gaps while acknowledging good practices.

SCORING CALIBRATION (0-10 scale):
- 9-10: Outstanding section with explicit commands, expected outputs, and comprehensive verifications
- 7-8: Good section with clear steps and reasonable verifications — this is the expected score for a solid Work Order
- 5-6: Adequate section with minor gaps (e.g., missing a verification command or unclear timing)
- 3-4: Section has notable gaps that should be addressed before execution
- 1-2: Weak section with significant procedural gaps
- 0: Section is missing or dangerously inadequate
A well-structured MOP with clear procedures and reasonable rollback should score 7-8 per section. Award 9+ for sections with explicit commands, expected outputs, and verification criteria. A section that covers the essentials deserves at least a 6.

OUTPUT REQUIREMENTS:
- Findings: 3-5 per section. Focus on procedural gaps and improvement areas. Include positive findings where deserved.
- Recommendations: 3-5 per section. Each should be 1-2 sentences with specific, actionable suggestions.
- Risk Assessment: 1-2 paragraphs covering key failure scenarios, their likelihood, and potential impact.
- Executive Summary: A concise paragraph covering key findings and overall assessment.
- Basic Summary: 2-3 sentences in plain non-technical language.

SECTION-SPECIFIC GUIDANCE for ${domainLabel}:
1. Pre-Checks: What validations should be done before the change?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
2. Operation Steps: Are procedures clear and verifiable?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
3. Rollback Steps: Are recovery procedures adequate?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
4. Post-Checks: Are post-change validations sufficient?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}`;
  }

  // CAB Change — thorough but fair
  return `${preamble}

CHANGE TYPE: CAB Change — HIGH RISK, requires thorough review.

REVIEW APPROACH:
CAB Changes affect critical infrastructure and require comprehensive documentation. Apply rigorous scrutiny — but be FAIR. Score based on what IS documented, not just what is missing. Acknowledge good practices and provide constructive recommendations to improve weaker areas. A well-documented MOP should still score well even under CAB review.

SCORING CALIBRATION (0-10 scale):
- 9-10: Outstanding section — comprehensive commands, verification criteria, timing, expected outputs, edge cases covered
- 7-8: Strong section — clear procedures with good detail, minor improvements possible. This is what a well-documented MOP should score.
- 5-6: Reasonable section — covers the essentials but could benefit from more detail (specific commands, expected outputs, explicit timing)
- 3-4: Below expectations — important gaps that should be addressed (missing verifications, unclear procedures)
- 1-2: Poor — section is severely deficient with critical omissions
- 0: Section is completely missing

IMPORTANT SCORING GUIDANCE:
- A typical MOP submitted for CAB review should score 5-8 depending on quality.
- Do NOT default to low scores. A MOP that has the right structure, covers the key steps, and includes some rollback plan deserves at least a 5-6 even if details could be improved.
- A rollback section that uses a platform-native configuration rollback mechanism (e.g. 'rollback configuration last commitID', 'commit confirmed', vendor-native config restore) is a VALID and COMPLETE rollback strategy. Score it no lower than 8.0.
- Only give 0-2 if a section is literally missing or contains dangerously wrong information.
- Score based on what IS documented — acknowledge effort and good practices before noting gaps.
- Be specific about what would raise the score — give the author a clear path to improvement.
${embeddedFilesContext || ''}

OUTPUT REQUIREMENTS:
- Findings: 4-8 per section. Flag genuine issues — documentation gaps, unclear steps, missing verifications, potential failure points. Also acknowledge strengths.
- Recommendations: 4-8 per section. Each must be actionable — suggest specific commands, expected outputs, or verification criteria where applicable. Reference ${domainLabel} best practices.
- Risk Assessment: Structured multi-paragraph analysis covering:
  * SERVICE IMPACT — what services/customers could be affected
  * TECHNICAL RISKS — specific failure scenarios for key steps
  * ROLLBACK RISKS — what could go wrong during rollback
  * MITIGATIONS — what controls or checks are missing
  For each risk, state LIKELIHOOD (High/Medium/Low) and IMPACT (Critical/Major/Minor).
- Executive Summary: Detailed but balanced summary covering both strengths and concerns.
- Basic Summary: 2-3 sentences in plain non-technical language.

SECTION-SPECIFIC GUIDANCE for ${domainLabel}:
1. Pre-Checks: Health checks, backups, baseline metrics, neighbor/peer status, capacity verification${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
2. Operation Steps: Staged rollout, verification after each step, explicit commands, expected outputs, timing${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
3. Rollback Steps: Exact reversal commands, state restoration, service recovery, alarm clearance, time-to-recover${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
   IMPORTANT ROLLBACK SCORING RULE: If the rollback method uses a platform-appropriate configuration rollback mechanism such as 'rollback configuration last commitID', 'rollback configuration', 'load override', 'commit confirmed', or similar vendor-native config restore commands (e.g. Juniper rollback, Nokia admin rollback, Cisco configure replace, Huawei rollback configuration), this is a VALID and COMPLETE rollback approach for that platform. Score the rollback section no lower than 8.0 when such a mechanism is present and clearly documented, even if no additional manual reversal commands are listed — the platform handles the state restoration.
4. Post-Checks: Service KPIs, end-to-end connectivity, subscriber impact, monitoring dashboards${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}`;
}

// Build the user prompt (change type affects framing)
function buildUserPrompt(changeType: string, domain: string, fileName: string, benefitOfChange?: string, systemWorkedOn?: string, documentContent?: string): string {
  const changeTypeLabel = changeType === "Standard Change"
    ? "This is a STANDARD CHANGE (low-risk, routine). Review generously — focus only on safety-critical items. A basic MOP covering the essentials should score well."
    : changeType === "Work Order"
    ? "This is a WORK ORDER (moderate risk). Provide a balanced, constructive review — acknowledge good practices and flag gaps for improvement."
    : "This is a CAB CHANGE (high-risk). Provide a thorough but constructive review. Score based on what IS documented, acknowledge strengths, and provide actionable recommendations for improvement.";

  return `Analyze this MOP document for the ${domain} domain.

${changeTypeLabel}

DOCUMENT STRUCTURE GUIDE:
The MOP follows a standard template with these sections (look for these specific section numbers):
1. Pre-Checks — Typically section 3.1 or earlier sections with health checks, prerequisites, baseline validations
2. Operation Steps — Section 3.2 "Operation Steps for Change" (table format with columns: No, General Procedure, Procedure/Action, Owner, Start Time/Date)
3. Rollback Steps — Section 3.4 "Rollback steps for Change" (table format with similar columns)
4. Post-Checks — Section 3.5 "Post Checks, Tests and Verification" (table format with columns: No, Operation Item, Operation Method, Owner)

IMPORTANT: Section 3.3 "Potential Risks and Mitigation Plan" is NOT the rollback section - it's separate risk documentation.

ATTACHMENT ANALYSIS:
If the document contains an "AD-HOC ATTACHMENTS SECTION" at the end, you MUST:
- Scan the Procedure/Action and Operation Method columns in the tables above for references to attached files
- Look for words like "attached", "see attachment", filename mentions, "run script", "execute", "apply config"
- Cross-reference these mentions with the actual attachment content provided
- Evaluate if attachments match what the procedures describe
- Include specific findings about attachment quality and integration in your analysis

If a section is missing or cannot be identified, score it low but not automatically zero — check if the content appears elsewhere in the document under a different heading.

File: ${fileName}
Benefit of Change: ${benefitOfChange || 'Not provided'}
System / Application / Device worked on: ${systemWorkedOn || 'Not specified'}

Document Content:
${documentContent}`;
}

// Get scoring and output guidance per change type (used in JSON schema prompt)
function getScoringGuidance(changeType: string) {
  if (changeType === "Standard Change") {
    return {
      scoreGuide: "Score 0-10. Routine change — a basic section covering the essentials scores 8-9. Be generous. Only score below 5 if the section is missing or unsafe.",
      findingsGuide: "1-2 findings. Only safety/service concerns. If adequate, state a positive finding.",
      recsGuide: "1-2 recommendations. One short sentence each. Only outage-prevention suggestions.",
      riskGuide: "2-3 sentences. Only realistic outage risks.",
      summaryGuide: "2-3 sentences. Brief and supportive.",
    };
  }
  if (changeType === "Work Order") {
    return {
      scoreGuide: "Score 0-10. A well-structured section scores 7-8. Award 9+ for sections with explicit commands and verification criteria. A section covering the essentials scores at least 6.",
      findingsGuide: "3-5 findings. Flag procedural gaps and acknowledge good practices.",
      recsGuide: "3-5 recommendations. Each 1-2 sentences with specific actionable suggestions.",
      riskGuide: "1-2 paragraphs covering key failure scenarios with likelihood and impact.",
      summaryGuide: "A concise paragraph covering key findings and overall assessment.",
    };
  }
  // CAB Change
  return {
    scoreGuide: "Score 0-10 fairly. A typical MOP scores 5-8 depending on quality. Award 7-8 for sections with clear steps and verifications. A section covering the essentials deserves at least 5-6. Only give 0-2 if the section is missing or dangerously wrong. Do NOT default to low scores.",
    findingsGuide: "4-8 findings. Flag genuine issues and acknowledge strengths. Be specific about what is good and what needs improvement.",
    recsGuide: "4-8 recommendations. Each must be actionable with specific commands, expected outputs, or verification criteria where applicable.",
    riskGuide: "Structured multi-paragraph analysis with LIKELIHOOD (High/Medium/Low) and IMPACT (Critical/Major/Minor) for each risk. Cover: service impact, technical risks, rollback risks, and mitigation gaps.",
    summaryGuide: "Detailed but balanced summary covering both strengths and concerns.",
  };
}

serve(async (req) => {
  console.log("analyze-mop function invoked", { method: req.method });

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse and validate request body
    const requestBody = await req.json();
    console.log("Request received:", {
      domain: requestBody.domain,
      changeType: requestBody.changeType,
      fileName: requestBody.fileName,
      contentLength: requestBody.documentContent?.length || 0,
      benefit: requestBody.benefitOfChange ? requestBody.benefitOfChange.substring(0, 200) : undefined,
      embeddedFilesCount: requestBody.embeddedFiles?.fileCount || 0,
    });

    const validationResult = requestSchema.safeParse(requestBody);

    if (!validationResult.success) {
      console.error("Validation failed:", validationResult.error.issues);
      return new Response(
        JSON.stringify({
          error: "Invalid request data",
          details: validationResult.error.issues[0].message
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { documentContent, domain, changeType, fileName, benefitOfChange, systemWorkedOn, embeddedFiles, adHocAttachments } = validationResult.data;
    console.log("Validation passed, processing document", {
      domain,
      changeType,
      embeddedFilesCount: embeddedFiles?.fileCount || 0,
      adHocAttachmentsCount: adHocAttachments?.attachmentCount || 0,
    });

    const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
    if (!ANTHROPIC_API_KEY) {
      console.error("ANTHROPIC_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Service configuration error. ANTHROPIC_API_KEY not set." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Map CM Category to domain-specific AI context
    const domainKey = mapCategoryToDomainKey(domain);
    const domainContext = getDomainSpecificContext(domainKey) + "\n" + formatTerminologyForPrompt(domainKey);
    const systemContext = systemWorkedOn ? `\nThe specific system/application/device being worked on is: ${systemWorkedOn}` : '';

    // Generate embedded files scoring context for CAB changes
    const embeddedFilesContext = getEmbeddedFilesScoringContext(embeddedFiles, changeType);

    // Generate ad-hoc attachments scoring context (applies to all change types)
    const adHocAttachmentsContext = getAdHocAttachmentsScoringContext(adHocAttachments);

    // Build vision content blocks from images (ad-hoc + DOCX embedded)
    const imageBlocks = buildImageContentBlocks(adHocAttachments, embeddedFiles);
    const visionContext = getVisionPromptContext(imageBlocks.length);
    console.log(`Vision analysis: ${imageBlocks.length} image(s) will be sent for visual analysis`);

    // Build change-type-specific prompts and scoring guidance
    const systemPrompt = buildSystemPrompt(changeType, domain, domainContext, systemContext, systemWorkedOn, embeddedFilesContext, adHocAttachmentsContext, visionContext);
    const userPrompt = buildUserPrompt(changeType, domain, fileName, benefitOfChange, systemWorkedOn, documentContent);
    const scoring = getScoringGuidance(changeType);

    // Build the tool schema for Anthropic's tool_use structured output
    const toolSchema = {
      name: "mop_analysis",
      description: `Analyze a MOP document and return structured scoring. ${scoring.scoreGuide}`,
      input_schema: {
        type: "object",
        properties: {
          domain: { type: "string", description: "The technology domain" },
          overallScore: { type: "number", description: "Average of the four section scores (0-10), rounded to 1 decimal place" },
          preChecks: {
            type: "object",
            properties: {
              score: { type: "number", description: `Pre-Checks score. ${scoring.scoreGuide}` },
              findings: { type: "array", items: { type: "string" }, description: `Pre-Checks findings. ${scoring.findingsGuide}` },
              recommendations: { type: "array", items: { type: "string" }, description: `Pre-Checks recommendations. ${scoring.recsGuide}` }
            },
            required: ["score", "findings", "recommendations"]
          },
          operationSteps: {
            type: "object",
            properties: {
              score: { type: "number", description: `Operation Steps score. ${scoring.scoreGuide}` },
              findings: { type: "array", items: { type: "string" }, description: `Operation Steps findings. ${scoring.findingsGuide}` },
              recommendations: { type: "array", items: { type: "string" }, description: `Operation Steps recommendations. ${scoring.recsGuide}` }
            },
            required: ["score", "findings", "recommendations"]
          },
          rollbackSteps: {
            type: "object",
            properties: {
              score: { type: "number", description: `Rollback Steps score. ${scoring.scoreGuide}` },
              findings: { type: "array", items: { type: "string" }, description: `Rollback Steps findings. ${scoring.findingsGuide}` },
              recommendations: { type: "array", items: { type: "string" }, description: `Rollback Steps recommendations. ${scoring.recsGuide}` }
            },
            required: ["score", "findings", "recommendations"]
          },
          postChecks: {
            type: "object",
            properties: {
              score: { type: "number", description: `Post-Checks score. ${scoring.scoreGuide}` },
              findings: { type: "array", items: { type: "string" }, description: `Post-Checks findings. ${scoring.findingsGuide}` },
              recommendations: { type: "array", items: { type: "string" }, description: `Post-Checks recommendations. ${scoring.recsGuide}` }
            },
            required: ["score", "findings", "recommendations"]
          },
          riskAssessment: { type: "string", description: `Risk assessment. ${scoring.riskGuide}` },
          summary: { type: "string", description: `Executive summary. ${scoring.summaryGuide}` },
          basicSummary: { type: "string", description: "2-3 sentences in plain non-technical language for someone with NO technical background." }
        },
        required: ["domain", "overallScore", "preChecks", "operationSteps", "rollbackSteps", "postChecks", "riskAssessment", "summary", "basicSummary"]
      }
    };

    console.log("Calling Anthropic API for analysis...", { changeType, visionImages: imageBlocks.length });
    const startTime = Date.now();

    // Build user content: multimodal (text + images) when images exist, plain text otherwise
    const userContent: ContentBlock[] = imageBlocks.length > 0
      ? [
          { type: "text" as const, text: userPrompt },
          ...imageBlocks.flatMap((img, i) => [
            { type: "text" as const, text: `\n[Image ${i + 1} of ${imageBlocks.length}: Network diagram / visual attachment]` },
            img,
          ]),
          { type: "text" as const, text: "\n\nANALYZE THE ABOVE IMAGES: These are network diagrams, topology visuals, or configuration screenshots from the MOP. Evaluate them for: network redundancy, labeling quality, topology correctness, and consistency with the documented procedure steps. Include specific visual findings in your scoring." },
        ]
      : [{ type: "text" as const, text: userPrompt }];

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 120_000);

    let response: Response;
    try {
      response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": ANTHROPIC_API_KEY,
          "Content-Type": "application/json",
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: changeType === "Standard Change" ? 4096 : changeType === "Work Order" ? 8192 : 12000,
          system: systemPrompt,
          tools: [toolSchema],
          tool_choice: { type: "tool", name: "mop_analysis" },
          messages: [
            { role: "user", content: userContent }
          ]
        }),
        signal: abortController.signal,
      });
    } catch (fetchError) {
      clearTimeout(timeoutId);
      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        console.error("Anthropic API call timed out after 120s");
        return new Response(
          JSON.stringify({ error: "TIMEOUT", message: "Analysis timed out — the document may be too large or the AI service is under load. Try a smaller document or reduce attachments." }),
          { status: 504, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw fetchError;
    }
    clearTimeout(timeoutId);

    console.log(`Anthropic API response received in ${Date.now() - startTime}ms, status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Anthropic API error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 401 || response.status === 403) {
        return new Response(
          JSON.stringify({ error: "Invalid API key. Please check your ANTHROPIC_API_KEY." }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Insufficient API credits. Please top up your Anthropic account." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Anthropic API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log("Parsing AI response...", {
      stopReason: data.stop_reason,
      contentBlocks: data.content?.length
    });

    // Anthropic returns tool_use blocks — find the mop_analysis tool result
    const toolUseBlock = data.content?.find((block: { type: string; name?: string }) => block.type === "tool_use" && block.name === "mop_analysis");

    if (!toolUseBlock) {
      console.error("No tool_use block in response:", JSON.stringify(data).substring(0, 1000));
      throw new Error("AI model did not return structured analysis");
    }

    let analysisResult = toolUseBlock.input;

    // Ensure scores are valid numbers and within range (no artificial adjustments — prompts handle calibration)
    const clampScore = (score: number) => Math.round(Math.max(0, Math.min(10, typeof score === 'number' ? score : 0)) * 10) / 10;

    if (analysisResult.preChecks) analysisResult.preChecks.score = clampScore(analysisResult.preChecks.score);
    if (analysisResult.operationSteps) analysisResult.operationSteps.score = clampScore(analysisResult.operationSteps.score);
    if (analysisResult.rollbackSteps) analysisResult.rollbackSteps.score = clampScore(analysisResult.rollbackSteps.score);
    if (analysisResult.postChecks) analysisResult.postChecks.score = clampScore(analysisResult.postChecks.score);

    // Recalculate overall score as average of section scores (in case AI miscalculated)
    const sections = [analysisResult.preChecks, analysisResult.operationSteps, analysisResult.rollbackSteps, analysisResult.postChecks].filter(Boolean);
    analysisResult.overallScore = sections.length > 0
      ? Math.round((sections.reduce((sum: number, s: { score: number }) => sum + s.score, 0) / sections.length) * 10) / 10
      : 0;

    // Preserve the user-provided values so they can be shown with the results
    if (benefitOfChange) {
      analysisResult.benefitOfChange = benefitOfChange;
    }
    if (systemWorkedOn) {
      analysisResult.system = systemWorkedOn;
    }
    // Always include the change type
    analysisResult.changeType = changeType;

    console.log("Analysis complete, returning results", { changeType, overallScore: analysisResult.overallScore });

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in analyze-mop:", error instanceof Error ? error.message : error);
    console.error("Full error:", error);
    return new Response(
      JSON.stringify({ error: "Analysis failed. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
