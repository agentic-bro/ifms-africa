import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { CrmStatus } from "@/components/admin/crmStatus";

export interface ProspectAnnotation {
  id: string;
  prospect_key: string;
  crm_status: CrmStatus | string;
  assigned_to: string | null;
  internal_note: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

// Cast ciblé : la table existe mais n'est pas encore dans les types générés.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;
const TABLE = "prospect_annotations";

/**
 * Récupère toutes les annotations (clé minimale) pour enrichir une liste de prospects.
 * Volume attendu faible (1 ligne par prospect annoté). Limite 1000.
 */
export function useAllProspectAnnotations() {
  const [map, setMap] = useState<Map<string, ProspectAnnotation>>(new Map());
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data, error } = await sb
      .from(TABLE)
      .select("id, prospect_key, crm_status, assigned_to, internal_note, created_at, updated_at, created_by, updated_by")
      .limit(1000);
    if (error) {
      console.error("[useAllProspectAnnotations]", error.message);
      setMap(new Map());
    } else {
      const next = new Map<string, ProspectAnnotation>();
      (data ?? []).forEach((row: ProspectAnnotation) => {
        next.set(row.prospect_key, row);
      });
      setMap(next);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { annotations: map, loading, reload };
}

/**
 * Charge / met à jour l'annotation d'un prospect précis.
 */
export function useProspectAnnotation(prospectKey: string | null) {
  const [annotation, setAnnotation] = useState<ProspectAnnotation | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!prospectKey) {
      setAnnotation(null);
      return;
    }
    setLoading(true);
    const { data, error } = await sb
      .from(TABLE)
      .select(
        "id, prospect_key, crm_status, assigned_to, internal_note, created_at, updated_at, created_by, updated_by"
      )
      .eq("prospect_key", prospectKey)
      .maybeSingle();
    if (error) {
      console.error("[useProspectAnnotation] load", error.message);
      setAnnotation(null);
    } else {
      setAnnotation((data as ProspectAnnotation) ?? null);
    }
    setLoading(false);
  }, [prospectKey]);

  useEffect(() => {
    load();
  }, [load]);

  /**
   * Upsert sécurisé : impose updated_by = auth.uid() et created_by = auth.uid()
   * uniquement à la création (jamais réécrit ensuite).
   */
  const save = useCallback(
    async (input: {
      crm_status?: CrmStatus | string;
      internal_note?: string | null;
      assigned_to?: string | null | "self";
    }) => {
      if (!prospectKey) return { error: "no-key" as const };
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return { error: "no-auth" as const };

      const isCreating = !annotation;
      const payload: Record<string, unknown> = {
        prospect_key: prospectKey,
        updated_by: user.id,
        // Lot 1.47 — Horodate explicitement la dernière activité CRM réelle.
        // Sans cette ligne, `updated_at` reste figé à la valeur DEFAULT now()
        // posée à la création (aucun trigger BEFORE UPDATE n'existe).
        updated_at: new Date().toISOString(),
      };
      if (isCreating) payload.created_by = user.id;
      if (input.crm_status !== undefined) payload.crm_status = input.crm_status;
      if (input.internal_note !== undefined) payload.internal_note = input.internal_note;
      if (input.assigned_to !== undefined) {
        payload.assigned_to = input.assigned_to === "self" ? user.id : input.assigned_to;
      }

      const { data, error } = await sb
        .from(TABLE)
        .upsert(payload, { onConflict: "prospect_key" })
        .select(
          "id, prospect_key, crm_status, assigned_to, internal_note, created_at, updated_at, created_by, updated_by"
        )
        .maybeSingle();

      if (error) {
        console.error("[useProspectAnnotation] save", error.message);
        return { error: error.message as string };
      }
      setAnnotation((data as ProspectAnnotation) ?? null);
      return { error: null, data: data as ProspectAnnotation };
    },
    [prospectKey, annotation]
  );

  return { annotation, loading, save, reload: load };
}
