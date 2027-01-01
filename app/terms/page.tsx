// app/terms/page.tsx
import { termsOfService } from "@/lib/content/legal";

import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  termsOfService.title,
  termsOfService.description,
  "/terms",
);

export default function TermsPage() {
  return <LegalPage document={termsOfService} />;
}
