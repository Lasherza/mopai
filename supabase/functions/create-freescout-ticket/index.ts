import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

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
      return new Response(
        JSON.stringify({
          error:
            "FreeScout configuration error. Set FREESCOUT_API_KEY and FREESCOUT_BASE_URL.",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const payload = await req.json();

    // Basic validation
    if (!payload.subject || !payload.customer?.email || !payload.threads?.length) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: subject, customer.email, threads",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const url = `${FREESCOUT_BASE_URL}/api/conversations`;

    console.log("Calling FreeScout API:", url, {
      subject: payload.subject,
      customer: payload.customer.email,
    });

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
      return new Response(
        JSON.stringify({
          error: `FreeScout API error: ${response.status}`,
          details: responseText,
        }),
        {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = JSON.parse(responseText);
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error creating FreeScout ticket:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to create ticket",
        details: error instanceof Error ? error.message : String(error),
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
