import { MarketingHome } from "@/components/marketing/MarketingHome";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "NYC Tech Help, Website Rescue, Web Development & AI",
  "Get website fixes, NYC tech support, custom websites, apps and AI workflows from ruizTechServices. Request help without an account.",
  "/",
);
export default function Home() {
  return <MarketingHome />;
}
