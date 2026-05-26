import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  description?: string;
  children?: ReactNode;
  backgroundImage?: string;
  variant?: "primary" | "secondary" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function HeroSection({
  title,
  subtitle,
  description,
  children,
  backgroundImage,
  variant = "primary",
  size = "md",
  className,
}: HeroSectionProps) {
  const sizeClasses = {
    sm: "py-16 md:py-20",
    md: "py-20 md:py-28",
    lg: "py-28 md:py-40",
  };

  const variantClasses = {
    primary: "gradient-hero text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    light: "bg-muted text-foreground",
  };

  return (
    <section
      className={cn(
        "relative overflow-hidden",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      {backgroundImage && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div className="absolute inset-0 gradient-overlay" />
        </>
      )}
      
      <div className="container-wide mx-auto px-4 md:px-8 relative z-10">
        <div className="max-w-4xl">
          {subtitle && (
            <p className="text-secondary font-semibold text-sm uppercase tracking-wider mb-4 animate-fade-in">
              {subtitle}
            </p>
          )}
          {/* H1 - Bebas Neue only */}
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl mb-4 animate-slide-up">
            {title}
          </h1>
          {/* Orange accent divider */}
          <div className="h-1 w-20 bg-secondary/80 rounded-full mb-6 animate-fade-in" style={{ animationDelay: "0.15s" }} />
          {description && (
            <p
              className={cn(
                "text-lg md:text-xl leading-relaxed mb-8 animate-slide-up font-sans",
                variant === "primary" ? "text-primary-foreground/90" : "text-muted-foreground"
              )}
              style={{ animationDelay: "0.2s" }}
            >
              {description}
            </p>
          )}
          {children && (
            <div className="animate-slide-up" style={{ animationDelay: "0.25s" }}>
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
