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
    "One accepted website blocker with one written success criterion. The examples on this page are alternatives, not a bundle. If the request is larger, I’ll explain that before you pay.",
  ],
  ["What falls outside the $300 scope?", job.exclusions.join(". ") + "."],
  [
    "When do I pay?",
    "After I reproduce the issue, verify safe access and rollback, and you approve the written scope and delivery window. The full $300 payment comes before work begins.",
  ],
  [
    "Is my website eligible?",
    "Send the website link and any platform or hosting details you know. Requests are reviewed for safe access, testing, and rollback before acceptance. Not every website or issue qualifies.",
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
    "A new website or larger development project needs a separate scope and quote. Choose the website project option on the inquiry form.",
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
