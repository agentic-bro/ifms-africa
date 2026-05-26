export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type ChatCTA = { label: string; href: string };
export type ChatStatus = "idle" | "loading" | "error" | "disabled";
export type ChatLang = "fr" | "en";
