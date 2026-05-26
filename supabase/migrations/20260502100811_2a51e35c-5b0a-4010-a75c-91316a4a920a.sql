-- =====================================================
-- LOT IA-05 : Socle base de données IA (atomique)
-- =====================================================

-- 1. ENUMS
CREATE TYPE public.ai_agent_kind AS ENUM ('relation_clients', 'commercial', 'superviseur');
CREATE TYPE public.ai_lang AS ENUM ('fr', 'en');
CREATE TYPE public.ai_interaction_status AS ENUM ('ok', 'error', 'blocked');
CREATE TYPE public.ai_suggestion_status AS ENUM ('pending', 'accepted', 'modified', 'rejected', 'expired');
CREATE TYPE public.ai_suggestion_type AS ENUM ('crm_status', 'assignment', 'internal_note', 'relance_draft', 'briefing', 'priority');
CREATE TYPE public.ai_action_decision AS ENUM ('accepted', 'modified', 'rejected');
CREATE TYPE public.ai_alert_kind AS ENUM ('prospect_orphan', 'suspicious_prompt', 'bypass_attempt', 'quality_drop', 'cost_spike', 'config_change');
CREATE TYPE public.ai_alert_severity AS ENUM ('info', 'warn', 'critical');
CREATE TYPE public.ai_alert_status AS ENUM ('open', 'ack', 'closed');

-- =====================================================
-- 2. TABLES
-- =====================================================

-- A. ai_agent_config
CREATE TABLE public.ai_agent_config (
  agent ai_agent_kind PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT false,
  model text NOT NULL DEFAULT 'google/gemini-2.5-flash',
  system_prompt_version text NOT NULL DEFAULT 'v1',
  max_tokens_out int NOT NULL DEFAULT 1024,
  temperature numeric(3,2) NOT NULL DEFAULT 0.30,
  rate_limit_per_min int NOT NULL DEFAULT 30,
  notes text,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_agent_config_max_tokens_chk CHECK (max_tokens_out > 0 AND max_tokens_out <= 8192),
  CONSTRAINT ai_agent_config_temp_chk CHECK (temperature >= 0 AND temperature <= 2),
  CONSTRAINT ai_agent_config_rate_chk CHECK (rate_limit_per_min > 0)
);

-- B. ai_interactions
CREATE TABLE public.ai_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent ai_agent_kind NOT NULL,
  user_id uuid,
  session_id text,
  lang ai_lang,
  prompt_user_excerpt text,
  response_excerpt text,
  model text NOT NULL,
  tokens_in int,
  tokens_out int,
  latency_ms int,
  status ai_interaction_status NOT NULL,
  error_code text,
  tenant_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_interactions_tokens_in_chk CHECK (tokens_in IS NULL OR tokens_in >= 0),
  CONSTRAINT ai_interactions_tokens_out_chk CHECK (tokens_out IS NULL OR tokens_out >= 0),
  CONSTRAINT ai_interactions_latency_chk CHECK (latency_ms IS NULL OR latency_ms >= 0)
);

-- C. ai_suggestions
CREATE TABLE public.ai_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent ai_agent_kind NOT NULL,
  prospect_key text NOT NULL,
  suggestion_type ai_suggestion_type NOT NULL,
  payload jsonb NOT NULL,
  rationale text,
  confidence numeric(4,3),
  status ai_suggestion_status NOT NULL DEFAULT 'pending',
  created_by_interaction_id uuid,
  reviewed_by uuid,
  reviewed_at timestamptz,
  final_payload jsonb,
  tenant_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_suggestions_confidence_chk CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  CONSTRAINT ai_suggestions_status_review_chk CHECK (
    (status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL)
    OR (status IN ('accepted','modified','rejected') AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    OR (status = 'expired' AND reviewed_at IS NOT NULL)
  )
);

-- D. ai_actions_log
CREATE TABLE public.ai_actions_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  suggestion_id uuid NOT NULL REFERENCES public.ai_suggestions(id) ON DELETE RESTRICT,
  decision ai_action_decision NOT NULL,
  decided_by uuid NOT NULL,
  decided_at timestamptz NOT NULL DEFAULT now(),
  effect_table text,
  effect_record_id uuid,
  before_state jsonb,
  after_state jsonb,
  tenant_id uuid
);

-- E. ai_alerts
CREATE TABLE public.ai_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind ai_alert_kind NOT NULL,
  severity ai_alert_severity NOT NULL,
  title text NOT NULL,
  body text,
  context jsonb,
  status ai_alert_status NOT NULL DEFAULT 'open',
  acknowledged_by uuid,
  acknowledged_at timestamptz,
  tenant_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_alerts_status_ack_chk CHECK (
    (status = 'open' AND acknowledged_by IS NULL AND acknowledged_at IS NULL)
    OR (status IN ('ack','closed') AND acknowledged_by IS NOT NULL AND acknowledged_at IS NOT NULL)
  )
);

-- =====================================================
-- 3. INDEX
-- =====================================================

-- ai_interactions
CREATE INDEX idx_ai_interactions_agent_created ON public.ai_interactions (agent, created_at DESC);
CREATE INDEX idx_ai_interactions_user_created ON public.ai_interactions (user_id, created_at DESC);
CREATE INDEX idx_ai_interactions_tenant_created ON public.ai_interactions (tenant_id, created_at DESC);
CREATE INDEX idx_ai_interactions_status_partial ON public.ai_interactions (status) WHERE status <> 'ok';

-- ai_suggestions
CREATE INDEX idx_ai_suggestions_prospect_created ON public.ai_suggestions (prospect_key, created_at DESC);
CREATE INDEX idx_ai_suggestions_status_created ON public.ai_suggestions (status, created_at DESC);
CREATE INDEX idx_ai_suggestions_reviewed_by ON public.ai_suggestions (reviewed_by);
CREATE INDEX idx_ai_suggestions_agent_status ON public.ai_suggestions (agent, status);
CREATE INDEX idx_ai_suggestions_tenant ON public.ai_suggestions (tenant_id);

-- ai_actions_log
CREATE INDEX idx_ai_actions_log_suggestion ON public.ai_actions_log (suggestion_id);
CREATE INDEX idx_ai_actions_log_decided_by ON public.ai_actions_log (decided_by, decided_at DESC);
CREATE INDEX idx_ai_actions_log_decided_at ON public.ai_actions_log (decided_at DESC);
CREATE INDEX idx_ai_actions_log_tenant ON public.ai_actions_log (tenant_id);

-- ai_alerts
CREATE INDEX idx_ai_alerts_status_severity_created ON public.ai_alerts (status, severity, created_at DESC);
CREATE INDEX idx_ai_alerts_kind_created ON public.ai_alerts (kind, created_at DESC);
CREATE INDEX idx_ai_alerts_tenant ON public.ai_alerts (tenant_id);

-- =====================================================
-- 4. RLS ENABLE
-- =====================================================

ALTER TABLE public.ai_agent_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_actions_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_alerts ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 5. POLICIES
-- =====================================================

-- A. ai_agent_config
CREATE POLICY "Supervisor and admin can view agent config"
  ON public.ai_agent_config FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'supervisor'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admin can update agent config"
  ON public.ai_agent_config FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- B. ai_interactions
CREATE POLICY "Supervisor and admin can view interactions"
  ON public.ai_interactions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'supervisor'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role));

-- C. ai_suggestions
CREATE POLICY "Staff can view suggestions"
  ON public.ai_suggestions FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'commercial'::app_role)
    OR public.has_role(auth.uid(), 'supervisor'::app_role)
    OR public.has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Staff can update suggestions"
  ON public.ai_suggestions FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'commercial'::app_role)
    OR public.has_role(auth.uid(), 'supervisor'::app_role)
    OR public.has_role(auth.uid(), 'admin'::app_role)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'commercial'::app_role)
    OR public.has_role(auth.uid(), 'supervisor'::app_role)
    OR public.has_role(auth.uid(), 'admin'::app_role)
  );

-- D. ai_actions_log
CREATE POLICY "Admin and supervisor can view all action logs"
  ON public.ai_actions_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'supervisor'::app_role));

CREATE POLICY "Commercial can view own action logs"
  ON public.ai_actions_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'commercial'::app_role) AND decided_by = auth.uid());

-- E. ai_alerts
CREATE POLICY "Admin and supervisor can view alerts"
  ON public.ai_alerts FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'supervisor'::app_role));

CREATE POLICY "Admin and supervisor can update alerts"
  ON public.ai_alerts FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'supervisor'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'supervisor'::app_role));

-- =====================================================
-- 6. TRIGGERS / FUNCTIONS
-- =====================================================

-- A. Append-only ai_interactions
CREATE OR REPLACE FUNCTION public.ai_block_update_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Operation % not allowed on append-only table %', TG_OP, TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER trg_ai_interactions_no_update
  BEFORE UPDATE ON public.ai_interactions
  FOR EACH ROW EXECUTE FUNCTION public.ai_block_update_delete();

CREATE TRIGGER trg_ai_interactions_no_delete
  BEFORE DELETE ON public.ai_interactions
  FOR EACH ROW EXECUTE FUNCTION public.ai_block_update_delete();

-- B. Append-only ai_actions_log
CREATE TRIGGER trg_ai_actions_log_no_update
  BEFORE UPDATE ON public.ai_actions_log
  FOR EACH ROW EXECUTE FUNCTION public.ai_block_update_delete();

CREATE TRIGGER trg_ai_actions_log_no_delete
  BEFORE DELETE ON public.ai_actions_log
  FOR EACH ROW EXECUTE FUNCTION public.ai_block_update_delete();

-- C. ai_alerts : no delete (update permitted for ack/close)
CREATE OR REPLACE FUNCTION public.ai_block_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'DELETE not allowed on table %', TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER trg_ai_alerts_no_delete
  BEFORE DELETE ON public.ai_alerts
  FOR EACH ROW EXECUTE FUNCTION public.ai_block_delete();

-- D. ai_suggestions : human-in-the-loop validation
CREATE OR REPLACE FUNCTION public.ai_suggestions_review_guard()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Block downgrade from terminal status back to pending
  IF OLD.status <> 'pending' AND NEW.status = 'pending' THEN
    RAISE EXCEPTION 'Cannot revert suggestion from terminal status (%) to pending', OLD.status;
  END IF;

  -- Require reviewed_by + reviewed_at for accepted/modified/rejected
  IF NEW.status IN ('accepted','modified','rejected') THEN
    IF NEW.reviewed_by IS NULL OR NEW.reviewed_at IS NULL THEN
      RAISE EXCEPTION 'Status % requires reviewed_by and reviewed_at', NEW.status;
    END IF;
  END IF;

  -- Allow expired without reviewed_by but require reviewed_at
  IF NEW.status = 'expired' AND NEW.reviewed_at IS NULL THEN
    RAISE EXCEPTION 'Status expired requires reviewed_at';
  END IF;

  -- Lock initial payload after review (only final_payload may evolve post-review)
  IF OLD.status = 'pending' AND NEW.status <> 'pending' THEN
    -- transition pending -> terminal: payload must remain unchanged
    IF NEW.payload IS DISTINCT FROM OLD.payload THEN
      RAISE EXCEPTION 'Initial payload cannot be modified during review; use final_payload';
    END IF;
  ELSIF OLD.status <> 'pending' THEN
    -- already reviewed: payload immutable
    IF NEW.payload IS DISTINCT FROM OLD.payload THEN
      RAISE EXCEPTION 'Initial payload is immutable after review; use final_payload';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_ai_suggestions_review_guard
  BEFORE UPDATE ON public.ai_suggestions
  FOR EACH ROW EXECUTE FUNCTION public.ai_suggestions_review_guard();

-- E. ai_agent_config : updated_at trigger (reuse existing function)
CREATE TRIGGER trg_ai_agent_config_updated_at
  BEFORE UPDATE ON public.ai_agent_config
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 7. SEED ai_agent_config (3 agents, all disabled)
-- =====================================================

INSERT INTO public.ai_agent_config (agent, enabled, model, system_prompt_version, max_tokens_out, temperature, rate_limit_per_min, notes)
VALUES
  ('relation_clients', false, 'google/gemini-2.5-flash', 'v1', 1024, 0.20, 20, 'Public agent — kill-switch ON until QA validation'),
  ('commercial',       false, 'google/gemini-2.5-flash', 'v1', 1500, 0.30, 30, 'Internal — propose only, never write'),
  ('superviseur',      false, 'google/gemini-2.5-flash', 'v1', 2000, 0.20, 15, 'Internal — analytical posture')
ON CONFLICT (agent) DO NOTHING;