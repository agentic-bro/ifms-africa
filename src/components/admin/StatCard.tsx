import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  icon?: ReactNode;
  hint?: ReactNode;
  loading?: boolean;
  className?: string;
}

/**
 * Carte KPI compacte et réutilisable pour le back-office IFMS.
 * Strictement présentationnelle — aucun appel réseau, aucune logique métier.
 */
export function StatCard({ label, value, icon, hint, loading, className }: StatCardProps) {
  return (
    <Card className={cn("shadow-sm", className)}>
      <CardContent className="p-4 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {label}
          </span>
          {icon ? <span className="text-primary">{icon}</span> : null}
        </div>
        {loading ? (
          <Skeleton className="h-7 w-16" />
        ) : (
          <div className="text-2xl font-bold text-primary tabular-nums">{value}</div>
        )}
        {hint ? (
          <div className="text-xs text-muted-foreground">{hint}</div>
        ) : null}
      </CardContent>
    </Card>
  );
}
