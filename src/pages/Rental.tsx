import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Truck, Clock, Bell, CheckCircle, Calendar, HardHat, Container } from "lucide-react";
import rentalHeroImage from "@/assets/rental-hero.jpg";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";

const RentalPage = () => {
  const { t } = useTranslation();

  const vehicleItems = t("rental.equipment.items.vehicles.items", { returnObjects: true }) as string[];
  const machineryItems = t("rental.equipment.items.machinery.items", { returnObjects: true }) as string[];
  const equipmentTypes = [...vehicleItems, ...machineryItems];

  const audienceItems = t("rental.audience.items", { returnObjects: true }) as Array<{ title: string; description: string }>;

  const targetAudiences = [
    { icon: HardHat, ...audienceItems[0] },
    { icon: Container, ...audienceItems[1] },
    { icon: Truck, ...audienceItems[2] },
  ];

  const visionFeatures = t("rental.vision.features", { returnObjects: true }) as string[];
  const statusFeatures = t("rental.status.features", { returnObjects: true }) as string[];

  return (
    <Layout>
      <HeroSection
        title={t("rental.hero.title")}
        subtitle={t("rental.hero.subtitle")}
        description={t("rental.hero.description")}
        backgroundImage={rentalHeroImage}
        size="md"
      />

      {/* Status Banner */}
      <section className="py-8 bg-secondary">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-secondary-foreground">
            <Clock className="h-6 w-6" />
            <p className="text-lg font-semibold text-center">
              {t("rental.status.title")} - {t("rental.status.description")}
            </p>
          </div>
        </div>
      </section>

      {/* Vision */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <SectionHeader
                subtitle={t("rental.vision.subtitle")}
                title={t("rental.vision.title")}
                description={t("rental.vision.description")}
                align="left"
              />
              <ul className="space-y-3 mb-6">
                {visionFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-secondary flex-shrink-0" strokeWidth={2} />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-muted rounded-2xl p-8 md:p-12">
              <Truck className="h-10 w-10 text-secondary mb-6" strokeWidth={1.5} />
              <h3 className="font-display text-2xl mb-6">{t("rental.equipment.title")}</h3>
              <ul className="space-y-3">
                {equipmentTypes.map((type, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-secondary flex-shrink-0" strokeWidth={2} />
                    <span>{type}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Target Audiences */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("rental.audience.subtitle")}
            title={t("rental.audience.title")}
          />

          <div className="grid md:grid-cols-3 gap-8">
            {targetAudiences.map((audience, index) => (
              <div key={index} className="bg-card rounded-xl p-8 text-center shadow-card">
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <audience.icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-lg mb-2 font-sans">{audience.title}</h3>
                <p className="text-muted-foreground">{audience.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Features */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("rental.status.subtitle")}
            title={t("rental.status.title")}
            description={t("rental.status.description")}
          />

          <div className="max-w-3xl mx-auto">
            <div className="grid sm:grid-cols-2 gap-4">
              {statusFeatures.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-4 bg-card rounded-lg shadow-sm border border-border"
                >
                  <CheckCircle className="h-5 w-5 text-secondary flex-shrink-0" strokeWidth={2} />
                  <span className="font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection
        title={t("rental.cta.title")}
        description={t("rental.cta.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/contact">
            <Bell className="h-5 w-5 mr-2" />
            {t("rental.notify")}
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("common.contactUs")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
};

export default RentalPage;
