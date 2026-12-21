import Link from "next/link";
import { hrefLang, locales, type Locale } from "@/i18n/config";

const LABELS: Record<Locale, string> = { en: "EN", pt: "PT" };

// EN · PT switch. Each language is another address (`versions`), so switching
// is a plain link; a page with no version in the other language shows nothing.
export default function LanguageToggle({
  locale,
  versions,
}: {
  locale: Locale;
  versions: Partial<Record<Locale, string>>;
}) {
  if (!locales.some((l) => l !== locale && versions[l])) return null;
  return (
    <div
      className="flex items-center gap-1 font-mono text-xs"
      role="group"
      aria-label="Language"
    >
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="px-1 text-gray-400">·</span>}
          {l === locale ? (
            <span aria-current="page" className="text-cyan-500">
              {LABELS[l]}
            </span>
          ) : (
            <Link
              href={versions[l]!}
              hrefLang={hrefLang[l]}
              className="text-gray-500 transition-colors hover:text-cyan-500"
            >
              {LABELS[l]}
            </Link>
          )}
        </span>
      ))}
    </div>
  );
}
