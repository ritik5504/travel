import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sonurajtravels.com";
  const now = new Date();

  const staticRoutes = [
    "",
    "/fleet",
    "/fleet/sedan",
    "/fleet/suv",
    "/fleet/tempo-traveller",
    "/services",
    "/book",
    "/booking-status",
    "/contact",
    "/policies",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route === "/book" ? 0.9 : 0.8,
  }));
}
