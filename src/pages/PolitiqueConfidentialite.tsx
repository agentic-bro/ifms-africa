import { Layout } from "@/components/layout/Layout";
import { useTranslation } from "react-i18next";

const PolitiqueConfidentialite = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8 max-w-4xl">
          <h1 className="font-display text-3xl md:text-4xl mb-8">{t("privacyPolicy.title")}</h1>

          <div className="prose prose-lg max-w-none space-y-8 text-foreground/80">
            <p>{t("privacyPolicy.intro")}</p>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s1title")}</h2>
              <ul className="list-none space-y-1 pl-0">
                <li><strong>{t("privacyPolicy.s1responsable")}</strong> {t("privacyPolicy.s1responsableVal")}</li>
                <li><strong>{t("privacyPolicy.s1representant")}</strong> {t("privacyPolicy.s1representantVal")}</li>
                <li><strong>{t("privacyPolicy.s1adresse")}</strong> {t("privacyPolicy.s1adresseVal")}</li>
                <li><strong>{t("privacyPolicy.s1email")}</strong> {t("privacyPolicy.s1emailVal")}</li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s2title")}</h2>
              <p>{t("privacyPolicy.s2intro")}</p>
              <ul>
                <li><strong>{t("privacyPolicy.s2contact")}</strong> {t("privacyPolicy.s2contactVal")}</li>
                <li><strong>{t("privacyPolicy.s2audit")}</strong> {t("privacyPolicy.s2auditVal")}</li>
                <li><strong>{t("privacyPolicy.s2demo")}</strong> {t("privacyPolicy.s2demoVal")}</li>
              </ul>
              <p>{t("privacyPolicy.s2noSensitive")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s3title")}</h2>
              <p>{t("privacyPolicy.s3intro")}</p>
              <ul>
                <li>{t("privacyPolicy.s3item1")}</li>
                <li>{t("privacyPolicy.s3item2")}</li>
                <li>{t("privacyPolicy.s3item3")}</li>
                <li>{t("privacyPolicy.s3item4")}</li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s4title")}</h2>
              <p>{t("privacyPolicy.s4p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s5title")}</h2>
              <p>{t("privacyPolicy.s5p1")}</p>
              <p>{t("privacyPolicy.s5p2")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s6title")}</h2>
              <p>{t("privacyPolicy.s6p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s7title")}</h2>
              <p>{t("privacyPolicy.s7intro")}</p>
              <ul>
                <li>{t("privacyPolicy.s7item1")}</li>
                <li>{t("privacyPolicy.s7item2")}</li>
                <li>{t("privacyPolicy.s7item3")}</li>
                <li>{t("privacyPolicy.s7item4")}</li>
              </ul>
              <p>
                {t("privacyPolicy.s7contact")}{" "}
                <a href="mailto:contact@ifleet-support.com" className="text-secondary hover:underline">
                  contact@ifleet-support.com
                </a>
              </p>
              <p>{t("privacyPolicy.s7artci")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s8title")}</h2>
              <p>{t("privacyPolicy.s8p1")}</p>
              <p>{t("privacyPolicy.s8p2")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s9title")}</h2>
              <p>{t("privacyPolicy.s9p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.s10title")}</h2>
              <p>{t("privacyPolicy.s10p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("privacyPolicy.aiTitle")}</h2>
              <p>{t("privacyPolicy.aiP1")}</p>
              <p>{t("privacyPolicy.aiP2")}</p>
              <ul>
                <li>{t("privacyPolicy.aiList1")}</li>
                <li>{t("privacyPolicy.aiList2")}</li>
                <li>{t("privacyPolicy.aiList3")}</li>
                <li>{t("privacyPolicy.aiList4")}</li>
              </ul>
              <p>{t("privacyPolicy.aiP3")}</p>
              <p>{t("privacyPolicy.aiP4")}</p>
              <p>{t("privacyPolicy.aiP5")}</p>
              <p>{t("privacyPolicy.aiP6")}</p>
            </div>

            <p className="text-sm text-muted-foreground italic">
              {t("privacyPolicy.lastUpdate")}
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PolitiqueConfidentialite;
