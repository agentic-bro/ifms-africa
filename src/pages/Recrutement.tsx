import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { AfricaNetworkBadge } from "@/components/shared/AfricaNetworkBadge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  AlertTriangle,
  UserX,
  Clock,
  TrendingDown,
  Wrench,
  Cog,
  HardHat,
  Truck,
  ClipboardCheck,
  Settings,
  Target,
  Search,
  FileCheck,
  UserCheck,
  CheckCircle2,
  ShieldCheck,
  Users,
  MapPin,
  Database,
  ExternalLink,
  Car,
  Pickaxe,
} from "lucide-react";

const risqueIcons = [UserX, Clock, TrendingDown, AlertTriangle];
const approcheIcons = [Wrench, ShieldCheck, Database, MapPin];
const profilIcons = [Wrench, Cog, HardHat, Truck, ClipboardCheck, Settings, Car, Pickaxe];
const processusIcons = [Target, Search, FileCheck, UserCheck];

export default function Recrutement() {
  const { t } = useTranslation();

  const risques = (t("recrutementPage.risks.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: risqueIcons[i], ...item,
  }));
  const approche = (t("recrutementPage.approach.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: approcheIcons[i], ...item,
  }));
  const profils = (t("recrutementPage.profiles.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: profilIcons[i], ...item,
  }));
  const processus = (t("recrutementPage.process.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: processusIcons[i], ...item,
  }));
  const livrables = t("recrutementPage.deliverables.items", { returnObjects: true }) as string[];
  const talentStats = t("recrutementPage.talent.stats", { returnObjects: true }) as any[];

  return (
    <Layout>
      {/* HERO */}
      <HeroSection
        subtitle={t("recrutementPage.hero.subtitle")}
        title={t("recrutementPage.hero.title")}
        description={t("recrutementPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="cta" size="lg" asChild>
            <Link to="/contact">
              {t("recrutementPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <a href="#ifms-talent">{t("recrutementPage.hero.ctaSecondary")}</a>
          </Button>
        </div>
      </HeroSection>

      {/* RISQUES */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("recrutementPage.risks.subtitle")}
            title={t("recrutementPage.risks.title")}
            description={t("recrutementPage.risks.description")}
          />
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {risques.map((item: any, i: number) => (
              <div key={i} className="flex gap-5 p-6 rounded-xl bg-background border border-border hover:shadow-md transition-shadow">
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

      {/* APPROCHE */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("recrutementPage.approach.subtitle")}
            title={t("recrutementPage.approach.title")}
            description={t("recrutementPage.approach.description")}
          />
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {approche.map((item: any, i: number) => (
              <div key={i} className="p-6 rounded-xl bg-card border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4">
                  <item.icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROFILS */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("recrutementPage.profiles.subtitle")}
            title={t("recrutementPage.profiles.title")}
            description={t("recrutementPage.profiles.description")}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-6">
            {profils.map((p: any, i: number) => (
              <div key={i} className="flex flex-col items-center text-center p-5 rounded-xl bg-background border border-border hover:shadow-md hover:-translate-y-1 transition-all">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-3">
                  <p.icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-sm font-sans">{p.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESSUS */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("recrutementPage.process.subtitle")}
            title={t("recrutementPage.process.title")}
            description={t("recrutementPage.process.description")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {processus.map((phase: any, i: number) => (
              <div key={i} className="relative p-6 rounded-xl bg-card border border-border">
                <span className="text-4xl font-display text-secondary/20 absolute top-4 right-4">
                  {phase.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4">
                  <phase.icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans">{phase.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{phase.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* IFMS TALENT */}
      <section id="ifms-talent" className="section-padding gradient-hero text-primary-foreground">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <p className="text-secondary font-semibold text-sm uppercase tracking-wider mb-3">
              {t("recrutementPage.talent.subtitle")}
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl mb-4">
              IFMS TALENT
            </h2>
            <div className="h-1 w-16 bg-secondary/70 rounded-full mb-6 mx-auto" />
            <p className="text-lg text-primary-foreground/90 leading-relaxed">
              {t("recrutementPage.talent.description")}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mb-10">
            {talentStats.map((stat: any, i: number) => (
              <div key={i} className="text-center">
                <p className="text-3xl md:text-4xl font-display text-secondary mb-1">{stat.value}</p>
                <p className="text-sm text-primary-foreground/80">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-6">
            <AfricaNetworkBadge variant="minimal" />
            <Button variant="cta" size="lg" asChild>
              <a href="https://talent.ifleet-support.com" target="_blank" rel="noopener noreferrer">
                {t("recrutementPage.talent.cta")}
                <ExternalLink className="h-4 w-4 ml-2" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* LIVRABLES */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("recrutementPage.deliverables.subtitle")}
            title={t("recrutementPage.deliverables.title")}
            description={t("recrutementPage.deliverables.description")}
          />
          <div className="max-w-2xl mx-auto">
            <div className="space-y-4">
              {livrables.map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-background border border-border">
                  <CheckCircle2 className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                  <p className="text-foreground font-medium">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PONT DISCRET VERS FORMATION */}
      <section className="py-10 bg-background border-y border-border/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-sm text-muted-foreground mb-3">
              {t("recrutementPage.crossSellFormation.text")}
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link to="/formation">
                {t("recrutementPage.crossSellFormation.cta")}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <CTASection
        title={t("recrutementPage.cta.title")}
        description={t("recrutementPage.cta.description")}
        variant="secondary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/contact">
            {t("recrutementPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/diagnostic-flash">{t("recrutementPage.cta.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
