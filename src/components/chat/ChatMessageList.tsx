import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ChatCTA, ChatMessage, ChatStatus } from "./types";

interface Props {
  messages: ChatMessage[];
  status: ChatStatus;
  errorKey: string | null;
  cta: ChatCTA | null;
  onRetry: () => void;
  onCTAClick?: (href: string) => void;
}

function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

export function ChatMessageList({ messages, status, errorKey, cta, onRetry, onCTAClick }: Props) {
  const { t } = useTranslation();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status, errorKey, cta]);

  return (
    <ScrollArea className="flex-1 min-h-0">
      <div
        role="log"
        aria-live="polite"
        aria-atomic="false"
        className="flex flex-col gap-3 p-4"
      >
        {messages.map((m) => {
          if (m.role === "system") {
            return (
              <div
                key={m.id}
                className="self-center max-w-[90%] rounded-2xl bg-muted px-4 py-2 text-sm text-muted-foreground text-center break-words"
              >
                {m.content}
              </div>
            );
          }
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm break-words ${
                isUser
                  ? "self-end bg-primary/10 text-foreground"
                  : "self-start bg-muted text-foreground"
              }`}
            >
              {isUser ? (
                <p className="whitespace-pre-wrap">{m.content}</p>
              ) : (
                <div className="prose prose-sm max-w-none [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1">
                  <ReactMarkdown
                    components={{
                      a: ({ href, children, ...rest }) => {
                        const url = href ?? "#";
                        if (isExternal(url)) {
                          return (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-secondary underline"
                              {...rest}
                            >
                              {children}
                            </a>
                          );
                        }
                        return (
                          <Link to={url} className="text-secondary underline">
                            {children}
                          </Link>
                        );
                      },
                    }}
                  >
                    {m.content}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          );
        })}

        {status === "loading" && (
          <div className="self-start flex items-center gap-2 text-sm text-muted-foreground px-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{t("chat.loading")}</span>
          </div>
        )}

        {errorKey && (
          <div
            role="alert"
            className="self-center max-w-[90%] rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive text-center"
          >
            <p className="mb-2">{t(errorKey)}</p>
            {(errorKey === "chat.error.gateway" || errorKey === "chat.error.generic") && (
              <Button size="sm" variant="outline" onClick={onRetry}>
                {t("chat.retry")}
              </Button>
            )}
          </div>
        )}

        {cta && status !== "loading" && (
          <div className="self-start max-w-[85%] mt-1">
            {isExternal(cta.href) ? (
              <a
                href={cta.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onCTAClick?.(cta.href)}
                className="inline-flex items-center rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/90 transition-colors"
              >
                {cta.label}
              </a>
            ) : (
              <Link
                to={cta.href}
                onClick={() => onCTAClick?.(cta.href)}
                className="inline-flex items-center rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/90 transition-colors"
              >
                {cta.label}
              </Link>
            )}
          </div>
        )}

        <div ref={endRef} />
      </div>
    </ScrollArea>
  );
}
