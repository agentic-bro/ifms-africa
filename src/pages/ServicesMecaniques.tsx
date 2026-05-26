import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Wrench, Hammer, Paintbrush, Shield, Clock, Users, CheckCircle, Zap, AlertCircle, HardHat, Cog, UserCheck, FileCheck, Factory, Building2, Pickaxe, Sparkles, Droplets } from "lucide-react";
import mechanicalHeroImage from "@/assets/mechanical-services-hero.jpg";
import mascotCutout from "@/assets/ifms-mascot-cutout.png";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { PageMascot } from "@/components/shared/PageMascot";
import { Button } from "@/components/ui/button";

const ServicesMecaniquesPage = () => {
  const { t } = useTranslation();

  const services = [
    {
      icon: Wrench,
      title: t("mechanical.services.items.preventive.title"),
      description: t("mechanical.services.items.preventive.description"),
      items: t("mechanical.equipment.items", { returnObjects: true }) as string[],
    },
    {
      icon: Hammer,
      title: t("mechanical.services.items.welding.title"),
      description: t("mechanical.services.items.welding.description"),
      items: [
        "Soudure MIG, TIG, Arc",
        "Réparation de châssis",
        "Renforcement de structures",
        "Interventions d'urgence 24/7",
      ],
    },
    {
      icon: Paintbrush,
      title: t("mechanical.services.items.bodywork.title"),
      description: t("mechanical.services.items.bodywork.description"),
      items: [
        "Débosselage et redressage",
        "Traitement anticorrosion",
        "Peinture industrielle",
        "Marquage et signalétique",
      ],
    },
  ];

  const sectors = [
    { name: t("mechanical.sectors.items.mining.title"), description: t("mechanical.sectors.items.mining.description") },
    { name: t("mechanical.sectors.items.construction.title"), description: t("mechanical.sectors.items.construction.description") },
    { name: t("mechanical.sectors.items.industry.title"), description: t("mechanical.sectors.items.industry.description") },
  ];

  const commitments = t("mechanical.commitment.items", { returnObjects: true }) as Array<{ title: string; description: string }>;

  const commitmentIcons = [Shield, Clock, Users];

  const energyServicesItems = t("mechanical.energyServices.items", { returnObjects: true }) as string[];

  return (
    <Layout hideMascot>
      <PageMascot imageSrc={mascotCutout} />
      <HeroSection
        title={t("mechanical.hero.title")}
        subtitle={t("mechanical.hero.subtitle")}
        description={t("mechanical.hero.description")}
        backgroundImage={mechanicalHeroImage}
        size="md"
      >
        <div className="flex flex-wrap gap-4">
          <Button variant="hero" size="lg" asChild>
            <Link to="/audit-contamination">
              {t("mechanical.hero.ctaPrimary")}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/contact">{t("mechanical.hero.ctaSecondary")}</Link>
          </Button>
        </div>
      </HeroSection>

      {/* Services Grid */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("mechanical.services.subtitle")}
            title={t("mechanical.services.title")}
            description={t("mechanical.hero.description")}
          />

          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div key={index} className="bg-card rounded-xl p-8 shadow-card border border-border">
                <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center mb-6">
                  <service.icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-xl mb-3 font-sans">{service.title}</h3>
                <p className="text-muted-foreground mb-6">{service.description}</p>
                <ul className="space-y-2">
                  {service.items.slice(0, 4).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Energy Services Section */}
      <section className="section-padding bg-secondary/5">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("mechanical.energyServices.subtitle")}
            title={t("mechanical.energyServices.title")}
          />

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-4">
              {energyServicesItems.map((item, index) => (
                <div key={index} className="flex items-start gap-3 bg-card rounded-lg p-4 shadow-sm">
                  <Zap className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
            <div className="bg-primary/5 rounded-2xl p-8 border border-primary/10">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-primary flex-shrink-0" strokeWidth={1.75} />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Périmètre IFMS</h4>
                  <p className="text-sm text-muted-foreground">
                    {t("mechanical.energyServices.description")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contamination Anchor */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="max-w-5xl mx-auto bg-card rounded-2xl border border-secondary/20 shadow-card p-8 md:p-10">
            <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start md:items-center">
              <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-secondary/10 flex items-center justify-center">
                <Droplets className="h-8 w-8 text-secondary" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-secondary mb-2">
                  {t("contaminationAnchors.mechanical.subtitle")}
                </span>
                <h3 className="font-display text-2xl md:text-3xl text-foreground mb-3">
                  {t("contaminationAnchors.mechanical.title")}
                </h3>
                <p className="text-muted-foreground mb-3 leading-relaxed">
                  {t("contaminationAnchors.mechanical.description")}
                </p>
                <p className="text-sm text-foreground/90 mb-5">
                  <span className="font-semibold text-secondary">→ </span>
                  {t("contaminationAnchors.mechanical.deliverables")}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="cta" asChild>
                    <Link to="/audit-contamination">
                      {t("contaminationAnchors.mechanical.cta")}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/audit-contamination#analyses">
                      {t("contaminationAnchors.mechanical.ctaAnalyses")}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sectors */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("mechanical.sectors.subtitle")}
            title={t("mechanical.sectors.title")}
            description={t("mechanical.hero.description")}
          />

          <div className="grid md:grid-cols-3 gap-6">
            {sectors.map((sector, index) => (
              <div
                key={index}
                className="bg-card rounded-xl p-8 text-center shadow-card hover:shadow-lg transition-all duration-300"
              >
                <h3 className="font-display text-2xl text-secondary mb-2">{sector.name}</h3>
                <p className="text-muted-foreground">{sector.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Commitments */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("mechanical.commitment.subtitle")}
            title={t("mechanical.commitment.title")}
          />

          <div className="grid md:grid-cols-3 gap-8">
            {commitments.slice(0, 3).map((commitment, index) => {
              const Icon = commitmentIcons[index] || Shield;
              return (
                <div key={index} className="text-center">
                  <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-secondary/10 flex items-center justify-center">
                    <Icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{commitment.title}</h3>
                  <p className="text-muted-foreground">{commitment.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Technical Reinforcement Section */}
      <section className="section-padding bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-secondary rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary rounded-full blur-3xl" />
        </div>
        
        <div className="container-wide mx-auto px-4 md:px-8 relative z-10">
          <SectionHeader
            subtitle={t("mechanical.technicalReinforcement.subtitle")}
            title={t("mechanical.technicalReinforcement.title")}
            description={t("mechanical.technicalReinforcement.description")}
          />

          {/* Definition callout */}
          <div className="max-w-3xl mx-auto mb-12 bg-secondary/20 rounded-xl p-6 border border-secondary/30 text-center">
            <Sparkles className="h-8 w-8 text-secondary mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-lg font-medium text-primary-foreground/90">
              {t("mechanical.technicalReinforcement.definition")}
            </p>
          </div>

          {/* Use Cases */}
          <div className="mb-16">
            <h3 className="font-display text-2xl md:text-3xl text-center mb-8 text-secondary">
              {t("mechanical.technicalReinforcement.useCases.title")}
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {(t("mechanical.technicalReinforcement.useCases.items", { returnObjects: true }) as string[]).map((item, index) => (
                <div key={index} className="flex items-start gap-3 bg-primary-foreground/5 rounded-lg p-4 border border-primary-foreground/10">
                  <Cog className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                  <span className="text-primary-foreground/90 text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Resources Grid */}
          <div className="mb-16">
            <h3 className="font-display text-2xl md:text-3xl text-center mb-8 text-secondary">
              {t("mechanical.technicalReinforcement.resources.title")}
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {(t("mechanical.technicalReinforcement.resources.items", { returnObjects: true }) as Array<{ title: string; description: string }>).map((resource, index) => {
                const resourceIcons = [Wrench, Zap, HardHat, FileCheck];
                const Icon = resourceIcons[index] || Wrench;
                return (
                  <div key={index} className="text-center">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-secondary/20 flex items-center justify-center">
                      <Icon className="h-7 w-7 text-secondary" strokeWidth={1.5} />
                    </div>
                    <h4 className="font-semibold text-lg mb-2 text-primary-foreground">{resource.title}</h4>
                    <p className="text-sm text-primary-foreground/90">{resource.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Target Sectors */}
          <div className="mb-12">
            <h3 className="font-display text-2xl md:text-3xl text-center mb-8 text-secondary">
              {t("mechanical.technicalReinforcement.sectors.title")}
            </h3>
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              {(t("mechanical.technicalReinforcement.sectors.items", { returnObjects: true }) as Array<{ title: string; description: string }>).map((sector, index) => {
                const sectorIcons = [Pickaxe, Building2, Factory];
                const Icon = sectorIcons[index] || Factory;
                return (
                  <div key={index} className="bg-primary-foreground/5 rounded-xl p-6 border border-primary-foreground/10 text-center">
                    <Icon className="h-10 w-10 text-secondary mx-auto mb-4" strokeWidth={1.5} />
                    <h4 className="font-display text-xl text-secondary mb-2">{sector.title}</h4>
                    <p className="text-sm text-primary-foreground/90">{sector.description}</p>
                  </div>
                );
              })}
            </div>
            <p className="text-center text-primary-foreground/80 text-sm italic">
              {t("mechanical.technicalReinforcement.sectors.excluded")}
            </p>
          </div>

          {/* Modalities */}
          <div className="mb-12 max-w-3xl mx-auto">
            <h3 className="font-display text-2xl md:text-3xl text-center mb-6 text-secondary">
              {t("mechanical.technicalReinforcement.modalities.title")}
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {(t("mechanical.technicalReinforcement.modalities.items", { returnObjects: true }) as string[]).map((item, index) => (
                <div key={index} className="flex items-center gap-3 bg-primary-foreground/5 rounded-lg px-4 py-3 border border-primary-foreground/10">
                  <CheckCircle className="h-4 w-4 text-secondary flex-shrink-0" strokeWidth={2} />
                  <span className="text-sm text-primary-foreground/90">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* IFMS Talent Link */}
          <div className="max-w-2xl mx-auto bg-secondary/10 rounded-xl p-6 border border-secondary/30">
            <div className="flex items-start gap-4">
              <UserCheck className="h-8 w-8 text-secondary flex-shrink-0" strokeWidth={1.5} />
              <div>
                <h4 className="font-semibold text-lg mb-2 text-primary-foreground">
                  {t("mechanical.technicalReinforcement.talent.title")}
                </h4>
                <p className="text-sm text-primary-foreground/80">
                  {t("mechanical.technicalReinforcement.talent.description")}
                </p>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="text-center mt-10">
            <Button variant="hero" size="lg" asChild>
              <Link to="/contact">
                {t("mechanical.requestReinforcement")}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection
        title={t("mechanical.cta.title")}
        description={t("mechanical.cta.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/contact">
            {t("mechanical.requestIntervention")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
      </CTASection>
    </Layout>
  );
};

export default ServicesMecaniquesPage;
