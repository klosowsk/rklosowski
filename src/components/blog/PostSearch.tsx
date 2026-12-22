"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { intlLocale, type Locale } from "@/i18n/config";

interface Item {
  slug: string;
  title: string;
  date: string;
  excerpt?: string;
  readingMinutes: number;
}

interface Labels {
  searchPlaceholder: string;
  noPosts: string;
  minRead: string;
}

export default function PostSearch({
  posts,
  locale,
  labels,
}: {
  posts: Item[];
  locale: Locale;
  labels: Labels;
}) {
  const [q, setQ] = useState("");

  const fmt = (d: string) =>
    new Date(`${d}T00:00:00`).toLocaleDateString(intlLocale[locale], {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return posts.filter(
      (p) => !s || `${p.title} ${p.excerpt ?? ""}`.toLowerCase().includes(s),
    );
  }, [q, posts]);

  return (
    <div>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.searchPlaceholder}
        className="mb-2 w-full rounded-lg border border-black/10 bg-transparent px-4 py-2.5 text-sm outline-none placeholder:text-gray-400 focus:border-cyan-500 dark:border-white/15"
      />

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">
          {labels.noPosts}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-black/10 dark:divide-white/10">
          {filtered.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/blog/${p.slug}`}
                className="group flex flex-col space-y-1.5 py-6"
              >
                <span className="font-mono text-xs text-gray-500">
                  {fmt(p.date)} · {p.readingMinutes} {labels.minRead}
                </span>
                <span className="text-lg font-bold transition-colors group-hover:text-cyan-500">
                  {p.title}
                </span>
                {p.excerpt && (
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {p.excerpt}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
