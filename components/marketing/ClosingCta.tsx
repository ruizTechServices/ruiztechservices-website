import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ClosingCta() {
  return (
    <section className="closing-cta">
      <div>
        <h2>What can I help you with?</h2>
        <p>Tell me about a new project or follow up on a previous one.</p>
      </div>
      <Link href="/contact" className="cta">
        Get in touch <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}
