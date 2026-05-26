import { Link, useNavigate } from "react-router-dom";
import { LogIn, LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface UserMenuProps {
  variant?: "desktop" | "mobile";
}

/**
 * Menu utilisateur pour le Header.
 * - Si non connecté : bouton "Connexion" -> /auth
 * - Si connecté : menu déroulant avec email + accès back-office (si rôle) + déconnexion
 *
 * Aucune donnée sensible n'est affichée. Les rôles sont lus depuis user_roles
 * via le hook useAuth (qui repose sur les RLS Postgres).
 */
export function UserMenu({ variant = "desktop" }: UserMenuProps) {
  const { user, roles, hasAnyRole, signOut, loading } = useAuth();
  const navigate = useNavigate();

  const canAccessBackoffice = hasAnyRole(["admin", "supervisor", "commercial"]);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Vous êtes déconnecté.");
    navigate("/", { replace: true });
  };

  if (loading) {
    // Skeleton minimal pendant la résolution de la session
    return (
      <div
        className={
          variant === "desktop"
            ? "h-9 w-24 rounded-md bg-muted animate-pulse"
            : "h-10 w-full rounded-md bg-muted animate-pulse"
        }
        aria-hidden="true"
      />
    );
  }

  // ----- Non connecté -----
  if (!user) {
    if (variant === "mobile") {
      return (
        <Button variant="outline" size="sm" asChild className="w-full">
          <Link to="/auth">
            <LogIn className="w-4 h-4" />
            Connexion
          </Link>
        </Button>
      );
    }
    return (
      <Button variant="nav" size="sm" asChild>
        <Link to="/auth" className="gap-1.5">
          <LogIn className="w-4 h-4" />
          Connexion
        </Link>
      </Button>
    );
  }

  // ----- Connecté -----
  if (variant === "mobile") {
    return (
      <div className="space-y-2">
        <div className="px-1 text-xs text-muted-foreground">
          Connecté · <span className="text-foreground break-all">{user.email}</span>
        </div>
        {canAccessBackoffice && (
          <Button variant="outline" size="sm" asChild className="w-full">
            <Link to="/admin">
              <ShieldCheck className="w-4 h-4" />
              Back-office
            </Link>
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={handleSignOut} className="w-full">
          <LogOut className="w-4 h-4" />
          Déconnexion
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="nav"
          size="sm"
          className="gap-1.5"
          aria-label="Menu utilisateur"
        >
          <UserIcon className="w-4 h-4" />
          <span className="max-w-[140px] truncate">{user.email}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 z-[100]">
        <DropdownMenuLabel className="space-y-1">
          <div className="text-xs font-normal text-muted-foreground">Connecté en tant que</div>
          <div className="text-sm font-medium text-foreground break-all">{user.email}</div>
          {roles.length > 0 && (
            <div className="text-xs text-muted-foreground">
              Rôle : {roles.join(", ")}
            </div>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {canAccessBackoffice && (
          <>
            <DropdownMenuItem asChild>
              <Link to="/admin" className="cursor-pointer">
                <ShieldCheck className="w-4 h-4" />
                Back-office IFMS
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem
          onClick={handleSignOut}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="w-4 h-4" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
