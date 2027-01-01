"use client";
import { services } from "@/lib/content/services";
import { Analytics } from "@vercel/analytics/next";
const publicPaths = new Set([
  "/",
  "/services",
  ...services.map((service) => service.href),
  "/projects",
  "/about_us",
  "/contact",
  "/privacy",
  "/terms",
]);
export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        if (!publicPaths.has(url.pathname)) return null;
        url.search = "";
        url.hash = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}
