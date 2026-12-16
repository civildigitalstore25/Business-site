import type { MetadataRoute } from "next";
import { SITE } from "@/constants";
import { getPublishedSlugs } from "@/lib/blog/public";

const BASE = SITE.metadataBase;

// Published blog posts come from the database; regenerate hourly.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ["", "/services", "/courses", "/tech-stack", "/about", "/blog"].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const posts = await getPublishedSlugs();
  const blogPages = (posts.ok ? posts.data : []).map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...blogPages];
}
