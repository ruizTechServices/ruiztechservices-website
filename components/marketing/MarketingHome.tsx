import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowDown, MapPin } from "lucide-react";
import { ServiceCards } from "@/components/marketing/ServiceCards";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { CaseStudyCard } from "@/components/sections/CaseStudyCard";
import { caseStudies } from "@/lib/content/caseStudies";
import { site } from "@/lib/content/site";

export function MarketingHome() {
  return (
    <main className="marketing-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: site.name,
            legalName: site.legalName,
            url: site.origin,
            email: site.email,
            founder: { "@type": "Person", name: "Luis Giovanni Ruiz" },
            areaServed: "New York City",
            sameAs: [
              "https://github.com/ruizTechServices",
              "https://www.luis-ruiz.com/",
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <section className="home-hero wrap">
        <div className="hero-copy">
          <p className="eyebrow hero-location">
            <MapPin size={16} strokeWidth={2.4} aria-hidden="true" />
            New York City <span aria-hidden="true">/</span> On-site &amp; remote
          </p>
          <h1>
            Tech problems,
            <br />
            <em>solved.</em>
          </h1>
          <p className="hero-lede">
            I’m Gio Ruiz. I fix websites, build web apps and set up AI workflows
            for business owners and developers. In NYC, I also help with
            computers, printers and Wi-Fi.
          </p>
          <div className="hero-actions">
            <Link href="/contact" className="cta">
              Get tech help <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <a href="#services" className="cta cta-outline">
              Explore services <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <Image
            src="/illustrations/workstation.webp"
            width={1402}
            height={1122}
            quality={90}
            sizes="(max-width: 760px) 80vw, (max-width: 1300px) 40vw, 500px"
            priority
            alt=""
          />
        </div>
      </section>
      <section id="services" className="home-services">
        <div className="wrap">
          <div className="section-heading">
            <h2>
              How I can help<span>.</span>
            </h2>
            <Link className="text-link" href="/services">
              Services &amp; pricing <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <ServiceCards />
        </div>
      </section>
      <section className="section wrap">
        <div className="section-heading">
          <h2>
            Selected work<span>.</span>
          </h2>
          <Link href="/projects" className="text-link">
            All projects &amp; code <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="project-grid">
          {caseStudies.slice(0, 2).map((project) => (
            <CaseStudyCard key={project.id} caseStudy={project} compact />
          ))}
        </div>
      </section>
      <section className="about-strip wrap">
        <div>
          <p className="eyebrow">Behind the work</p>
          <h2>
            Work directly with Gio<span>.</span>
          </h2>
        </div>
        <div>
          <p>
            I’m a Bronx-born developer and the founder of ruizTechServices. From
            your first question to your next project, you’ll work with me. We’ll
            agree on a price and a plan before I start. I can walk you through
            the results in English or Spanish.
          </p>
          <Link href="/about_us" className="text-link">
            More about me <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <div className="wrap section">
        <ClosingCta />
      </div>
    </main>
  );
}
