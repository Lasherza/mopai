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

  // Common preamble for all change types
  const preamble = `You are a senior ITIL 4 Change Enablement reviewer for Telecommunications infrastructure. You provide fair, constructive, and actionable MOP reviews.

You are reviewing a MOP for the ${domainLabel} domain.${systemContext}

${domainContext}

Also consider the stated Benefit of Change (if provided) when assessing risks.`;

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
- Only give 0-2 if a section is literally missing or contains dangerously wrong information.
- Score based on what IS documented — acknowledge effort and good practices before noting gaps.
- Be specific about what would raise the score — give the author a clear path to improvement.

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

Identify and evaluate these four sections in the document (they may not be clearly labeled):
1. Pre-Checks — validation steps before implementation
2. Operation Steps — main implementation procedures
3. Rollback Steps — recovery procedures if issues occur
4. Post-Checks — verification steps after implementation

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

    // Map CM Category to domain-specific AI context
    const domainKey = mapCategoryToDomainKey(domain);
    const domainContext = getDomainSpecificContext(domainKey);
    const systemContext = systemWorkedOn ? `\nThe specific system/application/device being worked on is: ${systemWorkedOn}` : '';

    // Build change-type-specific prompts and scoring guidance
    const systemPrompt = buildSystemPrompt(changeType, domain, domainContext, systemContext, systemWorkedOn);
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

    console.log("Calling Anthropic API for analysis...", { changeType });
    const startTime = Date.now();

    const response = await fetch("https://api.anthropic.com/v1/messages", {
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
          { role: "user", content: userPrompt }
        ]
      }),
    });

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
