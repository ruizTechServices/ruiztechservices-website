import { CodeXml, Cpu, LifeBuoy, Router } from "lucide-react";
import type { serviceOptions } from "./site";

export type ServiceId = Exclude<
  (typeof serviceOptions)[number]["value"],
  "general"
>;

export const services = [
  {
    id: "tech-rescue",
    title: "Website Tech Rescue",
    href: "/tech-rescue-sprint",
    icon: LifeBuoy,
    summary:
      "Fix a broken form, booking link or mobile layout on your existing site.",
    price: "$300 for one approved fix",
    cta: "Request a website fix",
  },
  {
    id: "local-tech-help",
    title: "Local Tech Help",
    href: "/local-tech-help",
    icon: Router,
    summary:
      "Get hands-on help with computers, printers and Wi-Fi in New York City.",
    price: "Quoted before your visit",
    cta: "Request local help",
  },
  {
    id: "web-development",
    title: "Web Development",
    href: "/web-development",
    icon: CodeXml,
    summary:
      "Build a website that brings in leads or a custom app for your team.",
    price: "Quoted by project",
    cta: "Discuss a web project",
  },
  {
    id: "ai-implementation",
    title: "AI Implementation",
    href: "/ai-implementation",
    icon: Cpu,
    summary:
      "Connect AI to your tools to draft replies, sort requests or search documents.",
    price: "Quoted by workflow",
    cta: "Discuss an AI workflow",
  },
] as const satisfies ReadonlyArray<{
  id: ServiceId;
  title: string;
  href: string;
  icon: typeof CodeXml;
  summary: string;
  price: string;
  cta: string;
}>;
