import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Package, CheckCircle, Shield, Clock, Truck, Search, BarChart3 } from "lucide-react";
import sparePartsHeroImage from "@/assets/spare-parts-hero.jpg";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { PlatformCard } from "@/components/shared/PlatformCard";
import { Button } from "@/components/ui/button";

const SparePartsPage = () => {
  const { t } = useTranslation();

  const supplyLogic = [
    {
      icon: Search,
      title: t("spareParts.supply.items.sourcing.title"),
      description: t("spareParts.supply.items.sourcing.description"),
    },
    {
      icon: Shield,
      title: t("spareParts.supply.items.quality.title"),
      description: t("spareParts.supply.items.quality.description"),
    },
    {
      icon: Truck,
      title: t("spareParts.supply.items.logistics.title"),
      description: t("spareParts.supply.items.logistics.description"),
    },
    {
      icon: BarChart3,
      title: t("spareParts.supply.items.stock.title"),
      description: t("spareParts.supply.items.stock.description"),
    },
  ];

  const qualities = t("spareParts.quality.items", { returnObjects: true }) as string[];
  const categories = t("spareParts.categories.items", { returnObjects: true }) as string[];

  return (
    <Layout>
      <HeroSection
        title={t("spareParts.hero.title")}
        subtitle={t("spareParts.hero.subtitle")}
        description={t("spareParts.hero.description")}
        backgroundImage={sparePartsHeroImage}
        size="md"
      />

      {/* Supply Logic */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("spareParts.supply.subtitle")}
            title={t("spareParts.supply.title")}
            description={t("spareParts.supply.description")}
          />

          <div className="grid md:grid-cols-4 gap-6">
            {supplyLogic.map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <item.icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality & Categories */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <SectionHeader
                subtitle={t("spareParts.quality.subtitle")}
                title={t("spareParts.quality.title")}
                align="left"
              />
              <ul className="space-y-3">
                {qualities.map((quality, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                    <span>{quality}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <SectionHeader
                subtitle={t("spareParts.categories.subtitle")}
                title={t("spareParts.categories.title")}
                align="left"
              />
              <div className="grid grid-cols-2 gap-3">
                {categories.map((category, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-3 bg-card rounded-lg shadow-sm"
                  >
                    <Package className="h-4 w-4 text-secondary flex-shrink-0" strokeWidth={2} />
                    <span className="text-sm font-medium">{category}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("spareParts.platform.subtitle")}
            title={t("spareParts.platform.title")}
            description={t("spareParts.platform.description")}
          />

          <div className="max-w-lg mx-auto">
            <PlatformCard
              title={t("spareParts.platform.cardTitle")}
              description={t("spareParts.platform.cardDescription")}
              features={t("spareParts.platform.features", { returnObjects: true }) as string[]}
              status="in-development"
              ctaText={t("spareParts.platform.comingSoon")}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection
        title={t("spareParts.cta.title")}
        description={t("spareParts.cta.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/contact">
            {t("spareParts.requestQuote")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
      </CTASection>
    </Layout>
  );
};

export default SparePartsPage;
