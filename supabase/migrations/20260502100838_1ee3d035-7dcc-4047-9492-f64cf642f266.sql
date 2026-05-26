-- Renforcement WITH CHECK ai_suggestions : reviewed_by doit être l'utilisateur courant si renseigné
DROP POLICY "Staff can update suggestions" ON public.ai_suggestions;

CREATE POLICY "Staff can update suggestions"
  ON public.ai_suggestions FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'commercial'::app_role)
    OR public.has_role(auth.uid(), 'supervisor'::app_role)
    OR public.has_role(auth.uid(), 'admin'::app_role)
  )
  WITH CHECK (
    (
      public.has_role(auth.uid(), 'commercial'::app_role)
      OR public.has_role(auth.uid(), 'supervisor'::app_role)
      OR public.has_role(auth.uid(), 'admin'::app_role)
    )
    AND (reviewed_by IS NULL OR reviewed_by = auth.uid())
  );

-- Renforcement WITH CHECK ai_alerts : acknowledged_by doit être l'utilisateur courant si renseigné
DROP POLICY "Admin and supervisor can update alerts" ON public.ai_alerts;

CREATE POLICY "Admin and supervisor can update alerts"
  ON public.ai_alerts FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'supervisor'::app_role)
  )
  WITH CHECK (
    (
      public.has_role(auth.uid(), 'admin'::app_role)
      OR public.has_role(auth.uid(), 'supervisor'::app_role)
    )
    AND (acknowledged_by IS NULL OR acknowledged_by = auth.uid())
  );