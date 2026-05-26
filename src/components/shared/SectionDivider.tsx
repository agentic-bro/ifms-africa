import { cn } from "@/lib/utils";

interface SectionDividerProps {
  variant?: "orange" | "subtle" | "gradient";
  className?: string;
}

/**
 * Section divider component with controlled orange accent
 * Provides visual separation between content sections with subtle African warmth
 */
export function SectionDivider({ 
  variant = "orange", 
  className 
}: SectionDividerProps) {
  const variantClasses = {
    orange: "bg-secondary/60",
    subtle: "bg-border",
    gradient: "bg-gradient-to-r from-transparent via-secondary/50 to-transparent",
  };

  return (
    <div 
      className={cn(
        "h-1 w-24 mx-auto rounded-full",
        variantClasses[variant],
        className
      )} 
    />
  );
}
