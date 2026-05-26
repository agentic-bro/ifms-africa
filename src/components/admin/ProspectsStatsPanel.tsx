import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  BarChart3,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { buildCsv, downloadCsv } from "@/lib/csv";
import { supabase } from "@/integrations/supabase/client";
import { StatCard } from "./StatCard";
import { useAllProspectAnnotations } from "@/hooks/useProspectAnnotations";
import {
  CRM_STATUS_VALUES,
  CRM_STATUS_LABELS,
  CRM_STATUS_SORT_ORDER,
  crmStatusBadgeClass,
  type CrmStatus,
} from "./crmStatus";

// Lot 1.18 — Filtrage temporel côté client (aucun appel réseau supplémentaire).
type Period = "all" | "today" | "7d" | "30d" | "90d";

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "all", label: "Toutes les périodes" },
  { value: "today", label: "Aujourd'hui" },
  { value: "7d", label: "7 derniers jours" },
  { value: "30d", label: "30 derniers jours" },
  { value: "90d", label: "90 derniers jours" },
];

const PERIOD_LABEL: Record<Period, string> = PERIOD_OPTIONS.reduce(
  (acc, o) => ({ ...acc, [o.value]: o.label }),
  {} as Record<Period, string>,
);

function periodThresholdMs(period: Period): number | null {
  if (period === "all") return null;
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  if (period === "today") {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  if (period === "7d") return now - 7 * DAY;
  if (period === "30d") return now - 30 * DAY;
  if (period === "90d") return now - 90 * DAY;
  return null;
}

/**
 * Lot 1.12 — Statistiques d'activité prospects (lecture seule v1).
 *
 * Source unique : vue `public.prospects_unified` (security_invoker = true).
 * Stratégie : Option A — une seule requête (created_at, source) limitée à
 * 1000 lignes, puis agrégation côté client.
 *
 * Aucune donnée personnelle n'est affichée : uniquement des compteurs.
 * Compatible avec une future couche CRM IFMS centralisée.
 */

const FETCH_LIMIT = 1000;
const GENERIC_ERROR = "Impossible de charger les statistiques. Réessayez plus tard.";

type Source = "contact" | "audit" | "demo" | string;

interface MinimalRow {
  prospect_key: string;
  created_at: string;
  source: Source;
}

interface SourceBreakdown {
  source: Source;
  total: number;
  last30: number;
  pct: number;
}

interface Stats {
  total: number;
  today: number;
  last7: number;
  last30: number;
  prev7: number;
  bySource: SourceBreakdown[];
  capped: boolean;
}

const SOURCE_LABEL: Record<string, string> = {
  contact: "Contact",
  audit: "Audit",
  demo: "Démo",
};

function startOfTodayMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function computeStats(rows: MinimalRow[]): Stats {
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const todayStart = startOfTodayMs();
  const since7 = now - 7 * DAY;
  const since30 = now - 30 * DAY;
  const sincePrev7Start = now - 14 * DAY;
  const sincePrev7End = since7;

  let today = 0;
  let last7 = 0;
  let last30 = 0;
  let prev7 = 0;

  const bySourceTotal = new Map<Source, number>();
  const bySource30 = new Map<Source, number>();

  for (const r of rows) {
    const t = new Date(r.created_at).getTime();
    if (Number.isNaN(t)) continue;

    bySourceTotal.set(r.source, (bySourceTotal.get(r.source) ?? 0) + 1);

    if (t >= todayStart) today++;
    if (t >= since7) last7++;
    if (t >= since30) {
      last30++;
      bySource30.set(r.source, (bySource30.get(r.source) ?? 0) + 1);
    }
    if (t >= sincePrev7Start && t < sincePrev7End) prev7++;
  }

  const total = rows.length;
  const bySource: SourceBreakdown[] = Array.from(bySourceTotal.entries())
    .map(([source, count]) => ({
      source,
      total: count,
      last30: bySource30.get(source) ?? 0,
      pct: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    total,
    today,
    last7,
    last30,
    prev7,
    bySource,
    capped: rows.length >= FETCH_LIMIT,
  };
}

function variation(curr: number, prev: number): {
  label: string;
  tone: "up" | "down" | "flat";
} {
  if (prev === 0 && curr === 0) return { label: "=", tone: "flat" };
  if (prev === 0) return { label: "Nouveau", tone: "up" };
  const delta = ((curr - prev) / prev) * 100;
  if (Math.abs(delta) < 0.5) return { label: "= 0 %", tone: "flat" };
  const sign = delta > 0 ? "+" : "";
  return {
    label: `${sign}${delta.toFixed(0)} %`,
    tone: delta > 0 ? "up" : "down",
  };
}

export function ProspectsStatsPanel() {
  const [rows, setRows] = useState<MinimalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      // La vue n'est pas dans les types générés : cast ciblé sur .from().
      const { data, error } = await (supabase as unknown as {
        from: (table: string) => {
          select: (cols: string) => {
            order: (
              col: string,
              opts: { ascending: boolean },
            ) => {
              limit: (n: number) => Promise<{
                data: MinimalRow[] | null;
                error: { message: string } | null;
              }>;
            };
          };
        };
      })
        .from("prospects_unified")
        .select("prospect_key, created_at, source")
        .order("created_at", { ascending: false })
        .limit(FETCH_LIMIT);

      if (!mounted) return;
      if (error) {
        console.error("[ProspectsStatsPanel] error:", error.message);
        setError(GENERIC_ERROR);
      } else {
        setRows((data ?? []) as MinimalRow[]);
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Stats absolues : calculées sur l'intégralité du dataset chargé.
  // Les KPI Aujourd'hui / 7 j / 30 j restent toujours absolus, indépendants
  // de la période sélectionnée (clarification Lot 1.18).
  const stats = useMemo(() => computeStats(rows), [rows]);
  const trend = useMemo(() => variation(stats.last7, stats.prev7), [stats]);

  // Lot 1.18 — Sélecteur de période (filtrage côté client uniquement).
  const [period, setPeriod] = useState<Period>("all");

  const filteredRows = useMemo(() => {
    const threshold = periodThresholdMs(period);
    if (threshold === null) return rows;
    return rows.filter((r) => {
      const t = new Date(r.created_at).getTime();
      return !Number.isNaN(t) && t >= threshold;
    });
  }, [rows, period]);

  // Total filtré + Répartition par source filtrée (calculés sur filteredRows).
  const filteredView = useMemo(() => {
    const total = filteredRows.length;
    const bySourceTotal = new Map<Source, number>();
    for (const r of filteredRows) {
      bySourceTotal.set(r.source, (bySourceTotal.get(r.source) ?? 0) + 1);
    }
    const bySource: SourceBreakdown[] = Array.from(bySourceTotal.entries())
      .map(([source, count]) => ({
        source,
        total: count,
        last30: 0, // non utilisé en vue filtrée
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);
    return { total, bySource };
  }, [filteredRows]);

  // Lot 1.17 — Pipeline commercial (annotations CRM légères, agrégation côté client)
  const { annotations, loading: annotationsLoading } = useAllProspectAnnotations();

  const crmStats = useMemo(() => {
    // Lot 1.18 — Pipeline calculé uniquement sur les prospects de la période.
    const total = filteredRows.length;
    const presentKeys = new Set<string>();
    for (const r of filteredRows) {
      if (r.prospect_key) presentKeys.add(r.prospect_key);
    }

    const byStatus: Record<string, number> = {};
    CRM_STATUS_VALUES.forEach((s) => {
      byStatus[s] = 0;
    });

    let tracked = 0;
    annotations.forEach((ann) => {
      if (!presentKeys.has(ann.prospect_key)) return;
      tracked++;
      const s = ann.crm_status as CrmStatus;
      if (s in byStatus) byStatus[s]++;
    });

    if (tracked > total && total > 0) tracked = total;
    const untracked = Math.max(0, total - tracked);
    const coverage = total > 0 ? Math.round((tracked / total) * 1000) / 10 : 0;
    return { total, tracked, untracked, coverage, byStatus };
  }, [annotations, filteredRows]);

  const crmLoading = loading || annotationsLoading;
  const periodLabel = PERIOD_LABEL[period];

  const orderedStatuses = useMemo(
    () =>
      [...CRM_STATUS_VALUES].sort(
        (a, b) => CRM_STATUS_SORT_ORDER[a] - CRM_STATUS_SORT_ORDER[b],
      ),
    [],
  );

  const TrendIcon =
    trend.tone === "up" ? TrendingUp : trend.tone === "down" ? TrendingDown : Minus;
  const trendColor =
    trend.tone === "up"
      ? "text-secondary"
      : trend.tone === "down"
        ? "text-destructive"
        : "text-muted-foreground";

  // Lot 1.19 — Export CSV des indicateurs agrégés (4 colonnes fixes).
  // Aucune donnée personnelle : uniquement compteurs et pourcentages.
  // Aucun appel réseau : utilise exclusivement les données déjà en mémoire.
  const exportDisabled = loading || annotationsLoading || filteredView.total === 0;

  const handleExportCsv = () => {
    type Line = { Section: string; Indicateur: string; Valeur: string; Pourcentage: string };

    const fmtPct = (n: number) =>
      `${n.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 1 })} %`;

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateExport = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const dateFile = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

    const lines: Line[] = [];

    // Contexte
    lines.push({ Section: "Contexte", Indicateur: "Période", Valeur: periodLabel, Pourcentage: "" });
    lines.push({ Section: "Contexte", Indicateur: "Date d'export", Valeur: dateExport, Pourcentage: "" });
    lines.push({ Section: "Contexte", Indicateur: "Prospects chargés (plafond 1000)", Valeur: String(rows.length), Pourcentage: "" });
    lines.push({ Section: "Contexte", Indicateur: "Plafond atteint", Valeur: stats.capped ? "Oui" : "Non", Pourcentage: "" });

    // KPI
    lines.push({ Section: "KPI", Indicateur: "Total prospects (période)", Valeur: String(filteredView.total), Pourcentage: "" });
    lines.push({ Section: "KPI", Indicateur: "Aujourd'hui (absolu)", Valeur: String(stats.today), Pourcentage: "" });
    lines.push({ Section: "KPI", Indicateur: "7 derniers jours (absolu)", Valeur: String(stats.last7), Pourcentage: "" });
    lines.push({ Section: "KPI", Indicateur: "30 derniers jours (absolu)", Valeur: String(stats.last30), Pourcentage: "" });
    lines.push({ Section: "KPI", Indicateur: "7 jours précédents (absolu)", Valeur: String(stats.prev7), Pourcentage: "" });
    lines.push({ Section: "KPI", Indicateur: "Variation 7j vs 7j préc.", Valeur: trend.label, Pourcentage: "" });

    // Source (période)
    filteredView.bySource.forEach((b) => {
      lines.push({
        Section: "Source",
        Indicateur: SOURCE_LABEL[b.source] ?? b.source,
        Valeur: String(b.total),
        Pourcentage: fmtPct(b.pct),
      });
    });

    // Pipeline
    lines.push({ Section: "Pipeline", Indicateur: "Prospects suivis", Valeur: String(crmStats.tracked), Pourcentage: "" });
    lines.push({ Section: "Pipeline", Indicateur: "Prospects sans suivi", Valeur: String(crmStats.untracked), Pourcentage: "" });
    lines.push({
      Section: "Pipeline",
      Indicateur: "Taux de couverture",
      Valeur: fmtPct(crmStats.coverage),
      Pourcentage: "",
    });

    // Statut CRM (% calculé sur prospects suivis)
    orderedStatuses.forEach((s) => {
      const count = crmStats.byStatus[s] ?? 0;
      const pct = crmStats.tracked > 0 ? Math.round((count / crmStats.tracked) * 100) : 0;
      lines.push({
        Section: "Statut CRM",
        Indicateur: CRM_STATUS_LABELS[s],
        Valeur: String(count),
        Pourcentage: fmtPct(pct),
      });
    });

    const csv = buildCsv(lines, [
      { key: "Section", header: "Section" },
      { key: "Indicateur", header: "Indicateur" },
      { key: "Valeur", header: "Valeur" },
      { key: "Pourcentage", header: "Pourcentage" },
    ]);

    downloadCsv(`ifms-statistiques-prospects_${period}_${dateFile}.csv`, csv);
    toast.success("Export CSV généré");
  };


  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="w-5 h-5 text-primary" />
                Statistiques d'activité prospects
              </CardTitle>
              <CardDescription>
                Indicateurs agrégés en lecture seule — première couche de pilotage commercial,
                alimentée par la vue unifiée des soumissions.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" aria-hidden />
                <label htmlFor="stats-period" className="sr-only">
                  Période
                </label>
                <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
                  <SelectTrigger id="stats-period" className="h-9 w-[200px]">
                    <SelectValue placeholder="Période" />
                  </SelectTrigger>
                  <SelectContent>
                    {PERIOD_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
                disabled={exportDisabled}
                className="h-9"
              >
                <Download className="w-4 h-4 mr-2" />
                Exporter CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <>
              {/* Bandeau contextuel période */}
              <div className="text-xs text-muted-foreground">
                Période active : <span className="font-medium text-foreground">{periodLabel}</span>
                {" — "}
                <span className="tabular-nums">{filteredView.total}</span> prospect
                {filteredView.total > 1 ? "s" : ""} sur la période.
                <span className="block mt-1 italic">
                  Les KPI « Aujourd'hui », « 7 derniers jours » et « 30 derniers jours » restent
                  toujours absolus et ne dépendent pas de ce sélecteur.
                </span>
              </div>

              {/* KPI principaux — Total filtré + 3 fenêtres absolues */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <StatCard
                  label="Total prospects"
                  value={filteredView.total}
                  icon={<Users className="w-4 h-4" />}
                  loading={loading}
                  hint={
                    period === "all"
                      ? stats.capped
                        ? `Plafonné à ${FETCH_LIMIT}`
                        : undefined
                      : `Période : ${periodLabel}`
                  }
                />
                <StatCard
                  label="Aujourd'hui"
                  value={stats.today}
                  icon={<Calendar className="w-4 h-4" />}
                  loading={loading}
                  hint="Toujours absolu"
                />
                <StatCard
                  label="7 derniers jours"
                  value={stats.last7}
                  icon={<Activity className="w-4 h-4" />}
                  loading={loading}
                  hint={
                    loading ? null : (
                      <span className={`inline-flex items-center gap-1 ${trendColor}`}>
                        <TrendIcon className="w-3 h-3" />
                        {trend.label} vs 7 j. préc. ({stats.prev7})
                      </span>
                    )
                  }
                />
                <StatCard
                  label="30 derniers jours"
                  value={stats.last30}
                  icon={<Activity className="w-4 h-4" />}
                  loading={loading}
                  hint="Toujours absolu"
                />
              </div>

              {/* Répartition par source — basée sur la période sélectionnée */}
              <div className="rounded-md border bg-card">
                <div className="px-4 py-2 border-b text-xs uppercase tracking-wide text-muted-foreground flex items-center justify-between gap-2">
                  <span>Répartition par source</span>
                  <span className="normal-case tracking-normal text-[11px] text-muted-foreground">
                    Période : {periodLabel}
                  </span>
                </div>
                <div className="p-4">
                  {loading ? (
                    <div className="text-sm text-muted-foreground">Chargement…</div>
                  ) : filteredView.bySource.length === 0 ? (
                    <div className="text-sm text-muted-foreground">
                      Aucun prospect sur cette période.
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {filteredView.bySource.map((b) => (
                        <li
                          key={b.source}
                          className="flex flex-wrap items-center justify-between gap-2 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="capitalize">
                              {SOURCE_LABEL[b.source] ?? b.source}
                            </Badge>
                            <span className="text-muted-foreground">
                              {b.pct}% du total période
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground tabular-nums">
                            <span className="font-semibold text-foreground">
                              {b.total}
                            </span>{" "}
                            sur la période
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Lot 1.17 — Pipeline commercial — Card dédiée pour visibilité garantie */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="w-5 h-5 text-secondary" />
            Pipeline commercial
          </CardTitle>
          <CardDescription>
            Indicateurs CRM agrégés à partir des annotations des prospects chargés —{" "}
            période : <span className="font-medium text-foreground">{periodLabel}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <StatCard
              label="Prospects suivis"
              value={crmStats.tracked}
              icon={<Users className="w-4 h-4" />}
              loading={crmLoading}
            />
            <StatCard
              label="Prospects sans suivi"
              value={crmStats.untracked}
              icon={<Users className="w-4 h-4" />}
              loading={crmLoading}
            />
            <StatCard
              label="Taux de couverture"
              value={`${crmStats.coverage.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`}
              icon={<Activity className="w-4 h-4" />}
              loading={crmLoading}
              hint={
                crmLoading
                  ? null
                  : `${crmStats.tracked} suivi${crmStats.tracked > 1 ? "s" : ""} sur ${crmStats.total}`
              }
            />
          </div>

          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
              Répartition par statut CRM
            </div>
            {crmLoading ? (
              <div className="text-sm text-muted-foreground">Chargement…</div>
            ) : crmStats.tracked === 0 ? (
              <div className="text-sm text-muted-foreground">
                Aucun prospect annoté pour le moment.
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {orderedStatuses.map((s) => {
                  const count = crmStats.byStatus[s] ?? 0;
                  const pct =
                    crmStats.tracked > 0
                      ? Math.round((count / crmStats.tracked) * 100)
                      : 0;
                  return (
                    <li
                      key={s}
                      className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-sm"
                    >
                      <Badge className={crmStatusBadgeClass(s)}>
                        {CRM_STATUS_LABELS[s]}
                      </Badge>
                      <div className="text-xs text-muted-foreground tabular-nums">
                        <span className="font-semibold text-foreground">
                          {count}
                        </span>{" "}
                        · {pct}%
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
