-- Table d'annotations commerciales légères, séparée des tables source
CREATE TABLE public.prospect_annotations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  prospect_key text NOT NULL UNIQUE,
  crm_status text NOT NULL DEFAULT 'nouveau',
  assigned_to uuid NULL,
  internal_note text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL,
  CONSTRAINT prospect_annotations_status_check
    CHECK (crm_status IN ('nouveau','a_contacter','en_discussion','qualifie','gagne','perdu','sans_suite')),
  CONSTRAINT prospect_annotations_note_length_check
    CHECK (internal_note IS NULL OR char_length(internal_note) <= 2000)
);

CREATE INDEX idx_prospect_annotations_assigned ON public.prospect_annotations(assigned_to);
CREATE INDEX idx_prospect_annotations_status ON public.prospect_annotations(crm_status);

-- RLS
ALTER TABLE public.prospect_annotations ENABLE ROW LEVEL SECURITY;

-- SELECT : staff uniquement
CREATE POLICY "Staff can view prospect annotations"
ON public.prospect_annotations
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'supervisor'::app_role)
  OR has_role(auth.uid(), 'commercial'::app_role)
);

-- INSERT : staff uniquement, doit se déclarer auteur
CREATE POLICY "Staff can insert prospect annotations"
ON public.prospect_annotations
FOR INSERT
TO authenticated
WITH CHECK (
  (
    has_role(auth.uid(), 'admin'::app_role)
    OR has_role(auth.uid(), 'supervisor'::app_role)
    OR has_role(auth.uid(), 'commercial'::app_role)
  )
  AND updated_by = auth.uid()
  AND (created_by IS NULL OR created_by = auth.uid())
);

-- UPDATE : staff uniquement, updated_by forcé à auth.uid()
CREATE POLICY "Staff can update prospect annotations"
ON public.prospect_annotations
FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'supervisor'::app_role)
  OR has_role(auth.uid(), 'commercial'::app_role)
)
WITH CHECK (
  (
    has_role(auth.uid(), 'admin'::app_role)
    OR has_role(auth.uid(), 'supervisor'::app_role)
    OR has_role(auth.uid(), 'commercial'::app_role)
  )
  AND updated_by = auth.uid()
);

-- DELETE : admin uniquement (aucun bouton UI exposé en v1)
CREATE POLICY "Only admin can delete prospect annotations"
ON public.prospect_annotations
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger updated_at
CREATE TRIGGER update_prospect_annotations_updated_at
BEFORE UPDATE ON public.prospect_annotations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();