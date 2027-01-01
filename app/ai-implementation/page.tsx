import { ServiceDetail } from "@/components/marketing/ServiceDetail";
import { pageMetadata } from "@/lib/content/site";

export const metadata = pageMetadata(
  "AI Implementation",
  "Add AI to a real business workflow. Plan a pilot for document search, intake, summaries or reply drafts with human review and clear usage costs.",
  "/ai-implementation",
);

export default function AIImplementationPage() {
  return (
    <ServiceDetail
      id="ai-implementation"
      description="Start with one task your team repeats. We connect AI to your existing tools and build in a human review step before anyone acts on the results."
      examples={[
        "Sort incoming requests and draft replies for your team to approve",
        "Search internal guides and show the sources behind an answer",
        "Turn long notes into a summary and a list of follow-up tasks",
        "Add a model API to your app with usage limits and error handling",
      ]}
      deliverables={[
        "A review of the workflow, data permissions and running costs",
        "A focused pilot built around one agreed task",
        "Tests with sample inputs, including unclear or incomplete requests",
        "A walkthrough covering human review, common failures and the manual fallback",
      ]}
      exampleProject={{
        href: "/projects#nucleus",
        label: "Explore the Nucleus AI integration",
      }}
      questions={[
        [
          "How do we know if AI will help?",
          "We pick a measurable goal such as reducing the time spent drafting replies. We compare sample results with your current process and check how often a person needs to correct them.",
        ],
        [
          "What data do you need?",
          "Start with a made-up example. Before connecting real data, we’ll agree on access, what a provider can process and which information stays out of the workflow.",
        ],
        [
          "Can the AI make mistakes?",
          "Yes. The pilot includes a way to review results, correct mistakes and take over manually. You decide which actions need approval.",
        ],
        [
          "How does pricing work?",
          "We quote implementation separately from ongoing software or API usage. We’ll estimate recurring costs based on the number and size of the tasks you expect.",
        ],
      ]}
      nextStep="Describe one repetitive task and the tools you use. Leave out confidential data."
    />
  );
}
