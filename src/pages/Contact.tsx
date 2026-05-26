import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { PrivacyConsent } from "@/components/shared/PrivacyConsent";
import { PhoneInput } from "@/components/shared/PhoneInput";

const ContactPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    reason: "",
    message: "",
  });

  const contactReasons = [
    { value: "audit", label: "Audit de flotte" },
    { value: "externalisation", label: "Externalisation maintenance" },
    { value: "recrutement", label: "Recrutement technique" },
    { value: "formation", label: "Formation" },
    { value: "accompagnement", label: "Accompagnement opérationnel" },
    { value: "diagnostic", label: "Diagnostic Flash" },
    { value: "autre", label: "Autre" },
  ];

  const contactInfo = [
    {
      icon: Mail,
      label: t("contact.info.email"),
      value: "contact@ifleet-support.com",
      href: "mailto:contact@ifleet-support.com",
    },
    {
      icon: Phone,
      label: t("contact.info.phone"),
      value: "+225 07 08 76 45 26",
      href: "tel:+2250708764526",
    },
    {
      icon: Phone,
      label: "Téléphone 2",
      value: "+225 05 95 82 37 78",
      href: "tel:+2250595823778",
    },
    {
      icon: MapPin,
      label: t("contact.info.address"),
      value: "Abidjan, Côte d'Ivoire",
      href: null,
    },
  ];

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
    const phoneValue = (fd.get("phone") as string) || "";

    try {
      const { error } = await supabase.from("contact_submissions").insert({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: phoneValue || null,
        company: formData.company || null,
        reason: formData.reason,
        message: formData.message,
      });

      if (error) throw error;

      // Send notification email
      await supabase.functions.invoke("notify-form-submission", {
        body: {
          type: "contact",
          data: {
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            phone: phoneValue,
            company: formData.company,
            reason: formData.reason,
            message: formData.message,
          },
        },
      });

      toast({
        title: "Message envoyé",
        description: "Nous vous répondrons dans les plus brefs délais.",
      });

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        company: "",
        reason: "",
        message: "",
      });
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

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Layout>
      <HeroSection
        title={t("contact.hero.title")}
        subtitle={t("contact.hero.subtitle")}
        description={t("contact.hero.description")}
        size="sm"
      />

      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="lg:col-span-1">
              <h2 className="font-display text-2xl mb-6">{t("contact.info.title")}</h2>
              <div className="space-y-6 mb-8">
                {contactInfo.map((info, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                      <info.icon className="h-5 w-5 text-secondary" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{info.label}</p>
                      {info.href ? (
                        <a
                          href={info.href}
                          className="font-medium hover:text-secondary transition-colors"
                        >
                          {info.value}
                        </a>
                      ) : (
                        <p className="font-medium">{info.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-muted rounded-xl p-6">
                <h3 className="font-semibold mb-3">{t("contact.availability.title")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("contact.availability.description")}
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-card rounded-2xl p-8 md:p-10 shadow-card border border-border">
                <h2 className="font-display text-2xl mb-2">{t("contact.form.title")}</h2>
                <p className="text-muted-foreground mb-8">
                  {t("contact.form.fields.required")}
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">{t("contact.form.fields.firstName")} *</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => handleChange("firstName", e.target.value)}
                        required
                        placeholder={t("contact.form.fields.firstName")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">{t("contact.form.fields.lastName")} *</Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => handleChange("lastName", e.target.value)}
                        required
                        placeholder={t("contact.form.fields.lastName")}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="email">{t("contact.form.fields.email")} *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        required
                        placeholder="votre@email.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">{t("contact.form.fields.phone")}</Label>
                      <PhoneInput
                        id="phone"
                        name="phone"
                        defaultValue={formData.phone}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="company">{t("contact.form.fields.company")}</Label>
                      <Input
                        id="company"
                        value={formData.company}
                        onChange={(e) => handleChange("company", e.target.value)}
                        placeholder={t("contact.form.fields.company")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reason">{t("contact.form.fields.interest")} *</Label>
                      <Select
                        value={formData.reason}
                        onValueChange={(value) => handleChange("reason", value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("contact.form.fields.interest")} />
                        </SelectTrigger>
                        <SelectContent>
                          {contactReasons.map((reason) => (
                            <SelectItem key={reason.value} value={reason.value}>
                              {reason.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">{t("contact.form.fields.message")} *</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      required
                      placeholder={t("contact.form.fields.message")}
                      rows={6}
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
                    className="w-full md:w-auto"
                    disabled={isSubmitting || !consentAccepted}
                  >
                    {isSubmitting ? (
                      "..."
                    ) : (
                      <>
                        {t("contact.form.fields.submit")}
                        <Send className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ContactPage;
