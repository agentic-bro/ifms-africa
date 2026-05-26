import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  AlertTriangle,
  TrendingDown,
  HelpCircle,
  Clock,
  Search,
  Wrench,
  Users,
  BarChart3,
  FileText,
  CheckCircle2,
  Zap,
  Shield,
  Target,
  Pickaxe,
  HardHat,
  Truck,
  Factory,
  Heart,
  Building2,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";

const problemIcons = [TrendingDown, AlertTriangle, HelpCircle, Clock];
const axeIcons = [Search, Wrench, Users, BarChart3, FileText, Target];
const sectorIcons = [Heart, Pickaxe, HardHat, Truck, Factory, Building2];

export default function DiagnosticFlash() {
  const { t } = useTranslation();

  const problems = (t("diagnosticPage.problems.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: problemIcons[i], ...item,
  }));
  const axes = (t("diagnosticPage.axes.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: axeIcons[i], ...item,
  }));
  const livrables = t("diagnosticPage.deliverables.items", { returnObjects: true }) as string[];
  const targetSectors = (t("diagnosticPage.sectors.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: sectorIcons[i], ...item,
  }));
  const comparisons = t("diagnosticPage.comparison.rows", { returnObjects: true }) as any[];
  const whyIfms = t("diagnosticPage.whyIfms.items", { returnObjects: true }) as string[];

  return (
    <Layout>
      <HeroSection
        subtitle={t("diagnosticPage.hero.subtitle")}
        title={t("diagnosticPage.hero.title")}
        description={t("diagnosticPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="hero" size="lg" asChild>
            <Link to="/request-audit">
              {t("diagnosticPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/audit-complet">{t("diagnosticPage.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("diagnosticPage.problems.subtitle")}
            title={t("diagnosticPage.problems.title")}
            description={t("diagnosticPage.problems.description")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {problems.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-background rounded-xl p-6 shadow-card border-t-4 border-destructive/40 animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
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

      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("diagnosticPage.sectors.subtitle")}
            title={t("diagnosticPage.sectors.title")}
            description={t("diagnosticPage.sectors.description")}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {targetSectors.map((sector, i) => {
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
            subtitle={t("diagnosticPage.axes.subtitle")}
            title={t("diagnosticPage.axes.title")}
            description={t("diagnosticPage.axes.description")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {axes.map((axe, i) => {
              const Icon = axe.icon;
              return (
                <div key={i} className="bg-background rounded-xl p-6 border border-border animate-slide-up hover:shadow-lg transition-shadow" style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="w-11 h-11 mb-4 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-secondary" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{axe.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{axe.description}</p>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-10">
            <Button variant="cta" size="lg" asChild>
              <Link to="/request-audit">
                {t("diagnosticPage.hero.cta")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="section-padding gradient-hero text-primary-foreground">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("diagnosticPage.deliverables.subtitle")}
            title={t("diagnosticPage.deliverables.title")}
            variant="dark"
          />
          <div className="max-w-2xl mx-auto">
            <ul className="space-y-4">
              {livrables.map((item, i) => (
                <li key={i} className="flex items-start gap-3 animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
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
            subtitle={t("diagnosticPage.comparison.subtitle")}
            title={t("diagnosticPage.comparison.title")}
            description={t("diagnosticPage.comparison.description")}
          />
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-3 gap-px mb-1">
              <div className="bg-muted/50 rounded-tl-xl p-4" />
              <div className="bg-secondary/10 rounded-tr-none p-4 text-center">
                <div className="flex items-center justify-center gap-2">
                  <Zap className="h-4 w-4 text-secondary" />
                  <span className="font-semibold text-foreground text-sm">{t("diagnosticPage.comparison.flashLabel")}</span>
                </div>
              </div>
              <div className="bg-muted/30 rounded-tr-xl p-4 text-center">
                <div className="flex items-center justify-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold text-foreground text-sm">{t("diagnosticPage.comparison.completLabel")}</span>
                </div>
              </div>
            </div>
            {comparisons.map((row: any, i: number) => (
              <div key={i} className={`grid grid-cols-3 gap-px ${i === comparisons.length - 1 ? "" : "mb-1"}`}>
                <div className="bg-muted/50 p-4 flex items-center">
                  <span className="font-semibold text-foreground text-sm">{row.label}</span>
                </div>
                <div className="bg-secondary/5 p-4">
                  <span className="text-sm text-foreground">{row.flash}</span>
                </div>
                <div className="bg-muted/20 p-4">
                  <span className="text-sm text-muted-foreground">{row.complet}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            <Button variant="cta" size="lg" asChild>
              <Link to="/request-audit">
                {t("diagnosticPage.hero.cta")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/audit-complet">
                {t("diagnosticPage.comparison.ctaComplet")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("diagnosticPage.whyIfms.subtitle")}
            title={t("diagnosticPage.whyIfms.title")}
          />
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

      <CTASection
        title={t("diagnosticPage.cta.title")}
        description={t("diagnosticPage.cta.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/request-audit">
            {t("diagnosticPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("diagnosticPage.cta.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
