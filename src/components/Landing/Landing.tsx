import ProfileHeader from "@/components/ProfileHeader/ProfileHeader";
import AboutSection from "@/components/AboutSection/AboutSection";
import ProjectsSection from "@/components/ProjectsSection/ProjectsSection";
import ExperienceSection from "@/components/ExperienceSection/ExperienceSection";
import KeynotesSection from "@/components/KeynotesSection/KeynotesSection";
import ContactSection from "@/components/ContactSection/ContactSection";
import LanguageToggle from "@/components/LanguageToggle/LanguageToggle";
import HtmlLang from "@/components/HtmlLang";
import { blogPath, homePath, htmlLang, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// The personal site's home page: `/` in English, `/pt` in Portuguese.
export default function Landing({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 pt-20 md:p-20">
      <HtmlLang lang={htmlLang[locale]} />
      <div className="fixed right-4 top-4 z-50">
        <LanguageToggle locale={locale} versions={homePath} />
      </div>
      <div className="w-full max-w-3xl">
        <div className="flex flex-col items-start gap-20 md:flex-row md:gap-20 md:pt-20">
          <ProfileHeader t={t.landing.profile} blogHref={blogPath[locale]} />
          <AboutSection t={t.landing.about} blogHref={blogPath[locale]} />
        </div>
      </div>
      <ProjectsSection t={t.landing.projects} />
      <ExperienceSection t={t.landing.experience} />
      <KeynotesSection t={t.landing.keynotes} />
      <ContactSection t={t.landing.contact} />
    </main>
  );
}
