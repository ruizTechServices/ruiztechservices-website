import Link from "next/link";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { pageMetadata } from "@/lib/content/site";
export const metadata = pageMetadata(
  "About us",
  "Learn how ruizTechServices helps NYC residents, businesses and developers with local tech support, website fixes, web development and AI workflows.",
  "/about_us",
);
export default function AboutPage() {
  return (
    <main className="marketing-page wrap">
      <header className="page-intro">
        <p className="eyebrow">About ruizTechServices</p>
        <h1>
          Tech help
          <br />
          <em>in plain language.</em>
        </h1>
        <p>
          Whether a printer won’t connect or a booking form won’t submit,
          ruizTechServices helps you find the problem and decide what to do
          next. We also build websites, web apps and AI workflows.
        </p>
      </header>
      <div className="about-content">
        <section>
          <h2>What to expect.</h2>
          <p>
            Tell us what you’re trying to do and where you’re stuck. We can
            talk through the options in English or Spanish. Together, we’ll
            agree on the scope and price before work begins.
          </p>
          <p>
            Recent work in NYC includes upgrading an operating system,
            reconnecting a printer and organizing a customer’s files. Our web
            projects include developer tools, an interactive soundboard and
            an AI chat app.
          </p>
          <Link href="/projects" className="text-link">
            Explore the projects and their code
          </Link>
        </section>
        <section>
          <h2>How we check our work.</h2>
          <p>
            We agree on how to test the result and show you what changed. If
            your request needs a specialist or falls outside our scope, we’ll
            tell you. We use AI tools in development and take responsibility
            for reviewing and testing the work we deliver.
          </p>
          <p>
            ruizTechServices LLC was formed in New York on September 7, 2024.
            We serve NYC residents and small businesses and handle website
            projects remotely when appropriate.
          </p>
        </section>
      </div>
      <div className="section">
        <ClosingCta />
      </div>
    </main>
  );
}
