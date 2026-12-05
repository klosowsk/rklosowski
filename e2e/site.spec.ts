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

test("the language can be changed, and stays", async ({ page }) => {
  await offline(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", /^en/);
  await page.getByRole("button", { name: /pt|portugu/i }).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", /^pt/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", /^pt/);
});

test("the feed and the sitemap list the posts", async ({ request }) => {
  for (const path of ["/rss.xml", "/sitemap.xml"]) expect(await (await request.get(path)).text(), path).toContain("https://blog.rklosowski.com/");
});
