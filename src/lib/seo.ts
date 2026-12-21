import type { Metadata } from "next";
import { hrefLang, type Locale } from "@/i18n/config";

export const SITE = "https://rklosowski.com";
// Indexed blog URLs live on the subdomain (same slugs as Ghost).
export const BLOG = "https://blog.rklosowski.com";

// canonical + hreflang for a page whose versions are at `urls` (absolute).
// Pages with a single version get only the canonical.
export function alternates(
  locale: Locale,
  urls: Partial<Record<Locale, string>>,
): Metadata["alternates"] {
  const canonical = urls[locale]!;
  if (Object.keys(urls).length < 2) return { canonical };
  const languages: Record<string, string> = {};
  for (const [l, url] of Object.entries(urls) as [Locale, string][]) {
    languages[hrefLang[l]] = url;
  }
  languages["x-default"] = urls.en ?? canonical;
  return { canonical, languages };
}
