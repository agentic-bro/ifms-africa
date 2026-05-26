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
  FileText,
  ClipboardList,
  Target,
  CheckCircle2,
  TrendingUp,
  Shield,
  Compass,
  Layers,
  Rocket,
  HandshakeIcon,
} from "lucide-react";

const blocageIcons = [AlertTriangle, Users, Settings, BarChart3];
const chantierIcons = [Wrench, ClipboardList, BarChart3, FileText, Users, Settings];
const phaseIcons = [Compass, Layers, Rocket, Target];
const whyIcons = [Shield, HandshakeIcon, TrendingUp, Target];

export default function Accompagnement() {
  const { t } = useTranslation();

  const blocages = (t("accompagnementPage.blocages.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: blocageIcons[i], ...item,
  }));
  const chantiers = (t("accompagnementPage.chantiers.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: chantierIcons[i], ...item,
  }));
  const phases = (t("accompagnementPage.phases.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: phaseIcons[i], step: String(i + 1).padStart(2, "0"), ...item,
  }));
  const resultats = t("accompagnementPage.results.items", { returnObjects: true }) as string[];
  const whyIfms = (t("accompagnementPage.whyIfms.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: whyIcons[i], ...item,
  }));

  return (
    <Layout>
      <HeroSection
        subtitle={t("accompagnementPage.hero.subtitle")}
        title={t("accompagnementPage.hero.title")}
        description={t("accompagnementPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="cta" size="lg" asChild>
            <Link to="/contact">
              {t("accompagnementPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/diagnostic-flash">
              {t("accompagnementPage.hero.ctaSecondary")}
            </Link>
          </Button>
        </div>
      </HeroSection>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("accompagnementPage.blocages.subtitle")}
            title={t("accompagnementPage.blocages.title")}
            description={t("accompagnementPage.blocages.description")}
          />
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {blocages.map((item, index) => (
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
            subtitle={t("accompagnementPage.chantiers.subtitle")}
            title={t("accompagnementPage.chantiers.title")}
            description={t("accompagnementPage.chantiers.description")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {chantiers.map((item, index) => (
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
            subtitle={t("accompagnementPage.phases.subtitle")}
            title={t("accompagnementPage.phases.title")}
            description={t("accompagnementPage.phases.description")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {phases.map((phase, index) => (
              <div key={index} className="relative">
                <div className="p-6 rounded-xl bg-background border border-border h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl font-display text-secondary">{phase.step}</span>
                    <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <phase.icon className="h-5 w-5 text-secondary" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{phase.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{phase.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("accompagnementPage.results.subtitle")}
            title={t("accompagnementPage.results.title")}
            description={t("accompagnementPage.results.description")}
          />
          <div className="max-w-3xl mx-auto">
            <div className="grid gap-4">
              {resultats.map((item, index) => (
                <div key={index} className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border">
                  <CheckCircle2 className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <p className="text-foreground font-medium">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("accompagnementPage.whyIfms.subtitle")}
            title={t("accompagnementPage.whyIfms.title")}
          />
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {whyIfms.map((item, index) => (
              <div key={index} className="flex gap-4 p-6 rounded-xl bg-background border border-border">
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

      <CTASection
        title={t("accompagnementPage.cta.title")}
        description={t("accompagnementPage.cta.description")}
        variant="primary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/contact">
            {t("accompagnementPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/audit-complet">
            {t("accompagnementPage.cta.ctaSecondary")}
          </Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
