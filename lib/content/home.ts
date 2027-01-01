// lib/content/home.ts
// Homepage content constants

export const heroContent = {
  headline: "Tech Advisory + On-Site NYC Support for Small Businesses",
  subheadline: "We troubleshoot, fix and build. Month-to-month.",
  primaryCTA: {
    text: "Book a Tech Clarity Call",
    href: "/contact",
  },
  secondaryCTA: {
    text: "See Pricing",
    href: "/pricing",
  },
};

export const serviceBuckets = [
  {
    title: "On-Site NYC Tech Support",
    description:
      "Hands-on help at your location. Hardware, networks, software—fixed in person. Manhattan, Brooklyn, Queens, Bronx.",
    icon: "MapPin",
    href: "/pricing#onsite",
  },
  {
    title: "Tech Advisory (Fractional CTO)",
    description:
      "Strategic guidance without the full-time hire. Architecture decisions, vendor selection, team scaling—on your terms.",
    icon: "Brain",
    href: "/pricing#advisory",
  },
  {
    title: "Build & Deploy",
    description:
      "We build web apps, AI workflows and automations, from MVPs to production-ready systems. You own the work.",
    icon: "Rocket",
    href: "/pricing#build",
  },
];

export const howItWorks = {
  title: "How It Works",
  subtitle: "No long sales cycles. No fluff. Just results.",
  steps: [
    {
      number: "1",
      title: "Clarity Call",
      description:
        "30 minutes. We discuss what's broken, what you're building, or what's slowing you down. No pitch deck.",
    },
    {
      number: "2",
      title: "Plan & Scope",
      description:
        "We send you a clear scope and price so you know what to expect before we start.",
    },
    {
      number: "3",
      title: "Retainer or Project",
      description:
        "Choose ongoing advisory or a fixed project. Either way, work starts fast and stays transparent.",
    },
  ],
};

export const trustSignals = {
  headline: "What to expect",
  points: [
    {
      title: "Direct help",
      description: "We review the issue with you and explain how we’ll address it.",
    },
    {
      title: "NYC-Based",
      description: "Local support for homes and small businesses in NYC.",
    },
    {
      title: "Plain explanations",
      description: "We explain what we found, what we fixed and what still needs attention.",
    },
    {
      title: "Clear scope",
      description: "We’ll tell you if the issue needs a specialist, replacement parts or more time.",
    },
  ],
};
