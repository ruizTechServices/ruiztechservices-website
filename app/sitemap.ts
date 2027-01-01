import { services } from "@/lib/content/services";
import type { MetadataRoute } from "next";
import { site } from "@/lib/content/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/services",
    ...services.map((service) => service.href),
    "/projects",
    "/about_us",
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: site.origin + (path === "/" ? "" : path),
    priority: path === "/" ? 1 : 0.7,
  }));
}
