"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  ChevronDown,
  Copy,
  Mail,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { submitContactForm } from "@/lib/actions/contact";
import { serviceOptions, site } from "@/lib/content/site";
import {
  contactEmailDraft,
  prepareContactEmail,
} from "@/lib/forms/contactEmail";
import type { ContactInput } from "@/lib/forms/contactSchema";
import styles from "./contact.module.css";

type Service = ContactInput["service"];
const messagePrompts: Record<Service, string> = {
  "tech-rescue":
    "Which page is affected? What should happen, and what happens instead?",
  "local-tech-help":
    "What device or setup needs attention? Tell us what you’ve tried so far.",
  "web-development":
    "What are you building, who will use it and what should they be able to do?",
  "ai-implementation":
    "Describe a task you repeat, the tools involved and what you’d like AI to do.",
  general: "What would you like to fix, build or follow up on?",
};

export function ContactForm({
  initialService = "general",
  source = "",
  backendAvailable = true,
}: {
  initialService?: Service;
  source?: string;
  backendAvailable?: boolean;
}) {
  const [state, action, pending] = useActionState(submitContactForm, {});
  const [service, setService] = useState(initialService);
  const [values, setValues] = useState({
    name: undefined as string | undefined,
    email: undefined as string | undefined,
    message: "",
    websiteUrl: "",
    location: "",
    platform: "",
    tools: "",
    timing: "",
  });
  const [consent, setConsent] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [emailError, setEmailError] = useState("");
  const update = (key: keyof typeof values, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  // Session details are editable suggestions. Never overwrite a visitor’s
  // changes, including an intentionally cleared field, as auth finishes loading.
  const { user } = useAuth();
  const accountName =
    user?.user_metadata?.full_name ?? user?.user_metadata?.name;
  const name =
    values.name ?? (typeof accountName === "string" ? accountName : "");
  const email = values.email ?? user?.email ?? "";

  const followUp = source === "Project follow-up";
  const billing = source === "Account and billing";
  const rescue = service === "tech-rescue";
  const website = rescue || service === "web-development";
  const local = service === "local-tech-help";
  const ai = service === "ai-implementation";

  const prompt =
    service === "general" && followUp
      ? "Which project did we work on, and what would you like to change?"
      : service === "general" && billing
        ? "What do you need help with on your account?"
        : messagePrompts[service];

  // Keep each service’s draft while switching, but send only the visible fields.
  const { body: emailBody, href: emailHref } = contactEmailDraft({
    name,
    email,
    service,
    source,
    message: values.message,
    timing: values.timing,
    websiteUrl: website ? values.websiteUrl : "",
    location: local ? values.location : "",
    platform: ai ? values.tools : website ? values.platform : "",
  });
  const error = emailError || state.error;

  function openDraft(formData: FormData) {
    const result = prepareContactEmail(formData);
    if (!result.success) {
      setEmailError(result.error);
      return;
    }
    setEmailError("");
    window.location.href = result.href;
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(emailBody);
      setCopyStatus(`Copied. Paste it into an email to ${site.email}.`);
    } catch {
      setCopyStatus(`Copy your message from the form and email ${site.email}.`);
    }
  }

  if (state.success) {
    return (
      <div className={`${styles.panel} ${styles.success}`} role="status">
        <CheckCircle size={40} aria-hidden />
        <h2>Request received.</h2>
        <p>
          We’ve saved your request for review. We’ll reply to{" "}
          <strong>{email}</strong> to confirm the scope and timing before you
          book or pay.
        </p>
        {rescue && (
          <p>
            Before we accept the job, we’ll check that we can reproduce the
            issue and agree with you on how to verify the fix.
          </p>
        )}
        <Link href="/projects" className="text-link">
          Explore our work <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <section className={styles.panel} aria-labelledby="request-title">
      <h2 id="request-title">
        {followUp
          ? "Project follow-up"
          : billing
            ? "Account and billing"
            : "Your request"}
      </h2>
      <p className={styles.subtitle}>
        {backendAvailable
          ? "No account or payment needed."
          : "Online submission is unavailable. Review the draft in your email app and press Send there."}
      </p>
      <form action={backendAvailable ? action : openDraft} aria-busy={pending}>
        <fieldset disabled={pending} className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="service">Service</label>
            <div className={styles.select}>
              <select
                id="service"
                name="service"
                value={service}
                onChange={(event) => setService(event.target.value as Service)}
                required
              >
                {serviceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} aria-hidden />
            </div>
            {rescue && (
              <p className={styles.hint}>
                $300 for one accepted website issue.{" "}
                <Link href="/tech-rescue-sprint" target="_blank">
                  See what’s covered
                </Link>
              </p>
            )}
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => update("name", e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>
          </div>
          {website && (
            <div className={styles.field}>
              <label htmlFor="websiteUrl">
                Website link {!rescue && <span>(optional)</span>}
              </label>
              <input
                id="websiteUrl"
                name="websiteUrl"
                type="url"
                autoComplete="url"
                placeholder="https://example.com"
                required={rescue}
                maxLength={500}
                value={values.websiteUrl}
                onChange={(e) => update("websiteUrl", e.target.value)}
              />
            </div>
          )}
          <div className={styles.row}>
            {(website || ai) && (
              <div className={styles.field}>
                <label htmlFor="platform">
                  {ai ? "Current tools" : "Platform or host"}{" "}
                  <span>(optional)</span>
                </label>
                <input
                  id="platform"
                  name="platform"
                  maxLength={250}
                  placeholder={
                    ai ? "Gmail, Excel, Slack…" : "WordPress, Vercel…"
                  }
                  value={ai ? values.tools : values.platform}
                  onChange={(e) =>
                    update(ai ? "tools" : "platform", e.target.value)
                  }
                />
              </div>
            )}
            {local && (
              <div className={styles.field}>
                <label htmlFor="location">
                  Neighborhood or borough <span>(optional)</span>
                </label>
                <input
                  id="location"
                  name="location"
                  placeholder="Fordham, Bronx"
                  maxLength={150}
                  value={values.location}
                  onChange={(e) => update("location", e.target.value)}
                  aria-describedby="location-help"
                />
                <p id="location-help" className={styles.hint}>
                  No street address needed.
                </p>
              </div>
            )}
            <div className={styles.field}>
              <label htmlFor="timing">
                Preferred timing <span>(optional)</span>
              </label>
              <input
                id="timing"
                name="timing"
                maxLength={150}
                placeholder="Any deadline or preferred day?"
                value={values.timing}
                onChange={(e) => update("timing", e.target.value)}
              />
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="message">
              Your message <span>(at least 20 characters)</span>
            </label>
            <textarea
              id="message"
              name="message"
              required
              minLength={20}
              maxLength={5000}
              rows={4}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder={prompt}
              aria-describedby="message-help"
            />
            <p id="message-help" className={styles.hint}>
              Leave out passwords, payment details and private customer data.
            </p>
          </div>
          <div className={styles.honeypot} aria-hidden>
            <label htmlFor="companyWebsite">Leave this field empty</label>
            <input
              id="companyWebsite"
              name="companyWebsite"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <input type="hidden" name="source" value={source} />
          <label className={styles.consent}>
            <input
              type="checkbox"
              name="privacy"
              value="accepted"
              required
              // React resets uncontrolled fields after a server action, even on a retry.
              defaultChecked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              I’ve read the{" "}
              <Link href="/privacy" target="_blank">
                privacy notice
              </Link>{" "}
              and agree to be contacted about this request.
            </span>
          </label>
          {error && (
            <div className={styles.error} role="alert">
              <AlertCircle size={20} aria-hidden />
              <p>{error}</p>
            </div>
          )}
          <button type="submit" className="cta" disabled={pending}>
            {pending
              ? "Sending…"
              : backendAvailable
                ? "Send request"
                : "Continue in email"}
            <ArrowRight size={18} aria-hidden />
          </button>
        </fieldset>
      </form>
      <div className={styles.alternatives}>
        <a href={emailHref}>
          <Mail size={16} aria-hidden />
          Open an email draft
        </a>
        {(error || !backendAvailable) && (
          <>
            <button type="button" onClick={copyRequest}>
              <Copy size={16} aria-hidden />
              Copy request text
            </button>
            <p role="status" className={styles.hint}>
              {copyStatus}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
