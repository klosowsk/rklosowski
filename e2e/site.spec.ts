import { expect, test, type Page } from "@playwright/test";

// The site's own addresses, as this copy serves them (the blog is the same app on another host).
const HERE: [string, string][] = [
  ["https://blog.rklosowski.com", "http://blog.localhost:3000"],
  ["https://rklosowski.com", "http://localhost:3000"],
];
const here = (url: string) => HERE.reduce((u, [live, copy]) => (u === live || u.startsWith(`${live}/`) ? copy + u.slice(live.length) : u), url);
const isHere = (url: string) => HERE.some(([, copy]) => new URL(url).origin === copy);

/** Nothing leaves the copy: no analytics visits, no waiting for other sites. */
const offline = (page: Page) => page.route((url) => !isHere(url.href) && url.protocol.startsWith("http"), (r) => r.abort());

test("every page opens, with its images and no script errors", async ({ page }) => {
  await offline(page);
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(`${page.url()}: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 400) problems.push(`${page.url()}: ${r.status()} ${r.url()}`); });

  const seen = new Set<string>(), next = HERE.map(([, copy]) => `${copy}/`);
  while (next.length) {
    const url = next.pop()!.split("#")[0]!;
    if (seen.has(url)) continue;
    seen.add(url);
    if (/\.(pdf|xml|png|jpe?g|webp|svg)$/.test(url)) {
      const status = (await page.request.get(url)).status();
      if (status >= 400) problems.push(`${status} ${url}`);
      continue;
    }
    await page.goto(url);
    await page.screenshot({ path: `results/pages/${new URL(url).host.replace(/:.*/, "")}${new URL(url).pathname.replaceAll("/", "_")}.png`, fullPage: true });
    // Images load as they come into view; ones of other sites are never fetched here.
    for (const img of await page.locator("img").all()) {
      const src = await img.evaluate((i: HTMLImageElement) => i.currentSrc || i.src);
      if (!src.startsWith("http") || !isHere(src)) continue;
      await img.scrollIntoViewIfNeeded().catch(() => {});
      if (!(await img.evaluate((i: HTMLImageElement) => i.decode().then(() => true, () => false)))) problems.push(`${url}: broken image ${src}`);
    }
    for (const link of await page.locator("a[href]").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))) {
      if (link.startsWith("http") && isHere(here(link))) next.push(here(link));
    }
  }
  console.log(`${seen.size} addresses`);
  expect(seen.size).toBeGreaterThan(8); // the posts were found
  expect(problems).toEqual([]);
});

// The address decides the language: `/` and the blog are English, `/pt` Portuguese, a post its own `lang`.
const BLOG = "http://blog.localhost:3000";
const visitors: Record<string, string>[] = [
  {},
  { "accept-language": "pt-BR,pt;q=0.9" },
  { "accept-language": "en-US", cookie: "locale=pt" },
  { "accept-language": "pt-BR", cookie: "locale=en" },
];
const langOf = (html: string) => html.match(/<html[^>]* lang="([^"]+)"/)?.[1];
const hreflangs = (html: string) =>
  Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi)].map((m) => [m[1], m[2]]));

test("the same address returns the same page, whatever the visitor's language", async ({ request }) => {
  for (const path of ["/", "/pt", "/blog", "/blog/pt", "/blog/less-noise", "/blog/menos-ruido"]) {
    const pages = await Promise.all(visitors.map(async (headers) => (await request.get(path, { headers })).text()));
    for (const page of pages) expect(page, path).toBe(pages[0]);
  }
});

test("every page is in its own language, and translations point at each other", async ({ request }) => {
  expect(langOf(await (await request.get("/")).text())).toBe("en-US");
  expect(langOf(await (await request.get("/pt")).text())).toBe("pt-BR");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
  expect(urls).toContain("https://blog.rklosowski.com/pt");
  const known: Record<string, string> = { "/": "en-US", "/pt": "pt-BR", "/less-noise": "en-US", "/menos-ruido": "pt-BR", "/email-com-dominio-proprio-sem-google-workspace": "pt-BR" };
  let pairs = 0;
  for (const url of urls) {
    const path = new URL(url).pathname;
    const res = await request.get(BLOG + path, { maxRedirects: 0 });
    expect(res.status(), `${url} answers without a redirect`).toBe(200);
    const html = await res.text();
    expect(html, url).toContain(`<link rel="canonical" href="${url}"/>`);
    const lang = langOf(html)!;
    if (known[path]) expect(lang, url).toBe(known[path]);
    const alt = hreflangs(html);
    if (!Object.keys(alt).length) continue;
    pairs++;
    expect(alt[lang === "pt-BR" ? "pt-BR" : "en"], `${url} lists itself`).toBe(url);
    expect(alt["x-default"], url).toBe(alt.en);
    for (const other of Object.values(alt)) {
      const back = hreflangs(await (await request.get(BLOG + new URL(other).pathname)).text());
      expect(Object.values(back), `${other} points back at ${url}`).toContain(url);
    }
  }
  expect(pairs).toBeGreaterThanOrEqual(4); // the two blog lists and at least one post pair
});

test("EN/PT leads to the other version, and is gone when there is none", async ({ page }) => {
  await offline(page);
  await page.goto("/");
  await page.getByRole("link", { name: "PT", exact: true }).click();
  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

  await page.goto("/blog/less-noise");
  await page.getByRole("link", { name: "PT", exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/menos-ruido$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Menos ruído");

  await page.goto("/blog/wireguard-in-proxmox-lxc-containers");
  await expect(page.getByRole("group", { name: "Language" })).toHaveCount(0);
});

test("the feed and the sitemap list the posts", async ({ request }) => {
  for (const path of ["/rss.xml", "/sitemap.xml"]) expect(await (await request.get(path)).text(), path).toContain("https://blog.rklosowski.com/");
});
