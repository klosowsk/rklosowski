"use client";

import { useEffect } from "react";

// The server sends the right <html lang>, but the root layout is kept on
// client-side navigation; this keeps it in step when moving to a page in the
// other language without a full load.
export default function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
