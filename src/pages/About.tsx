import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  MapPin,
  Wrench,
  BarChart3,
  Eye,
  FileCheck,
  Target,
  Shield,
  Layers,
  TrendingUp,
  Lightbulb,
  ClipboardCheck,
  RefreshCw,
} from "lucide-react";

const mvaIcons = [Target, Eye, TrendingUp];
const singulariteIcons = [MapPin, Wrench, Layers, BarChart3, Shield];
const triptyqueIcons = [MapPin, FileCheck, ClipboardCheck];

export default function About() {
  const { t } = useTranslation();

  const problemeFondateur = t("aboutPage.whyExists.items", { returnObjects: true }) as string[];
  const missionVisionAmbition = (t("aboutPage.mva.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: mvaIcons[i], ...item,
  }));
  const singularites = (t("aboutPage.singularity.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: singulariteIcons[i], ...item,
  }));
  const triptyque = (t("aboutPage.triptych.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: triptyqueIcons[i], ...item,
  }));
  const secteurs = t("aboutPage.sectors.tags", { returnObjects: true }) as string[];
  const stats = t("aboutPage.stats.items", { returnObjects: true }) as any[];

  return (
    <Layout>
      <HeroSection
        subtitle={t("aboutPage.hero.subtitle")}
        title={t("aboutPage.hero.title")}
        description={t("aboutPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="cta" size="lg" asChild>
            <Link to="/diagnostic-flash">
              {t("aboutPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/contact">{t("aboutPage.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      {/* Qui est IFMS */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-secondary font-semibold text-sm uppercase tracking-wider mb-3">
              {t("aboutPage.whoWeAre.subtitle")}
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-foreground mb-6">
              {t("aboutPage.whoWeAre.title")}
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-4">
              {t("aboutPage.whoWeAre.paragraph1")}
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {t("aboutPage.whoWeAre.paragraph2")}
            </p>
          </div>
        </div>
      </section>

      {/* Pourquoi IFMS existe */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("aboutPage.whyExists.subtitle")}
            title={t("aboutPage.whyExists.title")}
            description={t("aboutPage.whyExists.description")}
          />
          <div className="max-w-2xl mx-auto space-y-3">
            {problemeFondateur.map((p, i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-card border border-border">
                <Lightbulb className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <p className="text-foreground text-sm font-medium">{p}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-muted-foreground mt-8 max-w-2xl mx-auto">
            {t("aboutPage.whyExists.conclusion")}
          </p>
        </div>
      </section>

      {/* Mission / Vision / Ambition */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-3 gap-6">
            {missionVisionAmbition.map((item: any, i: number) => (
              <div key={i} className="p-8 rounded-xl bg-background border border-border text-center">
                <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center mb-4 mx-auto">
                  <item.icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                </div>
                <span className="text-secondary font-semibold text-sm uppercase tracking-wider">
                  {item.label}
                </span>
                <p className="text-foreground leading-relaxed mt-3">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ce qui différencie IFMS */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("aboutPage.singularity.subtitle")}
            title={t("aboutPage.singularity.title")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {singularites.map((item: any, i: number) => (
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

      {/* Univers d'intervention */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("aboutPage.sectors.subtitle")}
            title={t("aboutPage.sectors.title")}
            description={t("aboutPage.sectors.description")}
          />
          <div className="flex flex-wrap justify-center gap-4">
            {secteurs.map((s, i) => (
              <span key={i} className="px-5 py-3 rounded-full bg-background border border-border text-foreground font-medium text-sm">
                {s}
              </span>
            ))}
          </div>
          <div className="text-center mt-6">
            <Button variant="outline" asChild>
              <Link to="/secteurs">
                {t("aboutPage.sectors.cta")}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Triptyque */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("aboutPage.triptych.subtitle")}
            title={t("aboutPage.triptych.title")}
            description={t("aboutPage.triptych.description")}
          />
          <div className="grid md:grid-cols-3 gap-6">
            {triptyque.map((item: any, i: number) => (
              <div key={i} className="p-6 rounded-xl bg-card border border-border">
                <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mb-4">
                  <item.icon className="h-6 w-6 text-primary-foreground" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-xl mb-2 font-sans">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{item.description}</p>
                <ul className="space-y-2">
                  {(item.items as string[]).map((it: string, j: number) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-foreground">
                      <RefreshCw className="h-3 w-3 text-secondary shrink-0" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <div className="flex flex-wrap justify-center gap-4">
              <Button variant="outline" asChild>
                <Link to="/methodologie">
                  {t("aboutPage.triptych.ctaMethodology")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/nos-outils">
                  {t("aboutPage.triptych.ctaTools")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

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

      {/* CTA final */}
      <CTASection
        title={t("aboutPage.cta.title")}
        description={t("aboutPage.cta.description")}
        variant="secondary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/diagnostic-flash">
            {t("aboutPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("aboutPage.hero.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
