import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type IconSize = "sm" | "md" | "lg" | "xl";
type IconVariant = "default" | "contained" | "featured";

interface IconWrapperProps {
  icon: LucideIcon;
  size?: IconSize;
  variant?: IconVariant;
  className?: string;
}

const sizeConfig = {
  sm: {
    icon: "h-4 w-4",
    container: "w-8 h-8",
    strokeWidth: 2,
  },
  md: {
    icon: "h-5 w-5",
    container: "w-10 h-10",
    strokeWidth: 2,
  },
  lg: {
    icon: "h-6 w-6",
    container: "w-12 h-12",
    strokeWidth: 1.75,
  },
  xl: {
    icon: "h-7 w-7",
    container: "w-14 h-14",
    strokeWidth: 1.5,
  },
};

/**
 * Composant wrapper pour les icônes IFMS
 * Garantit une cohérence visuelle sur tout le site :
 * - Style ligne/outline uniquement
 * - Couleurs Navy (primary) et Orange (secondary)
 * - Épaisseur de trait uniforme
 * - Tailles standardisées
 */
export function IconWrapper({
  icon: Icon,
  size = "md",
  variant = "default",
  className,
}: IconWrapperProps) {
  const config = sizeConfig[size];

  if (variant === "default") {
    return (
      <Icon
        className={cn(config.icon, "text-secondary", className)}
        strokeWidth={config.strokeWidth}
      />
    );
  }

  if (variant === "contained") {
    return (
      <div
        className={cn(
          config.container,
          "rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0",
          className
        )}
      >
        <Icon
          className={cn(config.icon, "text-secondary")}
          strokeWidth={config.strokeWidth}
        />
      </div>
    );
  }

  if (variant === "featured") {
    return (
      <div
        className={cn(
          config.container,
          "rounded-xl gradient-hero flex items-center justify-center flex-shrink-0",
          className
        )}
      >
        <Icon
          className={cn(config.icon, "text-secondary")}
          strokeWidth={config.strokeWidth}
        />
      </div>
    );
  }

  return null;
}

/**
 * Icônes de liste avec check
 * Pour les listes de bénéfices, caractéristiques, etc.
 */
interface IconCheckProps {
  className?: string;
}

export function IconCheck({ className }: IconCheckProps) {
  return (
    <svg
      className={cn("h-5 w-5 text-secondary flex-shrink-0", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
