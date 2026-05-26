import { Globe, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface AfricaNetworkBadgeProps {
  variant?: "inline" | "card" | "minimal";
  className?: string;
}

/**
 * Subtle visual element suggesting pan-African network coverage
 * Communicates continental expansion without explicit marketing
 */
export function AfricaNetworkBadge({ 
  variant = "inline",
  className 
}: AfricaNetworkBadgeProps) {
  if (variant === "minimal") {
    return (
      <div className={cn("flex items-center gap-2 text-secondary", className)}>
        <div className="flex -space-x-1">
          <MapPin className="h-4 w-4" />
          <MapPin className="h-4 w-4" />
          <MapPin className="h-4 w-4" />
        </div>
        <span className="text-xs font-medium text-muted-foreground">Multi-pays</span>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div className={cn(
        "bg-card border border-border rounded-xl p-6 text-center",
        className
      )}>
        <div className="w-16 h-16 mx-auto mb-4 rounded-full gradient-hero flex items-center justify-center">
          <Globe className="h-8 w-8 text-secondary" />
        </div>
        <h4 className="font-semibold font-sans mb-2">Réseau Continental</h4>
        <p className="text-sm text-muted-foreground">
          Présence opérationnelle en Afrique de l'Ouest, Centrale et de l'Est
        </p>
        {/* Stylized network dots */}
        <div className="flex justify-center gap-2 mt-4">
          {[...Array(5)].map((_, i) => (
            <div 
              key={i} 
              className="w-2 h-2 rounded-full bg-secondary/60"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      </div>
    );
  }

  // Default: inline variant
  return (
    <div className={cn(
      "inline-flex items-center gap-3 px-4 py-2 bg-muted rounded-full",
      className
    )}>
      <Globe className="h-5 w-5 text-secondary" />
      <span className="text-sm font-medium">
        Déployé en <span className="text-secondary font-semibold">Afrique multi-pays</span>
      </span>
      {/* Network indicator dots */}
      <div className="flex gap-1 ml-2">
        {[...Array(3)].map((_, i) => (
          <div 
            key={i} 
            className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}
