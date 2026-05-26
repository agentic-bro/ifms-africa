import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Package, Truck, Wrench } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";

export default function SolutionsComplementaires() {
  const { t } = useTranslation();

  const solutions = [
    {
      icon: Package,
      title: t("services.spareParts"),
      description: t("home.serviceDescriptions.spareParts"),
      href: "/spare-parts",
    },
    {
      icon: Truck,
      title: t("services.rental"),
      description: t("home.serviceDescriptions.rental"),
      href: "/rental",
    },
    {
      icon: Wrench,
      title: t("services.mechanical"),
      description: t("home.serviceDescriptions.mechanical"),
      href: "/services-mecaniques",
    },
  ];

  return (
    <Layout>
      <HeroSection
        subtitle={t("solutionsPage.hero.subtitle")}
        title={t("solutionsPage.hero.title")}
        description={t("solutionsPage.hero.description")}
        size="md"
      />

      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <p className="text-center text-muted-foreground text-lg max-w-3xl mx-auto mb-12">
            {t("solutionsPage.intro")}
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {solutions.map((sol, i) => (
              <div key={i} className="bg-background rounded-xl p-8 shadow-card border-t-4 border-secondary/50 hover:shadow-lg transition-all">
                <sol.icon className="h-10 w-10 text-secondary mb-5" strokeWidth={1.75} />
                <h3 className="font-display text-xl mb-3">{sol.title}</h3>
                <p className="text-sm text-muted-foreground mb-6">{sol.description}</p>
                <Button variant="outline" asChild>
                  <Link to={sol.href}>
                    {t("common.learnMore")}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection
        title={t("solutionsPage.final.title")}
        description={t("solutionsPage.final.description")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/contact">
            {t("nav.requestDiagnostic")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
