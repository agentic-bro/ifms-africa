import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function ChatDisclaimer() {
  const { t } = useTranslation();
  return (
    <div
      id="chat-disclaimer"
      className="px-4 py-2 text-xs text-muted-foreground bg-muted/50 border-b border-border shrink-0"
    >
      <p>{t("chat.disclaimer")}</p>
      <Link
        to="/politique-de-confidentialite"
        className="mt-1 inline-block text-secondary underline hover:text-secondary/80"
      >
        {t("chat.privacyLink")}
      </Link>
    </div>
  );
}
