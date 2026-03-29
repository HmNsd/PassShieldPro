import type { MetadataRoute } from "next";

import { siteConfig, getSiteUrl } from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  const siteUrl = getSiteUrl();

  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#081018",
    theme_color: "#081018",
    categories: ["productivity", "security", "utilities"],
    icons: [
      {
        src: `${siteUrl}/favicon.ico`,
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
