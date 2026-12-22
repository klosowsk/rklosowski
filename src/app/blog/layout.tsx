// Code-block theme (dark, looks good on both light and dark pages). Scoped to
// /blog routes so it only loads when reading the blog. Menu and footer are in
// each page (BlogFrame), in that page's language.
import "highlight.js/styles/github-dark.css";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
