import { ServiceDetail } from "@/components/marketing/ServiceDetail";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "Local Tech Help in NYC",
  "Request a quote from ruizTechServices for hands-on help with computers, printers, Wi-Fi, software updates and files at your NYC home or small business.",
  "/local-tech-help",
);

export default function LocalTechHelpPage() {
  return (
    <ServiceDetail
      id="local-tech-help"
      description="Printer offline again? New laptop still in the box? We help NYC households and small businesses get their devices working and explain each step in English or Spanish."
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
          "We review requests for on-site visits in New York City. Tell us your neighborhood or borough so we can confirm travel, availability and cost with you before booking.",
        ],
        [
          "What should I prepare?",
          "Keep the device, charger and any relevant accessories handy. Back up important files first. You can sign in yourself during the visit. Never put passwords or private documents in the form.",
        ],
        [
          "Do you repair damaged hardware?",
          "We focus on setup and troubleshooting. Physical repairs, data recovery, network installation and provider outages may require a specialist. We’ll let you know when we review your request.",
        ],
      ]}
      nextStep="Include your device, what’s going wrong and your NYC neighborhood."
    />
  );
}
