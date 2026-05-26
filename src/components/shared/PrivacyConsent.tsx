import { useTranslation } from "react-i18next";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface PrivacyConsentProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export const PrivacyConsent = ({
  id = "privacy-consent",
  checked,
  onCheckedChange,
}: PrivacyConsentProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-start gap-3">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        required
        className="mt-0.5"
      />
      <Label
        htmlFor={id}
        className="text-xs text-muted-foreground font-normal leading-relaxed cursor-pointer"
      >
        {t("common.privacyConsent.label")}{" "}
        <a
          href="/politique-de-confidentialite"
          target="_blank"
          rel="noopener noreferrer"
          className="text-secondary hover:underline"
        >
          {t("common.privacyConsent.link")}
        </a>
        <span className="text-destructive"> *</span>
      </Label>
    </div>
  );
};
