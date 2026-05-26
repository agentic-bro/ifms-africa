import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  HardHat,
  Factory,
  Landmark,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  Search,
  Users,
  GraduationCap,
  ClipboardCheck,
  MapPin,
  Award,
  Target,
  GitBranch,
} from "lucide-react";

const sectorIcons = [ShieldCheck, Truck, HardHat, Factory, Landmark];
const whyIfmsIcons = [MapPin, GitBranch, Award, Target];

const offreIcons: Record<string, typeof Search> = {
  "Diagnostic Flash": Search,
  "Flash Diagnostic": Search,
  "Audit Complet": ClipboardCheck,
  "Full Audit": ClipboardCheck,
  Accompagnement: Wrench,
  "Operational Support": Wrench,
  Formation: GraduationCap,
  Training: GraduationCap,
  Recrutement: Users,
  Recruitment: Users,
};

export default function Secteurs() {
  const { t } = useTranslation();

  const secteurs = (t("secteursPage.sectors", { returnObjects: true }) as any[]).map((s: any, i: number) => ({
    icon: sectorIcons[i], ...s,
  }));
  const whyIfms = (t("secteursPage.whyIfms.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: whyIfmsIcons[i], ...item,
  }));
  const stats = t("secteursPage.stats.items", { returnObjects: true }) as any[];

  return (
    <Layout>
      <HeroSection
        subtitle={t("secteursPage.hero.subtitle")}
        title={t("secteursPage.hero.title")}
        description={t("secteursPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="cta" size="lg" asChild>
            <Link to="/diagnostic-flash">
              {t("secteursPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/contact">{t("secteursPage.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      {/* Intro */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("secteursPage.intro.subtitle")}
            title={t("secteursPage.intro.title")}
            description={t("secteursPage.intro.description")}
          />
        </div>
      </section>

      {/* Blocs sectoriels */}
      {secteurs.map((sector: any, i: number) => (
        <section key={i} className={`section-padding ${i % 2 === 0 ? "bg-background" : "bg-card"}`}>
          <div className="container-wide mx-auto px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <sector.icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                </div>
                <h2 className="font-display text-3xl md:text-4xl">{sector.name}</h2>
              </div>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                {sector.description}
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-destructive/5 border border-destructive/10 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                      <AlertTriangle className="h-4 w-4 text-destructive" strokeWidth={2} />
                    </div>
                    <h3 className="font-sans font-semibold text-lg">{t("secteursPage.challengesLabel")}</h3>
                  </div>
                  <ul className="space-y-2">
                    {(sector.enjeux as string[]).map((e: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3 text-muted-foreground text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-destructive mt-2 shrink-0" />
                        {e}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-secondary/5 border border-secondary/20 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <CheckCircle2 className="h-4 w-4 text-secondary" strokeWidth={2} />
                    </div>
                    <h3 className="font-sans font-semibold text-lg">{t("secteursPage.offersLabel")}</h3>
                  </div>
                  <div className="space-y-3">
                    {(sector.offres as any[]).map((offre: any, idx: number) => {
                      const OffreIcon = offreIcons[offre.label] || Search;
                      return (
                        <Link
                          key={idx}
                          to={offre.href}
                          className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border hover:border-secondary/40 hover:shadow-sm transition-all group"
                        >
                          <OffreIcon className="h-4 w-4 text-secondary shrink-0" strokeWidth={2} />
                          <span className="text-sm font-medium text-foreground group-hover:text-secondary transition-colors">
                            {offre.label}
                          </span>
                          <ArrowRight className="h-3 w-3 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Chiffres clés */}
      <section className="py-16 gradient-hero text-primary-foreground">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat: any, i: number) => (
              <div key={i}>
                <div className="font-display text-5xl text-secondary mb-2">{stat.value}</div>
                <div className="text-sm text-primary-foreground/90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pourquoi IFMS */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("secteursPage.whyIfms.subtitle")}
            title={t("secteursPage.whyIfms.title")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyIfms.map((item: any, i: number) => (
              <div key={i} className="p-6 rounded-xl bg-background border border-border hover:shadow-md transition-shadow text-center">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4 mx-auto">
                  <item.icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <CTASection
        title={t("secteursPage.cta.title")}
        description={t("secteursPage.cta.description")}
        variant="secondary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/diagnostic-flash">
            {t("secteursPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("secteursPage.hero.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
