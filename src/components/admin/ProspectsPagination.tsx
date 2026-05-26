import { useState, type KeyboardEvent } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

export const PAGE_SIZE_OPTIONS = [25, 50, 100] as const;
export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

interface ProspectsPaginationProps {
  totalItems: number;
  currentPage: number;
  pageSize: PageSize;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: PageSize) => void;
}

/**
 * Lot 1.16 — Pagination locale du panneau Prospects unifiés.
 * Composant strictement présentation : aucune requête, aucun état métier.
 */
export function ProspectsPagination({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ProspectsPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const isFirst = safePage <= 1;
  const isLast = safePage >= totalPages;

  // Lot 1.73 — Saut direct à une page (état local transient).
  const [goToValue, setGoToValue] = useState("");

  const parseGoTo = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (trimmed === "") return null;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || !Number.isInteger(n)) return null;
    return n;
  };

  const clampPage = (n: number): number =>
    Math.min(Math.max(1, Math.trunc(n)), totalPages);

  const commitGoTo = () => {
    const parsed = parseGoTo(goToValue);
    if (parsed === null) {
      setGoToValue("");
      return;
    }
    const target = clampPage(parsed);
    if (target !== safePage) {
      onPageChange(target);
    }
    setGoToValue("");
  };

  const handleGoToKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    e.currentTarget.blur();
  };

  if (totalItems === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <label
          htmlFor="prospects-page-size"
          className="text-xs text-muted-foreground"
        >
          Lignes par page
        </label>
        <Select
          value={String(pageSize)}
          onValueChange={(v) => onPageSizeChange(Number(v) as PageSize)}
        >
          <SelectTrigger id="prospects-page-size" className="h-8 w-[80px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((s) => (
              <SelectItem key={s} value={String(s)}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <div aria-live="polite" aria-atomic="true" className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            Page {safePage} sur {totalPages}
          </span>
          <span>
            {(() => {
              const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
              const endItem = Math.min(safePage * pageSize, totalItems);
              const isSingular = totalItems === 1;
              if (isSingular) {
                return "1 sur 1 prospect";
              }
              return `${startItem}–${endItem} sur ${totalItems} prospects`;
            })()}
          </span>
        </div>
        <nav aria-label="Pagination des prospects" className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-9 px-0"
            onClick={() => onPageChange(1)}
            disabled={isFirst}
            aria-label="Première page"
            title="Première page"
          >
            <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(safePage - 1)}
            disabled={isFirst}
            aria-label="Page précédente"
            title="Page précédente"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Précédent
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(safePage + 1)}
            disabled={isLast}
            aria-label="Page suivante"
            title="Page suivante"
          >
            Suivant
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Button>
          {totalPages >= 5 && (
            <div className="flex items-center gap-1">
              <label
                htmlFor="prospects-go-to-page"
                className="text-xs text-muted-foreground"
              >
                Aller à
              </label>
              <Input
                id="prospects-go-to-page"
                type="number"
                inputMode="numeric"
                min={1}
                max={totalPages}
                value={goToValue}
                onChange={(e) => setGoToValue(e.target.value)}
                onKeyDown={handleGoToKeyDown}
                onBlur={commitGoTo}
                className="h-9 w-14 px-2 text-center"
              />
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-9 px-0"
            onClick={() => onPageChange(totalPages)}
            disabled={isLast}
            aria-label="Dernière page"
            title="Dernière page"
          >
            <ChevronsRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </nav>
      </div>
    </div>
  );
}
