import { ServiceDetail } from "@/components/marketing/ServiceDetail";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "Web Development",
  "ruizTechServices designs, builds, tests and launches custom business websites, web applications and integrations. Request a project quote.",
  "/web-development",
);

export default function WebDevelopmentPage() {
  return (
    <ServiceDetail
      id="web-development"
      description="Give customers a clear path from browsing to booking. We build fast, mobile-friendly websites and custom apps, from your first landing page to a dashboard for your team."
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
        label: "See how Just Tools works",
      }}
      questions={[
        [
          "Can you work with my developer?",
          "Yes. We can review your existing stack with your developer, agree on a specific feature and hand off code and tests for your team to review. Recent projects use React, Next.js, TypeScript and Supabase.",
        ],
        [
          "How much will it cost?",
          "We base your quote on the pages, features and integrations you need. We’ll point out recurring costs such as hosting and external tools before you commit.",
        ],
        [
          "What if I just need one bug fixed?",
          "Website Tech Rescue covers one qualifying website issue for $300. Larger changes like a new login flow or a full redesign need a separate quote.",
        ],
        [
          "Can I come back for updates?",
          "Yes. Send us your project name and the change you have in mind. We’ll review your request and quote the update.",
        ],
      ]}
      nextStep="Share your current site, who it serves and the main action visitors should take."
    />
  );
}
