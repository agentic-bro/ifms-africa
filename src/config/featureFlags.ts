// Feature flags — Lot IA-12
// Preview activation: CHAT_ASSISTANT_ENABLED is now true for internal preview testing.
// Server-side kill-switch (ai_agent_config.enabled) remains the authoritative on/off control.
export const FEATURE_FLAGS = {
  CHAT_ASSISTANT_ENABLED: true,
} as const;
