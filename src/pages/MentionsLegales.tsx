import { Layout } from "@/components/layout/Layout";
import { useTranslation } from "react-i18next";

const MentionsLegales = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-wide mx-auto px-4 md:px-8 max-w-4xl">
          <h1 className="font-display text-3xl md:text-4xl mb-8">{t("mentionsLegales.title")}</h1>

          <div className="prose prose-lg max-w-none space-y-8 text-foreground/80">
            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("mentionsLegales.s1title")}</h2>
              <p dangerouslySetInnerHTML={{ __html: t("mentionsLegales.s1intro") }} />
              <ul className="list-none space-y-1 pl-0">
                <li><strong>{t("mentionsLegales.s1denomination")}</strong> {t("mentionsLegales.s1denominationVal")}</li>
                <li><strong>{t("mentionsLegales.s1forme")}</strong> {t("mentionsLegales.s1formeVal")}</li>
                <li><strong>{t("mentionsLegales.s1siege")}</strong> {t("mentionsLegales.s1siegeVal")}</li>
                <li><strong>{t("mentionsLegales.s1rccm")}</strong> {t("mentionsLegales.s1rccmVal")}</li>
                <li><strong>{t("mentionsLegales.s1idu")}</strong> {t("mentionsLegales.s1iduVal")}</li>
                <li><strong>{t("mentionsLegales.s1directeur")}</strong> {t("mentionsLegales.s1directeurVal")}</li>
                <li><strong>{t("mentionsLegales.s1email")}</strong> {t("mentionsLegales.s1emailVal")}</li>
                <li><strong>{t("mentionsLegales.s1tel")}</strong> {t("mentionsLegales.s1telVal")}</li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("mentionsLegales.s2title")}</h2>
              <p>{t("mentionsLegales.s2intro")}</p>
              <ul className="list-none space-y-1 pl-0">
                <li><strong>{t("mentionsLegales.s2hebergeur")}</strong> {t("mentionsLegales.s2hebergeurVal")}</li>
                <li><strong>{t("mentionsLegales.s2site")}</strong> <a href="https://www.namehero.com" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">www.namehero.com</a></li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("mentionsLegales.s3title")}</h2>
              <p>{t("mentionsLegales.s3p1")}</p>
              <p>{t("mentionsLegales.s3p2")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("mentionsLegales.s4title")}</h2>
              <p>{t("mentionsLegales.s4p1")}</p>
              <p>
                {t("mentionsLegales.s4p2")}{" "}
                <a href="/politique-de-confidentialite" className="text-secondary hover:underline">
                  {t("mentionsLegales.s4link")}
                </a>.
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("mentionsLegales.s5title")}</h2>
              <p>{t("mentionsLegales.s5p1")}</p>
              <p>{t("mentionsLegales.s5p2")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("mentionsLegales.s6title")}</h2>
              <p>{t("mentionsLegales.s6p1")}</p>
            </div>

            <div>
              <h2 className="font-display text-xl mb-3 text-foreground">{t("mentionsLegales.s7title")}</h2>
              <p>{t("mentionsLegales.s7p1")}</p>
            </div>

            <p className="text-sm text-muted-foreground italic">
              {t("mentionsLegales.lastUpdate")}
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default MentionsLegales;
