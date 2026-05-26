import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
  Users,
  BookOpen,
  ClipboardCheck,
  BadgeCheck,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface CertifiedAuditor {
  id: string;
  certification_id: string;
  first_name: string;
  last_name: string;
  specialization: string;
  region: string;
  validity_date: string;
  status: string;
}

const stepIcons = [ShieldCheck, BookOpen, ClipboardCheck, Users, BadgeCheck];

export default function CertificationPage() {
  const { t } = useTranslation();
  const [auditors, setAuditors] = useState<CertifiedAuditor[]>([]);

  useEffect(() => {
    const fetchAuditors = async () => {
      const { data } = await supabase
        .from("certified_auditors")
        .select("id, certification_id, first_name, last_name, specialization, region, validity_date, status")
        .eq("status", "active")
        .order("certification_id");
      if (data) setAuditors(data);
    };
    fetchAuditors();
  }, []);

  const steps = t("certificationPage.process.steps", { returnObjects: true }) as Array<{ title: string; description: string }>;
  const maintenanceItems = t("certificationPage.maintenance.items", { returnObjects: true }) as string[];

  return (
    <Layout>
      {/* Hero */}
      <HeroSection
        subtitle={t("certificationPage.hero.subtitle")}
        title={t("certificationPage.hero.title")}
        description={t("certificationPage.hero.description")}
        size="md"
      >
        <div className="flex items-center gap-4">
          <Award className="h-16 w-16 text-secondary" />
          <div>
            <p className="font-display text-2xl text-primary-foreground">Certified IFMS Auditor</p>
          </div>
        </div>
      </HeroSection>

      {/* Why */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("certificationPage.why.subtitle")}
            title={t("certificationPage.why.title")}
          />
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-muted-foreground text-lg mb-4">{t("certificationPage.why.description")}</p>
            <p className="text-foreground font-medium italic">{t("certificationPage.why.subtitle2")}</p>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("certificationPage.process.subtitle")}
            title={t("certificationPage.process.title")}
          />
          <div className="max-w-4xl mx-auto space-y-6">
            {steps.map((step, index) => {
              const Icon = stepIcons[index];
              return (
                <div
                  key={index}
                  className="flex gap-6 items-start bg-card rounded-xl p-6 shadow-card animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex flex-col items-center">
                    <span className="w-10 h-10 rounded-full gradient-hero text-primary-foreground flex items-center justify-center font-display text-lg">
                      {index + 1}
                    </span>
                    {index < steps.length - 1 && <div className="w-0.5 h-8 bg-border mt-2" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Icon className="h-5 w-5 text-secondary" />
                      <h3 className="font-display text-lg">{step.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Committee */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("certificationPage.committee.subtitle")}
            title={t("certificationPage.committee.title")}
          />
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-muted-foreground text-lg">{t("certificationPage.committee.description")}</p>
          </div>
        </div>
      </section>

      {/* Maintenance Criteria */}
      <section className="section-padding bg-muted/30">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("certificationPage.maintenance.subtitle")}
            title={t("certificationPage.maintenance.title")}
          />
          <div className="max-w-2xl mx-auto">
            <ul className="space-y-4">
              {maintenanceItems.map((item, i) => (
                <li key={i} className="flex items-center gap-3 bg-card rounded-lg p-4 shadow-card">
                  <CheckCircle2 className="h-5 w-5 text-secondary flex-shrink-0" />
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Certified Auditors */}
      <section className="section-padding bg-card">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("certificationPage.auditors.subtitle")}
            title={t("certificationPage.auditors.title")}
          />
          <p className="text-center text-sm text-muted-foreground mb-8 italic">
            {t("certificationPage.auditors.note")}
          </p>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="gradient-hero text-primary-foreground">
                  <th className="text-left px-6 py-4 font-semibold text-sm">{t("certificationPage.auditors.columns.name")}</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm">{t("certificationPage.auditors.columns.certification")}</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm">{t("certificationPage.auditors.columns.specialization")}</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm">{t("certificationPage.auditors.columns.region")}</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm">{t("certificationPage.auditors.columns.validity")}</th>
                </tr>
              </thead>
              <tbody>
                {auditors.map((auditor, i) => (
                  <tr key={auditor.id} className={i % 2 === 0 ? "bg-background" : "bg-muted/30"}>
                    <td className="px-6 py-4 text-sm font-medium">{auditor.first_name} {auditor.last_name}</td>
                    <td className="px-6 py-4 text-sm font-mono text-secondary">{auditor.certification_id}</td>
                    <td className="px-6 py-4 text-sm">{auditor.specialization}</td>
                    <td className="px-6 py-4 text-sm">{auditor.region}</td>
                    <td className="px-6 py-4 text-sm">{new Date(auditor.validity_date).getFullYear()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        title={t("certificationPage.hero.title")}
        variant="primary"
      >
        <Button variant="hero" size="lg" asChild>
          <Link to="/contact">
            {t("certificationPage.ctaPro")}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
        <Button variant="hero-outline" size="lg" asChild>
          <Link to="/contact">{t("certificationPage.ctaOrg")}</Link>
        </Button>
      </CTASection>
    </Layout>
  );
}
