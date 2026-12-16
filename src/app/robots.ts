import type { MetadataRoute } from "next";
import { SITE } from "@/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/hrms/"],
    },
    sitemap: `${SITE.metadataBase}/sitemap.xml`,
    host: SITE.metadataBase,
  };
}
