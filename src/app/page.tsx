import type { Metadata } from "next";
import Landing from "@/components/Landing/Landing";
import { alternates, SITE } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: alternates("en", { en: SITE, pt: `${SITE}/pt` }),
};

export default function Home() {
  return <Landing locale="en" />;
}
