// app/privacy/page.tsx
import { privacyPolicy } from "@/lib/content/legal";

import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  privacyPolicy.title,
  privacyPolicy.description,
  "/privacy",
);

export default function PrivacyPage() {
  return <LegalPage document={privacyPolicy} />;
}
