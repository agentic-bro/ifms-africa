import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Building2,
  Factory,
  HardHat,
  Heart,
  Pickaxe,
  Truck,
  Search,
  Wrench,
  Users,
  BarChart3,
  FileText,
  Target,
  Settings,
  Shield,
  Zap,
  CheckCircle2,
  ClipboardList,
  TrendingUp,
  Map,
  AlertTriangle,
  RefreshCw,
  Layers,
  PieChart,
  Droplets,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";

const triggerIcons = [AlertTriangle, RefreshCw, Layers, Map];
const perimeterIcons = [Search, Wrench, Settings, Users, BarChart3, FileText, Target, PieChart, Shield];
const valueIcons = [ClipboardList, TrendingUp, Map, Shield];
const sectorIcons = [Heart, Pickaxe, HardHat, Truck, Factory, Building2];

export default function AuditComplet() {
  const { t } = useTranslation();

  const triggers = (t("auditCompletPage.triggers.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: triggerIcons[i], ...item,
  }));
  const perimeters = (t("auditCompletPage.perimeters.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: perimeterIcons[i], ...item,
  }));
  const phases = t("auditCompletPage.phases.items", { returnObjects: true }) as any[];
  const livrables = t("auditCompletPage.deliverables.items", { returnObjects: true }) as string[];
  const strategicValues = (t("auditCompletPage.values.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: valueIcons[i], ...item,
  }));
  const sectors = (t("auditCompletPage.sectors.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: sectorIcons[i], ...item,
  }));
  const comparisons = t("auditCompletPage.comparison.rows", { returnObjects: true }) as any[];
  const whyIfms = t("auditCompletPage.whyIfms.items", { returnObjects: true }) as string[];

  return (
    <Layout>
      <HeroSection
        subtitle={t("auditCompletPage.hero.subtitle")}
        title={t("auditCompletPage.hero.title")}
        description={t("auditCompletPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="hero" size="lg" asChild>
            <Link to="/request-audit">
              {t("auditCompletPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/diagnostic-flash">{t("auditCompletPage.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("auditCompletPage.triggers.subtitle")}
            title={t("auditCompletPage.triggers.title")}
            description={t("auditCompletPage.triggers.description")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {triggers.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-background rounded-xl p-6 shadow-card border-l-4 border-primary/60 animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="w-12 h-12 mb-4 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("auditCompletPage.perimeters.subtitle")}
            title={t("auditCompletPage.perimeters.title")}
            description={t("auditCompletPage.perimeters.description")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {perimeters.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-card rounded-xl p-6 border border-border animate-slide-up hover:shadow-lg transition-shadow" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="w-11 h-11 mb-4 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-secondary" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 text-sm">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("auditCompletPage.phases.subtitle")}
            title={t("auditCompletPage.phases.title")}
            description={t("auditCompletPage.phases.description")}
          />
          <div className="max-w-3xl mx-auto space-y-6">
            {phases.map((phase: any, i: number) => (
              <div key={i} className="flex gap-5 items-start bg-background rounded-xl p-6 border border-border animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-display text-2xl">{phase.step}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{phase.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{phase.description}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Button variant="cta" size="lg" asChild>
              <Link to="/request-audit">
                {t("auditCompletPage.hero.cta")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="section-padding gradient-hero text-primary-foreground">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader subtitle={t("auditCompletPage.deliverables.subtitle")} title={t("auditCompletPage.deliverables.title")} variant="dark" />
          <div className="max-w-2xl mx-auto">
            <ul className="space-y-4">
              {livrables.map((item, i) => (
                <li key={i} className="flex items-start gap-3 animate-slide-up" style={{ animationDelay: `${i * 0.06}s` }}>
                  <CheckCircle2 className="h-5 w-5 text-secondary flex-shrink-0 mt-0.5" />
                  <span className="text-primary-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("auditCompletPage.values.subtitle")}
            title={t("auditCompletPage.values.title")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {strategicValues.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="text-center animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader subtitle={t("auditCompletPage.sectors.subtitle")} title={t("auditCompletPage.sectors.title")} />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {sectors.map((sector, i) => {
              const Icon = sector.icon;
              return (
                <div key={i} className="bg-card rounded-xl p-5 shadow-card text-center animate-slide-up" style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-secondary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-secondary" strokeWidth={1.5} />
                  </div>
                  <p className="text-sm font-semibold text-foreground">{sector.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("auditCompletPage.comparison.subtitle")}
            title={t("auditCompletPage.comparison.title")}
            description={t("auditCompletPage.comparison.description")}
          />
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-3 gap-px mb-1">
              <div className="bg-muted/50 rounded-tl-xl p-4" />
              <div className="bg-muted/30 p-4 text-center">
                <div className="flex items-center justify-center gap-2">
                  <Zap className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold text-foreground text-sm">{t("auditCompletPage.comparison.flashLabel")}</span>
                </div>
              </div>
              <div className="bg-primary/10 rounded-tr-xl p-4 text-center">
                <div className="flex items-center justify-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-primary text-sm">{t("auditCompletPage.comparison.completLabel")}</span>
                </div>
              </div>
            </div>
            {comparisons.map((row: any, i: number) => (
              <div key={i} className={`grid grid-cols-3 gap-px ${i === comparisons.length - 1 ? "" : "mb-1"}`}>
                <div className="bg-muted/50 p-4 flex items-center">
                  <span className="font-semibold text-foreground text-sm">{row.label}</span>
                </div>
                <div className="bg-muted/20 p-4">
                  <span className="text-sm text-muted-foreground">{row.flash}</span>
                </div>
                <div className="bg-primary/5 p-4">
                  <span className="text-sm text-foreground font-medium">{row.complet}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            <Button variant="cta" size="lg" asChild>
              <Link to="/request-audit">
                {t("auditCompletPage.hero.cta")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/diagnostic-flash">
                {t("auditCompletPage.comparison.ctaFlash")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader subtitle={t("auditCompletPage.whyIfms.subtitle")} title={t("auditCompletPage.whyIfms.title")} />
          <div className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-4">
            {whyIfms.map((point: string, i: number) => (
              <div key={i} className="flex items-start gap-3 bg-card rounded-lg p-4 shadow-card animate-slide-up" style={{ animationDelay: `${i * 0.06}s` }}>
                <CheckCircle2 className="h-5 w-5 text-secondary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contamination Anchor — specialized module */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-4xl mx-auto bg-background rounded-2xl border-l-4 border-secondary shadow-card p-8 md:p-10">
            <div className="flex items-start gap-4 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Droplets className="h-6 w-6 text-secondary" strokeWidth={1.5} />
              </div>
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
                  {t("contaminationAnchors.auditComplet.subtitle")}
                </span>
                <h3 className="font-display text-2xl md:text-3xl text-foreground">
                  {t("contaminationAnchors.auditComplet.title")}
                </h3>
              </div>
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              {t("contaminationAnchors.auditComplet.description")}
            </p>
            <Button variant="cta" asChild>
              <Link to="/audit-contamination">
                {t("contaminationAnchors.auditComplet.cta")}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <CTASection
        title={t("auditCompletPage.cta.title")}
        description={t("auditCompletPage.cta.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/request-audit">
            {t("auditCompletPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("auditCompletPage.cta.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
