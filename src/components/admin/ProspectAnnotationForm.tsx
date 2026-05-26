import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Save, UserPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  useProspectAnnotation,
  type ProspectAnnotation,
} from "@/hooks/useProspectAnnotations";
import {
  CRM_STATUS_VALUES,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "./crmStatus";

const NOTE_MAX = 2000;

interface Props {
  prospectKey: string;
  onSaved?: (annotation: ProspectAnnotation | null) => void;
}

function formatRelative(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ProspectAnnotationForm({ prospectKey, onSaved }: Props) {
  const { user } = useAuth();
  const { annotation, loading, save } = useProspectAnnotation(prospectKey);

  const [status, setStatus] = useState<CrmStatus>("nouveau");
  const [note, setNote] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // Hydrater le formulaire à chaque changement d'annotation chargée
  useEffect(() => {
    if (annotation) {
      setStatus((annotation.crm_status as CrmStatus) ?? "nouveau");
      setNote(annotation.internal_note ?? "");
    } else {
      setStatus("nouveau");
      setNote("");
    }
  }, [annotation]);

  const isAssignedToMe = !!user && annotation?.assigned_to === user.id;
  const noteTooLong = note.length > NOTE_MAX;

  const handleSave = async () => {
    if (noteTooLong) {
      toast.error(`Note trop longue (max ${NOTE_MAX} caractères).`);
      return;
    }
    setSaving(true);
    const res = await save({
      crm_status: status,
      internal_note: note.trim() === "" ? null : note,
    });
    setSaving(false);
    if (res.error) {
      toast.error("Échec de l'enregistrement.");
    } else {
      toast.success("Suivi commercial enregistré.");
      onSaved?.(res.data ?? null);
    }
  };

  const handleAssignSelf = async () => {
    setAssigning(true);
    const res = await save({ assigned_to: "self" });
    setAssigning(false);
    if (res.error) {
      toast.error("Échec de l'assignation.");
    } else {
      toast.success("Prospect assigné à vous.");
      onSaved?.(res.data ?? null);
    }
  };

  return (
    <section className="mt-8 border-t pt-6">
      <header className="mb-4">
        <h3 className="text-sm font-semibold text-primary">Suivi commercial</h3>
        <p className="text-xs text-muted-foreground">
          Données internes IFMS — non partagées avec le prospect.
        </p>
      </header>

      {loading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          Chargement du suivi…
        </div>
      ) : (
        <div className="space-y-4">
          {/* Statut commercial */}
          <div>
            <Label
              htmlFor="prospect-crm-status"
              className="block text-xs uppercase tracking-wide text-muted-foreground mb-1.5"
            >
              Statut commercial
            </Label>
            <Select value={status} onValueChange={(v) => setStatus(v as CrmStatus)}>
              <SelectTrigger id="prospect-crm-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CRM_STATUS_VALUES.map((v) => (
                  <SelectItem key={v} value={v}>
                    {CRM_STATUS_LABELS[v]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Note interne */}
          <div>
            <Label
              htmlFor="prospect-crm-note"
              className="block text-xs uppercase tracking-wide text-muted-foreground mb-1.5"
            >
              Note interne
            </Label>
            <Textarea
              id="prospect-crm-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contexte, prochaines étapes, points sensibles…"
              rows={5}
              maxLength={NOTE_MAX}
            />
            <div
              className={`mt-1 text-xs ${
                noteTooLong ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              {note.length} / {NOTE_MAX} caractères
            </div>
          </div>

          {/* Assignation */}
          <div>
            <Label
              id="prospect-crm-assigned-to-label"
              className="block text-xs uppercase tracking-wide text-muted-foreground mb-1.5"
            >
              Commercial assigné
            </Label>
            <div
              role="group"
              aria-labelledby="prospect-crm-assigned-to-label"
              className="flex flex-wrap items-center gap-2"
            >
              {annotation?.assigned_to ? (
                <Badge variant="outline" className="font-mono text-xs break-all">
                  {isAssignedToMe ? "Vous" : annotation.assigned_to}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-muted-foreground">
                  Non assigné
                </Badge>
              )}
              {!isAssignedToMe && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAssignSelf}
                  disabled={assigning}
                >
                  {assigning ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4 mr-2" />
                  )}
                  M'assigner
                </Button>
              )}
            </div>
          </div>

          {/* Action principale */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <div className="text-xs text-muted-foreground">
              {annotation
                ? `Dernière mise à jour : ${formatRelative(annotation.updated_at)}`
                : "Aucun suivi enregistré pour ce prospect."}
            </div>
            <Button
              type="button"
              onClick={handleSave}
              disabled={saving || noteTooLong}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Enregistrer
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
