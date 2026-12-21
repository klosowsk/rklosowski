import type { Metadata } from "next";
import Landing from "@/components/Landing/Landing";
import { alternates, SITE } from "@/lib/seo";

export const metadata: Metadata = {
  description: "Site pessoal de Rodrigo Klosowski",
  alternates: alternates("pt", { en: SITE, pt: `${SITE}/pt` }),
};

export default function HomePt() {
  return <Landing locale="pt" />;
}
