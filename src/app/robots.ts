import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/*",
          "/admin/*",
          "/checkout/*",
          "/dashboard/*",
          "/developer/*",
          "/cart/*",
        ],
      },
    ],
    sitemap: "https://openclaw.store/sitemap.xml",
  };
}
