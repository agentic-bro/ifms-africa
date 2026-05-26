import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  subtitle?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  showDivider?: boolean;
  /** Use "dark" when placed inside a gradient-hero / dark background section */
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Section header with optional orange accent divider
 * Typography: Bebas Neue for title (H2), Inter for subtitle and description
 */
export function SectionHeader({
  subtitle,
  title,
  description,
  align = "center",
  showDivider = false,
  variant = "light",
  className,
}: SectionHeaderProps) {
  const isDark = variant === "dark";

  return (
    <div
      className={cn(
        "mb-12 md:mb-16",
        align === "center" ? "text-center max-w-3xl mx-auto" : "",
        className
      )}
    >
      {subtitle && (
        <p className="text-secondary font-semibold text-sm uppercase tracking-wider mb-3">
          {subtitle}
        </p>
      )}
      <h2 className={cn(
        "font-display text-3xl md:text-4xl lg:text-5xl mb-4",
        isDark ? "text-primary-foreground" : "text-foreground"
      )}>
        {title}
      </h2>
      {showDivider && (
        <div className="h-1 w-16 bg-secondary/70 rounded-full mb-4 mx-auto" />
      )}
      {description && (
        <p className={cn(
          "text-lg leading-relaxed",
          isDark ? "text-primary-foreground/90" : "text-muted-foreground"
        )}>{description}</p>
      )}
    </div>
  );
}
