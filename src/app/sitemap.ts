import type { MetadataRoute } from "next";
import { findPost, getAllPosts } from "@/lib/posts";
import { alternates, BLOG } from "@/lib/seo";

export const dynamic = "force-static";

// hreflang links of a page, in the sitemap's shape (none for single versions).
function languages(...args: Parameters<typeof alternates>) {
  const langs = alternates(...args)?.languages as
    | Record<string, string>
    | undefined;
  return langs ? { alternates: { languages: langs } } : {};
}

// The blog's indexed URLs, on the subdomain (same slugs as Ghost). Every URL is
// the form that answers 200 without a redirect (no trailing slash, except /).
export default function sitemap(): MetadataRoute.Sitemap {
  const lists = { en: BLOG, pt: `${BLOG}/pt` };
  return [
    ...(["en", "pt"] as const).map((locale) => ({
      url: lists[locale],
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...languages(locale, lists),
    })),
    ...getAllPosts().map((p) => {
      const translation = p.translation ? findPost(p.translation) : undefined;
      return {
        url: p.canonicalUrl,
        lastModified: new Date(`${p.date}T00:00:00Z`),
        changeFrequency: "monthly" as const,
        priority: 0.7,
        ...languages(p.locale, {
          [p.locale]: p.canonicalUrl,
          ...(translation && {
            [translation.locale]: translation.canonicalUrl,
          }),
        }),
      };
    }),
  ];
}
