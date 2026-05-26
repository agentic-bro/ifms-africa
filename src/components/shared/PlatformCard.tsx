import { ExternalLink, ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PlatformCardProps {
  title: string;
  description: string;
  features?: string[];
  href?: string;
  ctaText?: string;
  status?: "active" | "coming-soon" | "in-development";
  className?: string;
}

export function PlatformCard({
  title,
  description,
  features,
  href,
  ctaText = "Accéder à la plateforme",
  status = "active",
  className,
}: PlatformCardProps) {
  const statusConfig = {
    active: {
      badge: null,
      buttonVariant: "cta" as const,
    },
    "coming-soon": {
      badge: "Bientôt disponible",
      buttonVariant: "outline" as const,
    },
    "in-development": {
      badge: "En développement",
      buttonVariant: "outline" as const,
    },
  };

  const config = statusConfig[status];

  return (
    <div
      className={cn(
        "bg-card rounded-xl p-6 md:p-8 shadow-card border border-border",
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="font-semibold text-xl text-foreground">{title}</h3>
        {config.badge && (
          <span className="inline-flex items-center gap-1 text-xs font-medium bg-muted text-muted-foreground px-3 py-1 rounded-full">
            <Clock className="h-3 w-3" />
            {config.badge}
          </span>
        )}
      </div>
      
      <p className="text-muted-foreground mb-6">{description}</p>
      
      {features && features.length > 0 && (
        <ul className="space-y-2 mb-6">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              {feature}
            </li>
          ))}
        </ul>
      )}
      
      {status === "active" && href ? (
        href.startsWith("/") ? (
          <Button variant={config.buttonVariant} className="w-full" asChild>
            <Link to={href}>
              {ctaText}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        ) : (
          <Button variant={config.buttonVariant} className="w-full" asChild>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {ctaText}
              <ExternalLink className="h-4 w-4 ml-2" />
            </a>
          </Button>
        )
      ) : (
        <Button variant={config.buttonVariant} className="w-full" disabled={status !== "active"}>
          {status === "coming-soon" ? "Être notifié du lancement" : ctaText}
        </Button>
      )}
    </div>
  );
}
