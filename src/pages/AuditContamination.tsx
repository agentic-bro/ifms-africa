import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  AlertTriangle,
  TrendingDown,
  Wrench,
  Clock,
  ShieldCheck,
  Search,
  FlaskConical,
  GraduationCap,
  CheckCircle2,
  Pickaxe,
  HardHat,
  Truck,
  HeartHandshake,
  Factory,
  FileText,
  Users,
  Droplets,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";

const problemIcons = [AlertTriangle, TrendingDown, Wrench, Clock];
const brickIcons = [Search, FlaskConical, GraduationCap];
const benefitIcons = [ShieldCheck, TrendingDown, Wrench, Clock, Users];
const sectorIcons = [Pickaxe, HardHat, Truck, HeartHandshake, Factory];

export default function AuditContamination() {
  const { t } = useTranslation();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      }
    }
  }, [location.hash]);

  const problems = t("contaminationPage.problem.items", { returnObjects: true }) as Array<{ title: string; description: string }>;
  const bricks = t("contaminationPage.bricks.items", { returnObjects: true }) as Array<{
    title: string;
    tag: string;
    description: string;
    bullets: string[];
    cta: string;
    href: string;
    external?: boolean;
  }>;
  const benefits = t("contaminationPage.benefits.items", { returnObjects: true }) as Array<{ title: string; description: string }>;
  const sectors = t("contaminationPage.sectors.items", { returnObjects: true }) as Array<{ name: string; description: string }>;
  const auditLevels = t("contaminationPage.realDeliverables.audit.levels", { returnObjects: true }) as Array<{ name: string; format: string; target: string }>;
  const analysisItems = t("contaminationPage.realDeliverables.analyses.items", { returnObjects: true }) as Array<{ name: string; format: string; description: string }>;

  return (
    <Layout>
      {/* HERO */}
      <HeroSection
        subtitle={t("contaminationPage.hero.subtitle")}
        title={t("contaminationPage.hero.title")}
        description={t("contaminationPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="hero" size="lg" asChild>
            <Link to="/request-audit">
              {t("contaminationPage.hero.ctaPrimary")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/contact">{t("contaminationPage.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      {/* B. LE PROBLÈME INVISIBLE */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("contaminationPage.problem.subtitle")}
            title={t("contaminationPage.problem.title")}
            description={t("contaminationPage.problem.description")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {problems.map((item, i) => {
              const Icon = problemIcons[i];
              return (
                <div
                  key={i}
                  className="bg-background rounded-xl p-6 shadow-card border-t-4 border-destructive/40"
                >
                  <div className="w-12 h-12 mb-4 rounded-lg bg-destructive/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-destructive" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* C. LES 3 BRIQUES */}
      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("contaminationPage.bricks.subtitle")}
            title={t("contaminationPage.bricks.title")}
            description={t("contaminationPage.bricks.description")}
          />
          <div className="grid md:grid-cols-3 gap-6">
            {bricks.map((brick, i) => {
              const Icon = brickIcons[i];
              return (
                <div
                  key={i}
                  className="bg-card rounded-xl p-6 md:p-8 shadow-card border border-border flex flex-col"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-lg gradient-hero flex items-center justify-center flex-shrink-0">
                      <Icon className="h-5 w-5 text-secondary" strokeWidth={1.75} />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-secondary">{brick.tag}</span>
                  </div>
                  <h3 className="font-display text-xl text-foreground mb-3">{brick.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5">{brick.description}</p>
                  <ul className="space-y-2 mb-6 flex-grow">
                    {brick.bullets?.map((b, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-foreground/90">
                        <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  {brick.external ? (
                    <Button variant="outline" className="w-full" asChild>
                      <a href={brick.href} target="_blank" rel="noopener noreferrer">
                        {brick.cta}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </a>
                    </Button>
                  ) : (
                    <Button variant="cta" className="w-full" asChild>
                      <Link to={brick.href}>
                        {brick.cta}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. BÉNÉFICES CLIENT */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("contaminationPage.benefits.subtitle")}
            title={t("contaminationPage.benefits.title")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {benefits.map((b, i) => {
              const Icon = benefitIcons[i];
              return (
                <div key={i} className="bg-muted/30 rounded-xl p-6 text-center border border-border">
                  <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-secondary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 text-sm">{b.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{b.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. SECTEURS */}
      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("contaminationPage.sectors.subtitle")}
            title={t("contaminationPage.sectors.title")}
            description={t("contaminationPage.sectors.description")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {sectors.map((s, i) => {
              const Icon = sectorIcons[i];
              return (
                <div key={i} className="bg-card rounded-xl p-6 shadow-card text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-secondary" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-foreground text-sm mb-1">{s.name}</h3>
                  <p className="text-xs text-muted-foreground">{s.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. LIVRABLES RÉELS — 3 sous-blocs */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("contaminationPage.realDeliverables.subtitle")}
            title={t("contaminationPage.realDeliverables.title")}
            description={t("contaminationPage.realDeliverables.description")}
          />

          <div className="max-w-5xl mx-auto space-y-8">
            {/* Sous-bloc 1 — Audit 3 niveaux */}
            <div className="bg-muted/30 rounded-xl p-6 md:p-8 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5 text-secondary" strokeWidth={1.75} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
                  {t("contaminationPage.realDeliverables.audit.tag")}
                </span>
              </div>
              <h3 className="font-display text-xl text-foreground mb-2">
                {t("contaminationPage.realDeliverables.audit.title")}
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                {t("contaminationPage.realDeliverables.audit.intro")}
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                {auditLevels.map((lvl, i) => (
                  <div key={i} className="bg-card rounded-lg p-5 border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle2 className="h-4 w-4 text-secondary" />
                      <h4 className="font-semibold text-foreground">{lvl.name}</h4>
                    </div>
                    <p className="text-xs text-foreground/90 mb-2 leading-relaxed">{lvl.format}</p>
                    <p className="text-xs text-muted-foreground italic">{lvl.target}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sous-bloc 2 — Analyses d'huile (2 livrables) */}
            <div id="analyses" className="bg-muted/30 rounded-xl p-6 md:p-8 border border-border scroll-mt-24">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                  <FlaskConical className="h-5 w-5 text-secondary" strokeWidth={1.75} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
                  {t("contaminationPage.realDeliverables.analyses.tag")}
                </span>
              </div>
              <h3 className="font-display text-xl text-foreground mb-2">
                {t("contaminationPage.realDeliverables.analyses.title")}
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                {t("contaminationPage.realDeliverables.analyses.intro")}
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                {analysisItems.map((item, i) => (
                  <div key={i} className="bg-card rounded-lg p-5 border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="h-4 w-4 text-secondary" />
                      <h4 className="font-semibold text-foreground">{item.name}</h4>
                    </div>
                    <p className="text-xs font-medium text-secondary mb-2">{item.format}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-start">
                <Button variant="cta" size="sm" asChild>
                  <Link to="/request-audit?pack=oil-analysis">
                    {t("contaminationPage.realDeliverables.analyses.ctaRequest")}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Sous-bloc 3 — Formation (teaser) */}
            <div className="bg-muted/30 rounded-xl p-6 md:p-8 border border-border">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <GraduationCap className="h-5 w-5 text-secondary" strokeWidth={1.75} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
                    {t("contaminationPage.realDeliverables.training.tag")}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium bg-muted text-muted-foreground px-3 py-1 rounded-full">
                  {t("contaminationPage.realDeliverables.training.status")}
                </span>
              </div>
              <h3 className="font-display text-xl text-foreground mb-2">
                {t("contaminationPage.realDeliverables.training.title")}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {t("contaminationPage.realDeliverables.training.description")}
              </p>
              <Button variant="outline" size="sm" asChild>
                <Link to="/formation">
                  {t("contaminationPage.realDeliverables.training.cta")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* UPSELL DISCRET — AUDIT COMPLET */}
      <section className="py-8 bg-muted/30 border-y border-border/50">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{t("contaminationPage.realDeliverables.upsellAuditComplet.title")}</p>
              <p className="text-sm text-muted-foreground">{t("contaminationPage.realDeliverables.upsellAuditComplet.description")}</p>
            </div>
            <Button variant="outline" size="sm" asChild className="shrink-0">
              <Link to="/audit-complet">
                {t("contaminationPage.realDeliverables.upsellAuditComplet.cta")}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* MENTION TECHNIQUE DISCRÈTE */}
      <section className="py-10 bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto flex items-start gap-4 text-sm text-muted-foreground">
            <Droplets className="h-5 w-5 text-secondary flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">{t("contaminationPage.technicalNote")}</p>
          </div>
        </div>
      </section>

      {/* G. CTA FINAL */}
      <CTASection
        title={t("contaminationPage.finalCta.title")}
        description={t("contaminationPage.finalCta.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/request-audit">
            {t("contaminationPage.finalCta.ctaPrimary")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("contaminationPage.finalCta.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
