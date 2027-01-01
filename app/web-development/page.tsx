import { ServiceDetail } from "@/components/marketing/ServiceDetail";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "Web Development",
  "Custom business websites, web applications and integrations. Work directly with Gio Ruiz on design, development, testing and launch.",
  "/web-development",
);

export default function WebDevelopmentPage() {
  return (
    <ServiceDetail
      id="web-development"
      description="Give customers a clear path from browsing to booking. I build fast, mobile-friendly websites and custom apps, from a first landing page to a dashboard for your team."
      examples={[
        "A service website with a quote form or booking flow",
        "A redesign that makes an existing site easier to use on mobile",
        "A client portal or internal tool with sign-in and a database",
        "A new feature or API integration for your existing codebase",
      ]}
      deliverables={[
        "A plan for the first release, with features, cost and timing agreed up front",
        "A working preview you can try before launch",
        "Checks of the main customer journey on phone and desktop",
        "Source code, deployment guidance and a walkthrough of what you can update",
      ]}
      exampleProject={{
        href: "/projects#just-tools",
        label: "See how I built Just Tools",
      }}
      questions={[
        [
          "Can you work with my developer?",
          "Yes. I can review your existing stack, agree on a focused feature and hand off code and tests for your team to review. My recent work uses React, Next.js, TypeScript and Supabase.",
        ],
        [
          "How much will it cost?",
          "I quote each project based on the pages, features and integrations you need. I’ll flag recurring costs such as hosting and external tools before you commit.",
        ],
        [
          "What if I just need one bug fixed?",
          "Website Tech Rescue covers one qualifying website issue for $300. Larger changes like a new login flow or a full redesign need a separate quote.",
        ],
        [
          "Can I come back for updates?",
          "Yes. Send a follow-up with your project name and the change you have in mind. I’ll review it and quote the next piece of work.",
        ],
      ]}
      nextStep="Share your current site, who it serves and the main action visitors should take."
    />
  );
}
