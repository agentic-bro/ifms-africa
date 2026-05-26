-- ============================================================
-- Lot 1.8 — Durcissement RLS des tables de soumission
-- ============================================================

-- ---------- audit_requests ----------
CREATE POLICY "Staff can view audit requests"
  ON public.audit_requests
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
    OR public.has_role(auth.uid(), 'commercial')
  );

CREATE POLICY "Admin and supervisor can update audit requests"
  ON public.audit_requests
  FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
  );

CREATE POLICY "Only admin can delete audit requests"
  ON public.audit_requests
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ---------- contact_submissions ----------
CREATE POLICY "Staff can view contact submissions"
  ON public.contact_submissions
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
    OR public.has_role(auth.uid(), 'commercial')
  );

CREATE POLICY "Admin and supervisor can update contact submissions"
  ON public.contact_submissions
  FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
  );

CREATE POLICY "Only admin can delete contact submissions"
  ON public.contact_submissions
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ---------- demo_requests ----------
CREATE POLICY "Staff can view demo requests"
  ON public.demo_requests
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
    OR public.has_role(auth.uid(), 'commercial')
  );

CREATE POLICY "Admin and supervisor can update demo requests"
  ON public.demo_requests
  FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
  );

CREATE POLICY "Only admin can delete demo requests"
  ON public.demo_requests
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));