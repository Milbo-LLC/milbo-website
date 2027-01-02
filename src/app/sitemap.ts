import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/support",
    "/contact",
    "/privacy",
    "/security",
    "/products/moola",
    "/products/chimebar",
  ].map((path) => ({ url: "https://www.milbo.co" + path }));
}
