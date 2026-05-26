// ChatAssistant — Lot IA-09
// Public IFMS Customer Relations chat UI.
// Mounted in Layout but hidden when FEATURE_FLAGS.CHAT_ASSISTANT_ENABLED === false.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { FEATURE_FLAGS } from "@/config/featureFlags";
import { ChatPanel } from "./ChatPanel";
import type { ChatMessage, ChatCTA, ChatStatus, ChatLang } from "./types";
import { trackChatUIEvent } from "./trackChatUIEvent";

const SESSION_KEY = "ifms_chat_session";
const MAX_MESSAGES = 20;

// Lot IA-14 — Phase 1 : activation publique limitée.
// Le launcher chat n'apparaît QUE sur ces routes validées.
// Ne pas inclure /contact, /a-propos, ni les pages légales.
// Lot IA-16 — Phase 2A : ajout de "/" et "/recrutement".
// Lot IA-17 — Phase 2B : ajout de "/formation".
// Lot IA-18 — Phase 2C : ajout de "/nos-outils".
const CHAT_ALLOWED_ROUTES: ReadonlyArray<string> = [
  "/",
  "/diagnostic-flash",
  "/audit-complet",
  "/methodologie",
  "/recrutement",
  "/formation",
  "/nos-outils",
];

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const fresh = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, fresh);
    return fresh;
  } catch {
    return crypto.randomUUID();
  }
}

// Robust HTTP status extraction from supabase-js v2 FunctionsHttpError.
// In v2, error.context is the Response itself; older shapes used { response: Response }.
function getFunctionErrorStatus(error: unknown): number {
  const context = (error as any)?.context;
  if (context instanceof Response) return context.status;
  if (context?.response instanceof Response) return context.response.status;
  if (typeof context?.status === "number") return context.status;
  if (typeof (error as any)?.status === "number") return (error as any).status;
  return 0;
}

export function ChatAssistant() {
  if (!FEATURE_FLAGS.CHAT_ASSISTANT_ENABLED) return null;
  return <ChatAssistantGate />;
}

// Route gate — Lot IA-14 Phase 1.
// Hooks must run unconditionally, hence a dedicated component below the flag check.
function ChatAssistantGate() {
  const { pathname } = useLocation();
  const isAllowed = CHAT_ALLOWED_ROUTES.includes(pathname);
  if (!isAllowed) return null;
  return <ChatAssistantInner pathname={pathname} />;
}

function ChatAssistantInner({ pathname }: { pathname: string }) {
  const { t, i18n } = useTranslation();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [cta, setCTA] = useState<ChatCTA | null>(null);
  const [rateLockUntil, setRateLockUntil] = useState<number>(0);
  const sessionIdRef = useRef<string>("");
  const launcherRef = useRef<HTMLButtonElement>(null);
  const openedAtRef = useRef<number | null>(null);
  const limitReportedRef = useRef<boolean>(false);
  const lastErrorReportedRef = useRef<string | null>(null);

  const lang: ChatLang = i18n.language?.startsWith("en") ? "en" : "fr";

  const userAssistantCount = useMemo(
    () => messages.filter((m) => m.role !== "system").length,
    [messages],
  );

  // Initialize session + welcome on first open
  useEffect(() => {
    if (open && messages.length === 0) {
      sessionIdRef.current = getOrCreateSessionId();
      setMessages([
        {
          id: crypto.randomUUID(),
          role: "system",
          content: t("chat.welcome"),
        },
      ]);
    }
  }, [open, messages.length, t]);

  // Track open/close transitions
  useEffect(() => {
    if (open) {
      const sid = sessionIdRef.current || getOrCreateSessionId();
      sessionIdRef.current = sid;
      openedAtRef.current = Date.now();
      limitReportedRef.current = false;
      lastErrorReportedRef.current = null;
      trackChatUIEvent({
        session_id: sid,
        event_type: "chat_opened",
        page_path: pathname,
        lang,
      });
    } else if (openedAtRef.current !== null) {
      const duration = Date.now() - openedAtRef.current;
      const sid = sessionIdRef.current;
      openedAtRef.current = null;
      if (sid) {
        trackChatUIEvent({
          session_id: sid,
          event_type: "chat_closed",
          page_path: pathname,
          lang,
          duration_ms: Math.max(0, duration),
          message_count: userAssistantCount,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const isRateLocked = rateLockUntil > Date.now();

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || status === "loading" || status === "disabled" || isRateLocked) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
      };
      const next = [...messages, userMsg];
      setMessages(next);
      setInput("");
      setCTA(null);
      setErrorKey(null);
      setStatus("loading");

      // Track outgoing message (no content, only count)
      const sentCount = next.filter((m) => m.role === "user").length;
      trackChatUIEvent({
        session_id: sessionIdRef.current,
        event_type: "chat_message_sent",
        page_path: pathname,
        lang,
        message_count: sentCount,
      });

      // Build payload: only user/assistant, last 20
      const payloadMessages = next
        .filter((m) => m.role === "user" || m.role === "assistant")
        .slice(-MAX_MESSAGES)
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

      try {
        const { data, error } = await supabase.functions.invoke("agent-relation-clients", {
          body: {
            messages: payloadMessages,
            lang,
            session_id: sessionIdRef.current,
          },
        });

        // supabase-js wraps non-2xx into FunctionsHttpError; read status robustly
        if (error) {
          const httpStatus = getFunctionErrorStatus(error);
          if (httpStatus === 400) setErrorKey("chat.error.invalid");
          else if (httpStatus === 429) {
            setErrorKey("chat.error.rate_limit");
            setRateLockUntil(Date.now() + 30_000);
          } else if (httpStatus === 503) {
            setErrorKey("chat.error.disabled");
            setStatus("disabled");
            setCTA({ label: t("chat.cta.fallback"), href: "/contact" });
            return;
          } else if (httpStatus === 402 || (httpStatus >= 500 && httpStatus < 600)) {
            setErrorKey("chat.error.gateway");
          } else {
            setErrorKey("chat.error.generic");
          }
          setStatus("error");
          return;
        }

        if (!data || typeof data.reply !== "string") {
          setErrorKey("chat.error.generic");
          setStatus("error");
          return;
        }

        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        if (data.cta && typeof data.cta.label === "string" && typeof data.cta.href === "string") {
          setCTA({ label: data.cta.label, href: data.cta.href });
        }
        setStatus("idle");
      } catch {
        setErrorKey("chat.error.generic");
        setStatus("error");
      }
    },
    [messages, status, isRateLocked, lang, t, pathname],
  );

  // Track displayed errors (deduplicated per error key)
  useEffect(() => {
    if (errorKey && errorKey !== lastErrorReportedRef.current) {
      lastErrorReportedRef.current = errorKey;
      trackChatUIEvent({
        session_id: sessionIdRef.current,
        event_type: "chat_error_displayed",
        page_path: pathname,
        lang,
        error_key: errorKey,
      });
    } else if (!errorKey) {
      lastErrorReportedRef.current = null;
    }
  }, [errorKey, pathname, lang]);

  const handleRetry = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      trackChatUIEvent({
        session_id: sessionIdRef.current,
        event_type: "chat_retry_clicked",
        page_path: pathname,
        lang,
      });
      // Remove last user message before resending
      setMessages((prev) => prev.filter((m) => m.id !== lastUser.id));
      void sendMessage(lastUser.content);
    }
  }, [messages, sendMessage, pathname, lang]);

  const handleReset = useCallback(() => {
    trackChatUIEvent({
      session_id: sessionIdRef.current,
      event_type: "chat_reset_clicked",
      page_path: pathname,
      lang,
      message_count: userAssistantCount,
    });
    setMessages([
      { id: crypto.randomUUID(), role: "system", content: t("chat.welcome") },
    ]);
    setCTA(null);
    setErrorKey(null);
    setStatus("idle");
    limitReportedRef.current = false;
  }, [t, pathname, lang, userAssistantCount]);

  const limitReached = useMemo(
    () => messages.filter((m) => m.role !== "system").length >= MAX_MESSAGES,
    [messages],
  );

  // Track limit-reached transition once per conversation
  useEffect(() => {
    if (limitReached && !limitReportedRef.current) {
      limitReportedRef.current = true;
      trackChatUIEvent({
        session_id: sessionIdRef.current,
        event_type: "chat_limit_reached",
        page_path: pathname,
        lang,
        message_count: userAssistantCount,
      });
    }
  }, [limitReached, pathname, lang, userAssistantCount]);

  const handleCTAClick = useCallback(
    (href: string) => {
      trackChatUIEvent({
        session_id: sessionIdRef.current,
        event_type: "chat_cta_clicked",
        page_path: pathname,
        lang,
        cta_href: href,
      });
    },
    [pathname, lang],
  );


  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          ref={launcherRef}
          size="icon"
          aria-label={t("chat.open")}
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 h-14 w-14 rounded-full bg-secondary text-secondary-foreground shadow-lg hover:bg-secondary/90 transition-transform hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={
          (isMobile
            ? "h-[100dvh] w-full max-w-full p-0 flex flex-col gap-0"
            : "w-[400px] sm:max-w-[400px] p-0 flex flex-col gap-0 h-screen") +
          // Hide the native Radix Sheet close button (we use the custom one in ChatPanel header)
          " [&>button.absolute]:hidden"
        }
      >
        <ChatPanel
          messages={messages}
          input={input}
          status={status}
          errorKey={errorKey}
          cta={cta}
          isRateLocked={isRateLocked}
          limitReached={limitReached}
          onInputChange={setInput}
          onSend={() => void sendMessage(input)}
          onRetry={handleRetry}
          onReset={handleReset}
          onClose={() => setOpen(false)}
          onCTAClick={handleCTAClick}
        />
      </SheetContent>
    </Sheet>
  );
}
