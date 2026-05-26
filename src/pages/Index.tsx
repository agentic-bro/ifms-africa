import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  AlertTriangle,
  EyeOff,
  Users,
  WrenchIcon,
  ClipboardCheck,
  Search,
  Cog,
  GraduationCap,
  UserCheck,
  Droplets,
  CheckCircle2,
  Factory,
  HardHat,
  Truck,
  Pickaxe,
  Monitor,
  BarChart3,
  BookOpen,
  UserSearch,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-fleet.jpg";

const painIcons = [AlertTriangle, EyeOff, Users, WrenchIcon];
const offerIcons = [Search, ClipboardCheck, Droplets, Cog, GraduationCap, UserCheck];
const sectorIcons = [Pickaxe, HardHat, Truck, Factory];
const toolIcons = [BarChart3, Monitor, UserSearch, BookOpen];

const Index = () => {
  const { t } = useTranslation();

  const painPoints = t("homeNew.painPoints.items", { returnObjects: true }) as Array<{ title: string; description: string }>;
  const offers = t("homeNew.offers.items", { returnObjects: true }) as Array<{ title: string; description: string; href: string }>;
  const steps = t("homeNew.process.steps", { returnObjects: true }) as Array<{ step: string; title: string; description: string }>;
  const sectors = t("homeNew.sectors.items", { returnObjects: true }) as Array<{ name: string; description: string }>;
  const tools = t("homeNew.tools.items", { returnObjects: true }) as Array<{ name: string; role: string }>;
  const credPoints = t("homeNew.credibility.points", { returnObjects: true }) as string[];
  const stats = t("homeNew.credibility.stats", { returnObjects: true }) as Array<{ value: string; label: string }>;

  return (
    <Layout>
      {/* 1 — Hero : problème / promesse / CTA */}
      <HeroSection
        title={t("homeNew.hero.title")}
        subtitle={t("homeNew.hero.subtitle")}
        description={t("homeNew.hero.description")}
        backgroundImage={heroImage}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="hero" size="lg" asChild>
            <Link to="/diagnostic-flash">
              {t("homeNew.requestDiagnostic")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/diagnostic-flash">{t("homeNew.discoverOffers")}</Link>
          </Button>
        </div>
      </HeroSection>

      {/* 2 — Problèmes clients */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("homeNew.painPoints.subtitle")}
            title={t("homeNew.painPoints.title")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {painPoints.map((item, i) => {
              const Icon = painIcons[i];
              return (
                <div
                  key={i}
                  className="bg-background rounded-xl p-6 shadow-card border-t-4 border-destructive/40 animate-slide-up"
                  style={{ animationDelay: `${i * 0.08}s` }}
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

      {/* 3 — 5 Offres phares */}
      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("homeNew.offers.subtitle")}
            title={t("homeNew.offers.title")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {offers.map((offer, i) => {
              const Icon = offerIcons[i];
              const isFeatured = i === 0;
              return (
                <Link
                  key={i}
                  to={offer.href}
                  className={`group block rounded-xl p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                    isFeatured
                      ? "gradient-hero text-primary-foreground sm:col-span-2 lg:col-span-1"
                      : "bg-card shadow-card border border-border"
                  }`}
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <div className={`w-12 h-12 mb-5 rounded-lg flex items-center justify-center ${
                    isFeatured ? "bg-secondary/20" : "bg-secondary/10"
                  }`}>
                    <Icon className="h-5 w-5 text-secondary" strokeWidth={1.75} />
                  </div>
                  <h3 className={`font-semibold text-lg mb-2 ${isFeatured ? "" : "text-foreground"}`}>
                    {offer.title}
                  </h3>
                  <p className={`text-sm leading-relaxed mb-4 ${
                    isFeatured ? "text-primary-foreground/80" : "text-muted-foreground"
                  }`}>
                    {offer.description}
                  </p>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-secondary transition-all group-hover:gap-3">
                    En savoir plus <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 — Démarche progressive */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("homeNew.process.subtitle")}
            title={t("homeNew.process.title")}
          />
          <div className="flex flex-col md:flex-row items-stretch gap-0 mb-10">
            {steps.map((step, i) => (
              <div key={i} className="flex-1 relative flex flex-col items-center text-center p-6">
                <div className="w-12 h-12 rounded-full gradient-hero text-primary-foreground flex items-center justify-center font-display text-xl mb-4 relative z-10">
                  {step.step}
                </div>
                <h3 className="font-semibold text-foreground mb-1">{step.title}</h3>
                <p className="text-xs text-muted-foreground">{step.description}</p>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-secondary/30" />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <Button variant="cta" size="lg" asChild>
              <Link to="/diagnostic-flash">
                {t("homeNew.requestDiagnostic")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 5 — Secteurs */}
      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("homeNew.sectors.subtitle")}
            title={t("homeNew.sectors.title")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {sectors.map((sector, i) => {
              const Icon = sectorIcons[i];
              return (
                <div key={i} className="bg-card rounded-xl p-6 shadow-card text-center animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-secondary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-secondary" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{sector.name}</h3>
                  <p className="text-xs text-muted-foreground">{sector.description}</p>
                </div>
              );
            })}
          </div>
          <div className="text-center">
            <Button variant="cta" size="lg" asChild>
              <Link to="/secteurs">
                {t("homeNew.sectors.cta")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 6 — Outils propriétaires */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("homeNew.tools.subtitle")}
            title={t("homeNew.tools.title")}
            description={t("homeNew.tools.description")}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {tools.map((tool, i) => {
              const Icon = toolIcons[i];
              return (
                <div key={i} className="bg-muted/40 rounded-xl p-6 text-center border border-border">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-lg gradient-hero flex items-center justify-center">
                    <Icon className="h-5 w-5 text-secondary" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-foreground text-sm mb-1">{tool.name}</h3>
                  <p className="text-xs text-muted-foreground">{tool.role}</p>
                </div>
              );
            })}
          </div>
          <div className="text-center">
            <Button variant="outline" size="lg" asChild>
              <Link to="/nos-outils">
                {t("homeNew.tools.cta")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 7 — Crédibilité */}
      <section className="section-padding gradient-hero text-primary-foreground">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("homeNew.credibility.subtitle")}
            title={t("homeNew.credibility.title")}
            variant="dark"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <p className="font-display text-5xl text-secondary mb-2">{stat.value}</p>
                <p className="text-sm text-primary-foreground/90">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="max-w-2xl mx-auto">
            <ul className="space-y-3">
              {credPoints.map((point, i) => (
                <li key={i} className="flex items-center gap-3 text-primary-foreground/90">
                  <CheckCircle2 className="h-5 w-5 text-secondary flex-shrink-0" />
                  <span className="text-sm">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 8 — CTA Final */}
      <CTASection
        title={t("homeNew.finalCta.title")}
        description={t("homeNew.finalCta.description")}
        variant="secondary"
      >
        <Button variant="hero" size="lg" asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Link to="/diagnostic-flash">
            {t("homeNew.requestDiagnostic")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild className="border-primary-foreground/30 text-primary-foreground">
          <Link to="/contact">{t("homeNew.finalCta.contactCta")}</Link>
        </Button>
        <div className="w-full text-center mt-4">
          <Link
            to="/audit-contamination"
            className="text-sm text-primary-foreground/80 hover:text-primary-foreground underline underline-offset-4 inline-flex items-center gap-1"
          >
            {t("homeNew.finalCta.contaminationLink")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CTASection>
    </Layout>
  );
};

export default Index;
