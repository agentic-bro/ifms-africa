import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Zap, HardHat, Truck, ShieldCheck, CheckCircle, AlertTriangle, Lightbulb } from "lucide-react";
import sectorIndustry from "@/assets/sector-industry.jpg";
import sectorConstruction from "@/assets/sector-construction.jpg";
import sectorTransport from "@/assets/sector-transport.jpg";
import sectorNgo from "@/assets/sector-ngo.jpg";
import heroSliderIndustry from "@/assets/hero-slider-industry.jpg";
import heroSliderConstruction from "@/assets/hero-slider-construction.jpg";
import heroSliderTransport from "@/assets/hero-slider-transport.jpg";
import heroSliderNgo from "@/assets/hero-slider-ngo.jpg";
import { Layout } from "@/components/layout/Layout";
import { HeroSlider } from "@/components/shared/HeroSlider";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";

// Icônes métier par domaine - style line professionnel
const sectorIcons = {
  industry: Zap,
  construction: HardHat,
  transport: Truck,
  ngo: ShieldCheck,
};

const sectorImages = {
  industry: sectorIndustry,
  construction: sectorConstruction,
  transport: sectorTransport,
  ngo: sectorNgo,
};

const sectorColors = {
  industry: "from-blue-600 to-blue-800",
  construction: "from-orange-500 to-orange-700",
  transport: "from-green-600 to-green-800",
  ngo: "from-red-500 to-red-700",
};

const DomainesPage = () => {
  const { t } = useTranslation();

  const sectorKeys = ["industry", "construction", "transport", "ngo"] as const;

  const sectors = sectorKeys.map((key) => ({
    key,
    icon: sectorIcons[key],
    image: sectorImages[key],
    title: t(`sectors.items.${key}.title`),
    description: t(`sectors.items.${key}.description`),
    challenges: t(`sectors.items.${key}.challenges`, { returnObjects: true }) as string[],
    stakes: t(`sectors.items.${key}.stakes`, { returnObjects: true }) as string[],
    value: t(`sectors.items.${key}.value`, { returnObjects: true }) as string[],
    color: sectorColors[key],
  }));

  const heroSlides = [
    { image: heroSliderIndustry, alt: t("sectors.items.industry.title") },
    { image: heroSliderConstruction, alt: t("sectors.items.construction.title") },
    { image: heroSliderTransport, alt: t("sectors.items.transport.title") },
    { image: heroSliderNgo, alt: t("sectors.items.ngo.title") },
  ];

  return (
    <Layout>
      <HeroSlider
        slides={heroSlides}
        title={t("sectors.hero.title")}
        subtitle={t("sectors.hero.subtitle")}
        description={t("sectors.hero.description")}
        autoplayDelay={5000}
      />

      {/* Sectors Grid */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="space-y-20">
            {sectors.map((sector, index) => (
              <div
                key={index}
                className="grid lg:grid-cols-2 gap-12 items-start"
              >
                {/* Content Column */}
                <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center">
                      <sector.icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                    </div>
                    <h2 className="font-display text-3xl">{sector.title}</h2>
                  </div>
                  <p className="text-lg text-muted-foreground mb-8">
                    {sector.description}
                  </p>

                  {/* Vos Enjeux Block */}
                  <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <AlertTriangle className="h-4 w-4 text-primary" strokeWidth={2} />
                      </div>
                      <h3 className="font-sans font-semibold text-lg text-foreground">
                        {t("sectors.stakesTitle")}
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {sector.stakes.map((stake, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                          <span className="font-sans text-sm">{stake}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Ce que IFMS Apporte Block */}
                  <div className="bg-secondary/5 border border-secondary/20 rounded-xl p-6 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                        <Lightbulb className="h-4 w-4 text-secondary" strokeWidth={2} />
                      </div>
                      <h3 className="font-sans font-semibold text-lg text-foreground">
                        {t("sectors.valueTitle")}
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {sector.value.map((val, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                          <span className="font-sans text-sm text-foreground">{val}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button variant="cta" asChild>
                    <Link to="/contact">
                      {t("sectors.discussProject")}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
                
                {/* Image Column */}
                <div className={`${index % 2 === 1 ? "lg:order-1" : ""}`}>
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden relative shadow-lg sticky top-24">
                    <img 
                      src={sector.image} 
                      alt={sector.title}
                      className="w-full h-full object-cover"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-br ${sector.color} opacity-20`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Experience Stats */}
      <section className="py-16 gradient-hero text-primary-foreground">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            title={t("sectors.experience.title")}
            description={t("sectors.experience.description")}
            variant="dark"
          />
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "5", label: "Domaines d'expertise" },
              { value: "5", label: "Secteurs couverts" },
              { value: "4", label: "Outils propriétaires" },
              { value: "1", label: "Vocation : l'Afrique" },
            ].map((stat, index) => (
              <div key={index}>
                <div className="font-display text-5xl text-secondary mb-2">{stat.value}</div>
                <div className="text-sm text-primary-foreground/90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection
        title={t("sectors.cta.title")}
        description={t("sectors.cta.description")}
        variant="light"
      >
        <Button variant="cta" size="lg" asChild>
          <Link to="/contact">
            {t("common.contactUs")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
      </CTASection>
    </Layout>
  );
};

export default DomainesPage;
