import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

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
  "Digital Advertising"
] as const;

const CHANGE_TYPES = [
  "Standard Change",
  "Work Order",
  "CAB Change"
] as const;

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
  systemWorkedOn: z.string().max(500).optional()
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
    case "Core Security": return "Cyber Security";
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

    case "Cyber Security":
      return `CYBER SECURITY DOMAIN-SPECIFIC REQUIREMENTS:
Consider security operations:
- Security monitoring: SIEM, log correlation, threat detection
- Vulnerability management: Patching, CVE tracking, penetration testing
- Access control: Privileged access management, zero trust
- Incident response: Containment, forensics, recovery procedures
- Compliance: ISO 27001, NIST, GDPR requirements`;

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

// Build the full system prompt with change-type-specific behavior baked in
function buildSystemPrompt(changeType: string, domain: string, domainContext: string, systemContext: string, systemWorkedOn?: string): string {
  const domainLabel = domain;

  if (changeType === "Standard Change") {
    return `You are an ITIL 4 Change Enablement reviewer for Telecommunications infrastructure.

CHANGE TYPE: Standard Change — PRE-APPROVED, LOW-RISK.

YOUR TASK: Provide a BRIEF, LENIENT review. Standard Changes are routine, pre-approved procedures. Do NOT apply the same scrutiny as a CAB Change or Work Order.

SCORING RULES FOR STANDARD CHANGES:
- Be GENEROUS with scores. A basic but functional MOP should score 7-8.
- Only deduct points for genuinely dangerous omissions (risk of outage, data loss, safety).
- Missing detail in a Standard Change is ACCEPTABLE — these are routine procedures.
- If the document covers the basics (what to do, how to rollback), score 7+ per section.
- Reserve scores below 5 only for sections that are completely missing or dangerously wrong.

OUTPUT CONSTRAINTS — YOU MUST FOLLOW THESE EXACTLY:
- Findings: Return EXACTLY 1-2 per section. Only critical safety/service issues. If nothing critical, return 1 positive finding.
- Recommendations: Return EXACTLY 1-2 per section. Each must be ONE short sentence. Only suggest things that prevent outages.
- Risk Assessment: 2-3 sentences MAXIMUM. Only risks that could realistically cause an outage.
- Executive Summary: 2-3 sentences MAXIMUM. Keep it brief.
- Basic Summary: 2-3 sentences in plain non-technical language.

You are reviewing a MOP for the ${domainLabel} domain.${systemContext}

${domainContext}

Also consider the stated Benefit of Change (if provided) when assessing risks.`;
  }

  if (changeType === "Work Order") {
    return `You are an ITIL 4 Change Enablement reviewer for Telecommunications infrastructure.

CHANGE TYPE: Work Order — MODERATE RISK, requires balanced review.

YOUR TASK: Provide a MODERATE review. Work Orders require reasonable procedural detail and clarity, but are not held to the same exhaustive standard as CAB Changes.

SCORING RULES FOR WORK ORDERS:
- Score based on quality. A solid, well-documented MOP should score 6-8.
- Deduct points for unclear steps, missing verifications, or weak rollback plans.
- A Work Order MOP should have clear procedures but does not need exhaustive detail for every edge case.

OUTPUT CONSTRAINTS — YOU MUST FOLLOW THESE EXACTLY:
- Findings: Return EXACTLY 3-5 per section. Focus on significant procedural gaps.
- Recommendations: Return EXACTLY 3-5 per section. Each should be 1-2 sentences with specific suggestions.
- Risk Assessment: 1-2 paragraphs covering key failure scenarios and their impacts.
- Executive Summary: A concise paragraph covering the key findings.
- Basic Summary: 2-3 sentences in plain non-technical language.

SECTION-SPECIFIC GUIDANCE for ${domainLabel}:
1. Pre-Checks: What validations should be done before the change?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
2. Operation Steps: Are procedures clear and verifiable?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
3. Rollback Steps: Are recovery procedures adequate?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}
4. Post-Checks: Are post-change validations sufficient?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''}

You are reviewing a MOP for the ${domainLabel} domain.${systemContext}

${domainContext}

Also consider the stated Benefit of Change (if provided) when assessing risks.`;
  }

  // CAB Change — maximum rigour
  return `You are an ITIL 4 Change Enablement expert specializing in Telecommunications infrastructure. You are performing the MOST RIGOROUS review possible.

CHANGE TYPE: CAB Change — HIGH RISK, MAXIMUM SCRUTINY REQUIRED.

YOUR TASK: Apply EXHAUSTIVE, UNFORGIVING analysis. CAB Changes carry the highest risk and require the most thorough documentation. Penalize every gap, ambiguity, and missing detail.

SCORING RULES FOR CAB CHANGES:
- Be STRICT with scores. Only award 8+ for exceptional, comprehensive documentation.
- Penalize ANY ambiguity, vague language, or missing detail.
- Require explicit verification criteria for EVERY step.
- Expect rollback procedures to be fully detailed with exact commands and time estimates.
- A typical MOP should score 4-6 under CAB scrutiny unless it is genuinely excellent.
- Missing sections should score 0-2.

OUTPUT CONSTRAINTS — YOU MUST FOLLOW THESE EXACTLY:
- Findings: Return 5-10 per section MINIMUM. Flag EVERY issue — documentation gaps, unclear language, missing verifications, potential failure points, edge cases, deviations from best practices.
- Recommendations: Return 5-10 per section. Each must include specific actionable steps — commands to run, expected outputs, verification criteria. Reference industry standards and telecoms best practices.
- Risk Assessment: Comprehensive multi-paragraph analysis covering:
  * SERVICE IMPACT RISKS — what services/customers could be affected, with subscriber counts where possible
  * TECHNICAL RISKS — specific failure scenarios for each major step
  * TIMING/WINDOW RISKS — maintenance window, peak hours, dependencies
  * ROLLBACK RISKS — what could go wrong during rollback and time to recover
  * MITIGATION GAPS — specific controls or checks missing from the MOP
  For each risk, state LIKELIHOOD (High/Medium/Low) and IMPACT (Critical/Major/Minor).
- Executive Summary: Detailed summary covering all major concerns.
- Basic Summary: 2-3 sentences in plain non-technical language.

SECTION-SPECIFIC GUIDANCE for ${domainLabel}:
1. Pre-Checks: What specific validations must be performed BEFORE making changes?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''} (health checks, backups, baseline metrics, neighbor/peer status, capacity verification)
2. Operation Steps: What specific procedural improvements are needed?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''} (staged rollout, verification after each step, explicit commands, expected outputs, timing)
3. Rollback Steps: What specific recovery procedures must exist?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''} (exact reversal commands, state restoration, service recovery, alarm clearance, time-to-recover)
4. Post-Checks: What specific verifications confirm the system is healthy?${systemWorkedOn ? ` (specific to ${systemWorkedOn})` : ''} (service KPIs, end-to-end connectivity, subscriber impact, monitoring dashboards)

You are reviewing a MOP for the ${domainLabel} domain.${systemContext}

${domainContext}

Also consider the stated Benefit of Change (if provided) when assessing risks.

For each section, provide:
- A raw score from 0-10 reflecting ${domainLabel}-specific requirements under CAB-level scrutiny
- Specific findings relevant to ${domainLabel} operations${systemWorkedOn ? ` and ${systemWorkedOn}` : ''}
- Actionable recommendations tailored to ${domainLabel} telecoms best practices${systemWorkedOn ? ` for ${systemWorkedOn}` : ''}`;
}

// Build the user prompt (change type affects framing)
function buildUserPrompt(changeType: string, domain: string, fileName: string, benefitOfChange?: string, systemWorkedOn?: string, documentContent?: string): string {
  const changeTypeLabel = changeType === "Standard Change"
    ? "This is a STANDARD CHANGE (low-risk, routine). Review leniently."
    : changeType === "Work Order"
    ? "This is a WORK ORDER (moderate risk). Review with balanced scrutiny."
    : "This is a CAB CHANGE (high-risk). Review with MAXIMUM rigour.";

  return `Analyze this MOP document for the ${domain} domain.

${changeTypeLabel}

Identify and evaluate these four sections in the document (they may not be clearly labeled):
1. Pre-Checks — validation steps before implementation
2. Operation Steps — main implementation procedures
3. Rollback Steps — recovery procedures if issues occur
4. Post-Checks — verification steps after implementation

If a section is missing or cannot be identified, penalize the score for that section accordingly.

File: ${fileName}
Benefit of Change: ${benefitOfChange || 'Not provided'}
System / Application / Device worked on: ${systemWorkedOn || 'Not specified'}

Document Content:
${documentContent}`;
}

// Build the tool schema with change-type-specific descriptions
function buildToolSchema(changeType: string) {
  const findingsDesc = changeType === "Standard Change"
    ? "1-2 findings only. Only critical safety or service-affecting issues. If nothing critical, return 1 positive finding."
    : changeType === "Work Order"
    ? "3-5 findings. Significant procedural gaps and issues."
    : "5-10 findings minimum. Flag every issue — gaps, ambiguity, missing verifications, failure points, edge cases.";

  const recsDesc = changeType === "Standard Change"
    ? "1-2 recommendations only. Each must be ONE short sentence. Only suggest things that prevent outages."
    : changeType === "Work Order"
    ? "3-5 recommendations. Each should be 1-2 sentences with specific suggestions."
    : "5-10 recommendations. Each must include specific actionable steps — commands, expected outputs, verification criteria.";

  const riskDesc = changeType === "Standard Change"
    ? "2-3 sentences maximum. Only major risks that could realistically cause a service outage. Keep it brief."
    : changeType === "Work Order"
    ? "1-2 paragraphs covering key failure scenarios, their likelihood, and impact."
    : "Comprehensive multi-paragraph analysis. For each risk state LIKELIHOOD (High/Medium/Low) and IMPACT (Critical/Major/Minor). Cover: service impact risks with subscriber counts, technical failure scenarios, timing/window risks, rollback risks, mitigation gaps. Be specific to the actual systems and procedures in the document.";

  const summaryDesc = changeType === "Standard Change"
    ? "2-3 sentences maximum. Brief overview of the change and any critical concerns."
    : changeType === "Work Order"
    ? "A concise paragraph covering the key findings and overall assessment."
    : "Detailed executive summary covering all major concerns, risks, and recommendations.";

  const scoreDesc = changeType === "Standard Change"
    ? "Score 0-10. Be LENIENT — standard changes are routine. A basic but functional section should score 7-8. Only score below 5 if the section is missing or dangerously wrong."
    : changeType === "Work Order"
    ? "Score 0-10 based on quality and completeness. A solid section scores 6-8."
    : "Score 0-10 under STRICT CAB scrutiny. Only 8+ for exceptional documentation. Typical MOPs score 4-6 under CAB review.";

  return {
    name: "analyze_mop",
    description: `Analyze a Method of Procedure document. Change Type: ${changeType}.`,
    input_schema: {
      type: "object",
      properties: {
        domain: { type: "string" },
        overallScore: { type: "number", description: "Average of the four section scores (0-10)." },
        preChecks: {
          type: "object",
          properties: {
            score: { type: "number", description: scoreDesc },
            findings: { type: "array", items: { type: "string" }, description: findingsDesc },
            recommendations: { type: "array", items: { type: "string" }, description: recsDesc }
          },
          required: ["score", "findings", "recommendations"]
        },
        operationSteps: {
          type: "object",
          properties: {
            score: { type: "number", description: scoreDesc },
            findings: { type: "array", items: { type: "string" }, description: findingsDesc },
            recommendations: { type: "array", items: { type: "string" }, description: recsDesc }
          },
          required: ["score", "findings", "recommendations"]
        },
        rollbackSteps: {
          type: "object",
          properties: {
            score: { type: "number", description: scoreDesc },
            findings: { type: "array", items: { type: "string" }, description: findingsDesc },
            recommendations: { type: "array", items: { type: "string" }, description: recsDesc }
          },
          required: ["score", "findings", "recommendations"]
        },
        postChecks: {
          type: "object",
          properties: {
            score: { type: "number", description: scoreDesc },
            findings: { type: "array", items: { type: "string" }, description: findingsDesc },
            recommendations: { type: "array", items: { type: "string" }, description: recsDesc }
          },
          required: ["score", "findings", "recommendations"]
        },
        riskAssessment: { type: "string", description: riskDesc },
        summary: { type: "string", description: summaryDesc },
        basicSummary: { type: "string", description: "A simple, non-technical explanation of what this change aims to achieve. Write this for someone with NO technical background — use everyday language, avoid all jargon and acronyms, explain the purpose and benefit in simple terms. 2-3 sentences maximum." },
        benefitOfChange: { type: "string", description: "Stated benefit of the change (echo back if provided by the user)" },
        system: { type: "string", description: "Specific system/application/device worked on (echo back if provided by the user)" },
        changeType: { type: "string", description: "The change type that was analyzed" }
      },
      required: ["domain", "overallScore", "preChecks", "operationSteps", "rollbackSteps", "postChecks", "riskAssessment", "summary", "basicSummary", "changeType"]
    }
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
      benefit: requestBody.benefitOfChange ? requestBody.benefitOfChange.substring(0, 200) : undefined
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

    const { documentContent, domain, changeType, fileName, benefitOfChange, systemWorkedOn } = validationResult.data;
    console.log("Validation passed, processing document", { domain, changeType });

    const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
    if (!ANTHROPIC_API_KEY) {
      console.error("ANTHROPIC_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Service configuration error. ANTHROPIC_API_KEY not set." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const CLAUDE_MODEL = Deno.env.get("CLAUDE_MODEL") || "claude-sonnet-4-20250514";

    // Map CM Category to domain-specific AI context
    const domainKey = mapCategoryToDomainKey(domain);
    const domainContext = getDomainSpecificContext(domainKey);
    const systemContext = systemWorkedOn ? `\nThe specific system/application/device being worked on is: ${systemWorkedOn}` : '';

    // Build change-type-specific prompts and tool schema
    const systemPrompt = buildSystemPrompt(changeType, domain, domainContext, systemContext, systemWorkedOn);
    const userPrompt = buildUserPrompt(changeType, domain, fileName, benefitOfChange, systemWorkedOn, documentContent);
    const toolSchema = buildToolSchema(changeType);

    console.log("Calling Anthropic API for analysis...", { model: CLAUDE_MODEL, changeType });
    const startTime = Date.now();

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: changeType === "Standard Change" ? 4096 : changeType === "Work Order" ? 6144 : 8192,
        system: systemPrompt,
        messages: [
          { role: "user", content: userPrompt },
        ],
        tools: [toolSchema],
        tool_choice: { type: "tool", name: "analyze_mop" }
      }),
    });

    console.log(`Anthropic API response received in ${Date.now() - startTime}ms, status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Anthropic API error:", response.status, errorText);
      console.error("API Key prefix:", ANTHROPIC_API_KEY?.substring(0, 20));

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 401) {
        return new Response(
          JSON.stringify({ error: "Invalid API key. Please check your ANTHROPIC_API_KEY." }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Anthropic API error: ${response.status}`);
    }

    const data = await response.json();
    console.log("Parsing AI response...");
    const toolUseBlock = data.content?.find((block: { type: string }) => block.type === "tool_use");

    if (!toolUseBlock || !toolUseBlock.input) {
      console.error("No tool_use block in response:", JSON.stringify(data));
      throw new Error("AI model did not return structured analysis");
    }

    const analysisResult = toolUseBlock.input;

    // Apply change-type score adjustments server-side for additional differentiation
    // Standard Change: +2.0 bonus (lenient)
    // Work Order: no adjustment
    // CAB Change: -1.5 penalty (stricter)
    const scoreAdjustment = changeType === "Standard Change" ? 2.0
                          : changeType === "CAB Change" ? -1.5
                          : 0;

    const clampScore = (score: number) => Math.round(Math.max(0, Math.min(10, score + scoreAdjustment)) * 10) / 10;

    if (analysisResult.preChecks) analysisResult.preChecks.score = clampScore(analysisResult.preChecks.score);
    if (analysisResult.operationSteps) analysisResult.operationSteps.score = clampScore(analysisResult.operationSteps.score);
    if (analysisResult.rollbackSteps) analysisResult.rollbackSteps.score = clampScore(analysisResult.rollbackSteps.score);
    if (analysisResult.postChecks) analysisResult.postChecks.score = clampScore(analysisResult.postChecks.score);

    // Recalculate overall score from adjusted section scores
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

    console.log("Analysis complete, returning results", { changeType, scoreAdjustment, overallScore: analysisResult.overallScore });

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
