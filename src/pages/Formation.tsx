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
  Wrench,
  Settings,
  Users,
  BarChart3,
  Shield,
  BookOpen,
  Monitor,
  GraduationCap,
  Target,
  CheckCircle2,
  TrendingUp,
  Truck,
  HardHat,
  ClipboardList,
  Cog,
  UserCheck,
  Laptop,
  Building,
  Droplets,
  Car,
  Pickaxe,
} from "lucide-react";

const problemIcons = [AlertTriangle, Users, Settings, BarChart3];
const domaineIcons = [Wrench, Cog, Truck, Shield, BarChart3, ClipboardList, Car, Pickaxe];
const formatIcons = [HardHat, Laptop, Monitor];
const publicIcons = [Wrench, UserCheck, Truck, Building, Car, Pickaxe];
const whyIcons = [Target, GraduationCap, TrendingUp, BookOpen];
const academyIcons = [Monitor, GraduationCap, BookOpen];

export default function Formation() {
  const { t } = useTranslation();

  const problemes = (t("formationPage.problems.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: problemIcons[i], ...item,
  }));
  const domaines = (t("formationPage.domains.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: domaineIcons[i], ...item,
  }));
  const formats = (t("formationPage.formats.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: formatIcons[i], ...item,
  }));
  const publics = (t("formationPage.audiences.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: publicIcons[i], ...item,
  }));
  const resultats = t("formationPage.results.items", { returnObjects: true }) as string[];
  const whyIfms = (t("formationPage.whyIfms.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: whyIcons[i], ...item,
  }));
  const academyFeatures = (t("formationPage.academy.features", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: academyIcons[i], ...item,
  }));

  return (
    <Layout>
      <HeroSection
        subtitle={t("formationPage.hero.subtitle")}
        title={t("formationPage.hero.title")}
        description={t("formationPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="cta" size="lg" asChild>
            <Link to="/contact">
              {t("formationPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/diagnostic-flash">
              {t("formationPage.hero.ctaSecondary")}
            </Link>
          </Button>
        </div>
      </HeroSection>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("formationPage.problems.subtitle")}
            title={t("formationPage.problems.title")}
            description={t("formationPage.problems.description")}
          />
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {problemes.map((item, index) => (
              <div key={index} className="flex gap-4 p-6 rounded-xl bg-background border border-border hover:border-secondary/30 transition-colors">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("formationPage.domains.subtitle")}
            title={t("formationPage.domains.title")}
            description={t("formationPage.domains.description")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {domaines.map((item, index) => (
              <div key={index} className="p-6 rounded-xl border border-border bg-card hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("formationPage.formats.subtitle")}
            title={t("formationPage.formats.title")}
            description={t("formationPage.formats.description")}
          />
          <div className="grid md:grid-cols-3 gap-6">
            {formats.map((item, index) => (
              <div key={index} className="p-6 rounded-xl bg-background border border-border text-center">
                <div className="w-14 h-14 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="h-7 w-7 text-secondary" />
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-semibold uppercase tracking-wider mb-3">
                  {item.badge}
                </span>
                <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("formationPage.audiences.subtitle")}
            title={t("formationPage.audiences.title")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {publics.map((item, index) => (
              <div key={index} className="p-6 rounded-xl border border-border bg-card text-center">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-sm">{item.title}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("formationPage.results.subtitle")}
            title={t("formationPage.results.title")}
            description={t("formationPage.results.description")}
          />
          <div className="max-w-3xl mx-auto grid gap-4">
            {resultats.map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-4 rounded-lg bg-background border border-border">
                <CheckCircle2 className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                <p className="text-foreground font-medium">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("formationPage.whyIfms.subtitle")}
            title={t("formationPage.whyIfms.title")}
          />
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {whyIfms.map((item, index) => (
              <div key={index} className="flex gap-4 p-6 rounded-xl bg-card border border-border">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-secondary" />
              </div>
              <h2 className="font-display text-3xl">{t("formationPage.academy.title")}</h2>
            </div>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              {t("formationPage.academy.description")}
            </p>
            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              {academyFeatures.map((item, index) => (
                <div key={index} className="p-5 rounded-xl bg-background border border-border text-center">
                  <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center mx-auto mb-3">
                    <item.icon className="h-5 w-5 text-secondary" />
                  </div>
                  <h4 className="font-semibold text-sm mb-1">{item.title}</h4>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              <Button variant="cta" size="lg" asChild>
                <a href="https://skills-academy.ifleet-support.com" target="_blank" rel="noopener noreferrer">
                  {t("formationPage.academy.cta")}
                  <ArrowRight className="h-5 w-5 ml-2" />
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/contact">
                  {t("formationPage.academy.ctaSecondary")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Contamination Anchor — certified track */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-4xl mx-auto bg-card rounded-2xl border border-secondary/20 shadow-card p-8 md:p-10">
            <div className="flex items-start gap-4 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Droplets className="h-6 w-6 text-secondary" strokeWidth={1.5} />
              </div>
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
                  {t("contaminationAnchors.formation.subtitle")}
                </span>
                <h3 className="font-display text-2xl md:text-3xl text-foreground">
                  {t("contaminationAnchors.formation.title")}
                </h3>
              </div>
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              {t("contaminationAnchors.formation.description")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="cta" asChild>
                <Link to="/audit-contamination#analyses">
                  {t("contaminationAnchors.formation.ctaPrimary")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <a href="https://skills-academy.ifleet-support.com" target="_blank" rel="noopener noreferrer">
                  {t("contaminationAnchors.formation.ctaSecondary")}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title={t("formationPage.cta.title")}
        description={t("formationPage.cta.description")}
        variant="primary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/contact">
            {t("formationPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <a href="https://skills-academy.ifleet-support.com" target="_blank" rel="noopener noreferrer">
            {t("formationPage.cta.ctaSecondary")}
          </a>
        </Button>
      </CTASection>
    </Layout>
  );
}
