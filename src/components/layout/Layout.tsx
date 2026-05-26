import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Mascot } from "@/components/shared/Mascot";
import { ChatAssistant } from "@/components/chat/ChatAssistant";

interface LayoutProps {
  children: ReactNode;
  hideMascot?: boolean;
}

export function Layout({ children, hideMascot = false }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {!hideMascot && <Mascot size="md" position="right" />}
      <ChatAssistant />
    </div>
  );
}
