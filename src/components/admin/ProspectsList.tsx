import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, Inbox, Eye, ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatDate, StatusBadge } from "./SubmissionsTable";
import type { ProspectRow, SortableColumn } from "./ProspectsPanel";
import type { ProspectAnnotation } from "@/hooks/useProspectAnnotations";
import { crmStatusBadgeClass, crmStatusLabel } from "./crmStatus";

interface Props {
  rows: ProspectRow[];
  loading: boolean;
  error: string | null;
  onSelect: (row: ProspectRow) => void;
  annotations?: Map<string, ProspectAnnotation>;
  // Lot 1.42 — Tri par clic sur en-tête. Optionnel pour rester rétro-compatible.
  sortColumn?: SortableColumn | null;
  sortDirection?: "asc" | "desc" | null;
  onColumnSort?: (column: SortableColumn) => void;
  // Lot 1.43 — Sélection multiple. Toutes optionnelles : si selectedProspectKeys
  // n'est pas fourni, la colonne checkbox n'est pas rendue (rétro-compatibilité).
  selectedProspectKeys?: Set<string>;
  onToggleRow?: (key: string) => void;
  onToggleAllPage?: () => void;
  headerCheckboxState?: boolean | "indeterminate";
}

function CrmStatusBadge({ value }: { value: string | null | undefined }) {
  return (
    <Badge className={crmStatusBadgeClass(value)}>{crmStatusLabel(value)}</Badge>
  );
}

const SOURCE_LABELS: Record<string, string> = {
  contact: "Contact",
  audit: "Audit",
  demo: "Démo",
};

function SourceBadge({ source }: { source: string }) {
  const cls =
    source === "contact"
      ? "bg-primary text-primary-foreground"
      : source === "audit"
      ? "bg-secondary text-secondary-foreground"
      : "bg-muted text-foreground";
  return <Badge className={cls}>{SOURCE_LABELS[source] ?? source}</Badge>;
}

// Lot 1.48 — Affichage relatif de l'âge de la dernière activité CRM.
// Pur, local, non exporté. Capture `nowMs` une seule fois au rendu (passé en
// paramètre). Renvoie "—" si la date est absente ou invalide.
function formatCrmActivityAge(
  raw: string | null | undefined,
  nowMs: number,
): string {
  if (typeof raw !== "string" || !raw) return "—";
  const ts = Date.parse(raw);
  if (Number.isNaN(ts)) return "—";
  const ageMs = nowMs - ts;
  if (ageMs < 0) return "aujourd'hui";
  const days = Math.floor(ageMs / 86_400_000);
  if (days === 0) return "aujourd'hui";
  if (days === 1) return "il y a 1 j";
  if (days < 30) return `il y a ${days} j`;
  return `il y a ${Math.floor(days / 30)} mois`;
}

// Lot 1.42 — En-tête de colonne triable. Bouton interne (clavier-friendly),
// aria-sort à jour, icône directionnelle purement visuelle. Si onColumnSort
// n'est pas fourni, rend un en-tête statique inchangé.
function SortableHead({
  column,
  label,
  sortColumn,
  sortDirection,
  onColumnSort,
  className,
}: {
  column: SortableColumn;
  label: string;
  sortColumn: SortableColumn | null | undefined;
  sortDirection: "asc" | "desc" | null | undefined;
  onColumnSort: ((column: SortableColumn) => void) | undefined;
  className?: string;
}) {
  const active = sortColumn === column;
  const ariaSort: "ascending" | "descending" | "none" = active
    ? sortDirection === "asc"
      ? "ascending"
      : "descending"
    : "none";

  if (!onColumnSort) {
    return (
      <TableHead className={className} scope="col">
        {label}
      </TableHead>
    );
  }

  return (
    <TableHead className={className} scope="col" aria-sort={ariaSort}>
      <button
        type="button"
        onClick={() => onColumnSort(column)}
        aria-label={
          active
            ? `Trier par ${label}, actuellement ${sortDirection === "asc" ? "ascendant" : "descendant"}`
            : `Trier par ${label}`
        }
        className="inline-flex items-center gap-1 font-medium select-none hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
      >
        <span>{label}</span>
        {active ? (
          sortDirection === "asc" ? (
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          )
        ) : (
          <ArrowUpDown className="w-3.5 h-3.5 opacity-30" aria-hidden="true" />
        )}
      </button>
    </TableHead>
  );
}

export function ProspectsList({
  rows,
  loading,
  error,
  onSelect,
  annotations,
  sortColumn,
  sortDirection,
  onColumnSort,
  selectedProspectKeys,
  onToggleRow,
  onToggleAllPage,
  headerCheckboxState,
}: Props) {
  const isMobile = useIsMobile();
  // Lot 1.43 — Colonne checkbox rendue uniquement si la sélection est branchée.
  const selectionEnabled = !!selectedProspectKeys;
  // Lot 1.48 — Capture une seule fois par rendu pour cohérence des cellules.
  const nowMs = Date.now();

  if (loading) {
    return (
      <div className="space-y-2 p-4" role="status" aria-busy="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="m-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (rows.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground"
        role="status"
      >
        <Inbox className="w-8 h-8" />
        <p className="text-sm">Aucun prospect ne correspond aux filtres.</p>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div>
        {selectionEnabled && (
          <div className="mb-3 flex items-center gap-2">
            <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <Checkbox
                checked={headerCheckboxState ?? false}
                onCheckedChange={() => onToggleAllPage?.()}
                aria-label="Sélectionner tous les prospects de la page"
              />
              <span>Tout sélectionner</span>
            </label>
          </div>
        )}
        <ul className="space-y-3">
          {rows.map((row) => {
            const isSelected =
              selectedProspectKeys?.has(row.prospect_key) ?? false;
            return (
              <li
                key={row.prospect_key}
                data-state={isSelected ? "selected" : undefined}
                className="rounded-md border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2 mb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    {selectionEnabled && (
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => onToggleRow?.(row.prospect_key)}
                        aria-label={`Sélectionner le prospect ${row.full_name || row.email}`}
                      />
                    )}
                    <SourceBadge source={row.source} />
                  </div>
                  <div className="flex items-center gap-2">
                    <CrmStatusBadge value={annotations?.get(row.prospect_key)?.crm_status} />
                    <StatusBadge status={row.status} />
                  </div>
                </div>
                <div className="text-xs font-medium text-muted-foreground mb-2">
                  {formatDate(row.created_at)}
                </div>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                      Nom
                    </dt>
                    <dd className="text-foreground break-words">
                      {row.full_name || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                      Email
                    </dt>
                    <dd className="text-foreground break-all">{row.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                      Entreprise
                    </dt>
                    <dd className="text-foreground break-words">
                      {row.company || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                      Sujet
                    </dt>
                    <dd className="text-foreground break-words">
                      {row.topic || "—"}
                    </dd>
                  </div>
                </dl>
                <div className="mt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => onSelect(row)}
                  >
                    <Eye className="w-4 h-4 mr-2" aria-hidden="true" />
                    Voir le détail
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <div className="rounded-md border bg-card overflow-hidden">
      <Table aria-label="Liste des prospects">
        <TableHeader>
          <TableRow>
            {selectionEnabled && (
              <TableHead className="w-10" scope="col">
                <Checkbox
                  checked={headerCheckboxState ?? false}
                  onCheckedChange={() => onToggleAllPage?.()}
                  aria-label="Sélectionner tous les prospects de la page"
                />
              </TableHead>
            )}
            <SortableHead
              column="created_at"
              label="Date"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
              className="whitespace-nowrap"
            />
            <SortableHead
              column="source"
              label="Source"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
            />
            <SortableHead
              column="name"
              label="Nom"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
            />
            <SortableHead
              column="email"
              label="Email"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
            />
            <SortableHead
              column="company"
              label="Entreprise"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
            />
            <SortableHead
              column="topic"
              label="Sujet"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
            />
            <SortableHead
              column="status"
              label="Statut"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
            />
            <SortableHead
              column="crm_status"
              label="Statut CRM"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
            />
            {/* Lot 1.48 — Colonne Activité CRM (réutilise sortBy crm_activity_*). */}
            <SortableHead
              column="crm_activity"
              label="Activité CRM"
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onColumnSort={onColumnSort}
              className="whitespace-nowrap"
            />
            <TableHead className="text-right" scope="col">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const isSelected = selectedProspectKeys?.has(row.prospect_key) ?? false;
            return (
            <TableRow key={row.prospect_key} data-state={isSelected ? "selected" : undefined}>
              {selectionEnabled && (
                <TableCell className="w-10">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => onToggleRow?.(row.prospect_key)}
                    aria-label={`Sélectionner le prospect ${row.full_name || row.email}`}
                  />
                </TableCell>
              )}
              <TableCell className="whitespace-nowrap">
                {formatDate(row.created_at)}
              </TableCell>
              <TableCell>
                <SourceBadge source={row.source} />
              </TableCell>
              <TableCell>{row.full_name || "—"}</TableCell>
              <TableCell className="break-all">{row.email}</TableCell>
              <TableCell>{row.company || "—"}</TableCell>
              <TableCell
                className="max-w-[200px] truncate"
                title={row.topic ? row.topic : undefined}
              >
                {row.topic || "—"}
              </TableCell>
              <TableCell>
                <StatusBadge status={row.status} />
              </TableCell>
              <TableCell>
                <CrmStatusBadge value={annotations?.get(row.prospect_key)?.crm_status} />
              </TableCell>
              {/* Lot 1.48 — Cellule Activité CRM (âge relatif ou —). */}
              {(() => {
                const raw = annotations?.get(row.prospect_key)?.updated_at;
                const txt = formatCrmActivityAge(raw, nowMs);
                const isEmpty = txt === "—";
                return (
                  <TableCell
                    className={
                      isEmpty
                        ? "whitespace-nowrap text-muted-foreground"
                        : "whitespace-nowrap"
                    }
                  >
                    {txt}
                  </TableCell>
                );
              })()}
              <TableCell className="text-right">
                <Button size="sm" variant="ghost" onClick={() => onSelect(row)}>
                  <Eye className="w-4 h-4 mr-1" aria-hidden="true" />
                  Voir
                </Button>
              </TableCell>
            </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
