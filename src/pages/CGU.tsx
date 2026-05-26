import { Layout } from "@/components/layout/Layout";
import { useTranslation } from "react-i18next";

const CGU = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8 max-w-4xl">
          <h1 className="font-display text-3xl md:text-4xl mb-8">{t("cgu.title")}</h1>

          <div className="prose prose-lg max-w-none space-y-8 text-foreground/80">
            <p>{t("cgu.intro")}</p>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s1title")}</h2>
              <p>{t("cgu.s1p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s2title")}</h2>
              <p>{t("cgu.s2p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s3title")}</h2>
              <p>{t("cgu.s3p1")}</p>
              <p>{t("cgu.s3p2")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s4title")}</h2>
              <p>{t("cgu.s4p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s5title")}</h2>
              <p>{t("cgu.s5p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s6title")}</h2>
              <p>{t("cgu.s6p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s7title")}</h2>
              <p>
                {t("cgu.s7p1")}{" "}
                <a href="/politique-de-confidentialite" className="text-secondary hover:underline">
                  {t("cgu.s7link")}
                </a>.
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s8title")}</h2>
              <p>{t("cgu.s8p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.s9title")}</h2>
              <p>{t("cgu.s9p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("cgu.aiTitle")}</h2>
              <p>{t("cgu.aiP1")}</p>
              <p>{t("cgu.aiP2")}</p>
            </div>

            <p className="text-sm text-muted-foreground italic">
              {t("cgu.lastUpdate")}
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CGU;
