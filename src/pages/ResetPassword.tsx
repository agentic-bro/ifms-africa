import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Loader2, Lock, ShieldCheck, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "8 caractères minimum" })
      .max(72, { message: "Trop long (max 72)" }),
    confirm: z.string().min(1, { message: "Confirmation requise" }),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirm"],
  });

export default function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Supabase handles the recovery token from the URL hash automatically
    // and emits a PASSWORD_RECOVERY event.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });

    // Also check existing session in case event already fired
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = passwordSchema.safeParse({ password, confirm });
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        if (i.path[0]) fe[i.path[0] as string] = i.message;
      });
      setErrors(fe);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    setLoading(false);
    if (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
      return;
    }
    setDone(true);
    toast.success("Mot de passe mis à jour.");
    setTimeout(() => navigate("/auth", { replace: true }), 2000);
  };

  return (
    <Layout hideMascot>
      <section className="min-h-[calc(100vh-200px)] bg-gradient-to-br from-muted to-background py-12 px-4">
        <div className="container mx-auto max-w-md">
          <Card className="shadow-lg border-border">
            <CardHeader className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl text-primary">Nouveau mot de passe</CardTitle>
              <CardDescription>
                Définissez un mot de passe robuste pour sécuriser votre accès.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {!ready && !done && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Lien de réinitialisation invalide ou expiré. Veuillez en demander un nouveau depuis la page{" "}
                    <a href="/auth" className="underline">
                      /auth
                    </a>
                    .
                  </AlertDescription>
                </Alert>
              )}

              {ready && !done && (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {errors.form && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{errors.form}</AlertDescription>
                    </Alert>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Nouveau mot de passe</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-9"
                        required
                      />
                    </div>
                    {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirmation</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        className="pl-9"
                        required
                      />
                    </div>
                    {errors.confirm && <p className="text-sm text-destructive">{errors.confirm}</p>}
                  </div>
                  <Button type="submit" variant="cta" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Mettre à jour le mot de passe
                  </Button>
                </form>
              )}

              {done && (
                <Alert className="border-secondary/40 bg-secondary/5">
                  <ShieldCheck className="h-4 w-4 text-secondary" />
                  <AlertDescription>
                    Mot de passe mis à jour. Redirection vers la page de connexion…
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
}
