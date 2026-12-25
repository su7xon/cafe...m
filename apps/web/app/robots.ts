import type { MetadataRoute } from "next";

// Deliberately permissive: Google can only honour "noindex" on a page it is
// allowed to crawl. Indexing is blocked by the X-Robots-Tag header and robots
// meta tag instead. No sitemap is published for a private instance.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
