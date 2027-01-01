import type { Metadata } from "next";

export const site = {
  name: "ruizTechServices|",
  legalName: "ruizTechServices LLC",
  origin: "https://www.ruiztechservices.com",
  email: "service_team@ruiztechservices.com",
};

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      type: "website",
      locale: "en_US",
    },
    twitter: { card: "summary", title, description },
  };
}

export const serviceOptions = [
  { value: "tech-rescue", label: "Website Tech Rescue — $300" },
  {
    value: "local-tech-help",
    label: "Local Tech Help in NYC",
  },
  { value: "web-development", label: "Web Development" },
  { value: "ai-implementation", label: "AI Implementation" },
  { value: "general", label: "Something else / not sure yet" },
] as const;
