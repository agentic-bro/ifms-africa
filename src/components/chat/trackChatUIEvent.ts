// Lot IA-20-IMPL — Anonymous UI event tracking helper.
// Fire-and-forget. Never blocks UI. No PII, no message content.
import { supabase } from "@/integrations/supabase/client";
import type { ChatLang } from "./types";

export type ChatUIEventType =
  | "chat_opened"
  | "chat_closed"
  | "chat_message_sent"
  | "chat_cta_clicked"
  | "chat_error_displayed"
  | "chat_reset_clicked"
  | "chat_limit_reached"
  | "chat_retry_clicked";

export interface ChatUIEventPayload {
  session_id: string;
  event_type: ChatUIEventType;
  page_path: string;
  lang: ChatLang;
  cta_href?: string;
  error_key?: string;
  message_count?: number;
  duration_ms?: number;
}

export function trackChatUIEvent(payload: ChatUIEventPayload): void {
  try {
    // Strip query/hash defensively.
    const safePath = (payload.page_path || "").split("?")[0].split("#")[0];
    const body = { ...payload, page_path: safePath };
    // Fire-and-forget: never await, never throw.
    void supabase.functions
      .invoke("track-chat-ui-event", { body })
      .catch(() => {
        /* swallow */
      });
  } catch {
    /* swallow */
  }
}
