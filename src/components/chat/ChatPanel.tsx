import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatDisclaimer } from "./ChatDisclaimer";
import { ChatMessageList } from "./ChatMessageList";
import { ChatInput } from "./ChatInput";
import type { ChatCTA, ChatMessage, ChatStatus } from "./types";

interface ChatPanelProps {
  messages: ChatMessage[];
  input: string;
  status: ChatStatus;
  errorKey: string | null;
  cta: ChatCTA | null;
  isRateLocked: boolean;
  limitReached: boolean;
  onInputChange: (v: string) => void;
  onSend: () => void;
  onRetry: () => void;
  onReset: () => void;
  onClose: () => void;
  onCTAClick?: (href: string) => void;
}

export function ChatPanel({
  messages,
  input,
  status,
  errorKey,
  cta,
  isRateLocked,
  limitReached,
  onInputChange,
  onSend,
  onRetry,
  onReset,
  onClose,
  onCTAClick,
}: ChatPanelProps) {
  const { t } = useTranslation();
  const disabled = status === "disabled";

  return (
    <div
      className="flex flex-col h-full bg-background"
      role="dialog"
      aria-labelledby="chat-title"
      aria-describedby="chat-disclaimer"
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingTop: "env(safe-area-inset-top)",
      }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-primary text-primary-foreground border-b border-border shrink-0">
        <div className="flex flex-col">
          <h2 id="chat-title" className="text-sm font-semibold leading-tight">
            {t("chat.title")}
          </h2>
          <span className="text-xs opacity-80">{t("chat.subtitle")}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label={t("chat.close")}
          className="h-11 w-11 text-primary-foreground hover:bg-primary-foreground/10"
        >
          <X className="h-5 w-5" />
        </Button>
      </header>

      <ChatDisclaimer />

      <ChatMessageList
        messages={messages}
        status={status}
        errorKey={errorKey}
        cta={cta}
        onRetry={onRetry}
        onCTAClick={onCTAClick}
      />

      {limitReached && !disabled && (
        <div className="px-4 py-2 text-xs text-muted-foreground border-t border-border">
          {t("chat.limit.messages")}{" "}
          <button
            type="button"
            onClick={onReset}
            className="underline text-secondary hover:text-secondary/80"
          >
            {t("chat.reset")}
          </button>
        </div>
      )}

      <ChatInput
        value={input}
        disabled={disabled || status === "loading" || isRateLocked || limitReached}
        loading={status === "loading"}
        onChange={onInputChange}
        onSend={onSend}
      />
    </div>
  );
}
