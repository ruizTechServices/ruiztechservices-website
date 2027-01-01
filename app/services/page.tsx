import { ServiceCards } from "@/components/marketing/ServiceCards";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "Services & pricing",
  "Compare Website Tech Rescue for $300, local tech help in New York City, web development and AI implementation with Gio Ruiz.",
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
          started. I’ll confirm the scope and cost before you commit.
        </p>
      </header>
      <ServiceCards withPricing />
      <section className="section prose-section">
        <h2>
          How quotes work<span>.</span>
        </h2>
        <p>
          Website Tech Rescue covers one qualifying website issue for $300. I’ll
          confirm that I can reproduce it, test the fix and roll it back safely.
          You approve the scope and delivery window before payment.
        </p>
        <p>
          For local visits, web development and AI projects, I’ll review your
          request and send a separate quote. If you’ve worked with me before,
          include your project name so we can pick up where we left off.
        </p>
      </section>
      <ClosingCta />
      <div className="section-spacer" />
    </main>
  );
}
