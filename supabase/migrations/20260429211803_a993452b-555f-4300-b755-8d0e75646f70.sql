CREATE OR REPLACE VIEW public.prospects_unified
WITH (security_invoker = true)
AS
SELECT
  ('contact:' || id::text)              AS prospect_key,
  id,
  'contact'::text                       AS source,
  created_at,
  first_name,
  last_name,
  trim(concat_ws(' ', first_name, last_name)) AS full_name,
  email,
  phone,
  company,
  NULL::text                            AS sector,
  NULL::text                            AS country,
  NULL::text                            AS fleet_size,
  NULL::text                            AS selected_pack,
  reason                                AS topic,
  status
FROM public.contact_submissions

UNION ALL

SELECT
  ('audit:' || id::text)                AS prospect_key,
  id,
  'audit'::text                         AS source,
  created_at,
  NULL::text                            AS first_name,
  NULL::text                            AS last_name,
  trim(concat_ws(' ', full_name))       AS full_name,
  email,
  phone,
  company,
  sector,
  country,
  fleet_size,
  selected_pack,
  selected_pack                         AS topic,
  status
FROM public.audit_requests

UNION ALL

SELECT
  ('demo:' || id::text)                 AS prospect_key,
  id,
  'demo'::text                          AS source,
  created_at,
  first_name,
  last_name,
  trim(concat_ws(' ', first_name, last_name)) AS full_name,
  email,
  phone,
  company,
  sector,
  NULL::text                            AS country,
  fleet_size,
  NULL::text                            AS selected_pack,
  COALESCE(needs, sector)               AS topic,
  status
FROM public.demo_requests;