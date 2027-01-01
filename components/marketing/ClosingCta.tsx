import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ClosingCta() {
  return (
    <section className="closing-cta">
      <div>
        <h2>What can we help you with?</h2>
        <p>Tell us about a new project or follow up on a previous one.</p>
      </div>
      <Link href="/contact" className="cta">
        Get in touch <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}
