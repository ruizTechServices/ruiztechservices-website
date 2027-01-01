import { ServiceDetail } from "@/components/marketing/ServiceDetail";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "Local Tech Help in NYC",
  "Get hands-on help with computer setup, printers, Wi-Fi, software updates and files for NYC homes and small businesses. Request a quote from Gio Ruiz.",
  "/local-tech-help",
);

export default function LocalTechHelpPage() {
  return (
    <ServiceDetail
      id="local-tech-help"
      description="Printer offline again? New laptop still in the box? I help NYC households and small businesses get everyday devices working and explain each step in English or Spanish."
      examples={[
        "Set up a computer or install a supported software update",
        "Reconnect a printer and run a test print from your device",
        "Troubleshoot Wi-Fi and device connection settings",
        "Organize files and review backup options",
      ]}
      deliverables={[
        "A review of your device, the issue and your neighborhood",
        "Confirmation of price, location and availability before booking",
        "Hands-on troubleshooting and a check of the result with you",
        "Steps you can follow next time, or advice on when to bring in a specialist",
      ]}
      questions={[
        [
          "Can you come to my home or business?",
          "I review on-site requests in New York City. Share your neighborhood or borough first. I’ll confirm travel, availability and cost with you before we book.",
        ],
        [
          "What should I prepare?",
          "Keep the device, charger and any relevant accessories handy. Back up important files first. You can sign in yourself during the visit. Never put passwords or private documents in the form.",
        ],
        [
          "Do you repair damaged hardware?",
          "I focus on setup and troubleshooting. Physical repairs, specialist data recovery, network installation and provider outages may require another specialist. I’ll flag this during review.",
        ],
      ]}
      nextStep="Include your device, what’s going wrong and your NYC neighborhood."
    />
  );
}
