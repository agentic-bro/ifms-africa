import { ReactNode } from "react";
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
import { AlertCircle, Inbox } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

export interface ColumnDef<T> {
  /** Clé d'identification de la colonne (utilisée comme key React). */
  key: string;
  /** Libellé affiché en en-tête. */
  header: string;
  /** Fonction de rendu de la cellule pour la ligne donnée. */
  render: (row: T) => ReactNode;
  /** Largeur min optionnelle (classes Tailwind). */
  className?: string;
}

interface SubmissionsTableProps<T extends { id: string }> {
  columns: ColumnDef<T>[];
  rows: T[];
  loading: boolean;
  error: string | null;
  emptyLabel?: string;
}

/**
 * Vue mobile : liste de cartes compactes.
 * - La 1re colonne = Date (libellé masqué, mise en avant).
 * - La dernière colonne = Statut (alignée à droite, libellé masqué).
 * - Les colonnes intermédiaires sont affichées en paires "Libellé : valeur".
 */
function MobileCardList<T extends { id: string }>({
  columns,
  rows,
}: {
  columns: ColumnDef<T>[];
  rows: T[];
}) {
  const dateCol = columns[0];
  const statusCol = columns[columns.length - 1];
  const middleCols = columns.slice(1, -1);

  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li
          key={row.id}
          className="rounded-md border bg-card p-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="text-xs font-medium text-muted-foreground">
              {dateCol?.render(row)}
            </div>
            <div>{statusCol?.render(row)}</div>
          </div>
          <dl className="space-y-2 text-sm">
            {middleCols.map((c) => (
              <div key={c.key} className="flex flex-col gap-0.5">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  {c.header}
                </dt>
                <dd className="text-foreground break-words">{c.render(row)}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

/**
 * Tableau générique en lecture seule pour le back-office IFMS.
 * - Aucune action de mutation.
 * - Aucun log de données personnelles.
 * - Architecture compatible avec une future normalisation (CRM unifié).
 */
export function SubmissionsTable<T extends { id: string }>({
  columns,
  rows,
  loading,
  error,
  emptyLabel = "Aucune soumission pour le moment.",
}: SubmissionsTableProps<T>) {
  const isMobile = useIsMobile();

  if (loading) {
    return (
      <div className="space-y-2 p-4">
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
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
        <Inbox className="w-8 h-8" />
        <p className="text-sm">{emptyLabel}</p>
      </div>
    );
  }

  if (isMobile) {
    return <MobileCardList columns={columns} rows={rows} />;
  }

  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c.key} className={c.className}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              {columns.map((c) => (
                <TableCell key={c.key} className={c.className}>
                  {c.render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/** Badge de statut neutre, sans exposer de logique métier. */
export function StatusBadge({ status }: { status: string | null | undefined }) {
  const value = status ?? "—";
  const isNew = value === "new";
  return (
    <Badge
      variant={isNew ? "default" : "secondary"}
      className={isNew ? "bg-primary text-primary-foreground" : ""}
    >
      {value}
    </Badge>
  );
}

/** Format date court FR sans exposer l'heure si non disponible. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}
