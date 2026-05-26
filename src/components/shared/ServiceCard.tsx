import { Link } from "react-router-dom";
import { ArrowRight, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  variant?: "default" | "featured";
  className?: string;
}

export function ServiceCard({
  title,
  description,
  icon: Icon,
  href,
  variant = "default",
  className,
}: ServiceCardProps) {
  return (
    <Link
      to={href}
      className={cn(
        "group block p-6 md:p-8 rounded-xl transition-all duration-300",
        variant === "default"
          ? "bg-card shadow-card hover:shadow-xl hover:-translate-y-1 border border-border"
          : "gradient-hero text-primary-foreground hover:shadow-xl hover:-translate-y-1",
        className
      )}
    >
      <div
        className={cn(
          "w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110",
          variant === "default"
            ? "bg-secondary/10"
            : "bg-secondary/20"
        )}
      >
        <Icon
          className={cn(
            "h-7 w-7",
            variant === "default" ? "text-secondary" : "text-secondary"
          )}
          strokeWidth={1.5}
        />
      </div>
      
      {/* H3 - Inter font for readability */}
      <h3
        className={cn(
          "font-semibold text-xl mb-3 font-sans",
          variant === "default" ? "text-foreground" : "text-primary-foreground"
        )}
      >
        {title}
      </h3>
      
      <p
        className={cn(
          "text-sm leading-relaxed mb-4",
          variant === "default" ? "text-muted-foreground" : "text-primary-foreground/80"
        )}
      >
        {description}
      </p>
      
      <span
        className={cn(
          "inline-flex items-center gap-2 text-sm font-semibold transition-all duration-300 group-hover:gap-3",
          variant === "default" ? "text-secondary" : "text-secondary"
        )}
      >
        En savoir plus
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
