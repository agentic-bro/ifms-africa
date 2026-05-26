import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import type { ProspectRow } from "./ProspectsPanel";
import { formatDate } from "./SubmissionsTable";
import { ProspectAnnotationForm } from "./ProspectAnnotationForm";

interface Props {
  prospect: ProspectRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAnnotationSaved?: () => void;
}

interface FieldDef {
  label: string;
  value: string | null | undefined;
}

const SOURCE_LABELS: Record<string, string> = {
  contact: "Contact",
  audit: "Audit",
  demo: "Démo",
};

export function ProspectDetailSheet({ prospect, open, onOpenChange, onAnnotationSaved }: Props) {
  if (!prospect) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="text-primary">Détail prospect</SheetTitle>
            <SheetDescription>Aucun prospect sélectionné.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    );
  }

  const fields: FieldDef[] = [
    { label: "Date", value: formatDate(prospect.created_at) },
    { label: "Source", value: SOURCE_LABELS[prospect.source] ?? prospect.source },
    { label: "Nom complet", value: prospect.full_name },
    { label: "Email", value: prospect.email },
    { label: "Téléphone", value: prospect.phone },
    { label: "Entreprise", value: prospect.company },
    { label: "Secteur", value: prospect.sector },
    { label: "Pays", value: prospect.country },
    { label: "Taille de flotte", value: prospect.fleet_size },
    { label: "Pack sélectionné", value: prospect.selected_pack },
    { label: "Sujet", value: prospect.topic },
  ].filter((f) => f.value != null && String(f.value).trim() !== "");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-primary">Détail prospect</SheetTitle>
          <SheetDescription>
            Lecture seule — données issues des soumissions publiques.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 flex items-center gap-2">
          <Badge className="bg-secondary text-secondary-foreground">
            {SOURCE_LABELS[prospect.source] ?? prospect.source}
          </Badge>
          <Badge variant="outline">{prospect.status ?? "—"}</Badge>
        </div>

        <dl className="mt-6 space-y-4">
          {fields.map((f) => (
            <div key={f.label} className="flex flex-col gap-0.5">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                {f.label}
              </dt>
              <dd className="text-sm text-foreground break-words">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 text-xs text-muted-foreground border-t pt-4">
          Identifiant interne : <code className="break-all">{prospect.prospect_key}</code>
        </div>

        <ProspectAnnotationForm
          prospectKey={prospect.prospect_key}
          onSaved={() => onAnnotationSaved?.()}
        />
      </SheetContent>
    </Sheet>
  );
}
