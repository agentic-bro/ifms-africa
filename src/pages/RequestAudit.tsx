import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { 
  ArrowRight, 
  CheckCircle, 
  ClipboardCheck, 
  Target, 
  TrendingUp,
  FileText,
  Clock,
  Users,
  Droplets
} from "lucide-react";
import consultingHeroImage from "@/assets/consulting-audit-hero.jpg";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { PrivacyConsent } from "@/components/shared/PrivacyConsent";
import { CountryCombobox } from "@/components/shared/CountryCombobox";
import { PhoneInput } from "@/components/shared/PhoneInput";
import { COUNTRY_BY_CODE, DEFAULT_COUNTRY_CODE } from "@/data/countries";

const RequestAuditPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const preSelectedPack = searchParams.get("pack") || "essential";
  const isContaminationPreselect = preSelectedPack === "contamination";
  const isOilAnalysisPreselect = preSelectedPack === "oil-analysis";
  const [selectedPack, setSelectedPack] = useState(
    isContaminationPreselect || isOilAnalysisPreselect ? "essential" : preSelectedPack
  );
  const [fleetSize, setFleetSize] = useState("");
  const [sector, setSector] = useState("");
  const [energyModule, setEnergyModule] = useState(false);
  const [contaminationAudit, setContaminationAudit] = useState(isContaminationPreselect);
  const [oilAnalysis, setOilAnalysis] = useState(isOilAnalysisPreselect);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [countryCode, setCountryCode] = useState<string>(DEFAULT_COUNTRY_CODE);
  const [city, setCity] = useState("");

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
    const userContext = (fd.get("context") as string) || "";
    const energyTag = energyModule ? "[Module Énergie demandé] " : "";
    const contaminationTag = contaminationAudit ? "[Audit Contamination demandé] " : "";
    const oilTag = oilAnalysis ? "[Analyses d'huile demandées] " : "";
    const cityValue = city.trim();
    const cityTag = cityValue ? `[Ville : ${cityValue}] ` : "";
    const finalContext = `${contaminationTag}${oilTag}${energyTag}${cityTag}${userContext}`.trim() || null;
    const countryName = COUNTRY_BY_CODE[countryCode]?.name_fr ?? null;

    try {
      const { error } = await supabase.from("audit_requests").insert({
        full_name: `${fd.get("lastName")} ${fd.get("firstName")}`,
        email: fd.get("email") as string,
        company: (fd.get("company") as string) || null,
        phone: (fd.get("phone") as string) || null,
        fleet_size: fleetSize || null,
        country: countryName,
        context: finalContext,
        position: (fd.get("position") as string) || null,
        sector: sector || null,
        selected_pack: selectedPack,
      });

      if (error) throw error;

      // Send notification email
      await supabase.functions.invoke("notify-form-submission", {
        body: {
          type: "audit",
          data: {
            full_name: `${fd.get("lastName")} ${fd.get("firstName")}`,
            email: fd.get("email") as string,
            company: (fd.get("company") as string) || null,
            phone: (fd.get("phone") as string) || null,
            fleet_size: fleetSize || null,
            country: countryName,
            city: cityValue || null,
            sector: sector || null,
            selected_pack: selectedPack,
            energy_module: energyModule ? "Oui (option complémentaire)" : "Non",
            contamination_audit: contaminationAudit ? "Oui (Audit Contamination demandé)" : "Non",
            oil_analysis: oilAnalysis ? "Oui (Analyses d'huile demandées)" : "Non",
            context: finalContext,
          },
        },
      });

      toast({
        title: t("audit.form.successTitle"),
        description: t("audit.form.successMessage"),
      });
      formEl.reset();
      setFleetSize("");
      setSector("");
      setEnergyModule(false);
      setContaminationAudit(false);
      setOilAnalysis(false);
      setConsentAccepted(false);
      setCountryCode(DEFAULT_COUNTRY_CODE);
      setCity("");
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

  const packs = [
    {
      id: "essential",
      name: t("consulting.offers.essential.name"),
      tagline: t("consulting.offers.essential.tagline"),
      duration: t("consulting.offers.essential.duration"),
      price: t("consulting.offers.essential.price"),
      icon: FileText,
    },
    {
      id: "advanced",
      name: t("consulting.offers.advanced.name"),
      tagline: t("consulting.offers.advanced.tagline"),
      duration: t("consulting.offers.advanced.duration"),
      price: t("consulting.offers.advanced.price"),
      icon: Target,
      recommended: true,
    },
    {
      id: "premium",
      name: t("consulting.offers.premium.name"),
      tagline: t("consulting.offers.premium.tagline"),
      duration: t("consulting.offers.premium.duration"),
      price: t("consulting.offers.premium.price"),
      icon: TrendingUp,
    },
  ];

  const benefits = t("audit.benefits.items", { returnObjects: true }) as string[];

  return (
    <Layout>
      <HeroSection
        title={t("audit.hero.title")}
        subtitle={t("audit.hero.subtitle")}
        description={t("audit.hero.description")}
        backgroundImage={consultingHeroImage}
        size="md"
      />

      {/* Pack Selection Section */}
      <section className="section-padding bg-muted">
        <div className="container-wide mx-auto px-4 md:px-8">
          <SectionHeader
            subtitle={t("audit.packSelection.subtitle")}
            title={t("audit.packSelection.title")}
          />

          <RadioGroup
            value={selectedPack}
            onValueChange={setSelectedPack}
            className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
          >
            {packs.map((pack) => (
              <div key={pack.id} className="relative">
                <RadioGroupItem
                  value={pack.id}
                  id={pack.id}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={pack.id}
                  className={`flex flex-col p-6 rounded-xl border-2 cursor-pointer transition-all hover:shadow-lg bg-card ${
                    selectedPack === pack.id
                      ? "border-secondary shadow-lg"
                      : "border-border hover:border-secondary/50"
                  }`}
                >
                  {pack.recommended && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-secondary text-secondary-foreground px-3 py-1 text-xs font-semibold rounded-full">
                      {t("audit.packSelection.recommended")}
                    </span>
                  )}
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedPack === pack.id ? "bg-secondary/20" : "bg-muted"
                    }`}>
                      <pack.icon className={`h-5 w-5 ${
                        selectedPack === pack.id ? "text-secondary" : "text-muted-foreground"
                      }`} strokeWidth={1.75} />
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedPack === pack.id
                        ? "border-secondary bg-secondary"
                        : "border-muted-foreground"
                    }`}>
                      {selectedPack === pack.id && (
                        <CheckCircle className="h-3 w-3 text-secondary-foreground" strokeWidth={3} />
                      )}
                    </div>
                  </div>
                  <h3 className="font-display text-lg mb-1">{pack.name}</h3>
                  <p className="text-secondary text-sm font-medium mb-2">{pack.tagline}</p>
                  <div className="mt-auto pt-3 border-t border-border">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Clock className="h-4 w-4" strokeWidth={2} />
                      <span>{pack.duration}</span>
                    </div>
                    <p className="font-semibold text-primary">{pack.price}</p>
                  </div>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      </section>

      {/* Form Section */}
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <SectionHeader
                subtitle={t("audit.form.subtitle")}
                title={t("audit.form.title")}
                align="left"
              />
              <p className="text-muted-foreground mb-8">
                {t("audit.form.description")}
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 bg-card rounded-lg border border-border">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <ClipboardCheck className="h-5 w-5 text-secondary" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("audit.info.methodology.title")}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t("audit.info.methodology.description")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-card rounded-lg border border-border">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <Users className="h-5 w-5 text-secondary" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("audit.info.team.title")}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t("audit.info.team.description")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-card rounded-lg border border-border">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <Target className="h-5 w-5 text-secondary" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("audit.info.results.title")}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t("audit.info.results.description")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Benefits */}
              <div className="mt-8 p-6 bg-muted rounded-xl">
                <h4 className="font-semibold mb-4">{t("audit.benefits.title")}</h4>
                <ul className="space-y-2">
                  {benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                      <span className="text-muted-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-card border border-border">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Selected Pack Display */}
                <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20">
                  <p className="text-sm text-muted-foreground mb-1">{t("audit.form.selectedPack")}</p>
                  <p className="font-semibold text-primary">
                    {packs.find(p => p.id === selectedPack)?.name}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lastName">{t("audit.form.fields.lastName")} *</Label>
                    <Input id="lastName" name="lastName" required maxLength={100} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="firstName">{t("audit.form.fields.firstName")} *</Label>
                    <Input id="firstName" name="firstName" required maxLength={100} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position">{t("audit.form.fields.position")} *</Label>
                  <Input id="position" name="position" required maxLength={100} placeholder={t("audit.form.fields.positionPlaceholder")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{t("audit.form.fields.email")} *</Label>
                  <Input id="email" name="email" type="email" required maxLength={255} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">{t("audit.form.fields.country")} *</Label>
                  <CountryCombobox
                    id="country"
                    value={countryCode}
                    onChange={setCountryCode}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">{t("audit.form.fields.phone")}</Label>
                  <PhoneInput
                    id="phone"
                    name="phone"
                    countryCode={countryCode}
                    onCountryChange={setCountryCode}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company">{t("audit.form.fields.company")} *</Label>
                  <Input id="company" name="company" required maxLength={200} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fleetSize">{t("audit.form.fields.fleetSize")} *</Label>
                  <Select value={fleetSize} onValueChange={setFleetSize} required>
                    <SelectTrigger>
                      <SelectValue placeholder={t("audit.form.fields.selectFleetSize")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-10">1 - 10 {t("audit.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="11-50">11 - 50 {t("audit.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="51-100">51 - 100 {t("audit.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="101-500">101 - 500 {t("audit.form.fields.vehicles")}</SelectItem>
                      <SelectItem value="500+">500+ {t("audit.form.fields.vehicles")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sector">{t("audit.form.fields.sector")} *</Label>
                  <Select value={sector} onValueChange={setSector} required>
                    <SelectTrigger>
                      <SelectValue placeholder={t("audit.form.fields.selectSector")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ngo">{t("audit.form.fields.sectors.ngo")}</SelectItem>
                      <SelectItem value="industry">{t("audit.form.fields.sectors.industry")}</SelectItem>
                      <SelectItem value="construction">{t("audit.form.fields.sectors.construction")}</SelectItem>
                      <SelectItem value="transport">{t("audit.form.fields.sectors.transport")}</SelectItem>
                      <SelectItem value="mining">{t("audit.form.fields.sectors.mining")}</SelectItem>
                      <SelectItem value="other">{t("audit.form.fields.sectors.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">{t("common.city.label")}</Label>
                  <Input
                    id="city"
                    name="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    maxLength={100}
                    placeholder={t("common.city.placeholder")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="context">{t("audit.form.fields.context")}</Label>
                  <Textarea
                    id="context"
                    name="context"
                    rows={4}
                    maxLength={1000}
                    placeholder={t("audit.form.fields.contextPlaceholder")}
                  />
                </div>

                {/* Module Énergie optionnel */}
                <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-muted/40">
                  <Checkbox
                    id="energy-module"
                    checked={energyModule}
                    onCheckedChange={(value) => setEnergyModule(value === true)}
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="energy-module"
                    className="text-sm font-normal leading-relaxed cursor-pointer"
                  >
                    <span className="font-semibold text-primary">
                      {t("common.energyModule.label")}
                    </span>
                    <span className="block text-xs text-muted-foreground mt-1">
                      {t("common.energyModule.hint")}
                    </span>
                  </Label>
                </div>

                {/* Offres autonomes — Audit Contamination & Analyses d'huile */}
                <div className="space-y-3 p-5 rounded-xl border-2 border-secondary/30 bg-secondary/5">
                  <div className="flex items-start gap-2">
                    <Droplets className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" strokeWidth={2} />
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {t("common.contaminationModules.title")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {t("common.contaminationModules.standaloneNote")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
                    <Checkbox
                      id="contamination-audit"
                      checked={contaminationAudit}
                      onCheckedChange={(value) => setContaminationAudit(value === true)}
                      className="mt-0.5"
                    />
                    <Label
                      htmlFor="contamination-audit"
                      className="text-sm font-normal leading-relaxed cursor-pointer"
                    >
                      <span className="font-semibold text-primary">
                        {t("common.contaminationModules.audit.label")}
                      </span>
                      <span className="block text-xs text-muted-foreground mt-1">
                        {t("common.contaminationModules.audit.hint")}
                      </span>
                    </Label>
                  </div>
                  <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
                    <Checkbox
                      id="oil-analysis"
                      checked={oilAnalysis}
                      onCheckedChange={(value) => setOilAnalysis(value === true)}
                      className="mt-0.5"
                    />
                    <Label
                      htmlFor="oil-analysis"
                      className="text-sm font-normal leading-relaxed cursor-pointer"
                    >
                      <span className="font-semibold text-primary">
                        {t("common.contaminationModules.oil.label")}
                      </span>
                      <span className="block text-xs text-muted-foreground mt-1">
                        {t("common.contaminationModules.oil.hint")}
                      </span>
                    </Label>
                  </div>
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
                  {isSubmitting ? t("audit.form.submitting") : t("audit.form.submit")}
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  {t("audit.form.privacy")}
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default RequestAuditPage;
