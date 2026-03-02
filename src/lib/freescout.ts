import type {
  FreeScoutAttachment,
  FreeScoutConversationPayload,
  FreeScoutConversationResponse,
  FreeScoutCustomField,
} from "@/types/freescout";
import type { AnalysisResponse, ChangeManagementMetadata } from "@/types/analysis";

import { getEnv } from "@/lib/env";

const FREESCOUT_BASE_URL = getEnv('VITE_FREESCOUT_BASE_URL') || "https://tickets.ops.rain.co.za";
const FREESCOUT_API_KEY = getEnv('VITE_FREESCOUT_API_KEY') || "";

// ---------------------------------------------------------------------------
// FreeScout custom field IDs (mailbox 8)
// Found at: FreeScout Admin → Manage → Custom Fields
// ---------------------------------------------------------------------------
const FS_FIELD = {
  TITLE_OF_CHANGE: 2,              // singleline
  REASON_BENEFIT: 5,               // singleline
  TYPE_OF_CHANGE: 8,               // dropdown
  CHANGE_STATUS: 11,               // dropdown
  CM_CATEGORY: 14,                 // dropdown
  IMPLEMENTED_BY: 17,              // dropdown
  URGENCY: 20,                     // dropdown
  URGENCY_REASON: 23,              // singleline
  START_DATE: 26,                  // date (YYYY-mm-dd)
  START_TIME: 29,                  // singleline
  END_DATE: 83,                    // date (YYYY-mm-dd)
  END_TIME: 35,                    // singleline
  SERVICE_AFFECTING: 38,           // dropdown
  OTHER_IMPACT: 95,                // multiselectdropdown
  SYSTEM_NAME: 104,                // singleline
  IMPACT_DESCRIPTION: 44,          // dropdown
  IMPACT_DURATION_MINS: 47,        // number
  REGIONS_AFFECTED: 50,            // singleline
  PRE_CHECKS: 101,                 // multiline
  MOP_BODY: 53,                    // multiline
  ROLLBACK_PLAN: 56,               // multiline
  POST_CHANGE_TESTING: 59,         // multiline
  THIRD_PARTY_REF: 62,             // singleline
  IMPACTS_ROAMING: 65,             // dropdown
  STANDARD_CHANGE_LIST: 68,        // dropdown
  TESTED_IN_PREPROD: 71,           // dropdown
  PASSED_QA: 74,                   // dropdown
  REQUIRES_API_CHANGE: 77,         // dropdown
  DEV_TECH_CATEGORY: 80,           // dropdown
  SUBMITTED_VIA_MOP_TOOL: 176,     // dropdown (Yes/No)
  ANALYSIS_RESULTS: 179,           // multiline
} as const;

// ---------------------------------------------------------------------------
// Dropdown option-ID lookup maps
// Keys are the text labels displayed in FreeScout; values are the numeric IDs
// the API expects for dropdown-type fields.
// ---------------------------------------------------------------------------

const CHANGE_TYPE_IDS: Record<string, number> = {
  "Work Order": 1,
  "Standard change": 2,
  "Standard Change": 2,
  "CAB change": 3,
  "CAB Change": 3,
  "Emergency change": 4,
  "Emergency Change": 4,
  "Retrospective change": 5,
  "Retrospective Change": 5,
};

const CHANGE_STATUS_IDS: Record<string, number> = {
  "New": 1,
  "Sent for Technical Review": 2,
  "On-Hold": 3,
  "In Progress": 4,
  "Completed Successfully": 5,
  "Completed Successfully with Issues": 6,
  "Failed and Rolled Back": 7,
  "Failed and not Rolled Back": 8,
  "Partially Complete": 9,
  "Cancelled": 10,
  "Sent to NPO Team to provide KPI results.": 11,
  "Technically Approved": 12,
  "Approved and released by Change Management.": 13,
  "Technically Rejected": 14,
  "Change Sent to VDC/Nokia - Pending CRQ and Implementation": 15,
  "Rolled back after Testing / Trial": 16,
  // Aliases from the app's ChangeStatus enum
  "Submitted": 2,
  "Approved": 13,
  "Rejected": 14,
  "Completed": 5,
};

const CM_CATEGORY_IDS: Record<string, number> = {
  "Radio Network": 1,
  "Transmission Network": 2,
  "IP Core": 3,
  "IPCORE": 3,
  "Packet Core": 4,
  "Core Security": 5,
  "Software Engineering": 6,
  "Billing and Revenue": 7,
  "Billing/Revenue": 7,
  "Systems and IT": 8,
  "IT": 8,
  "Data Engineering": 11,
  "Cyber Security": 9,
  "Digital Advertising": 10,
  "Test": 12,
  "DevOps/OSS/BSS": 6,
};

const IMPLEMENTER_IDS: Record<string, number> = {
  "rain": 1,
  "Huawei": 2,
  "Nokia": 3,
  "Tauspace": 4,
  "DFA": 5,
  "Liquid Telecoms": 6,
  "WIOCC": 7,
  "Vodacom": 8,
  "FrogFoot": 9,
  "Fefelethu": 10,
  "ZTE": 11,
  "LB Networks / OcularIP": 12,
  "Unison": 13,
  "iMobility": 14,
  "Exomi": 15,
  "FirstDMT": 16,
};

const URGENCY_IDS: Record<string, number> = {
  "Low": 1,
  "Normal": 2,
  "Medium": 2,   // App uses "Medium", FreeScout uses "Normal"
  "High": 3,
  "Emergency": 3, // Map emergency to High (closest match)
};

const SERVICE_AFFECTING_IDS: Record<string, number> = {
  "Not Service Affecting": 1,
  "None": 1,
  "5G": 2,
  "4G PRS": 3,
  "4G ARS": 4,
  "4G PRS + ARS": 5,
  "4G": 5,
  "Both 4G and 5G": 6,
  "Voice": 7,
  "Other Impact": 8,
  "Other": 8,
  "Data": 8,
};

const IMPACT_DESCRIPTION_IDS: Record<string, number> = {
  "No Impact": 1,
  "Site Down": 2,
  "Users Disconnected": 3,
  "Site Reset": 4,
  "Degradation in Service": 5,
  "Alarms / Informational": 6,
  "Application Unavailable / Reset / Restart": 7,
};

const YES_NO_IDS: Record<string, number> = {
  "n/a": 1,
  "N/A": 1,
  "Yes": 2,
  "No": 3,
};

const STANDARD_CHANGE_IDS: Record<string, number> = {
  "Not a Standard Change": 1,
  "4G / 5G Site Maintenance on a live site": 2,
  "4G / 5G Site Maintenance on a Non-Live": 3,
  "IPCORE - Addition of NAP / INX peering partners / IX Peers Additions": 4,
  "BSS Optimization": 5,
  "Billing - Loading bulk Credits": 6,
  "Billing - Loading SIM Data": 7,
  "Billing Intermittent Suspension -WG24": 8,
  "Billing Intermittent Suspension -WG8": 9,
  "Site Battery / Rectifier Install": 10,
  "Tx - Site Maintenance": 11,
  "New 5G site TX commission": 16,
  "Firewall Rule Creation": 17,
  "IPCORE Physical Connection": 18,
  "DFA Network Change": 19,
  "Nokia Parameter Change (non service affecting)": 20,
  "Router / Switch Housekeeping": 21,
  "Deletions": 22,
  "DC Cable Clean-up / Labelling": 23,
  "DC Power Maintenance": 24,
  "DNS Change": 25,
  "eNodeB License Loading": 27,
  "Huawei Parameter Change (non service affecting)": 28,
  "Frogfoot Network Change": 29,
  "Physical Server Build and Deploy": 32,
  "RAN Optimization Change": 33,
  "SSL Account Creation": 34,
  "Systems Maintenance (non service affecting)": 35,
  "CPE Firmware Management": 36,
  "VM Creation / Migration": 37,
  "Subnet changes": 39,
  "VM Storage Upgrade": 40,
  "Vodacom Planned Change": 41,
  "VPN Account Creation": 42,
  "Web Site - Cosmetic Change Only": 43,
  "WIOCC Network Change": 44,
  "OSS Optimization": 45,
  "Site Reset": 46,
  "OcularIP Maintenance": 47,
  "Billing: Permanent Suspension": 49,
  "Billing Intermittent Suspension – WG48": 50,
  "Informational Change": 51,
};

const DEV_TECH_CATEGORY_IDS: Record<string, number> = {
  "n/a": 1,
  "N/A": 1,
  "Backend (Java APIs)": 2,
  "Web (Any Angular Application)": 3,
  "Mobile App Related": 4,
  "Database(s)": 5,
};

const OTHER_IMPACT_IDS: Record<string, number> = {
  "None": 25,
  "Monitoring - Alarms / Network alarms (Non Service Affecting)": 21,
  "Monitoring -  Alarms / Network alarms ( Non Service Affecting )": 21,
  "Apigee / API": 1,
  "DNS": 2,
  "OSS - Grafana": 3,
  "OSS - ORB": 4,
  "OSS - U2020": 5,
  "OSS - NetAct": 6,
  "OSS - Nexus": 7,
  "OSS - NCE": 8,
  "OSS - OcularIP": 9,
  "OSS - Snowflake": 10,
  "OSS - RICA Portal": 27,
  "IT - Outlook": 11,
  "IT - Wifi": 12,
  "IT - Printing": 13,
  "IT - VPN / Cloudflare": 14,
  "IT - Sage / Pastel": 15,
  "SE - rain Website": 16,
  "SE - askrain": 40,
  "SE - rainMaker": 17,
  "SE - rainGO": 18,
  "SE - rainTalk": 19,
  "SE - GitHub": 36,
  "SE- GitHub": 36,
  "SE - GitLab Pipelines": 38,
  "SE - n8n": 37,
  "SE - AWS / DMS": 34,
  "Unison": 20,
  "Tx - CSR": 22,
  "Tx - Agg Link": 23,
  "Tx - ATN": 24,
  "Tx - OcularIP": 26,
  "Billing - Axiom": 28,
  "SF Middleware": 29,
  "Station": 30,
  "Logistics": 33,
  "Monitoring - DSS Camera Feed (Impacting)": 35,
  "Monitoring - DSS Camera Feed ( Impacting )": 35,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Look up the numeric dropdown option ID for a text value. Returns undefined if not found. */
function lookupDropdownId(map: Record<string, number>, value: string | undefined | null): number | undefined {
  if (!value) return undefined;
  return map[value];
}

/** Push a custom field only if value is truthy / defined. */
function pushField(fields: FreeScoutCustomField[], id: number, value: string | number | boolean | undefined | null) {
  if (value === undefined || value === null || value === "") return;
  fields.push({ id, value });
}

// ---------------------------------------------------------------------------
// API functions
// ---------------------------------------------------------------------------

/**
 * Creates a FreeScout ticket (conversation) by calling the Supabase edge
 * function which proxies the request to FreeScout server-side.
 * This avoids CORS issues and keeps the API key secure on the server.
 */
/**
 * Creates a FreeScout ticket (conversation) by calling the FreeScout API
 * directly from the browser. The FreeScout server is on the internal
 * network and supports CORS (Access-Control-Allow-Origin: *).
 *
 * After creation, custom fields are applied via a separate PUT call to
 * ensure they persist (the POST endpoint does not reliably save custom
 * fields in all FreeScout versions).
 */
export async function createFreeScoutTicket(
  payload: FreeScoutConversationPayload
): Promise<FreeScoutConversationResponse> {
  if (!FREESCOUT_API_KEY) {
    throw new Error("FreeScout API key is not configured. Set VITE_FREESCOUT_API_KEY in your .env file.");
  }

  const url = `${FREESCOUT_BASE_URL}/api/conversations`;

  // Extract custom fields — we'll apply them via PUT afterwards
  const customFields = payload.customFields;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "X-FreeScout-API-Key": FREESCOUT_API_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = "";
    try {
      const errBody = await response.json();
      detail = errBody.message || JSON.stringify(errBody);
    } catch {
      detail = await response.text().catch(() => "");
    }
    if (response.status === 401) {
      throw new Error(
        `FreeScout authentication failed (401). The API key may be expired or invalid. Please contact your administrator to generate a new API key.`
      );
    }
    throw new Error(`FreeScout API error (${response.status}): ${detail}`);
  }

  const created = await response.json() as FreeScoutConversationResponse;

  // Apply custom fields via the dedicated PUT endpoint for reliability
  if (customFields && customFields.length > 0 && created.id) {
    await updateFreeScoutCustomFields(created.id, customFields);
  }

  return created;
}

/**
 * Updates custom fields on an existing FreeScout conversation.
 * PUT /api/conversations/{id}/custom_fields
 */
async function updateFreeScoutCustomFields(
  conversationId: number,
  customFields: FreeScoutCustomField[],
): Promise<void> {
  const url = `${FREESCOUT_BASE_URL}/api/conversations/${conversationId}/custom_fields`;

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "X-FreeScout-API-Key": FREESCOUT_API_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify({ customFields }),
  });

  if (!response.ok) {
    // Log but don't throw – the ticket was already created successfully
    const errorText = await response.text();
    console.error(`FreeScout custom fields update failed (${response.status}): ${errorText}`);
  }
}

/**
 * Builds an HTML table row for a scored section (Pre-Checks, Operation Steps, etc.).
 */
function buildSectionRow(title: string, section: { score: number; findings: string[]; recommendations: string[] }): string {
  const findingsHtml = section.findings.length > 0
    ? `<ul style="margin:0;padding-left:18px">${section.findings.map((f) => `<li>${f}</li>`).join("")}</ul>`
    : "<em>None</em>";
  const recsHtml = section.recommendations.length > 0
    ? `<ul style="margin:0;padding-left:18px">${section.recommendations.map((r) => `<li>${r}</li>`).join("")}</ul>`
    : "<em>None</em>";

  const scoreColor = section.score >= 8 ? "#16a34a" : section.score >= 6 ? "#ca8a04" : "#dc2626";

  return `<tr>
    <td style="padding:8px;border:1px solid #ddd;vertical-align:top"><b>${title}</b></td>
    <td style="padding:8px;border:1px solid #ddd;vertical-align:top;text-align:center"><b style="color:${scoreColor}">${section.score.toFixed(1)}/10</b></td>
    <td style="padding:8px;border:1px solid #ddd;vertical-align:top;font-size:13px">${findingsHtml}</td>
    <td style="padding:8px;border:1px solid #ddd;vertical-align:top;font-size:13px">${recsHtml}</td>
  </tr>`;
}

/**
 * Builds a plain-text section block for a scored section.
 */
function buildSectionText(title: string, section: { score: number; findings: string[]; recommendations: string[] }): string {
  const lines: string[] = [];
  lines.push(`${title}: ${section.score.toFixed(1)}/10`);
  if (section.findings.length > 0) {
    lines.push("  Findings:");
    section.findings.forEach((f) => lines.push(`    - ${f}`));
  }
  if (section.recommendations.length > 0) {
    lines.push("  Recommendations:");
    section.recommendations.forEach((r) => lines.push(`    - ${r}`));
  }
  return lines.join("\n");
}

/**
 * Builds plain-text analysis results for the multiline custom field.
 */
function buildAnalysisResultsText(analysis: AnalysisResponse): string {
  const sections = [
    buildSectionText("Pre-Checks", analysis.preChecks),
    buildSectionText("Operation Steps", analysis.operationSteps),
    buildSectionText("Rollback Steps", analysis.rollbackSteps),
    ...(analysis.postChecks ? [buildSectionText("Post Checks", analysis.postChecks)] : []),
  ];

  return [
    `MOP Analysis Scoring — Overall: ${analysis.overallScore.toFixed(1)}/10`,
    "=".repeat(50),
    "",
    "EXECUTIVE SUMMARY",
    analysis.summary,
    "",
    "RISK ASSESSMENT",
    analysis.riskAssessment,
    "",
    "SECTION SCORES",
    "-".repeat(30),
    sections.join("\n\n"),
    "",
    "— Auto-generated by the MOP Analysis Tool.",
  ].join("\n");
}

/**
 * Builds formatted HTML for analysis scoring results (used for internal notes).
 */
function buildAnalysisResultsHtml(analysis: AnalysisResponse): string {
  const overallColor = analysis.overallScore >= 8 ? "#16a34a" : analysis.overallScore >= 6 ? "#ca8a04" : "#dc2626";

  return `<h2 style="margin-bottom:4px">MOP Analysis Scoring — Overall: <span style="color:${overallColor}">${analysis.overallScore.toFixed(1)}/10</span></h2>
<hr style="border:none;border-top:2px solid #e5e7eb;margin:12px 0">
<h3 style="margin-bottom:4px">Executive Summary</h3>
<p style="margin-top:0;color:#374151">${analysis.summary}</p>
<h3 style="margin-bottom:4px">Risk Assessment</h3>
<p style="margin-top:0;color:#374151">${analysis.riskAssessment}</p>
<h3 style="margin-bottom:8px">Section Scores</h3>
<table style="border-collapse:collapse;width:100%;font-family:sans-serif;font-size:14px">
  <tr style="background:#f3f4f6">
    <th style="padding:8px;border:1px solid #ddd;text-align:left">Section</th>
    <th style="padding:8px;border:1px solid #ddd;text-align:center;width:80px">Score</th>
    <th style="padding:8px;border:1px solid #ddd;text-align:left">Findings</th>
    <th style="padding:8px;border:1px solid #ddd;text-align:left">Recommendations</th>
  </tr>
  ${buildSectionRow("Pre-Checks", analysis.preChecks)}
  ${buildSectionRow("Operation Steps", analysis.operationSteps)}
  ${buildSectionRow("Rollback Steps", analysis.rollbackSteps)}
  ${analysis.postChecks ? buildSectionRow("Post Checks", analysis.postChecks) : ""}
</table>
<p style="margin-top:16px;font-size:12px;color:#9ca3af"><em>Auto-generated by the MOP Analysis Tool.</em></p>`;
}

/**
 * Posts the MOP analysis scoring and recommendations as an internal note
 * on an existing FreeScout conversation.
 * POST /api/conversations/{id}/threads  { type: "note", ... }
 */
export async function postAnalysisNote(
  conversationId: number,
  analysis: AnalysisResponse,
  cmCategory?: string,
): Promise<void> {
  let html = buildAnalysisResultsHtml(analysis);

  // Prepend SE approver mentions when category is Software Engineering
  if (cmCategory === "Software Engineering") {
    html = `<p><b>Attention SE approvers:</b> @jonathan_marshall ; @eugene_crous; @fred_ras; @michael_belletti</p>\n` + html;
  }

  const url = `${FREESCOUT_BASE_URL}/api/conversations/${conversationId}/threads`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "X-FreeScout-API-Key": FREESCOUT_API_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify({
      type: "note",
      text: html,
      user: 1,
      status: "active",
    }),
  });

  if (!response.ok) {
    // Log but don't throw – the ticket was already created successfully
    const errorText = await response.text();
    console.error(`FreeScout analysis note failed (${response.status}): ${errorText}`);
  }
}

// ---------------------------------------------------------------------------
// Attachment helpers
// ---------------------------------------------------------------------------

/** Strip data-URL prefix (e.g. "data:image/png;base64,") and return pure base64. */
function stripDataUrlPrefix(data: string): string {
  const idx = data.indexOf(",");
  if (idx !== -1 && data.startsWith("data:")) return data.slice(idx + 1);
  return data;
}

/** Encode a string (including Unicode) to base64 safely. */
function toBase64(str: string): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/** Guess a MIME type from a file name when one isn't available. */
function guessMimeType(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    doc: "application/msword",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xls: "application/vnd.ms-excel",
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    svg: "image/svg+xml",
    txt: "text/plain",
    csv: "text/csv",
    json: "application/json",
    xml: "application/xml",
    sh: "text/x-shellscript",
    py: "text/x-python",
    yaml: "text/yaml",
    yml: "text/yaml",
  };
  return map[ext] || "application/octet-stream";
}

/**
 * Collect all available attachments from the analysis response and return
 * them in the format the FreeScout API expects (base64-encoded).
 */
function collectAttachments(analysis: AnalysisResponse): FreeScoutAttachment[] {
  const attachments: FreeScoutAttachment[] = [];

  // 1. Original uploaded document
  if (analysis.originalDocument) {
    attachments.push({
      fileName: analysis.originalDocument.name,
      mimeType: analysis.originalDocument.mimeType || guessMimeType(analysis.originalDocument.name),
      data: stripDataUrlPrefix(analysis.originalDocument.content),
    });
  }

  // 2. Ad-hoc attachments uploaded by the user
  if (analysis.adHocAttachments?.attachments) {
    for (const att of analysis.adHocAttachments.attachments) {
      if (!att.content) continue;
      const isBase64 = att.content.startsWith("data:") || /^[A-Za-z0-9+/=]+$/.test(att.content.slice(0, 64));
      attachments.push({
        fileName: att.name,
        mimeType: guessMimeType(att.name),
        data: isBase64 ? stripDataUrlPrefix(att.content) : toBase64(att.content),
      });
    }
  }

  // 3. Files embedded inside the DOCX
  if (analysis.embeddedFiles?.files) {
    for (const file of analysis.embeddedFiles.files) {
      if (!file.content) continue;
      const isBase64 = file.content.startsWith("data:") || /^[A-Za-z0-9+/=]+$/.test(file.content.slice(0, 64));
      attachments.push({
        fileName: file.name,
        mimeType: file.mimeType || guessMimeType(file.name),
        data: isBase64 ? stripDataUrlPrefix(file.content) : toBase64(file.content),
      });
    }
  }

  return attachments;
}

/**
 * Maps a completed MOP analysis + change management metadata into a
 * FreeScout conversation payload with correctly mapped custom fields.
 */
export function buildTicketFromAnalysis(
  analysis: AnalysisResponse,
  changeManagement: ChangeManagementMetadata,
  customerEmail: string,
  customerFirstName?: string,
): FreeScoutConversationPayload {
  const subject = `[MOP] ${analysis.title || analysis.domain} – Score ${analysis.overallScore}/10`;

  // Helper to get a colour for score badges
  const scoreColor = (score: number) => {
    if (score >= 8) return "#16a34a";  // green
    if (score >= 5) return "#d97706";  // amber
    return "#dc2626";                  // red
  };

  // Helper to build an HTML table for a scored section
  const formatSectionHtml = (
    name: string,
    section: { score: number; findings: string[]; recommendations: string[] } | undefined,
  ): string => {
    if (!section) return `<p><b>${name}:</b> N/A</p>`;

    const findingsRows = (section.findings?.length)
      ? section.findings.map((f) =>
          `<tr><td style="padding:4px 8px;border:1px solid #e5e7eb;">${f}</td></tr>`
        ).join("")
      : `<tr><td style="padding:4px 8px;border:1px solid #e5e7eb;color:#9ca3af;">No findings</td></tr>`;

    const recommendationsRows = (section.recommendations?.length)
      ? section.recommendations.map((r) =>
          `<tr><td style="padding:4px 8px;border:1px solid #e5e7eb;">${r}</td></tr>`
        ).join("")
      : `<tr><td style="padding:4px 8px;border:1px solid #e5e7eb;color:#9ca3af;">No recommendations</td></tr>`;

    return [
      `<h3 style="margin:16px 0 8px;">${name}: <span style="display:inline-block;padding:2px 8px;border-radius:4px;color:#fff;background:${scoreColor(section.score)};">${section.score}/10</span></h3>`,
      `<table style="width:100%;border-collapse:collapse;margin-bottom:8px;">`,
      `<thead><tr><th style="text-align:left;padding:6px 8px;background:#f3f4f6;border:1px solid #e5e7eb;font-weight:bold;">Findings</th></tr></thead>`,
      `<tbody>${findingsRows}</tbody>`,
      `</table>`,
      `<table style="width:100%;border-collapse:collapse;margin-bottom:16px;">`,
      `<thead><tr><th style="text-align:left;padding:6px 8px;background:#fef3c7;border:1px solid #e5e7eb;font-weight:bold;">Recommendations</th></tr></thead>`,
      `<tbody>${recommendationsRows}</tbody>`,
      `</table>`,
    ].join("");
  };

  // Build scheduling details
  const schedulingLines: string[] = [];
  if (changeManagement.startDate) {
    schedulingLines.push(`<b>Scheduled Start:</b> ${changeManagement.startDate} ${changeManagement.startTime || ""}`);
  }
  if (changeManagement.endDate) {
    schedulingLines.push(`<b>Scheduled End:</b> ${changeManagement.endDate} ${changeManagement.endTime || ""}`);
  }
  if (changeManagement.urgency) {
    schedulingLines.push(`<b>Urgency:</b> ${changeManagement.urgency}`);
  }
  if (changeManagement.regionsAffected) {
    schedulingLines.push(`<b>Regions Affected:</b> ${changeManagement.regionsAffected}`);
  }

  // Build the full HTML body
  const bodyLines: string[] = [
    `<h2 style="margin:0 0 12px;">MOP Analysis Result</h2>`,
    `<table style="border-collapse:collapse;margin-bottom:12px;">`,
    `<tr><td style="padding:4px 12px 4px 0;"><b>Domain:</b></td><td>${analysis.domain}</td></tr>`,
    `<tr><td style="padding:4px 12px 4px 0;"><b>System:</b></td><td>${analysis.system || "N/A"}</td></tr>`,
    `<tr><td style="padding:4px 12px 4px 0;"><b>Change Type:</b></td><td>${analysis.changeType || "N/A"}</td></tr>`,
    `<tr><td style="padding:4px 12px 4px 0;"><b>Overall Score:</b></td><td><span style="display:inline-block;padding:2px 10px;border-radius:4px;color:#fff;background:${scoreColor(analysis.overallScore)};font-weight:bold;">${analysis.overallScore}/10</span></td></tr>`,
    `</table>`,
    `<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">`,
    formatSectionHtml("Pre-Checks", analysis.preChecks),
    formatSectionHtml("Operation Steps", analysis.operationSteps),
    formatSectionHtml("Rollback Steps", analysis.rollbackSteps),
    formatSectionHtml("Post-Checks", analysis.postChecks),
    `<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">`,
    `<h3 style="margin:16px 0 8px;">Risk Assessment</h3>`,
    `<div style="padding:10px 12px;background:#fef2f2;border-left:4px solid #dc2626;border-radius:4px;margin-bottom:16px;">${analysis.riskAssessment}</div>`,
    `<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">`,
    `<h3 style="margin:16px 0 8px;">Summary</h3>`,
    `<p>${analysis.summary}</p>`,
    ...(schedulingLines.length ? [
      `<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">`,
      `<h3 style="margin:16px 0 8px;">Scheduling Details</h3>`,
      `<p>${schedulingLines.join("<br>")}</p>`,
    ] : []),
  ];

  // Prepend SE approver mentions when category is Software Engineering
  if (changeManagement.cmCategory === "Software Engineering") {
    bodyLines.unshift(`<p style="margin:0 0 12px;"><b>Attention SE approvers:</b> @jonathan_marshall ; @eugene_crous; @fred_ras; @michael_belletti</p>`);
  }

  // Build custom fields array with correct FreeScout field IDs and dropdown numeric IDs
  const customFields: FreeScoutCustomField[] = [];

  // Field 2: Title of Change (singleline)
  pushField(customFields, FS_FIELD.TITLE_OF_CHANGE, analysis.title || analysis.domain);

  // Field 5: Reason / Benefit of change (singleline)
  pushField(customFields, FS_FIELD.REASON_BENEFIT, analysis.benefitOfChange);

  // Field 8: Type of Change (dropdown – needs numeric ID)
  const changeTypeId = lookupDropdownId(CHANGE_TYPE_IDS, analysis.changeType);
  if (changeTypeId !== undefined) {
    pushField(customFields, FS_FIELD.TYPE_OF_CHANGE, changeTypeId);
  }

  // Field 11: Change Status (dropdown – needs numeric ID)
  const changeStatusId = changeManagement.cmCategory === "Software Engineering"
    ? 2  // "Sent for Technical Review"
    : lookupDropdownId(CHANGE_STATUS_IDS, changeManagement.changeStatus);
  pushField(customFields, FS_FIELD.CHANGE_STATUS, changeStatusId ?? 1); // Default to "New"

  // Field 14: CM: Category (dropdown – needs numeric ID)
  // Use cmCategory if available, fall back to analysis.domain
  const categoryValue = changeManagement.cmCategory || analysis.domain;
  const cmCategoryId = lookupDropdownId(CM_CATEGORY_IDS, categoryValue);
  if (cmCategoryId !== undefined) {
    pushField(customFields, FS_FIELD.CM_CATEGORY, cmCategoryId);
  }

  // Field 17: Change Implemented By (dropdown – needs numeric ID)
  const implementerId = lookupDropdownId(IMPLEMENTER_IDS, changeManagement.implementedBy);
  if (implementerId !== undefined) {
    pushField(customFields, FS_FIELD.IMPLEMENTED_BY, implementerId);
  }

  // Field 20: Urgency (dropdown – needs numeric ID)
  const urgencyId = lookupDropdownId(URGENCY_IDS, changeManagement.urgency);
  if (urgencyId !== undefined) {
    pushField(customFields, FS_FIELD.URGENCY, urgencyId);
  }

  // Field 23: If High Urgency / Emergency - Why? (singleline)
  pushField(customFields, FS_FIELD.URGENCY_REASON, changeManagement.urgencyReason || "N/A");

  // Field 26: Start Date (date – YYYY-mm-dd)
  pushField(customFields, FS_FIELD.START_DATE, changeManagement.startDate);

  // Field 29: Start Time (singleline)
  pushField(customFields, FS_FIELD.START_TIME, changeManagement.startTime);

  // Field 83: End Date (date – YYYY-mm-dd)
  pushField(customFields, FS_FIELD.END_DATE, changeManagement.endDate);

  // Field 35: End Time (singleline)
  pushField(customFields, FS_FIELD.END_TIME, changeManagement.endTime);

  // Field 38: Service Affecting (dropdown – needs numeric ID)
  // Use first entry from the array if available
  const isNoneServiceAffecting = !changeManagement.serviceAffecting
    || changeManagement.serviceAffecting.length === 0
    || (changeManagement.serviceAffecting.length === 1 && changeManagement.serviceAffecting[0] === "None");

  if (changeManagement.serviceAffecting && changeManagement.serviceAffecting.length > 0) {
    const saId = lookupDropdownId(SERVICE_AFFECTING_IDS, changeManagement.serviceAffecting[0]);
    if (saId !== undefined) {
      pushField(customFields, FS_FIELD.SERVICE_AFFECTING, saId);
    }
  }

  // Field 95: Other Impact (multiselectdropdown – needs comma-separated numeric IDs)
  // When Service Affecting is "None", force Other Impact to "None" (ID 25)
  if (isNoneServiceAffecting) {
    pushField(customFields, FS_FIELD.OTHER_IMPACT, "25"); // None
  } else if (changeManagement.otherImpact && changeManagement.otherImpact.length > 0) {
    const impactIds = changeManagement.otherImpact
      .map(v => lookupDropdownId(OTHER_IMPACT_IDS, v))
      .filter((id): id is number => id !== undefined);
    pushField(customFields, FS_FIELD.OTHER_IMPACT, impactIds.length > 0 ? impactIds.join(",") : "25");
  } else {
    pushField(customFields, FS_FIELD.OTHER_IMPACT, "25"); // Default: None
  }

  // Field 104: Name of System / Application (singleline)
  pushField(customFields, FS_FIELD.SYSTEM_NAME, analysis.system);

  // Field 44: Impact Description (dropdown – needs numeric ID)
  const impactDescId = lookupDropdownId(IMPACT_DESCRIPTION_IDS, changeManagement.impactDescription);
  if (impactDescId !== undefined) {
    pushField(customFields, FS_FIELD.IMPACT_DESCRIPTION, impactDescId);
  }

  // Field 47: Impact Duration in minutes (number)
  // When Service Affecting is "None", force duration to 0
  pushField(customFields, FS_FIELD.IMPACT_DURATION_MINS, isNoneServiceAffecting ? 0 : (changeManagement.impactDurationMinutes ?? 0));

  // Field 50: Regions Affected (singleline)
  pushField(customFields, FS_FIELD.REGIONS_AFFECTED, changeManagement.regionsAffected || "N/A");

  // Field 101: Pre-Checks / Activities (multiline) — raw form input
  pushField(customFields, FS_FIELD.PRE_CHECKS, analysis.rawPreChecks);

  // Field 53: MOP - Operation Steps (multiline) — raw form input
  pushField(customFields, FS_FIELD.MOP_BODY, analysis.rawOperationSteps);

  // Field 56: Rollback Plan (multiline) — raw form input
  pushField(customFields, FS_FIELD.ROLLBACK_PLAN, analysis.rawRollbackSteps);

  // Field 59: Post Change Testing (multiline) — raw form input
  pushField(customFields, FS_FIELD.POST_CHANGE_TESTING, analysis.rawPostChecks);

  // Field 62: 3rd Party ref (singleline)
  pushField(customFields, FS_FIELD.THIRD_PARTY_REF, changeManagement.thirdPartyRef || "N/A");

  // Field 65: Will this Change impact Vodacom Roaming subscribers? (dropdown)
  const roamingId = lookupDropdownId(YES_NO_IDS, changeManagement.impactsRoamingSubscribers);
  if (roamingId !== undefined) {
    pushField(customFields, FS_FIELD.IMPACTS_ROAMING, roamingId);
  }

  // Field 68: Standard Change List (dropdown)
  const stdChangeId = lookupDropdownId(STANDARD_CHANGE_IDS, changeManagement.standardChangeItem);
  if (stdChangeId !== undefined) {
    pushField(customFields, FS_FIELD.STANDARD_CHANGE_LIST, stdChangeId);
  }

  // Field 71: Has this change been Tested in Pre-Prod? (dropdown)
  const testedId = lookupDropdownId(YES_NO_IDS, changeManagement.testedInPreProd);
  if (testedId !== undefined) {
    pushField(customFields, FS_FIELD.TESTED_IN_PREPROD, testedId);
  }

  // Field 74: Has this change passed QA? (dropdown)
  const qaId = lookupDropdownId(YES_NO_IDS, changeManagement.passedQA);
  pushField(customFields, FS_FIELD.PASSED_QA, qaId ?? 1); // Default: N/A (1)

  // Field 77: Does this change require an API change? (dropdown)
  const apiChangeId = lookupDropdownId(YES_NO_IDS, changeManagement.requiresAPIChange);
  pushField(customFields, FS_FIELD.REQUIRES_API_CHANGE, apiChangeId ?? 1); // Default: N/A (1)

  // Field 80: Dev Only - Tech Category (dropdown)
  const devTechId = lookupDropdownId(DEV_TECH_CATEGORY_IDS, changeManagement.devTechCategory);
  pushField(customFields, FS_FIELD.DEV_TECH_CATEGORY, devTechId ?? 1); // Default: N/A (1)

  // Field 176: Change Submitted via MOP Analysis Tool? (dropdown Yes/No)
  pushField(customFields, FS_FIELD.SUBMITTED_VIA_MOP_TOOL, 2); // Always "Yes" (dropdown ID 2)

  // Field 179: Analysis Results (multiline) — plain-text scoring, findings, recommendations
  pushField(customFields, FS_FIELD.ANALYSIS_RESULTS, buildAnalysisResultsText(analysis));

  // Collect all attachments (original doc, ad-hoc uploads, embedded files)
  const attachments = collectAttachments(analysis);

  return {
    type: "email",
    mailboxId: 8,
    subject,
    customer: {
      email: customerEmail,
      firstName: customerFirstName,
    },
    threads: [
      {
        text: bodyLines.join(""),
        type: "customer",
        customer: {
          email: customerEmail,
          firstName: customerFirstName,
        },
        ...(attachments.length > 0 ? { attachments } : {}),
      },
    ],
    imported: false,
    status: "active",
    customFields,
  };
}
