/**
 * Test script: Create a FreeScout ticket with custom fields.
 *
 * This script calls the FreeScout API directly (bypassing Supabase) so you
 * can quickly verify that ticket creation works end-to-end.
 *
 * Usage:
 *   npx tsx scripts/test-freescout-ticket.ts
 *
 * Environment variables (set these before running):
 *   FREESCOUT_API_KEY   – Your FreeScout API key
 *   FREESCOUT_BASE_URL  – e.g. https://tickets.ops.rain.co.za
 *
 * Or edit the constants below for a quick test.
 */

// ---------------------------------------------------------------------------
// Configuration – edit these or use env vars
// ---------------------------------------------------------------------------
const FREESCOUT_API_KEY =
  process.env.FREESCOUT_API_KEY || "YOUR_API_KEY_HERE";
const FREESCOUT_BASE_URL =
  process.env.FREESCOUT_BASE_URL || "https://tickets.ops.rain.co.za";

// ---------------------------------------------------------------------------
// Test payload – uses correct FreeScout custom field IDs and numeric dropdown
// option IDs (not text labels). See FreeScout Admin → Manage → Custom Fields.
// ---------------------------------------------------------------------------
const testPayload = {
  type: "email" as const,
  mailboxId: 8,
  subject: "[TEST] MOP Analysis – IP Core Router Upgrade – Score 7.5/10",
  customer: {
    email: "test@example.org",
    firstName: "Test",
  },
  threads: [
    {
      text: [
        "**MOP Analysis Result**",
        "",
        "**Domain:** IP Core",
        "**System:** Core Router CR01",
        "**Change Type:** CAB Change",
        "**Overall Score:** 7.5/10",
        "",
        "**Pre-Checks:** 8/10",
        "**Operation Steps:** 7/10",
        "**Rollback Steps:** 7/10",
        "**Post-Checks:** 8/10",
        "",
        "**Risk Assessment:**",
        "Medium risk – BGP peering may flap during maintenance window.",
        "Rollback procedure is present but lacks explicit verification commands.",
        "",
        "**Summary:**",
        "Well-structured MOP for a core router software upgrade.",
        "Pre-checks and post-checks are solid. Operation steps could include",
        "explicit expected CLI outputs after each configuration change.",
        "",
        "**Scheduled Start:** 2026-02-15 02:00",
        "**Scheduled End:** 2026-02-15 04:00",
        "**Urgency:** Medium",
        "**Regions Affected:** Gauteng, Western Cape",
      ].join("\n"),
      type: "customer" as const,
      customer: {
        email: "test@example.org",
        firstName: "Test",
      },
    },
    {
      text: "Internal note: This is a test ticket created by the MOP Analysis Agent test script.",
      type: "note" as const,
      user: 7,
    },
  ],
  imported: false,
  assignTo: 15,
  status: "active" as const,
  // Custom fields use CORRECT IDs from mailbox 8 and numeric dropdown option IDs
  customFields: [
    { id: 2, value: "IP Core Router Upgrade" },       // Title of Change (singleline)
    { id: 5, value: "Upgrade core router firmware" },  // Reason / Benefit of change (singleline)
    { id: 8, value: 3 },                               // Type of Change: CAB Change (dropdown)
    { id: 11, value: 1 },                              // Change Status: New (dropdown)
    { id: 14, value: 3 },                              // CM: Category: IP Core (dropdown)
    { id: 17, value: 1 },                              // Implemented By: rain (dropdown)
    { id: 20, value: 2 },                              // Urgency: Normal (dropdown)
    { id: 26, value: "2026-02-15" },                   // Start Date (date)
    { id: 29, value: "02:00" },                        // Start Time (singleline)
    { id: 83, value: "2026-02-15" },                   // End Date (date)
    { id: 35, value: "04:00" },                        // End Time (singleline)
    { id: 38, value: 1 },                              // Service Affecting: Not Service Affecting (dropdown)
    { id: 95, value: "25" },                           // Other Impact: None (multiselectdropdown)
    { id: 104, value: "Core Router CR01" },            // System Name (singleline)
    { id: 44, value: 1 },                              // Impact Description: No Impact (dropdown)
    { id: 47, value: 0 },                              // Impact Duration in minutes (number)
    { id: 50, value: "Gauteng, Western Cape" },        // Regions Affected (singleline)
    { id: 65, value: 3 },                              // Impacts Roaming Subscribers: No (dropdown)
    { id: 68, value: 1 },                              // Standard Change List: Not a Standard Change (dropdown)
    { id: 71, value: 1 },                              // Tested in Pre-Prod: N/A (dropdown)
    { id: 74, value: 1 },                              // Passed QA: N/A (dropdown)
    { id: 77, value: 1 },                              // Requires API Change: N/A (dropdown)
    { id: 80, value: 1 },                              // Dev Tech Category: N/A (dropdown)
  ],
};

// ---------------------------------------------------------------------------
// Execute – two-step: create conversation then PUT custom fields
// ---------------------------------------------------------------------------
async function createTestTicket() {
  const url = `${FREESCOUT_BASE_URL}/api/conversations`;

  console.log("Creating FreeScout test ticket...");
  console.log("  URL:", url);
  console.log("  Subject:", testPayload.subject);
  console.log("  Customer:", testPayload.customer.email);
  console.log("  Custom Fields:", JSON.stringify(testPayload.customFields, null, 2));
  console.log("");

  try {
    // Step 1: Create the conversation (include custom fields in POST too)
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "X-FreeScout-API-Key": FREESCOUT_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(testPayload),
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error("FAILED – HTTP", response.status);
      console.error("Response:", responseText);
      process.exit(1);
    }

    const data = JSON.parse(responseText);
    console.log("SUCCESS – Ticket created");
    console.log("  Ticket ID:", data.id);
    console.log("  Ticket Number:", data.number);
    console.log("  Status:", data.status);
    console.log("");

    // Step 2: Apply custom fields via the dedicated PUT endpoint
    if (data.id && testPayload.customFields.length > 0) {
      console.log("Applying custom fields via PUT /api/conversations/" + data.id + "/custom_fields ...");
      const putUrl = `${FREESCOUT_BASE_URL}/api/conversations/${data.id}/custom_fields`;
      const putResponse = await fetch(putUrl, {
        method: "PUT",
        headers: {
          "X-FreeScout-API-Key": FREESCOUT_API_KEY,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ customFields: testPayload.customFields }),
      });

      if (putResponse.ok || putResponse.status === 204) {
        console.log("SUCCESS – Custom fields applied");
      } else {
        const putErrorText = await putResponse.text();
        console.error("FAILED – Custom fields PUT HTTP", putResponse.status);
        console.error("Response:", putErrorText);
      }
    }

    console.log("");
    console.log("Full creation response:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("ERROR:", err instanceof Error ? err.message : err);
    process.exit(1);
  }
}

createTestTicket();
