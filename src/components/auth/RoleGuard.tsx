import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

interface RoleGuardProps {
  /** Rôle unique requis. */
  role?: AppRole;
  /** Liste de rôles ; un seul suffit (OR logique). */
  anyOf?: AppRole[];
  children: ReactNode;
  /** Optionnel : ce qui s'affiche pendant le chargement des rôles. */
  fallback?: ReactNode;
}

/**
 * RoleGuard
 * - À utiliser à l'intérieur d'un <ProtectedRoute>.
 * - Lit les rôles depuis la table user_roles (RLS : seulement ceux de l'utilisateur).
 * - Le frontend NE FAIT PAS autorité : la sécurité réelle reste dans les RLS Postgres
 *   et la fonction has_role(). Ce composant ne sert qu'à éviter d'afficher des écrans
 *   inutiles. Toute donnée sensible reste protégée côté base.
 * - Si rôles en cours de chargement -> écran d'attente.
 * - Si rôle insuffisant -> redirection vers /forbidden.
 */
export function RoleGuard({ role, anyOf, children, fallback }: RoleGuardProps) {
  const { user, roles, rolesLoading, loading, hasRole, hasAnyRole } = useAuth();

  if (loading || rolesLoading) {
    return (
      fallback ?? (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-sm">Vérification des autorisations…</span>
          </div>
        </div>
      )
    );
  }

  // Sanity check : RoleGuard sans utilisateur = configuration invalide,
  // on redirige vers /auth par sécurité.
  if (!user) return <Navigate to="/auth" replace />;

  const allowed =
    (role ? hasRole(role) : false) ||
    (anyOf && anyOf.length > 0 ? hasAnyRole(anyOf) : false) ||
    (!role && !anyOf); // si aucun rôle exigé, on laisse passer (équivalent ProtectedRoute)

  if (!allowed) {
    return <Navigate to="/forbidden" replace />;
  }

  // void roles to silence unused warning if config changes
  void roles;
  return <>{children}</>;
}
