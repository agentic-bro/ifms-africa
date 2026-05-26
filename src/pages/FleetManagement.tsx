import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import fleetHeroImage from "@/assets/fleet-management-hero.jpg";
import dashboardMockup from "@/assets/dashboard-mockup.jpg";

import { 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle,
  BarChart3,
  Truck,
  Package,
  Wrench,
  Settings,
  Zap,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { PlatformCard } from "@/components/shared/PlatformCard";
import { Button } from "@/components/ui/button";

const blockIcons = [Truck, Package, Zap, Wrench, BarChart3, Settings];

const FleetManagementPage = () => {
  const { t } = useTranslation();

  const problems = t("fleetManagement.problems.items", { returnObjects: true }) as string[];
  const blocks = t("fleetManagement.blocks.items", { returnObjects: true }) as Array<{ title: string; description: string }>;
  
  const audienceItems = t("fleetManagement.audience.items", { returnObjects: true }) as Array<{ title: string; description: string }>;
  const validationItems = t("fleetManagement.validation.items", { returnObjects: true }) as Array<{ title: string; description: string; objective: string }>;

  return (
    <Layout>
      <HeroSection
        title={t("fleetManagement.hero.title")}
        subtitle={t("fleetManagement.hero.subtitle")}
        description={t("fleetManagement.hero.description")}
        backgroundImage={fleetHeroImage}
        size="md"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="hero" size="lg" asChild>
            <Link to="/request-demo?tool=fleet-maintainer">
              {t("fleetManagement.discoverFMP")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/accompagnement">
              {t("fleetManagement.seeAccompagnement")}
            </Link>
          </Button>
        </div>
      </HeroSection>

      {/* 5 Problems Section */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("fleetManagement.problems.subtitle")}
            title={t("fleetManagement.problems.title")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {problems.map((problem, index) => (
              <div key={index} className="flex items-start gap-3 bg-card rounded-lg p-5 shadow-sm border-l-4 border-destructive/40 opacity-0 animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" strokeWidth={2} />
                <span className="text-sm text-foreground">{problem}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Functional Blocks */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("fleetManagement.blocks.subtitle")}
            title={t("fleetManagement.blocks.title")}
            description={t("fleetManagement.blocks.description")}
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blocks.map((block, index) => {
              const Icon = blockIcons[index] || Settings;
              return (
                <div key={index} className="bg-card rounded-xl p-6 shadow-card hover:shadow-lg transition-all duration-300 border-l-4 border-secondary/30 hover:border-secondary opacity-0 animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-secondary" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 font-sans">{block.title}</h3>
                  <p className="text-sm text-muted-foreground">{block.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Validation Blocks */}
      <section className="section-padding bg-secondary/5">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("fleetManagement.validation.subtitle")}
            title={t("fleetManagement.validation.title")}
            description={t("fleetManagement.validation.description")}
          />
          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4 max-w-6xl mx-auto">
            {validationItems.map((item, index) => (
              <div key={index} className="bg-card rounded-xl p-5 shadow-sm text-center opacity-0 animate-slide-up" style={{ animationDelay: `${index * 0.08}s` }}>
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="h-5 w-5 text-secondary" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sm mb-1 font-sans">{item.title}</h4>
                <p className="text-xs text-muted-foreground mb-2">{item.description}</p>
                <span className="text-xs font-medium text-secondary">{item.objective}</span>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Target Audience */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <SectionHeader
                subtitle={t("fleetManagement.audience.subtitle")}
                title={t("fleetManagement.audience.title")}
                align="left"
              />
              <ul className="space-y-4">
                {audienceItems.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                    <div>
                      <span className="font-semibold text-foreground">{item.title}</span>
                      <span className="text-muted-foreground"> — {item.description}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative rounded-2xl overflow-hidden">
              <img 
                src={dashboardMockup} 
                alt="Fleet Maintainer Pro Dashboard" 
                className="w-full h-auto rounded-2xl shadow-xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent rounded-2xl" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-primary-foreground">
                <h3 className="font-display text-2xl mb-2">{t("fleetManagement.platform.title")}</h3>
                <p className="text-primary-foreground/90 text-sm mb-4">
                  {t("fleetManagement.platform.description")}
                </p>
                <Button variant="hero" asChild>
                  <Link to="/request-demo?tool=fleet-maintainer">
                    {t("fleetManagement.discoverFMP")}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Note : tarification et témoignages en cours de validation — section masquée temporairement */}

      {/* Platform Card + Benefits */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto">
            <PlatformCard
              title={t("fleetManagement.platform.cardTitle")}
              description={t("fleetManagement.platform.cardDescription")}
              features={t("fleetManagement.platform.features", { returnObjects: true }) as string[]}
              href="/request-demo?tool=fleet-maintainer"
              status="active"
              ctaText={t("fleetManagement.discoverFMP")}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection
        title={t("fleetManagement.cta.title")}
        description={t("fleetManagement.cta.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/request-demo?tool=fleet-maintainer">
            {t("fleetManagement.discoverFMP")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/accompagnement">
            {t("fleetManagement.seeAccompagnement")}
          </Link>
        </Button>
      </CTASection>
    </Layout>
  );
};

export default FleetManagementPage;
