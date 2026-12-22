import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects/registry";
import { TOOLS } from "@/lib/tools/registry";

const BASE_URL = "https://byteserix-hub.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-22");

  const coreRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/roadmap`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/changelog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/status`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = PROJECTS.map((project) => ({
    url: `${BASE_URL}/projects/${project.slug}`,
    lastModified: new Date(project.releasedAt),
    changeFrequency: "weekly",
    priority: project.featured ? 0.9 : 0.75,
  }));

  const toolRoutes: MetadataRoute.Sitemap = TOOLS.map((tool) => ({
    url: `${BASE_URL}${tool.path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...coreRoutes, ...projectRoutes, ...toolRoutes];
}
