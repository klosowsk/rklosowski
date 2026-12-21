import Link from "next/link";
import Nav from "@/components/blog/Nav";
import HtmlLang from "@/components/HtmlLang";
import { blogPath, htmlLang, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// Menu and footer around a blog page, in the page's language. Rendered by each
// page rather than the layout: layouts are kept between pages, and the next
// page may be in the other language or have another translation.
export default function BlogFrame({
  locale,
  versions,
  children,
}: {
  locale: Locale;
  versions: Partial<Record<Locale, string>>;
  children: React.ReactNode;
}) {
  const t = getDictionary(locale);
  return (
    <>
      <HtmlLang lang={htmlLang[locale]} />
      <Nav locale={locale} versions={versions} t={t} />
      {children}
      <footer className="mx-auto mt-10 max-w-2xl px-6 py-10 text-sm text-gray-500">
        <div className="flex items-center justify-between border-t border-black/10 pt-6 dark:border-white/10">
          <span className="font-mono">© Rodrigo Klosowski</span>
          <span className="flex gap-4 font-mono">
            <Link href={blogPath[locale]} className="hover:text-cyan-500">
              {t.blog.footer.blog}
            </Link>
            <a href="/rss.xml" className="hover:text-cyan-500">
              {t.blog.footer.rss}
            </a>
            <a
              href="https://github.com/klosowsk"
              className="hover:text-cyan-500"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.blog.footer.github}
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
