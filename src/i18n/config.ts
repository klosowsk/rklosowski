// i18n configuration shared by server and client. Intentionally free of any
// server-only imports (no next/headers) so it's safe to import anywhere —
// including src/lib/posts.ts and client components.
//
// The address decides the language: `/` and the blog list are English, `/pt`
// (and the blog's `/pt`) are Portuguese, and a post is in its own `lang`.

export const locales = ["en", "pt"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

// BCP-47 tags for Intl APIs (date formatting, etc.).
export const intlLocale: Record<Locale, string> = {
  en: "en-US",
  pt: "pt-BR",
};

// Value for the <html lang> attribute.
export const htmlLang: Record<Locale, string> = {
  en: "en-US",
  pt: "pt-BR",
};

// Value for hreflang links (`x-default` points at the English version).
export const hrefLang: Record<Locale, string> = {
  en: "en",
  pt: "pt-BR",
};

// Paths of the pages that exist in both languages.
export const homePath: Record<Locale, string> = { en: "/", pt: "/pt" };
export const blogPath: Record<Locale, string> = { en: "/blog", pt: "/blog/pt" };

// Set by the middleware on every page request: the path the app renders (after
// the blog subdomain's rewrite), so layouts know which page they wrap.
export const PATH_HEADER = "x-page-path";

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (locales as readonly string[]).includes(v);
}
