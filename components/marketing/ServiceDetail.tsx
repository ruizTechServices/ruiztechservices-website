import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { services, type ServiceId } from "@/lib/content/services";

type ServiceDetailProps = {
  id: ServiceId;
  description: string;
  examples: string[];
  deliverables: string[];
  questions: string[][];
  nextStep: string;
  exampleProject?: { href: string; label: string };
};

export function ServiceDetail({
  id,
  description,
  examples,
  deliverables,
  questions,
  nextStep,
  exampleProject,
}: ServiceDetailProps) {
  const service = services.find((item) => item.id === id)!;
  const requestLink = (
    <Link href={`/contact?service=${id}`} className="cta">
      {service.cta} <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
  return (
    <main className="marketing-page wrap">
      <header className="detail-hero">
        <div>
          <p className="eyebrow">
            <Link href="/services">Services &amp; pricing</Link> /{" "}
            {id === "local-tech-help" ? "NYC" : "Remote"}
          </p>
          <h1>
            {service.title}
            <em>.</em>
          </h1>
          <p className="hero-lede">{description}</p>
          <div className="hero-actions">
            {requestLink}
            <span>{service.price}</span>
          </div>
        </div>
        <div className="hero-art">
          <Image
            src={`/illustrations/${id}.webp`}
            alt=""
            width={300}
            height={300}
            quality={90}
            priority
          />
        </div>
      </header>

      <div className="scope-grid">
        {[
          { title: "What we can help with", items: examples },
          { title: "What you get", items: deliverables },
        ].map(({ title, items }, index) => (
          <section key={title}>
            <h2>{title}</h2>
            <ul>
              {items.map((text) => (
                <li key={text}>
                  <Check size={18} aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
            {index === 0 && exampleProject && (
              <Link href={exampleProject.href} className="text-link">
                {exampleProject.label}{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
          </section>
        ))}
      </div>

      <section className="section faq-section">
        <h2>
          Before we start<span>.</span>
        </h2>
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <section className="closing-cta">
        <div>
          <h2>Tell us what you need.</h2>
          <p>{nextStep}</p>
        </div>
        {requestLink}
      </section>
      <div className="section-spacer" />
    </main>
  );
}
