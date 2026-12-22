import type { Metadata } from "next";
import BlogIndex from "@/components/blog/BlogIndex";
import { alternates, BLOG } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Blog — Rodrigo Klosowski",
  description: "Writing on software, homelabs, AI, and building things.",
  alternates: alternates("en", { en: BLOG, pt: `${BLOG}/pt` }),
};

export default function BlogIndexEn() {
  return <BlogIndex locale="en" />;
}
