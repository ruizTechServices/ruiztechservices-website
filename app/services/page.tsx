import { ServiceCards } from "@/components/marketing/ServiceCards";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "Services & pricing",
  "Explore our services and pricing for Website Tech Rescue ($300), local tech help in NYC, web development and AI implementation.",
  "/services",
);

export default function ServicesPage() {
  return (
    <main className="marketing-page wrap">
      <header className="page-intro">
        <p className="eyebrow">New York City &amp; remote</p>
        <h1>
          Services &amp; pricing<em>.</em>
        </h1>
        <p>
          Choose a service to see examples, what’s included and how to get
          started. We’ll confirm the scope and cost before you commit.
        </p>
      </header>
      <ServiceCards withPricing />
      <section className="section prose-section">
        <h2>
          How quotes work<span>.</span>
        </h2>
        <p>
          Website Tech Rescue covers one qualifying website issue for $300.
          We’ll confirm we can reproduce it, test the fix and roll it back
          safely. You approve the scope and delivery window before payment.
        </p>
        <p>
          For local visits, web development and AI projects, we’ll review your
          request and send a separate quote. If you’ve worked with us before,
          include your project name so we can pick up where we left off.
        </p>
      </section>
      <ClosingCta />
      <div className="section-spacer" />
    </main>
  );
}
