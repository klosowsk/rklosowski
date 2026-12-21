import type { Metadata } from "next";
import BlogIndex from "@/components/blog/BlogIndex";
import { alternates, BLOG } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Blog — Rodrigo Klosowski",
  description: "Sobre software, homelab, IA e coisas que eu construo.",
  alternates: alternates("pt", { en: BLOG, pt: `${BLOG}/pt` }),
};

export default function BlogIndexPt() {
  return <BlogIndex locale="pt" />;
}
