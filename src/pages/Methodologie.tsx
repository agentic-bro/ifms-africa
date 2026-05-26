import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  AlertTriangle,
  Eye,
  BarChart3,
  Wrench,
  RefreshCw,
  MapPin,
  FileCheck,
  Users,
  Target,
  Shield,
  Layers,
  TrendingUp,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
} from "lucide-react";

const sansMethodeIcons = [AlertTriangle, RefreshCw, Users, TrendingUp];
const principesIcons = [MapPin, FileCheck, Target, Shield];
const etapesIcons = [Eye, BarChart3, Wrench, RefreshCw];
const outilsIcons = [ClipboardCheck, BarChart3, Users, GraduationCap];

export default function Methodologie() {
  const { t } = useTranslation();

  const sansMethode = (t("methodologiePage.noMethod.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: sansMethodeIcons[i], ...item,
  }));
  const principes = (t("methodologiePage.principles.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: principesIcons[i], ...item,
  }));
  const etapes = (t("methodologiePage.steps.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: etapesIcons[i], ...item,
  }));
  const niveaux = t("methodologiePage.maturity.items", { returnObjects: true }) as any[];
  const niveauColors = [
    "bg-destructive/10 border-destructive/20 text-destructive",
    "bg-secondary/10 border-secondary/20 text-secondary",
    "bg-primary/10 border-primary/20 text-primary",
    "bg-accent/50 border-accent text-accent-foreground",
  ];
  const outilsMethode = (t("methodologiePage.tools.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: outilsIcons[i], ...item,
  }));
  const beneficesClient = t("methodologiePage.benefits.items", { returnObjects: true }) as string[];

  return (
    <Layout>
      <HeroSection
        subtitle={t("methodologiePage.hero.subtitle")}
        title={t("methodologiePage.hero.title")}
        description={t("methodologiePage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="cta" size="lg" asChild>
            <Link to="/diagnostic-flash">
              {t("methodologiePage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/contact">{t("methodologiePage.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      {/* Sans méthode */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("methodologiePage.noMethod.subtitle")}
            title={t("methodologiePage.noMethod.title")}
            description={t("methodologiePage.noMethod.description")}
          />
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {sansMethode.map((item: any, i: number) => (
              <div key={i} className="flex gap-5 p-6 rounded-xl bg-background border border-border">
                <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                  <item.icon className="h-6 w-6 text-destructive" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1 font-sans">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principes */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("methodologiePage.principles.subtitle")}
            title={t("methodologiePage.principles.title")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {principes.map((p: any, i: number) => (
              <div key={i} className="p-6 rounded-xl bg-card border border-border hover:shadow-md transition-shadow text-center">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4 mx-auto">
                  <p.icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans">{p.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 étapes */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("methodologiePage.steps.subtitle")}
            title={t("methodologiePage.steps.title")}
            description={t("methodologiePage.steps.description")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {etapes.map((e: any, i: number) => (
              <div key={i} className="relative p-6 rounded-xl bg-background border border-border">
                <span className="text-4xl font-display text-secondary/20 absolute top-4 right-4">
                  {e.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4">
                  <e.icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans">{e.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{e.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Niveaux de maturité */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("methodologiePage.maturity.subtitle")}
            title={t("methodologiePage.maturity.title")}
            description={t("methodologiePage.maturity.description")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {niveaux.map((n: any, i: number) => (
              <div key={i} className={`p-6 rounded-xl border ${niveauColors[i]} bg-opacity-50`}>
                <div className="flex items-center gap-3 mb-3">
                  <Layers className="h-5 w-5" strokeWidth={1.5} />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {t("methodologiePage.maturity.levelLabel")} {n.niveau}
                  </span>
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans text-foreground">{n.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{n.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA intermédiaire */}
      <CTASection
        title={t("methodologiePage.ctaMid.title")}
        description={t("methodologiePage.ctaMid.description")}
        variant="primary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/diagnostic-flash">
            {t("methodologiePage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
      </CTASection>

      {/* Outils */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("methodologiePage.tools.subtitle")}
            title={t("methodologiePage.tools.title")}
            description={t("methodologiePage.tools.description")}
          />
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {outilsMethode.map((o: any, i: number) => (
              <div key={i} className="flex gap-4 p-5 rounded-xl bg-background border border-border">
                <div className="w-10 h-10 rounded-lg gradient-hero flex items-center justify-center shrink-0">
                  <o.icon className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-1 font-sans">{o.name}</h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">{o.role}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link to="/nos-outils">
                {t("methodologiePage.tools.cta")}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Bénéfices */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("methodologiePage.benefits.subtitle")}
            title={t("methodologiePage.benefits.title")}
          />
          <div className="max-w-2xl mx-auto space-y-4">
            {beneficesClient.map((b, i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-card border border-border">
                <CheckCircle2 className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <p className="text-foreground font-medium">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <CTASection
        title={t("methodologiePage.ctaFinal.title")}
        description={t("methodologiePage.ctaFinal.description")}
        variant="secondary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/diagnostic-flash">
            {t("methodologiePage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("methodologiePage.hero.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
