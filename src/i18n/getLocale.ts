import { headers } from "next/headers";
import {
  blogPath,
  defaultLocale,
  homePath,
  PATH_HEADER,
  type Locale,
} from "./config";
import { findPost } from "@/lib/posts";

// The language of a page comes from its address only, never from cookies or
// Accept-Language, so the same URL always returns the same HTML. Pages know
// their own language; this is for the root layout's <html lang>, which isn't
// told which page it wraps.
export function localeOfPath(path: string): Locale {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === homePath.pt || p === blogPath.pt) return "pt";
  if (p.startsWith("/blog/")) {
    const post = findPost(p.slice("/blog/".length));
    if (post) return post.locale;
  }
  return defaultLocale;
}

export function getLocale(): Locale {
  return localeOfPath(headers().get(PATH_HEADER) ?? "/");
}
