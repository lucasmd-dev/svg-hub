import type { MetadataRoute } from "next";
import { getIndex, getLibraries } from "@/lib/icon-service";
import { CATEGORIES } from "@/lib/tokens";

const BASE = "https://svghub.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const index = getIndex();
  const libraries = getLibraries();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/browse`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/library`, changeFrequency: "weekly", priority: 0.8 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((cat) => ({
    url: `${BASE}/browse/${encodeURIComponent(cat)}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const libraryRoutes: MetadataRoute.Sitemap = libraries.map((lib) => ({
    url: `${BASE}/library/${lib.id}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const iconRoutes: MetadataRoute.Sitemap = index.map((icon) => ({
    url: `${BASE}/svg/${icon.library}/${icon.name}`,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...categoryRoutes, ...libraryRoutes, ...iconRoutes];
}
