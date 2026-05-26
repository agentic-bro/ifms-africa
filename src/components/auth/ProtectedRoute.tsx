import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * ProtectedRoute
 * - Affiche un écran de chargement tant que la session n'est pas résolue.
 * - Si non authentifié -> redirection vers /auth avec ?redirect=<chemin demandé>.
 * - Si authentifié -> rend les enfants.
 *
 * Cette protection ne vérifie PAS les rôles. Pour exiger un rôle, encapsuler
 * <ProtectedRoute><RoleGuard role="admin">...</RoleGuard></ProtectedRoute>.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-sm">Vérification de la session…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?redirect=${redirect}`} replace />;
  }

  return <>{children}</>;
}
