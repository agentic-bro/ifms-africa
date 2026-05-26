const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
import { z } from 'npm:zod@3.25.76'

const NOTIFY_EMAIL = "contact@ifleet-support.com";

const bodySchema = z.object({
  type: z.enum(["contact", "audit", "demo"]),
  data: z.record(z.any()),
});

function buildEmailHtml(type: string, data: Record<string, any>): { subject: string; html: string } {
  const typeLabels: Record<string, string> = {
    contact: "Nouveau message de contact",
    audit: "Nouvelle demande d'audit",
    demo: "Nouvelle demande de démo",
  };

  const subject = `[IFMS] ${typeLabels[type] || "Nouvelle soumission"}`;

  const rows = Object.entries(data)
    .filter(([_, v]) => v !== null && v !== undefined && v !== "")
    .map(
      ([key, value]) =>
        `<tr><td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;color:#1a365d;text-transform:capitalize;width:180px">${key.replace(/_/g, " ")}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;color:#2d3748">${String(value)}</td></tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;background:#f7fafc;padding:20px">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:#1a365d;padding:20px 24px">
      <h1 style="color:#ffffff;margin:0;font-size:18px">${typeLabels[type] || "Nouvelle soumission"}</h1>
    </div>
    <div style="padding:24px">
      <p style="color:#4a5568;margin:0 0 16px">Une nouvelle soumission a été reçue sur le site IFMS :</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
        ${rows}
      </table>
      <p style="color:#718096;font-size:12px;margin:16px 0 0">Ce message a été envoyé automatiquement depuis le site ifms.com</p>
    </div>
  </div>
</body>
</html>`;

  return { subject, html };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const body = await req.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: parsed.error.flatten().fieldErrors }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { type, data } = parsed.data;
    const { subject, html } = buildEmailHtml(type, data);

    // Use Supabase's built-in email sending via the REST API
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Send via edge function that calls an external email service
    // For now, we'll use a simple fetch to a webhook or SMTP relay
    // Since we don't have an email domain configured, we'll use the Lovable AI gateway
    
    const response = await fetch("https://api.lovable.dev/v1/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        to: NOTIFY_EMAIL,
        subject,
        html,
        from: "IFMS Website <noreply@lovable.dev>",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Email send failed:", response.status, errorText);
      // Don't throw - the form submission already succeeded in the database
      // Just log the error
      return new Response(
        JSON.stringify({ success: true, emailSent: false, reason: "Email service error" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, emailSent: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in notify-form-submission:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: true, emailSent: false, reason: errorMessage }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
