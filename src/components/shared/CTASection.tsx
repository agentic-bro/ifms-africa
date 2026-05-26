import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CTASectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "light";
  className?: string;
}

export function CTASection({
  title,
  description,
  children,
  variant = "secondary",
  className,
}: CTASectionProps) {
  const variantClasses = {
    primary: "gradient-hero text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    light: "bg-muted",
  };

  return (
    <section className={cn("section-padding", variantClasses[variant], className)}>
      <div className="container-wide mx-auto px-4 md:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl mb-4">{title}</h2>
          {description && (
            <p
              className={cn(
                "text-lg mb-8",
                variant === "light" ? "text-muted-foreground" : "opacity-90"
              )}
            >
              {description}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-4">{children}</div>
        </div>
      </div>
    </section>
  );
}
