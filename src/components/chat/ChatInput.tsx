import { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  value: string;
  disabled: boolean;
  loading: boolean;
  onChange: (v: string) => void;
  onSend: () => void;
}

export function ChatInput({ value, disabled, loading, onChange, onSend }: Props) {
  const { t } = useTranslation();

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim().length > 0) onSend();
    }
  };

  const canSend = !disabled && value.trim().length > 0;

  return (
    <form
      className="flex items-center gap-2 p-3 border-t border-border bg-background shrink-0"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) onSend();
      }}
    >
      <label htmlFor="chat-input" className="sr-only">
        {t("chat.placeholder")}
      </label>
      <Input
        id="chat-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKey}
        placeholder={t("chat.placeholder")}
        disabled={disabled}
        autoComplete="off"
        maxLength={2000}
        className="flex-1"
      />
      <Button
        type="submit"
        size="icon"
        disabled={!canSend}
        aria-label={t("chat.send")}
        className="h-10 w-10 bg-secondary text-secondary-foreground hover:bg-secondary/90 shrink-0"
      >
        <Send className={`h-4 w-4 ${loading ? "opacity-50" : ""}`} />
      </Button>
    </form>
  );
}
