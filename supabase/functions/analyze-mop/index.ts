import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Validation schema
const TECHNOLOGY_DOMAINS = [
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

const CHANGE_TYPES = [
  "Standard Change",
  "Work Order",
  "CAB Change"
] as const;

const requestSchema = z.object({
  documentContent: z.string().min(1, "Document content cannot be empty").max(500000, "Document too large (max 500KB)"),
  domain: z.enum(TECHNOLOGY_DOMAINS as unknown as [string, ...string[]], {
    errorMap: () => ({ message: "Invalid technology domain" })
  }),
  changeType: z.enum(CHANGE_TYPES as unknown as [string, ...string[]], {
    errorMap: () => ({ message: "Invalid change type" })
  }),
  fileName: z.string().min(1).max(255),
  benefitOfChange: z.string().max(1000).optional(),
  systemWorkedOn: z.string().max(500).optional()
});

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

// Change type-specific scoring context with explicit numeric adjustments
function getChangeTypeContext(changeType: string): string {
  switch (changeType) {
    case "Standard Change":
      return `STANDARD CHANGE - LENIENT SCORING MODE (LEAST SCRUTINY)

═══════════════════════════════════════════════════════════════════
⚡ MANDATORY SCORING ADJUSTMENT: ADD +1.5 to all raw scores (cap at 10)
═══════════════════════════════════════════════════════════════════

This is a pre-approved, low-risk Standard Change. Apply MINIMAL scrutiny:

SCORE CONVERSION TABLE (you MUST apply this):
- Raw assessment 8.5+ → Final score: 10.0
- Raw assessment 7.0 → Final score: 8.5
- Raw assessment 6.0 → Final score: 7.5
- Raw assessment 5.0 → Final score: 6.5
- Raw assessment 4.0 → Final score: 5.5

SCORING CRITERIA:
- If basic steps are present, start with raw score 6-7 minimum
- Only deduct points for critical safety/service-impacting issues
- Missing sections: -1 penalty each (applied to raw score)
- Accept abbreviated procedures as adequate
- Do NOT penalize for missing details that aren't safety-critical

FINDINGS: Identify ONLY critical issues
- Maximum 2-3 findings per section
- Only flag issues that could cause service outage or safety risk
- DO NOT flag minor documentation gaps or nice-to-haves

RECOMMENDATIONS: Provide MINIMAL, high-level recommendations
- STRICTLY 2-3 recommendations per section maximum
- Focus solely on critical safety gaps
- Skip minor documentation improvements
- Keep each recommendation to 1 sentence

RISK ASSESSMENT: Keep it BRIEF
- 3-5 sentences maximum covering only major risks
- Do not over-analyze or list minor concerns
- Focus on what could actually go wrong with this low-risk change`;

    case "Work Order":
      return `WORK ORDER - BALANCED SCORING MODE (MODERATE SCRUTINY)

═══════════════════════════════════════════════════════════════════
⚡ SCORING ADJUSTMENT: None - use raw scores directly
═══════════════════════════════════════════════════════════════════

This is a Work Order requiring moderate scrutiny. Apply BALANCED analysis:

SCORE CONVERSION TABLE (no adjustment):
- Raw assessment 8.0 → Final score: 8.0
- Raw assessment 7.0 → Final score: 7.0
- Raw assessment 6.0 → Final score: 6.0
- Raw assessment 5.0 → Final score: 5.0

SCORING CRITERIA:
- Expect reasonable procedural detail
- Score based on completeness and clarity
- Missing sections: -2 penalty each
- Balance risk identification with practicality
- Standard documentation completeness expected

FINDINGS: Identify significant issues and gaps
- 3-5 findings per section typical
- Flag important procedural gaps and unclear steps
- Include moderate-severity issues, not just critical ones

RECOMMENDATIONS: Provide MODERATE detail
- STRICTLY 3-5 recommendations per section
- Address significant gaps with specific suggestions
- Include improvement priorities
- Each recommendation should be 1-2 sentences

RISK ASSESSMENT: Balanced coverage
- 1-2 paragraphs covering key risks
- Identify main failure scenarios and their impacts
- Don't over-scrutinize but don't ignore important concerns`;

    case "CAB Change":
      return `CAB CHANGE - STRICT SCORING MODE (MAXIMUM SCRUTINY)

═══════════════════════════════════════════════════════════════════
⚡ MANDATORY SCORING ADJUSTMENT: SUBTRACT -1.5 from all raw scores (floor at 0)
═══════════════════════════════════════════════════════════════════

This is a CAB Change requiring THE MOST RIGOROUS analysis. Apply MAXIMUM scrutiny:

SCORE CONVERSION TABLE (you MUST apply this):
- Raw assessment 10.0 → Final score: 8.5
- Raw assessment 8.0 → Final score: 6.5
- Raw assessment 7.0 → Final score: 5.5
- Raw assessment 6.0 → Final score: 4.5
- Raw assessment 5.0 → Final score: 3.5

SCORING CRITERIA:
- Start with raw score assuming document needs improvement
- Only award raw 8+ for exceptional, comprehensive documentation
- Missing sections: -3 penalty each (applied to raw score)
- Penalize ANY ambiguity, vague language, or missing detail
- Require explicit verification criteria for every step
- Expect rollback procedures to be fully detailed and tested

FINDINGS: EXHAUSTIVELY identify ALL issues
- 5-10 findings per section minimum
- Flag EVERY issue no matter how minor
- Include documentation gaps, unclear language, missing verifications
- Identify potential failure points and edge cases
- Note any deviation from best practices

RECOMMENDATIONS: Provide COMPREHENSIVE, detailed recommendations
- STRICTLY 5-10 detailed recommendations per section
- Include specific commands, expected outputs, verification steps
- Be exhaustive - list ALL potential improvements
- Reference industry standards and best practices
- Each recommendation should include actionable steps

RISK ASSESSMENT: COMPREHENSIVE multi-paragraph analysis
- Cover ALL risk categories: service impact, technical failures, timing, rollback, mitigation gaps
- For each risk, state LIKELIHOOD (High/Medium/Low) and IMPACT (Critical/Major/Minor)
- Include specific failure scenarios with affected systems/services
- Identify what could go wrong at each step
- This section should be thorough and detailed - multiple paragraphs`;

    default:
      return "";
  }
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
    console.log("Validation passed, processing document", { changeType });
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Service configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Domain-specific context for enhanced scoring relevance
    const domainContext = getDomainSpecificContext(domain);
    const changeTypeContext = getChangeTypeContext(changeType);

    const systemPrompt = `You are an ITIL 4 Change Enablement expert specializing in Telecommunications infrastructure.

╔═══════════════════════════════════════════════════════════════════════════════╗
║                    CRITICAL: CHANGE TYPE SCORING RULES                        ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║  Change Type: ${changeType.padEnd(62)}║
║                                                                               ║
║  ${changeType === "Standard Change" ? "➕ YOU MUST ADD +1.5 to all section scores (cap at 10)            " : changeType === "CAB Change" ? "➖ YOU MUST SUBTRACT -1.5 from all section scores (floor at 0)  " : "➡️  Use raw scores without adjustment                              "}║
║                                                                               ║
║  The SAME document MUST receive DIFFERENT scores based on Change Type:        ║
║  • Standard Change: ~8.0 for adequate documentation                           ║
║  • Work Order:      ~6.5 for adequate documentation                           ║
║  • CAB Change:      ~5.0 for adequate documentation                           ║
╚═══════════════════════════════════════════════════════════════════════════════╝

${changeTypeContext}

Your role is to analyze Method of Procedure (MOP) documents specifically for the ${domain} domain and evaluate them against ${domain}-specific industry best practices.

CRITICAL: Your analysis and scoring MUST be relevant to the ${domain} domain. Consider domain-specific:
- Technologies, tools, and systems used in ${domain}
- Industry standards and compliance requirements for ${domain}
- Common risks and failure modes in ${domain}
- Best practices specific to ${domain} operations
- Required expertise and skills for ${domain}

${domainContext}

Also consider the stated Benefit of Change (if provided) when assessing risks and assigning scores; weigh its importance appropriately in the overall score and recommendations.

If a specific System / Application / Device worked on is provided, use this information to make your scoring more accurate and relevant. Tailor your analysis to the specific system mentioned, considering:
- System-specific risks and failure modes
- Appropriate verification steps for that system
- System-specific best practices and procedures
- Dependencies and impacts specific to that system

Evaluate the MOP in four critical sections:
1. Pre-Checks: Validation steps before implementation
2. Operation Steps: Main implementation procedures
3. Rollback Steps: Recovery procedures if issues occur
4. Post Checks: Verification steps after implementation completion

For each section, provide:
- A score from 0-10 (where 10 is perfect) that reflects ${domain}-specific requirements and system-specific considerations
- Specific findings relevant to ${domain} operations and the specified system
- Actionable recommendations tailored to ${domain} best practices and the specific system

Consider these ${domain}-relevant factors:
- Service impact and customer experience specific to ${domain}
- Network/system stability and performance for ${domain} infrastructure
- Regulatory compliance requirements for ${domain}
- Security considerations specific to ${domain}
- Documentation completeness for ${domain} procedures
- Verification steps appropriate for ${domain}
- Timing and scheduling requirements for ${domain} operations
- Dependencies and prerequisites specific to ${domain} systems
- Communication protocols for ${domain} teams
- Testing procedures required for ${domain}

Provide a comprehensive risk assessment and executive summary focused on ${domain}-specific concerns.`;

    const userPrompt = `Analyze this MOP document for the ${domain} domain.

CHANGE TYPE: ${changeType}
${changeType === "CAB Change" ? "⚠️ This is a CAB Change - apply your MOST RIGOROUS and THOROUGH analysis." : ""}
${changeType === "Standard Change" ? "ℹ️ This is a Standard Change - focus on critical issues only, apply lenient scoring." : ""}
${changeType === "Work Order" ? "ℹ️ This is a Work Order - apply balanced, moderate scrutiny." : ""}

IMPORTANT: This document may or may not have clearly labeled sections. You MUST:
1. Identify and extract content that represents Pre-Checks (validation before implementation)
2. Identify and extract content that represents Operation Steps (main implementation procedures)
3. Identify and extract content that represents Rollback Steps (recovery procedures if issues occur)
4. Identify and extract content that represents Post Checks (verification after implementation)

If a section is missing or empty, apply the appropriate penalty based on Change Type:
- Standard Change: -1 per missing section
- Work Order: -2 per missing section
- CAB Change: -3 per missing section

File: ${fileName}

Benefit of Change: ${benefitOfChange || 'Not provided'}

System / Application / Device worked on: ${systemWorkedOn || 'Not specified'}

Document Content:
${documentContent}`;

    console.log("Calling AI Gateway for analysis...");
    const startTime = Date.now();
    
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "anthropic/claude-opus-4",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "analyze_mop",
              description: "Analyze a Method of Procedure document and return structured results",
              parameters: {
                type: "object",
                properties: {
                  domain: { type: "string" },
                  overallScore: { type: "number", description: "Average of four section scores (0-10). CRITICAL: Apply Change Type adjustment first - Standard Change adds +1.5, CAB Change subtracts -1.5, Work Order uses raw score." },
                  preChecks: {
                    type: "object",
                    properties: {
                      score: { type: "number", description: "Score 0-10 WITH Change Type adjustment applied: Standard (+1.5), Work Order (0), CAB (-1.5)" },
                      findings: { type: "array", items: { type: "string" } },
                      recommendations: { type: "array", items: { type: "string" }, description: "Standard: 2-3 brief items. Work Order: 3-5 items. CAB: 5-10 detailed items." }
                    },
                    required: ["score", "findings", "recommendations"]
                  },
                  operationSteps: {
                    type: "object",
                    properties: {
                      score: { type: "number", description: "Score 0-10 WITH Change Type adjustment applied: Standard (+1.5), Work Order (0), CAB (-1.5)" },
                      findings: { type: "array", items: { type: "string" } },
                      recommendations: { type: "array", items: { type: "string" }, description: "Standard: 2-3 brief items. Work Order: 3-5 items. CAB: 5-10 detailed items." }
                    },
                    required: ["score", "findings", "recommendations"]
                  },
                  rollbackSteps: {
                    type: "object",
                    properties: {
                      score: { type: "number", description: "Score 0-10 WITH Change Type adjustment applied: Standard (+1.5), Work Order (0), CAB (-1.5)" },
                      findings: { type: "array", items: { type: "string" } },
                      recommendations: { type: "array", items: { type: "string" }, description: "Standard: 2-3 brief items. Work Order: 3-5 items. CAB: 5-10 detailed items." }
                    },
                    required: ["score", "findings", "recommendations"]
                  },
                  postChecks: {
                    type: "object",
                    properties: {
                      score: { type: "number", description: "Score 0-10 WITH Change Type adjustment applied: Standard (+1.5), Work Order (0), CAB (-1.5)" },
                      findings: { type: "array", items: { type: "string" } },
                      recommendations: { type: "array", items: { type: "string" }, description: "Standard: 2-3 brief items. Work Order: 3-5 items. CAB: 5-10 detailed items." }
                    },
                    required: ["score", "findings", "recommendations"]
                  },
                  riskAssessment: { type: "string", description: "Provide a DETAILED and SPECIFIC risk assessment that includes: 1) SERVICE IMPACT RISKS - what services/customers could be affected and how severely (e.g., 'Risk: Complete loss of voice services for ~50,000 subscribers if BGP session fails'); 2) TECHNICAL RISKS - specific failure scenarios with the systems/components mentioned (e.g., 'Risk: Database corruption if backup not completed before schema change'); 3) TIMING/WINDOW RISKS - risks related to maintenance window, peak hours, dependencies; 4) ROLLBACK RISKS - what could go wrong during rollback and time to recover; 5) MITIGATION GAPS - specific controls or checks missing from the MOP that increase risk. For each risk identified, state the LIKELIHOOD (High/Medium/Low) and IMPACT (Critical/Major/Minor). Be specific to the actual systems, commands, and procedures in the document - do NOT give generic boilerplate risks." },
                  summary: { type: "string", description: "Executive summary of the analysis" },
                  basicSummary: { type: "string", description: "A simple, non-technical explanation of what this change aims to achieve. Write this for someone with NO technical background - use everyday language a 'man on the street' would understand, avoid all jargon and acronyms, and explain the purpose and benefit in simple terms. 2-3 sentences maximum. Example good: 'We are updating the system that routes phone calls so it works faster and more reliably.' Example bad: 'Implementing BGP route optimization with ECMP load balancing.'" },
                  benefitOfChange: { type: "string", description: "Stated benefit of the change (if provided by the user)" },
                  system: { type: "string", description: "Specific system/application/device worked on (if provided by the user)" },
                  changeType: { type: "string", description: "The change type that was analyzed (Standard Change, Work Order, or CAB Change)" }
                },
                required: ["domain", "overallScore", "preChecks", "operationSteps", "rollbackSteps", "postChecks", "riskAssessment", "summary", "basicSummary", "changeType"]
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "analyze_mop" } }
      }),
    });

    console.log(`AI Gateway response received in ${Date.now() - startTime}ms, status: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required. Please add credits to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    console.log("Parsing AI response...");
    const toolCall = data.choices[0].message.tool_calls?.[0];
    
    if (!toolCall || !toolCall.function.arguments) {
      console.error("No tool call in response:", JSON.stringify(data));
      throw new Error("AI model did not return structured analysis");
    }
    
    const analysisResult = JSON.parse(toolCall.function.arguments);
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
    return new Response(
      JSON.stringify({ error: "Analysis failed. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
