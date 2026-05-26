// Lot IA-20-IMPL — Analytics UI Chat Assistant
// Anonymous UI event ingestion. No message content, no PII, no IP, no UA.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALLOWED_ROUTES = new Set<string>([
  "/",
  "/diagnostic-flash",
  "/audit-complet",
  "/methodologie",
  "/recrutement",
  "/formation",
  "/nos-outils",
]);

const ALLOWED_EVENTS = new Set<string>([
  "chat_opened",
  "chat_closed",
  "chat_message_sent",
  "chat_cta_clicked",
  "chat_error_displayed",
  "chat_reset_clicked",
  "chat_limit_reached",
  "chat_retry_clicked",
]);

const ALLOWED_LANGS = new Set<string>(["fr", "en"]);

const ALLOWED_ERROR_KEYS = new Set<string>([
  "chat.error.invalid",
  "chat.error.rate_limit",
  "chat.error.disabled",
  "chat.error.gateway",
  "chat.error.generic",
]);

// In-memory rate limiter per session_id (best-effort, per-instance).
const RATE_LIMIT_PER_MIN = 60;
const rateMap = new Map<string, { count: number; resetAt: number }>();

function rateLimitOk(sessionId: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(sessionId);
  if (!entry || now > entry.resetAt) {
    rateMap.set(sessionId, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_PER_MIN) return false;
  entry.count += 1;
  return true;
}

function isSafePath(p: unknown): p is string {
  if (typeof p !== "string") return false;
  if (p.length === 0 || p.length > 256) return false;
  if (p.includes("?") || p.includes("#")) return false;
  return ALLOWED_ROUTES.has(p);
}

const ALLOWED_CTA_HREFS = new Set<string>([
  "/contact",
  "/diagnostic-flash",
  "/audit-complet",
  "/methodologie",
  "/recrutement",
  "/formation",
  "/nos-outils",
  "/secteurs",
  "/accompagnement",
]);

function isSafeHref(h: unknown): h is string {
  if (typeof h !== "string") return false;
  if (h.length === 0 || h.length > 256) return false;
  if (h.includes("?") || h.includes("#")) return false;
  return ALLOWED_CTA_HREFS.has(h);
}

function isSafeSession(s: unknown): s is string {
  return typeof s === "string" && s.length >= 1 && s.length <= 128 && /^[A-Za-z0-9_\-]+$/.test(s);
}

function isInt(n: unknown, max: number): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= max;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "invalid_json" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const {
    session_id,
    event_type,
    page_path,
    lang,
    cta_href,
    error_key,
    message_count,
    duration_ms,
  } = body ?? {};

  if (!isSafeSession(session_id)) {
    return new Response(JSON.stringify({ error: "invalid_session_id" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (typeof event_type !== "string" || !ALLOWED_EVENTS.has(event_type)) {
    return new Response(JSON.stringify({ error: "invalid_event_type" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (!isSafePath(page_path)) {
    return new Response(JSON.stringify({ error: "invalid_page_path" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (typeof lang !== "string" || !ALLOWED_LANGS.has(lang)) {
    return new Response(JSON.stringify({ error: "invalid_lang" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Optional fields, contextual to event_type
  let ctaHrefVal: string | null = null;
  if (event_type === "chat_cta_clicked") {
    if (!isSafeHref(cta_href)) {
      return new Response(JSON.stringify({ error: "invalid_cta_href" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    ctaHrefVal = cta_href;
  }

  let errorKeyVal: string | null = null;
  if (event_type === "chat_error_displayed") {
    if (typeof error_key !== "string" || !ALLOWED_ERROR_KEYS.has(error_key)) {
      return new Response(JSON.stringify({ error: "invalid_error_key" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    errorKeyVal = error_key;
  }

  let messageCountVal: number | null = null;
  if (message_count !== undefined && message_count !== null) {
    if (!isInt(message_count, 20)) {
      return new Response(JSON.stringify({ error: "invalid_message_count" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    messageCountVal = message_count;
  }

  let durationMsVal: number | null = null;
  if (event_type === "chat_closed" && duration_ms !== undefined && duration_ms !== null) {
    if (!isInt(duration_ms, 24 * 60 * 60 * 1000)) {
      return new Response(JSON.stringify({ error: "invalid_duration_ms" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    durationMsVal = duration_ms;
  }

  if (!rateLimitOk(session_id)) {
    return new Response(JSON.stringify({ error: "rate_limited" }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { error } = await supabase.from("ai_chat_ui_events").insert({
    session_id,
    event_type,
    page_path,
    lang,
    cta_href: ctaHrefVal,
    error_key: errorKeyVal,
    message_count: messageCountVal,
    duration_ms: durationMsVal,
    agent: "relation_clients",
  });

  if (error) {
    console.error("ai_chat_ui_events insert error", error.message);
    return new Response(JSON.stringify({ error: "insert_failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 202,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
