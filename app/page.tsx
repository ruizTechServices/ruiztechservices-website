import { MarketingHome } from "@/components/marketing/MarketingHome";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "NYC Tech Help, Website Rescue, Web Development & AI",
  "Work directly with Gio Ruiz for website fixes, local tech support in NYC, custom websites, apps and AI workflows. Request help without an account.",
  "/",
);
export default function Home() {
  return <MarketingHome />;
}
