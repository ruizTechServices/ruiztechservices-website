import { isContactBackendAvailable } from "@/lib/forms/contactAvailability";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContactInfo } from "@/components/sections/ContactInfo";
import { pageMetadata, serviceOptions } from "@/lib/content/site";
import styles from "@/components/forms/contact.module.css";

export const metadata = pageMetadata(
  "Request tech help",
  "Contact Gio Ruiz for Website Tech Rescue, local NYC tech help, web development or AI implementation. No account or payment required.",
  "/contact",
);

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, backendAvailable] = await Promise.all([
    searchParams,
    isContactBackendAvailable(),
  ]);
  const requested =
    typeof params.service === "string"
      ? params.service
      : params.job === "tech-rescue-sprint"
        ? "tech-rescue"
        : params.audience
          ? "local-tech-help"
          : "general";
  const initialService =
    serviceOptions.find((option) => option.value === requested)?.value ??
    "general";
  const source =
    typeof params.project === "string"
      ? params.project
          .replace(/[\r\n]+/g, " ")
          .slice(0, 150)
          .toWellFormed()
      : "";

  return (
    <main className="marketing-page">
      <div className={`wrap ${styles.layout}`}>
        <header className={styles.intro}>
          <p className="eyebrow">Contact</p>
          <h1>How can I help?</h1>
          <p>
            I’m Gio Ruiz. Tell me what’s broken, what you’d like to build, or
            where we left off. I’ll reply by email with next steps, pricing and
            timing.
          </p>
        </header>
        <ContactForm
          key={`${initialService}:${source}`}
          initialService={initialService}
          source={source}
          backendAvailable={backendAvailable}
        />
        <ContactInfo />
      </div>
    </main>
  );
}
