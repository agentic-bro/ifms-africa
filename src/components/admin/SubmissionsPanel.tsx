import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Inbox } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  SubmissionsTable,
  StatusBadge,
  formatDate,
  type ColumnDef,
} from "./SubmissionsTable";

// Types locaux minimaux : on ne s'appuie pas sur les types générés pour rester
// compatible avec une future normalisation (CRM unifié) sans casser l'UI.
interface ContactRow {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  company: string | null;
  reason: string;
  status: string;
}

interface AuditRow {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  company: string | null;
  selected_pack: string;
  status: string;
}

interface DemoRow {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  company: string | null;
  sector: string | null;
  status: string;
}

const PAGE_LIMIT = 50;
const GENERIC_ERROR = "Impossible de charger les soumissions. Réessayez plus tard.";

export function SubmissionsPanel() {
  const [contact, setContact] = useState<ContactRow[]>([]);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [demo, setDemo] = useState<DemoRow[]>([]);

  const [loadingContact, setLoadingContact] = useState(true);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [loadingDemo, setLoadingDemo] = useState(true);

  const [errContact, setErrContact] = useState<string | null>(null);
  const [errAudit, setErrAudit] = useState<string | null>(null);
  const [errDemo, setErrDemo] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data, error } = await supabase
        .from("contact_submissions")
        .select("id, created_at, first_name, last_name, email, company, reason, status")
        .order("created_at", { ascending: false })
        .limit(PAGE_LIMIT);
      if (!mounted) return;
      if (error) {
        console.error("[SubmissionsPanel] contact_submissions error:", error.message);
        setErrContact(GENERIC_ERROR);
      } else {
        setContact((data ?? []) as ContactRow[]);
      }
      setLoadingContact(false);
    })();

    (async () => {
      const { data, error } = await supabase
        .from("audit_requests")
        .select("id, created_at, full_name, email, company, selected_pack, status")
        .order("created_at", { ascending: false })
        .limit(PAGE_LIMIT);
      if (!mounted) return;
      if (error) {
        console.error("[SubmissionsPanel] audit_requests error:", error.message);
        setErrAudit(GENERIC_ERROR);
      } else {
        setAudit((data ?? []) as AuditRow[]);
      }
      setLoadingAudit(false);
    })();

    (async () => {
      const { data, error } = await supabase
        .from("demo_requests")
        .select("id, created_at, first_name, last_name, email, company, sector, status")
        .order("created_at", { ascending: false })
        .limit(PAGE_LIMIT);
      if (!mounted) return;
      if (error) {
        console.error("[SubmissionsPanel] demo_requests error:", error.message);
        setErrDemo(GENERIC_ERROR);
      } else {
        setDemo((data ?? []) as DemoRow[]);
      }
      setLoadingDemo(false);
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const contactColumns: ColumnDef<ContactRow>[] = [
    { key: "date", header: "Date", render: (r) => formatDate(r.created_at), className: "whitespace-nowrap" },
    { key: "name", header: "Nom", render: (r) => `${r.first_name} ${r.last_name}`.trim() || "—" },
    { key: "email", header: "Email", render: (r) => <span className="break-all">{r.email}</span> },
    { key: "company", header: "Entreprise", render: (r) => r.company || "—" },
    { key: "reason", header: "Motif", render: (r) => r.reason || "—" },
    { key: "status", header: "Statut", render: (r) => <StatusBadge status={r.status} /> },
  ];

  const auditColumns: ColumnDef<AuditRow>[] = [
    { key: "date", header: "Date", render: (r) => formatDate(r.created_at), className: "whitespace-nowrap" },
    { key: "name", header: "Nom", render: (r) => r.full_name || "—" },
    { key: "email", header: "Email", render: (r) => <span className="break-all">{r.email}</span> },
    { key: "company", header: "Entreprise", render: (r) => r.company || "—" },
    { key: "pack", header: "Pack", render: (r) => r.selected_pack || "—" },
    { key: "status", header: "Statut", render: (r) => <StatusBadge status={r.status} /> },
  ];

  const demoColumns: ColumnDef<DemoRow>[] = [
    { key: "date", header: "Date", render: (r) => formatDate(r.created_at), className: "whitespace-nowrap" },
    { key: "name", header: "Nom", render: (r) => `${r.first_name} ${r.last_name}`.trim() || "—" },
    { key: "email", header: "Email", render: (r) => <span className="break-all">{r.email}</span> },
    { key: "company", header: "Entreprise", render: (r) => r.company || "—" },
    { key: "sector", header: "Secteur", render: (r) => r.sector || "—" },
    { key: "status", header: "Statut", render: (r) => <StatusBadge status={r.status} /> },
  ];

  const countLabel = (loading: boolean, n: number) => (loading ? "…" : String(n));

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Inbox className="w-5 h-5 text-primary" />
          Soumissions reçues
        </CardTitle>
        <CardDescription>
          Lecture seule — 50 dernières entrées par catégorie, triées de la plus récente à la plus ancienne.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="contact" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="contact">
              Contact ({countLabel(loadingContact, contact.length)})
            </TabsTrigger>
            <TabsTrigger value="audit">
              Audit ({countLabel(loadingAudit, audit.length)})
            </TabsTrigger>
            <TabsTrigger value="demo">
              Démo ({countLabel(loadingDemo, demo.length)})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="contact" className="mt-4">
            <SubmissionsTable
              columns={contactColumns}
              rows={contact}
              loading={loadingContact}
              error={errContact}
            />
          </TabsContent>

          <TabsContent value="audit" className="mt-4">
            <SubmissionsTable
              columns={auditColumns}
              rows={audit}
              loading={loadingAudit}
              error={errAudit}
            />
          </TabsContent>

          <TabsContent value="demo" className="mt-4">
            <SubmissionsTable
              columns={demoColumns}
              rows={demo}
              loading={loadingDemo}
              error={errDemo}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
