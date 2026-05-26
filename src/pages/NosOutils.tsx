import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  ClipboardCheck,
  BarChart3,
  Users,
  GraduationCap,
  Lightbulb,
  Shield,
  TrendingUp,
  FileCheck,
  Layers,
  Target,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  PlayCircle,
} from "lucide-react";

const outilIcons = [ClipboardCheck, BarChart3, Users, GraduationCap];
const avantageIcons = [Layers, TrendingUp, FileCheck, Shield];
const whyDiffIcons = [Lightbulb, Target, RefreshCw];

export default function NosOutils() {
  const { t } = useTranslation();

  const outils = (t("nosOutilsPage.tools", { returnObjects: true }) as any[]).map((o: any, i: number) => ({
    icon: outilIcons[i], ...o,
  }));
  const avantagesClient = (t("nosOutilsPage.clientBenefits.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: avantageIcons[i], ...item,
  }));
  const whyDifferent = (t("nosOutilsPage.whyDifferent.items", { returnObjects: true }) as any[]).map((item: any, i: number) => ({
    icon: whyDiffIcons[i], ...item,
  }));

  return (
    <Layout>
      <HeroSection
        subtitle={t("nosOutilsPage.hero.subtitle")}
        title={t("nosOutilsPage.hero.title")}
        description={t("nosOutilsPage.hero.description")}
        size="lg"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="cta" size="lg" asChild>
            <Link to="/diagnostic-flash">
              {t("nosOutilsPage.hero.cta")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/contact">{t("nosOutilsPage.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      {/* Pourquoi des outils propriétaires */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("nosOutilsPage.whyProprietary.subtitle")}
            title={t("nosOutilsPage.whyProprietary.title")}
            description={t("nosOutilsPage.whyProprietary.description")}
          />
        </div>
      </section>

      {/* 4 blocs outils */}
      {outils.map((outil: any, i: number) => (
        <section key={i} className={`section-padding ${i % 2 === 0 ? "bg-background" : "bg-card"}`}>
          <div className="container-wide mx-auto px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-14 h-14 rounded-xl gradient-hero flex items-center justify-center">
                  <outil.icon className="h-7 w-7 text-primary-foreground" strokeWidth={1.5} />
                </div>
                <div>
                  <h2 className="font-display text-3xl md:text-4xl">{outil.name}</h2>
                  <p className="text-secondary font-semibold text-sm">{outil.tagline}</p>
                </div>
              </div>

              <p className="text-lg text-muted-foreground leading-relaxed mt-4 mb-8">
                {outil.description}
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-secondary/5 border border-secondary/20 rounded-xl p-6">
                  <h3 className="font-sans font-semibold text-lg mb-4">{t("nosOutilsPage.benefitsLabel")}</h3>
                  <ul className="space-y-3">
                    {(outil.benefices as string[]).map((b: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-secondary shrink-0 mt-0.5" strokeWidth={2} />
                        <span className="text-foreground">{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-primary/5 border border-primary/10 rounded-xl p-6">
                  <h3 className="font-sans font-semibold text-lg mb-4">{t("nosOutilsPage.servingLabel")}</h3>
                  <div className="space-y-3">
                    {(outil.offres as any[]).map((offre: any, idx: number) => (
                      <Link
                        key={idx}
                        to={offre.href}
                        className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border hover:border-secondary/40 hover:shadow-sm transition-all group"
                      >
                        <span className="text-sm font-medium text-foreground group-hover:text-secondary transition-colors">
                          {offre.label}
                        </span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    ))}
                  </div>
                  {outil.cta?.type === "platform" && (
                    <Button variant="cta" size="sm" className="mt-5 w-full" asChild>
                      <a href={outil.cta.href} target="_blank" rel="noopener noreferrer">
                        {t("nosOutilsPage.viewPlatform")}
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </a>
                    </Button>
                  )}
                  {outil.cta?.type === "demo" && (
                    <Button variant="cta" size="sm" className="mt-5 w-full" asChild>
                      <Link to={outil.cta.href}>
                        {t("nosOutilsPage.requestDemo")}
                        <PlayCircle className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  )}
                  {outil.link && (
                    <Link
                      to={outil.link}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-secondary mt-4 hover:gap-3 transition-all"
                    >
                      {t("nosOutilsPage.discoverPlatform")}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* CTA intermédiaire */}
      <CTASection
        title={t("nosOutilsPage.ctaMid.title")}
        description={t("nosOutilsPage.ctaMid.description")}
        variant="primary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/diagnostic-flash">
            {t("nosOutilsPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
      </CTASection>

      {/* Bénéfices client */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("nosOutilsPage.clientBenefits.subtitle")}
            title={t("nosOutilsPage.clientBenefits.title")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {avantagesClient.map((item: any, i: number) => (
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

      {/* Pourquoi IFMS est différent */}
      <section className="section-padding bg-background">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("nosOutilsPage.whyDifferent.subtitle")}
            title={t("nosOutilsPage.whyDifferent.title")}
          />
          <div className="grid md:grid-cols-3 gap-6">
            {whyDifferent.map((item: any, i: number) => (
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

      {/* CTA final */}
      <CTASection
        title={t("nosOutilsPage.ctaFinal.title")}
        description={t("nosOutilsPage.ctaFinal.description")}
        variant="secondary"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/diagnostic-flash">
            {t("nosOutilsPage.hero.cta")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("nosOutilsPage.hero.ctaSecondary")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
