import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Only the home, sign-in, privacy and blog pages are public; the dashboard sits behind sign-in.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const SITE = await siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/login", "/privacy", "/blog"],
      disallow: ["/api/", "/dashboard", "/contacts", "/campaigns", "/sent", "/followups", "/resumes", "/templates", "/extension", "/settings", "/admin"],
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
