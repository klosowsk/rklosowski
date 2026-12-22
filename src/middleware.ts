import { NextResponse, type NextRequest } from "next/server";
import { PATH_HEADER } from "@/i18n/config";

// Slugs that changed since the Ghost migration -> permanent redirect to the new
// slug so the old indexed URLs keep working.
const SLUG_REDIRECTS: Record<string, string> = {
  "an-updated-guide-to-installing-react-native-without-android-studio-2":
    "replace-redux-with-context-api-and-hooks",
};

// Tells the root layout which page is being rendered, so the page's language can
// come from its address (src/i18n/getLocale.ts). Overwrites any value the
// visitor sent.
function withPath(req: NextRequest, path: string) {
  const headers = new Headers(req.headers);
  headers.set(PATH_HEADER, path);
  return { request: { headers } };
}

// Serve the blog on the legacy subdomain (blog.rklosowski.com/<slug>) with the
// exact same slugs Ghost used, so indexed URLs keep returning 200 (no SEO loss).
// Internally everything lives under /blog, so we rewrite the subdomain's paths
// onto it. The apex (rklosowski.com) serves /blog directly.
export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase();
  const isBlogHost = host.startsWith("blog.");
  const url = req.nextUrl.clone();
  const p = url.pathname.replace(/\/+$/, ""); // tolerate Ghost-style trailing slash

  // Old-slug -> new-slug 301s, on both the subdomain (/<slug>) and apex
  // (/blog/<slug>).
  const bareSlug = isBlogHost
    ? p.replace(/^\/(?:blog\/)?/, "")
    : p.startsWith("/blog/")
      ? p.slice("/blog/".length)
      : "";
  if (bareSlug && SLUG_REDIRECTS[bareSlug]) {
    const target = SLUG_REDIRECTS[bareSlug];
    url.pathname = isBlogHost ? `/${target}` : `/blog/${target}`;
    return NextResponse.redirect(url, 301);
  }

  if (!isBlogHost) return NextResponse.next(withPath(req, p || "/"));

  if (p === "" || p === "/blog") {
    url.pathname = "/blog";
  } else if (p.startsWith("/blog/")) {
    url.pathname = p;
  } else {
    url.pathname = `/blog${p}`;
  }
  return NextResponse.rewrite(url, withPath(req, url.pathname));
}

export const config = {
  // Skip static assets and feeds so they pass straight through on the subdomain.
  matcher: [
    "/((?!_next/|assets/|blog/images/|favicon|robots.txt|sitemap.xml|rss.xml).*)",
  ],
};
