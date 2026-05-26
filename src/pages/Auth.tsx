import { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Loader2, Mail, Lock, ShieldCheck, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

// ---- Validation schemas ----
const emailSchema = z
  .string()
  .trim()
  .min(1, { message: "Email requis" })
  .email({ message: "Email invalide" })
  .max(255, { message: "Email trop long (max 255)" });

const passwordSchema = z
  .string()
  .min(8, { message: "Mot de passe : 8 caractères minimum" })
  .max(72, { message: "Mot de passe trop long (max 72)" });

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: "Mot de passe requis" }),
});

const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

const resetSchema = z.object({
  email: emailSchema,
});

type Mode = "signin" | "signup" | "reset";

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  // Sécurité : on n'accepte qu'un chemin interne, jamais une URL externe.
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : "/";

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [info, setInfo] = useState<string | null>(null);

  // Redirect if already authenticated
  useEffect(() => {
    let mounted = true;

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted && session?.user) {
        navigate(safeRedirect, { replace: true });
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted && session?.user) {
        navigate(safeRedirect, { replace: true });
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate, safeRedirect]);

  const resetState = () => {
    setErrors({});
    setInfo(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    resetState();
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        if (i.path[0]) fieldErrors[i.path[0] as string] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setLoading(false);
    if (error) {
      const msg =
        error.message === "Invalid login credentials"
          ? "Identifiants invalides."
          : error.message === "Email not confirmed"
            ? "Veuillez confirmer votre email avant de vous connecter."
            : error.message;
      setErrors({ form: msg });
      toast.error(msg);
      return;
    }
    toast.success("Connexion réussie.");
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetState();
    const parsed = signUpSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        if (i.path[0]) fieldErrors[i.path[0] as string] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setLoading(true);
    const redirectUrl = `${window.location.origin}/`;
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { emailRedirectTo: redirectUrl },
    });
    setLoading(false);
    if (error) {
      const msg =
        error.message.includes("already registered") || error.message.includes("already been registered")
          ? "Un compte existe déjà avec cet email."
          : error.message;
      setErrors({ form: msg });
      toast.error(msg);
      return;
    }
    setInfo(
      "Compte créé. Un email de confirmation vous a été envoyé. Vérifiez votre boîte de réception avant de vous connecter.",
    );
    toast.success("Compte créé. Vérifiez votre email.");
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    resetState();
    const parsed = resetSchema.safeParse({ email });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        if (i.path[0]) fieldErrors[i.path[0] as string] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
      return;
    }
    setInfo("Si un compte existe avec cet email, un lien de réinitialisation vous a été envoyé.");
    toast.success("Email de réinitialisation envoyé.");
  };

  const handleGoogle = async () => {
    resetState();
    setLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setLoading(false);
      const msg = result.error instanceof Error ? result.error.message : "Erreur Google OAuth.";
      setErrors({ form: msg });
      toast.error(msg);
      return;
    }
    // result.redirected -> browser navigates away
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
              <CardTitle className="text-2xl text-primary">Espace IFMS</CardTitle>
              <CardDescription>
                Accès sécurisé à l'écosystème International Fleet Management Support.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs
                value={mode}
                onValueChange={(v) => {
                  setMode(v as Mode);
                  resetState();
                  setPassword("");
                }}
                className="w-full"
              >
                <TabsList className="grid grid-cols-3 w-full">
                  <TabsTrigger value="signin">Connexion</TabsTrigger>
                  <TabsTrigger value="signup">Inscription</TabsTrigger>
                  <TabsTrigger value="reset">Oublié</TabsTrigger>
                </TabsList>

                {/* Google OAuth */}
                <div className="mt-6 space-y-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleGoogle}
                    disabled={loading}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
                      />
                    </svg>
                    Continuer avec Google
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">ou</span>
                    </div>
                  </div>
                </div>

                {/* Form messages */}
                {errors.form && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errors.form}</AlertDescription>
                  </Alert>
                )}
                {info && (
                  <Alert className="mt-4 border-secondary/40 bg-secondary/5">
                    <ShieldCheck className="h-4 w-4 text-secondary" />
                    <AlertDescription>{info}</AlertDescription>
                  </Alert>
                )}

                {/* Sign in */}
                <TabsContent value="signin" className="mt-4">
                  <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="signin-email">Email professionnel</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="signin-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-9"
                          placeholder="prenom.nom@entreprise.com"
                          required
                        />
                      </div>
                      {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signin-password">Mot de passe</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="signin-password"
                          type="password"
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-9"
                          required
                        />
                      </div>
                      {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                    </div>
                    <Button type="submit" variant="cta" className="w-full" disabled={loading}>
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Se connecter
                    </Button>
                  </form>
                </TabsContent>

                {/* Sign up */}
                <TabsContent value="signup" className="mt-4">
                  <form onSubmit={handleSignUp} className="space-y-4" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email professionnel</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="signup-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-9"
                          placeholder="prenom.nom@entreprise.com"
                          required
                        />
                      </div>
                      {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Mot de passe</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="signup-password"
                          type="password"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-9"
                          required
                        />
                      </div>
                      {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                      <p className="text-xs text-muted-foreground">
                        8 caractères minimum. Les mots de passe compromis (HIBP) sont refusés.
                      </p>
                    </div>
                    <Button type="submit" variant="cta" className="w-full" disabled={loading}>
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Créer mon compte
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      En créant un compte, vous acceptez nos{" "}
                      <Link to="/conditions-generales" className="underline hover:text-secondary">
                        CGU
                      </Link>{" "}
                      et notre{" "}
                      <Link to="/politique-de-confidentialite" className="underline hover:text-secondary">
                        politique de confidentialité
                      </Link>
                      . La création d'un compte ne donne aucun accès au back-office.
                    </p>
                  </form>
                </TabsContent>

                {/* Reset */}
                <TabsContent value="reset" className="mt-4">
                  <form onSubmit={handleReset} className="space-y-4" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="reset-email">Email du compte</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="reset-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-9"
                          placeholder="prenom.nom@entreprise.com"
                          required
                        />
                      </div>
                      {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                    </div>
                    <Button type="submit" variant="cta" className="w-full" disabled={loading}>
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Envoyer le lien de réinitialisation
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Espace réservé. L'accès au back-office IFMS nécessite une attribution de rôle interne.
          </p>
        </div>
      </section>
    </Layout>
  );
}
