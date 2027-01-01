import { ServiceDetail } from "@/components/marketing/ServiceDetail";
import { getJobBySlug } from "@/lib/jobs/jobs";
import { pageMetadata } from "@/lib/content/site";
export const metadata = pageMetadata(
  "Website Tech Rescue — $300",
  "One pre-qualified website blocker fixed for $300. Scope, safe access, testing, and rollback reviewed before acceptance and payment.",
  "/tech-rescue-sprint",
);
const job = getJobBySlug("tech-rescue-sprint")!;
const faqs = [
  [
    "What does $300 cover?",
    "One accepted website issue. We’ll agree in writing on one way to verify the fix. Each example on this page is a separate job. If your request needs more work, we’ll explain why before you pay.",
  ],
  ["What falls outside the $300 scope?", job.exclusions.join(". ") + "."],
  [
    "When do I pay?",
    "First, we reproduce the issue and verify we can access the site safely and roll back the fix. Once we accept the request and you approve the written scope and delivery window, the full $300 is due before work begins.",
  ],
  [
    "Is my website eligible?",
    "Send us the link and any platform or hosting details you know. Before accepting a request, we check that we can access your site safely, test the fix and undo it if needed. Not every website or issue qualifies.",
  ],
  [
    "How quickly will it be done?",
    "We agree on the delivery window before payment. It depends on the issue, access, and availability. Sending a request does not book emergency or same-day service.",
  ],
  [
    "Will this guarantee more customers?",
    "No. The service fixes the agreed technical blocker. Traffic, leads, sales, and search rankings depend on factors beyond that single fix.",
  ],
  [
    "What if I need a new website?",
    "New websites and larger development projects need a separate scope and quote. Choose Web Development on the inquiry form.",
  ],
];
export default function TechRescuePage() {
  return (
    <ServiceDetail
      id="tech-rescue"
      description={job.subheadline}
      examples={job.problemsSolved}
      deliverables={job.deliverables}
      questions={faqs}
      nextStep="Send the link, what happened and what you expected. No payment or account needed for a review."
    />
  );
}
