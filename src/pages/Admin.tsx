import { Layout } from "@/components/layout/Layout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { ShieldCheck, Construction, UserCircle2, KeyRound } from "lucide-react";
import { SubmissionsPanel } from "@/components/admin/SubmissionsPanel";
import { ProspectsPanel } from "@/components/admin/ProspectsPanel";
import { ProspectsStatsPanel } from "@/components/admin/ProspectsStatsPanel";

function AdminContent() {
  const { user, roles } = useAuth();

  return (
    <Layout hideMascot>
      <section className="min-h-[calc(100vh-200px)] bg-gradient-to-br from-muted to-background py-10 px-4">
        <div className="container mx-auto max-w-4xl space-y-6">
          {/* En-tête */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-primary">
                Back-office IFMS
              </h1>
              <p className="text-sm text-muted-foreground">
                Espace interne sécurisé — accès restreint aux équipes autorisées.
              </p>
            </div>
          </div>

          {/* Carte session */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserCircle2 className="w-5 h-5 text-primary" />
                Session active
              </CardTitle>
              <CardDescription>
                Informations issues de votre session authentifiée.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                  Email du compte
                </div>
                <div className="font-medium text-foreground break-all">
                  {user?.email ?? "—"}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  Rôle(s) attribué(s)
                </div>
                {roles.length === 0 ? (
                  <Badge variant="outline" className="text-muted-foreground">
                    Aucun
                  </Badge>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {roles.map((r) => (
                      <Badge key={r} className="bg-primary text-primary-foreground">
                        {r}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Statistiques d'activité prospects — lecture seule v1 */}
          <ProspectsStatsPanel />

          {/* Mini-CRM prospect unifié — lecture seule v1 */}
          <ProspectsPanel />

          {/* Panneau de consultation des soumissions par source (lecture seule) */}
          <SubmissionsPanel />

          {/* Carte état du back-office */}
          <Alert className="border-secondary/40 bg-secondary/5">
            <Construction className="h-4 w-4 text-secondary" />
            <AlertTitle className="text-primary">Back-office IFMS en préparation</AlertTitle>
            <AlertDescription className="text-foreground/80">
              Cette page est le futur point d'entrée du back-office IFMS. Elle accueillera
              progressivement les modules : CRM prospects, gestion des rôles, base de
              contenus, supervision des agents IA et intégrations avec les plateformes
              IFMS (Skills Academy, Audit Hub, IFMS Talent, Fleet Maintainer Pro).
              Aucune donnée métier n'est exposée à ce stade.
            </AlertDescription>
          </Alert>
        </div>
      </section>
    </Layout>
  );
}

export default function Admin() {
  return (
    <ProtectedRoute>
      <RoleGuard anyOf={["admin", "supervisor", "commercial"]}>
        <AdminContent />
      </RoleGuard>
    </ProtectedRoute>
  );
}
