import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { ArrowRight, CheckCircle, Phone, Mail, Calendar, Building2 } from "lucide-react";
import demoHeroImage from "@/assets/demo-request-hero.jpg";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PrivacyConsent } from "@/components/shared/PrivacyConsent";
import { PhoneInput } from "@/components/shared/PhoneInput";

const RequestDemoPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const toolParam = searchParams.get("tool");
  const knownTools = ["audit-hub", "fleet-maintainer"] as const;
  const activeTool = useMemo(
    () => (toolParam && (knownTools as readonly string[]).includes(toolParam) ? toolParam : null),
    [toolParam]
  );
  const toolLabel = activeTool ? t(`demo.context.tools.${activeTool}`) : null;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fleetSize, setFleetSize] = useState("");
  const [sector, setSector] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!consentAccepted) {
      toast({
        title: "Erreur",
        description: t("common.privacyConsent.required"),
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);

    const formEl = e.currentTarget;
    const fd = new FormData(formEl);

    try {
      const rawNeeds = (fd.get("needs") as string) || "";
      const needsWithContext = activeTool
        ? `[${t("demo.context.badgeLabel")}: ${toolLabel}]${rawNeeds ? `\n\n${rawNeeds}` : ""}`
        : rawNeeds || null;

      const insertData = {
        first_name: fd.get("firstName") as string,
        last_name: fd.get("lastName") as string,
        email: fd.get("email") as string,
        phone: (fd.get("phone") as string) || null,
        company: (fd.get("company") as string) || null,
        fleet_size: fleetSize || null,
        sector: sector || null,
        needs: needsWithContext,
      };

      const { error } = await supabase.from("demo_requests").insert(insertData);
      if (error) throw error;

      // Send notification email
      await supabase.functions.invoke("notify-form-submission", {
        body: {
          type: "demo",
          data: { ...insertData, tool: activeTool, tool_label: toolLabel },
        },
      });

      toast({
        title: t("demo.form.successTitle"),
        description: t("demo.form.successMessage"),
      });
      formEl.reset();
      setFleetSize("");
      setSector("");
      setConsentAccepted(false);
    } catch (err) {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const demoFeatures = t("demo.features.items", { returnObjects: true }) as string[];
  const demoSteps = t("demo.steps.items", { returnObjects: true }) as Array<{ title: string; description: string }>;

  return (
    <Layout>
      <HeroSection
        title={t("demo.hero.title")}
        subtitle={t("demo.hero.subtitle")}
        description={t("demo.hero.description")}
        backgroundImage={demoHeroImage}
        size="md"
      />

      {/* Demo Benefits */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("demo.features.subtitle")}
            title={t("demo.features.title")}
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {demoFeatures.map((feature, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-6 bg-card rounded-xl shadow-card"
              >
                <CheckCircle className="h-6 w-6 text-secondary flex-shrink-0" strokeWidth={2} />
                <span className="font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Process */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("demo.steps.subtitle")}
            title={t("demo.steps.title")}
          />

          <div className="grid md:grid-cols-3 gap-8">
            {demoSteps.map((step, index) => (
              <div key={index} className="relative">
                <div className="w-12 h-12 rounded-full gradient-hero flex items-center justify-center text-secondary font-display text-xl mb-4">
                  {index + 1}
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.description}</p>
                {index < demoSteps.length - 1 && (
                  <ArrowRight className="hidden md:block absolute top-6 -right-4 h-5 w-5 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Request Form */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <SectionHeader
                subtitle={t("demo.form.subtitle")}
                title={t("demo.form.title")}
                align="left"
              />
              <p className="text-muted-foreground mb-8">
                {t("demo.form.description")}
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 bg-card rounded-lg">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <Calendar className="h-5 w-5 text-secondary" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("demo.info.duration.title")}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t("demo.info.duration.description")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-card rounded-lg">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="h-5 w-5 text-secondary" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("demo.info.personalized.title")}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t("demo.info.personalized.description")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-card rounded-lg">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 text-secondary" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("demo.info.contact.title")}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t("demo.info.contact.description")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-card">
              {activeTool && toolLabel && (
                <div className="mb-6 rounded-lg border-l-4 border-secondary bg-secondary/10 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                    {t("demo.context.badgeLabel")}
                  </p>
                  <p className="mt-1 font-display text-lg text-foreground">
                    {toolLabel}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("demo.context.reassurance")}
                  </p>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                {activeTool && <input type="hidden" name="tool" value={activeTool} />}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lastName">{t("demo.form.fields.lastName")} *</Label>
                    <Input id="lastName" name="lastName" required maxLength={100} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="firstName">{t("demo.form.fields.firstName")} *</Label>
                    <Input id="firstName" name="firstName" required maxLength={100} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{t("demo.form.fields.email")} *</Label>
                  <Input id="email" name="email" type="email" required maxLength={255} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">{t("demo.form.fields.phone")}</Label>
                  <PhoneInput id="phone" name="phone" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company">{t("demo.form.fields.company")} *</Label>
                  <Input id="company" name="company" required maxLength={200} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fleetSize">{t("demo.form.fields.fleetSize")} *</Label>
                  <Select value={fleetSize} onValueChange={setFleetSize} required>
                    <SelectTrigger>
                      <SelectValue placeholder={t("demo.form.fields.selectFleetSize")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-10">1 - 10 {t("demo.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="11-50">11 - 50 {t("demo.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="51-100">51 - 100 {t("demo.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="101-500">101 - 500 {t("demo.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="500+">500+ {t("demo.form.fields.vehicles")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sector">{t("demo.form.fields.sector")} *</Label>
                  <Select value={sector} onValueChange={setSector} required>
                    <SelectTrigger>
                      <SelectValue placeholder={t("demo.form.fields.selectSector")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ngo">{t("demo.form.fields.sectors.ngo")}</SelectItem>
                      <SelectItem value="industry">{t("demo.form.fields.sectors.industry")}</SelectItem>
                      <SelectItem value="construction">{t("demo.form.fields.sectors.construction")}</SelectItem>
                      <SelectItem value="transport">{t("demo.form.fields.sectors.transport")}</SelectItem>
                      <SelectItem value="mining">{t("demo.form.fields.sectors.mining")}</SelectItem>
                      <SelectItem value="other">{t("demo.form.fields.sectors.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="needs">{t("demo.form.fields.needs")}</Label>
                  <Textarea
                    name="needs"
                    rows={4}
                    maxLength={1000}
                    placeholder={t("demo.form.fields.needsPlaceholder")}
                  />
                </div>

                <PrivacyConsent
                  checked={consentAccepted}
                  onCheckedChange={setConsentAccepted}
                />

                <Button 
                  type="submit" 
                  variant="cta" 
                  size="lg" 
                  className="w-full"
                  disabled={isSubmitting || !consentAccepted}
                >
                  {isSubmitting ? t("demo.form.submitting") : t("demo.form.submit")}
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  {t("demo.form.pricing")}
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default RequestDemoPage;
