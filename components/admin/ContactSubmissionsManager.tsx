"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Inbox, Mail, RefreshCw, Search, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { ContactSubmission } from "@/lib/supabase";
import { serviceOptions } from "@/lib/content/site";
import {
  updateContactSubmissionStatus,
  deleteContactSubmission,
} from "@/lib/actions/admin-contact";

const statuses = ["new", "read", "replied"] as const;
type Status = (typeof statuses)[number];
const filters = ["all", ...statuses] as const;

const receivedAt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

const headers = [
  ["Website", "Website", "Not provided"],
  ["Location", "Location", "Not provided"],
  [
    "Platform / host / repository",
    "Platform or tools",
    "Not sure / not provided",
  ],
  ["Preferred timing", "Preferred timing", "Not provided"],
  ["Inquiry context", "Source", ""],
] as const;

// Only interpret the exact envelope written by formatContactMessage. Older
// submissions and unexpected formats must still show the complete original.
function readInquiry(message: string) {
  const fallback = { service: "Inquiry", body: message, details: [] };
  const marker = "\n\n--- REQUEST ---\n";
  const boundary = message.indexOf(marker);
  if (boundary < 0) return fallback;

  const [serviceLine, ...lines] = message.slice(0, boundary).split("\n");
  if (!serviceLine.startsWith("Service: ") || lines.length !== headers.length)
    return fallback;
  const id = serviceLine.slice("Service: ".length);
  const service =
    id === "general"
      ? "General inquiry"
      : serviceOptions.find((item) => item.value === id)?.label;
  if (!service) return fallback;

  const details = [];
  for (const [i, [key, label, placeholder]] of headers.entries()) {
    const prefix = `${key}: `;
    if (!lines[i].startsWith(prefix)) return fallback;
    const value = lines[i].slice(prefix.length);
    if (value && value !== placeholder) details.push({ label, value });
  }
  return { service, body: message.slice(boundary + marker.length), details };
}

export function ContactSubmissionsManager({
  submissions,
}: {
  submissions: ContactSubmission[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [query, setQuery] = useState("");

  const handleStatusChange = (id: number, status: Status) => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateContactSubmissionStatus(id, status);
        if (!result.success) {
          setError(
            result.error ||
              "Unable to update the status. Refresh the inbox and try again.",
          );
        }
      } catch {
        setError(
          "Could not confirm the status change. Refresh the inbox before trying again.",
        );
      }
    });
  };

  const handleDelete = (id: number) => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteContactSubmission(id);
        if (!result.success) {
          setError(
            result.error ||
              "Unable to delete the submission. Refresh the inbox and try again.",
          );
        }
      } catch {
        setError(
          "Could not confirm the deletion. Refresh the inbox before trying again.",
        );
      }
    });
  };

  const search = query.trim().toLowerCase();
  const matches = submissions
    .map((submission) => ({ submission, ...readInquiry(submission.message) }))
    .filter(({ submission, service }) =>
      [submission.name, submission.email, service, submission.message].some(
        (field) => field.toLowerCase().includes(search),
      ),
    );
  const resultsFor = (status: typeof filter) =>
    status === "all"
      ? matches
      : matches.filter(
          ({ submission }) => (submission.status || "new") === status,
        );
  const visible = resultsFor(filter);

  return (
    <section aria-label="Contact submissions" aria-busy={isPending}>
      <div className="mb-6 flex flex-col-reverse gap-4 border-b border-black/15 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter by status"
          className="flex flex-wrap gap-1 sm:gap-2"
        >
          {filters.map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filter === status}
              className="flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium capitalize hover:bg-black/5 aria-pressed:bg-[#191a18] aria-pressed:text-white sm:px-4"
              onClick={() => setFilter(status)}
            >
              {status}
              <span
                className={`font-mono text-xs ${filter === status ? "text-orange-300" : "text-[#61635b]"}`}
              >
                {resultsFor(status).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-black/20 bg-white px-3 focus-within:ring-2 focus-within:ring-[#ff5726]">
            <Search
              size={17}
              aria-hidden="true"
              className="shrink-0 text-[#61635b]"
            />
            <input
              type="search"
              aria-label="Search inquiries"
              placeholder="Search inquiries"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-h-11 w-full min-w-0 outline-none placeholder:text-[#61635b] sm:text-sm lg:w-64"
            />
          </label>
          <button
            type="button"
            aria-label="Refresh inbox"
            disabled={isPending}
            className="grid size-11.5 shrink-0 place-items-center rounded-lg border border-black/20 bg-white hover:border-black disabled:opacity-50"
            onClick={() => {
              setError(null);
              startTransition(() => router.refresh());
            }}
          >
            <RefreshCw aria-hidden="true" size={17} />
          </button>
        </div>
      </div>

      <p role="status" className="sr-only">
        {isPending ? "Updating inbox…" : `${visible.length} inquiries shown`}
      </p>
      {error && (
        <div
          role="alert"
          className="sticky top-3 z-10 mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
        >
          {error}
        </div>
      )}
      {visible.length === 0 && (
        <div className="grid justify-items-center gap-4 rounded-xl border border-black/15 bg-white p-12 text-center">
          <Inbox size={30} strokeWidth={1.5} aria-hidden="true" />
          {submissions.length === 0 ? (
            <p>No contact submissions yet.</p>
          ) : (
            <>
              <p>No inquiries match these filters.</p>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Show all inquiries
              </button>
            </>
          )}
        </div>
      )}

      <div className="grid gap-5">
        {visible.map(({ submission, service, body, details }) => (
          <article
            key={submission.id}
            aria-label={`Inquiry from ${submission.name}`}
            className="min-w-0"
          >
            <Card className="grid gap-0 overflow-hidden border-black/15 bg-white py-0 shadow-none [overflow-wrap:anywhere] md:grid-cols-[minmax(15rem,30%)_1fr]">
              <header className="flex min-w-0 flex-col items-start gap-2 border-b border-black/10 bg-black/[0.015] p-5 sm:p-7 md:border-r md:border-b-0">
                <h2 className="text-xl leading-tight font-semibold tracking-tight">
                  {submission.name}
                </h2>
                <a
                  href={`mailto:${encodeURIComponent(submission.email).replace("%40", "@")}`}
                  aria-label={`Reply to ${submission.name} by email at ${submission.email}`}
                  className="flex max-w-full items-start gap-2 text-sm underline decoration-black/25 underline-offset-4 hover:decoration-black"
                >
                  <Mail
                    size={15}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                  />
                  <span>{submission.email}</span>
                </a>
                <time
                  className="text-xs text-[#61635b]"
                  dateTime={submission.created_at || undefined}
                >
                  {submission.created_at
                    ? receivedAt.format(new Date(submission.created_at))
                    : "Unknown date"}
                </time>
                <div className="mt-3 flex items-center gap-2">
                  <Select
                    value={submission.status || "new"}
                    onValueChange={(value) =>
                      handleStatusChange(submission.id, value as Status)
                    }
                    disabled={isPending}
                  >
                    <SelectTrigger
                      className="min-h-10 w-32 border-black/20 bg-white shadow-none"
                      aria-label={`Status for ${submission.name}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-2 rounded-full ${submission.status === "replied" ? "bg-emerald-600" : submission.status === "read" ? "bg-stone-400" : "bg-[#ff5726]"}`}
                      />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status[0].toUpperCase() + status.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-10 text-[#61635b] hover:bg-red-50 hover:text-red-800"
                        disabled={isPending}
                        aria-label={`Delete submission from ${submission.name}`}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete submission?</AlertDialogTitle>
                        <AlertDialogDescription className="[overflow-wrap:anywhere]">
                          This will permanently delete the contact submission
                          from {submission.name}. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-red-700 text-white hover:bg-red-800"
                          onClick={() => handleDelete(submission.id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </header>
              <div className="min-w-0 p-5 sm:p-7">
                <h3 className="mb-2 text-lg font-semibold tracking-tight">
                  {service}
                </h3>
                <p className="leading-relaxed whitespace-pre-wrap text-[#353832]">
                  {body}
                </p>
                {details.length > 0 && (
                  <dl className="mt-5 grid gap-4 border-t border-black/10 pt-5 sm:grid-cols-2">
                    {details.map(({ label, value }) => (
                      <div key={label}>
                        <dt className="font-mono text-xs tracking-wider text-[#61635b] uppercase">
                          {label}
                        </dt>
                        <dd className="mt-1 text-sm">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </Card>
          </article>
        ))}
      </div>
    </section>
  );
}
