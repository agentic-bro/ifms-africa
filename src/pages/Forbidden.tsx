import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert, ArrowLeft, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Forbidden() {
  const { user, signOut } = useAuth();

  return (
    <Layout hideMascot>
      <section className="min-h-[calc(100vh-200px)] bg-gradient-to-br from-muted to-background py-12 px-4 flex items-center">
        <div className="container mx-auto max-w-lg">
          <Card className="shadow-lg border-border">
            <CardHeader className="text-center space-y-3">
              <div className="mx-auto w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
                <ShieldAlert className="w-7 h-7 text-destructive" />
              </div>
              <CardTitle className="text-2xl text-primary">Accès non autorisé</CardTitle>
              <CardDescription>
                Votre compte est bien authentifié mais ne dispose pas du rôle requis pour accéder à cette
                section de l'écosystème IFMS.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {user && (
                <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
                  <div className="text-muted-foreground">Connecté en tant que</div>
                  <div className="font-medium text-foreground break-all">{user.email}</div>
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                Si vous pensez que c'est une erreur, contactez l'administrateur IFMS afin qu'un rôle
                approprié vous soit attribué.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/">
                    <ArrowLeft className="w-4 h-4" />
                    Retour à l'accueil
                  </Link>
                </Button>
                {user && (
                  <Button
                    variant="cta"
                    className="flex-1"
                    onClick={async () => {
                      await signOut();
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                    Se déconnecter
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
}
