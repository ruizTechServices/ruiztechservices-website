import type { privacyPolicy } from "@/lib/content/legal";

export function LegalPage({ document }: { document: typeof privacyPolicy }) {
  return (
    <main className="marketing-page wrap">
      <article className="mx-auto max-w-3xl py-14 sm:py-20">
        <header className="mb-10 border-b border-black/15 pb-8">
          <p className="eyebrow">Last updated {document.lastUpdated}</p>
          <h1>{document.title}</h1>
        </header>
        {document.sections.map(({ heading, content }) => (
          <section className="mb-9" key={heading}>
            <h2 className="mb-3 text-2xl tracking-tight">{heading}</h2>
            <p className="whitespace-pre-line text-[#484a42]">{content}</p>
            {heading === "Contact" && (
              <a
                className="mt-2 inline-block underline underline-offset-4 [overflow-wrap:anywhere]"
                href={`mailto:${document.contactEmail}`}
              >
                {document.contactEmail}
              </a>
            )}
          </section>
        ))}
      </article>
    </main>
  );
}
