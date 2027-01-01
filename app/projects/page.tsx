import { CaseStudyCard } from "@/components/sections/CaseStudyCard";
import { caseStudies } from "@/lib/content/caseStudies";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { pageMetadata } from "@/lib/content/site";
export const metadata = pageMetadata(
  "Projects & code",
  "Explore developer tools, an interactive soundboard and an AI chat app. Try the demos and see how the code handles data, audio and user access.",
  "/projects",
);
export default function ProjectsPage() {
  return (
    <main className="marketing-page wrap">
      <header className="page-intro">
        <p className="eyebrow">Selected projects</p>
        <h1>
          See the work.
          <br />
          <em>Explore the code.</em>
        </h1>
        <p>
          See how we approach everyday development problems. Try a demo or
          follow the code to see how each project works.
        </p>
      </header>
      <div className="project-grid project-detail-grid">
        {caseStudies.map((project) => (
          <CaseStudyCard key={project.id} caseStudy={project} />
        ))}
      </div>
      <div className="section">
        <ClosingCta />
      </div>
    </main>
  );
}
