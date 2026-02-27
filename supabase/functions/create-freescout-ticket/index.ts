import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * Helper: always return HTTP 200 so the Supabase JS SDK passes the body back
 * to the caller. Any upstream errors are communicated via the JSON payload.
 */
function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  console.log("create-freescout-ticket invoked", { method: req.method });

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FREESCOUT_API_KEY = Deno.env.get("FREESCOUT_API_KEY");
    const FREESCOUT_BASE_URL = Deno.env.get("FREESCOUT_BASE_URL");

    if (!FREESCOUT_API_KEY || !FREESCOUT_BASE_URL) {
      console.error("Missing FreeScout env vars");
      // Return 200 so the Supabase SDK passes the error details to the client
      return jsonResponse({
        error: "FreeScout configuration error. Set FREESCOUT_API_KEY and FREESCOUT_BASE_URL.",
      });
    }

    const payload = await req.json();

    // Basic validation
    if (!payload.subject || !payload.customer?.email || !payload.threads?.length) {
      return jsonResponse({
        error: "Missing required fields: subject, customer.email, threads",
      });
    }

    const url = `${FREESCOUT_BASE_URL}/api/conversations`;

    console.log("Calling FreeScout API:", url, {
      subject: payload.subject,
      customer: payload.customer.email,
    });

    // Step 1: Create the conversation via POST
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "X-FreeScout-API-Key": FREESCOUT_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log("FreeScout response:", response.status, responseText.substring(0, 500));

    if (!response.ok) {
      // Return 200 to the Supabase SDK but include the upstream error in the body
      return jsonResponse({
        error: `FreeScout API error (${response.status})`,
        details: responseText,
        freescoutStatus: response.status,
      });
    }

    const data = JSON.parse(responseText);

    // Step 2: Apply custom fields via PUT (ensures they persist across FreeScout versions)
    if (payload.customFields?.length && data.id) {
      const cfUrl = `${FREESCOUT_BASE_URL}/api/conversations/${data.id}/custom_fields`;
      console.log("Updating custom fields:", cfUrl, { count: payload.customFields.length });

      try {
        const cfResponse = await fetch(cfUrl, {
          method: "PUT",
          headers: {
            "X-FreeScout-API-Key": FREESCOUT_API_KEY,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ customFields: payload.customFields }),
        });

        if (!cfResponse.ok) {
          const cfErrorText = await cfResponse.text();
          console.error("Custom fields update failed:", cfResponse.status, cfErrorText);
          // Don't fail the whole request - the ticket was already created
        } else {
          console.log("Custom fields updated successfully");
        }
      } catch (cfError) {
        console.error("Custom fields update error:", cfError);
        // Don't fail the whole request - the ticket was already created
      }
    }

    return jsonResponse(data);
  } catch (error) {
    console.error("Error creating FreeScout ticket:", error);
    // Return 200 so the Supabase SDK passes error details to the client
    return jsonResponse({
      error: "Failed to create ticket",
      details: error instanceof Error ? error.message : String(error),
    });
  }
});
