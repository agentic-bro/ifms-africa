import * as React from "react";
import { cn } from "@/lib/utils";

interface CountryFlagProps {
  /** ISO 3166-1 alpha-2 country code (e.g. "CI", "FR"). Case-insensitive. */
  code: string;
  /** Use squared flag variant instead of 4x3. */
  squared?: boolean;
  className?: string;
  title?: string;
}

/**
 * Renders a country flag as an SVG via the `flag-icons` CSS sprite.
 * Cross-device & cross-browser stable (no reliance on OS emoji fonts).
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({
  code,
  squared = false,
  className,
  title,
}) => {
  const iso = code?.toLowerCase();
  if (!iso) return null;
  return (
    <span
      className={cn(
        "fi",
        `fi-${iso}`,
        squared && "fis",
        // Ensure a sensible default size and alignment in flex rows
        "inline-block w-5 h-[14px] rounded-sm shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] bg-cover bg-center shrink-0",
        className,
      )}
      role="img"
      aria-label={title ?? code}
      title={title ?? code}
    />
  );
};
