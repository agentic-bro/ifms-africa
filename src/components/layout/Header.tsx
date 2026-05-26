import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown } from "lucide-react";
import ifmsLogo from "@/assets/ifms-logo.png";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { UserMenu } from "@/components/layout/UserMenu";

interface DropdownItem {
  label: string;
  href: string;
}

function DesktopDropdown({
  label,
  items,
  isActive,
  isOpen,
  onToggle,
  onClose,
}: {
  label: string;
  items: DropdownItem[];
  isActive: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const location = useLocation();
  const isItemActive = (href: string) => location.pathname === href;

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={onToggle}
      onMouseLeave={onClose}
    >
      <Button
        variant="nav"
        className={cn("gap-1 cursor-pointer", isActive && "text-secondary")}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {label}
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", isOpen && "rotate-180")} />
      </Button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1 w-60 rounded-md border border-border bg-card shadow-lg z-[100] animate-fade-in">
          <div className="py-1">
            {items.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "block px-4 py-2.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                  isItemActive(item.href) && "text-secondary font-semibold bg-accent/50"
                )}
                onClick={onClose}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MobileDropdown({
  label,
  items,
  isActive,
  isOpen,
  onToggle,
}: {
  label: string;
  items: DropdownItem[];
  isActive: boolean;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const location = useLocation();
  const isItemActive = (href: string) => location.pathname === href;

  return (
    <div>
      <button
        className={cn(
          "w-full flex items-center justify-between px-4 py-3 text-base font-medium hover:text-secondary transition-colors text-left",
          isActive && "text-secondary"
        )}
        onClick={onToggle}
      >
        {label}
        <ChevronDown className={cn("h-5 w-5 transition-transform duration-200", isOpen && "rotate-180")} />
      </button>
      {isOpen && (
        <div className="bg-muted/30 animate-fade-in">
          {items.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "block pl-8 pr-4 py-2.5 text-sm transition-colors hover:text-secondary",
                isItemActive(item.href) && "text-secondary font-semibold"
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpenDropdown, setMobileOpenDropdown] = useState<string | null>(null);
  const location = useLocation();
  const { t } = useTranslation();

  const isActive = (href: string) => location.pathname === href;

  // Close menus on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileOpenDropdown(null);
    setOpenDropdown(null);
  }, [location.pathname]);

  const offresItems: DropdownItem[] = [
    { label: t("nav.diagnosticFlash"), href: "/diagnostic-flash" },
    { label: t("nav.auditComplet"), href: "/audit-complet" },
    { label: t("nav.auditContamination"), href: "/audit-contamination" },
    { label: t("nav.oilAnalysis"), href: "/audit-contamination#analyses" },
    { label: t("nav.accompagnement"), href: "/accompagnement" },
    { label: t("nav.formation"), href: "/formation" },
    { label: t("nav.recrutement"), href: "/recrutement" },
  ];

  const aboutItems: DropdownItem[] = [
    { label: t("nav.methodology"), href: "/methodologie" },
    { label: t("nav.certification"), href: "/certification" },
    { label: t("nav.ourTools"), href: "/nos-outils" },
    { label: t("nav.mission"), href: "/a-propos" },
  ];

  const isOffresActive = offresItems.some((i) => isActive(i.href));
  const isAboutActive = aboutItems.some((i) => isActive(i.href));

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border">
      <nav className="container-wide mx-auto px-4 md:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img src={ifmsLogo} alt="IFMS - International Fleet Management Support" className="h-14 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            <Button variant="nav" asChild className={isActive("/") ? "text-secondary" : ""}>
              <Link to="/">{t("nav.home")}</Link>
            </Button>

            <DesktopDropdown
              label={t("nav.ourOffers")}
              items={offresItems}
              isActive={isOffresActive}
              isOpen={openDropdown === "offres"}
              onToggle={() => setOpenDropdown(openDropdown === "offres" ? null : "offres")}
              onClose={() => setOpenDropdown((prev) => (prev === "offres" ? null : prev))}
            />

            <Button variant="nav" asChild className={isActive("/secteurs") ? "text-secondary" : ""}>
              <Link to="/secteurs">{t("nav.sectors")}</Link>
            </Button>

            <DesktopDropdown
              label={t("nav.about")}
              items={aboutItems}
              isActive={isAboutActive}
              isOpen={openDropdown === "about"}
              onToggle={() => setOpenDropdown(openDropdown === "about" ? null : "about")}
              onClose={() => setOpenDropdown((prev) => (prev === "about" ? null : prev))}
            />

            <Button variant="nav" asChild className={isActive("/contact") ? "text-secondary" : ""}>
              <Link to="/contact">{t("nav.contact")}</Link>
            </Button>
          </div>

          {/* CTA + Language + User */}
          <div className="hidden lg:flex items-center gap-3">
            <LanguageSwitcher />
            <UserMenu variant="desktop" />
            <Button variant="cta" size="sm" asChild>
              <Link to="/request-audit">{t("nav.requestDiagnostic")}</Link>
            </Button>
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Menu principal"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                className={cn("block px-4 py-3 text-base font-medium hover:text-secondary transition-colors", isActive("/") && "text-secondary")}
              >
                {t("nav.home")}
              </Link>

              <MobileDropdown
                label={t("nav.ourOffers")}
                items={offresItems}
                isActive={isOffresActive}
                isOpen={mobileOpenDropdown === "offres"}
                onToggle={() => setMobileOpenDropdown(mobileOpenDropdown === "offres" ? null : "offres")}
              />

              <Link
                to="/secteurs"
                className={cn("block px-4 py-3 text-base font-medium hover:text-secondary transition-colors", isActive("/secteurs") && "text-secondary")}
              >
                {t("nav.sectors")}
              </Link>

              <MobileDropdown
                label={t("nav.about")}
                items={aboutItems}
                isActive={isAboutActive}
                isOpen={mobileOpenDropdown === "about"}
                onToggle={() => setMobileOpenDropdown(mobileOpenDropdown === "about" ? null : "about")}
              />

              <Link
                to="/contact"
                className={cn("block px-4 py-3 text-base font-medium hover:text-secondary transition-colors", isActive("/contact") && "text-secondary")}
              >
                {t("nav.contact")}
              </Link>

              <div className="pt-4 px-4 flex flex-col gap-3 border-t border-border mt-2">
                <LanguageSwitcher />
                <UserMenu variant="mobile" />
                <Button variant="cta" size="sm" asChild className="w-full">
                  <Link to="/request-audit">{t("nav.requestDiagnostic")}</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
