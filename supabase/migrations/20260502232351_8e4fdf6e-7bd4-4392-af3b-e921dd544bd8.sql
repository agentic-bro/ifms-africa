-- Create table for anonymous chat UI events
CREATE TABLE public.ai_chat_ui_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  session_id text NOT NULL,
  event_type text NOT NULL,
  page_path text NOT NULL,
  lang text NOT NULL,
  cta_href text NULL,
  error_key text NULL,
  message_count int NULL,
  duration_ms int NULL,
  agent text NOT NULL DEFAULT 'relation_clients',
  CONSTRAINT ai_chat_ui_events_lang_chk CHECK (lang IN ('fr','en')),
  CONSTRAINT ai_chat_ui_events_event_type_chk CHECK (event_type IN (
    'chat_opened',
    'chat_closed',
    'chat_message_sent',
    'chat_cta_clicked',
    'chat_error_displayed',
    'chat_reset_clicked',
    'chat_limit_reached',
    'chat_retry_clicked'
  )),
  CONSTRAINT ai_chat_ui_events_message_count_chk CHECK (message_count IS NULL OR message_count >= 0),
  CONSTRAINT ai_chat_ui_events_duration_ms_chk CHECK (duration_ms IS NULL OR duration_ms >= 0),
  CONSTRAINT ai_chat_ui_events_page_path_chk CHECK (position('?' in page_path) = 0),
  CONSTRAINT ai_chat_ui_events_agent_chk CHECK (agent = 'relation_clients'),
  CONSTRAINT ai_chat_ui_events_session_id_len_chk CHECK (length(session_id) BETWEEN 1 AND 128),
  CONSTRAINT ai_chat_ui_events_page_path_len_chk CHECK (length(page_path) BETWEEN 1 AND 256),
  CONSTRAINT ai_chat_ui_events_cta_href_len_chk CHECK (cta_href IS NULL OR length(cta_href) <= 512),
  CONSTRAINT ai_chat_ui_events_error_key_len_chk CHECK (error_key IS NULL OR length(error_key) <= 128)
);

-- Indexes
CREATE INDEX ai_chat_ui_events_created_at_idx ON public.ai_chat_ui_events (created_at DESC);
CREATE INDEX ai_chat_ui_events_event_created_idx ON public.ai_chat_ui_events (event_type, created_at DESC);
CREATE INDEX ai_chat_ui_events_page_event_idx ON public.ai_chat_ui_events (page_path, event_type);
CREATE INDEX ai_chat_ui_events_session_idx ON public.ai_chat_ui_events (session_id);

-- Enable RLS
ALTER TABLE public.ai_chat_ui_events ENABLE ROW LEVEL SECURITY;

-- SELECT: admin or supervisor only
CREATE POLICY "Admin and supervisor can view chat UI events"
ON public.ai_chat_ui_events
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role));

-- No INSERT/UPDATE/DELETE policies for clients — only service_role (edge function) can insert.

-- Append-only trigger: block UPDATE and DELETE
CREATE TRIGGER ai_chat_ui_events_block_update_delete
BEFORE UPDATE OR DELETE ON public.ai_chat_ui_events
FOR EACH ROW
EXECUTE FUNCTION public.ai_block_update_delete();