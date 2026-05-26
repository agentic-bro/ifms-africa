import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, Phone, MapPin, Linkedin, ExternalLink } from "lucide-react";
import ifmsLogo from "@/assets/ifms-logo.png";

export function Footer() {
  const { t } = useTranslation();

  const offerLinks = [
    { name: t("nav.diagnosticFlash"), href: "/diagnostic-flash" },
    { name: t("nav.auditComplet"), href: "/audit-complet" },
    { name: t("nav.auditContamination"), href: "/audit-contamination" },
    { name: t("nav.oilAnalysis"), href: "/audit-contamination#analyses" },
    { name: t("nav.accompagnement"), href: "/accompagnement" },
    { name: t("nav.formation"), href: "/formation" },
    { name: t("nav.recrutement"), href: "/recrutement" },
  ];

  const aboutLinks = [
    { name: t("nav.methodology"), href: "/methodologie" },
    { name: t("nav.certification"), href: "/certification" },
    { name: t("nav.ourTools"), href: "/nos-outils" },
    { name: t("nav.mission"), href: "/a-propos" },
    { name: t("nav.sectors"), href: "/secteurs" },
  ];

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-wide mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-4">
              <img src={ifmsLogo} alt="IFMS Logo" className="h-14 w-auto" />
              <div className="flex flex-col justify-center">
                <span className="font-display text-xl tracking-wide leading-tight text-secondary">International</span>
                <span className="font-display text-xl tracking-wide leading-tight text-secondary">Fleet Management Support</span>
              </div>
            </Link>
            <p className="text-sm text-primary-foreground/80 leading-relaxed">
              {t("footer.companyDescription")}
            </p>

            {/* Plateformes live */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-3">
                {t("footer.ourPlatforms")}
              </p>
              <ul className="space-y-2">
                <li>
                  <a
                    href="https://skills-academy.ifleet-support.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-secondary transition-colors"
                  >
                    {t("footer.platformSkillsAcademy")}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://talent.ifleet-support.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-secondary transition-colors"
                  >
                    {t("footer.platformTalent")}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Nos Offres */}
          <div>
            <h4 className="font-semibold text-lg mb-6 font-sans border-b-2 border-secondary/40 pb-2 inline-block">{t("nav.ourOffers")}</h4>
            <ul className="space-y-3">
              {offerLinks.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* À propos / Navigation */}
          <div>
            <h4 className="font-semibold text-lg mb-6 font-sans border-b-2 border-secondary/40 pb-2 inline-block">{t("nav.about")}</h4>
            <ul className="space-y-3">
              {aboutLinks.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-lg mb-6 font-sans border-b-2 border-secondary/40 pb-2 inline-block">{t("footer.contact")}</h4>
            <ul className="space-y-4">
              <li>
                <a href="mailto:contact@ifleet-support.com" className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors flex items-center gap-3">
                  <Mail className="h-4 w-4 text-secondary" />
                  contact@ifleet-support.com
                </a>
              </li>
              <li>
                <a href="tel:+2250708764526" className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors flex items-center gap-3">
                  <Phone className="h-4 w-4 text-secondary" />
                  +225 07 08 76 45 26
                </a>
              </li>
              <li>
                <a href="tel:+2250595823778" className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors flex items-center gap-3">
                  <Phone className="h-4 w-4 text-secondary" />
                  +225 05 95 82 37 78
                </a>
              </li>
              <li>
                <span className="text-sm text-primary-foreground/80 flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-secondary mt-0.5" />
                  Abidjan, Côte d'Ivoire
                </span>
              </li>
              <li>
                <span className="text-xs text-primary-foreground/60 italic pl-7">
                  {t("footer.whatsapp")}
                </span>
              </li>
              <li className="pt-2">
                <a href="https://www.linkedin.com/company/international-fleet-management-support/posts/?feedView=all&viewAsMember=true" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-secondary transition-colors">
                  <Linkedin className="h-5 w-5" />
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-primary-foreground/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-primary-foreground/60">
              © {new Date().getFullYear()} International Fleet Management Support. {t("footer.allRights")}
            </p>
            <div className="flex items-center gap-6">
              <Link to="/mentions-legales" className="text-sm text-primary-foreground/60 hover:text-secondary transition-colors">
                {t("footer.legalNotice")}
              </Link>
              <Link to="/politique-de-confidentialite" className="text-sm text-primary-foreground/60 hover:text-secondary transition-colors">
                {t("footer.privacy")}
              </Link>
              <Link to="/conditions-generales" className="text-sm text-primary-foreground/60 hover:text-secondary transition-colors">
                {t("footer.terms")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
