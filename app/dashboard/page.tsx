import Link from "next/link";
import { ArrowRight, ArrowUpRight, CreditCard, Wallet } from "lucide-react";
import { BalanceBadge } from "@/components/sections/BalanceBadge";
import { createCustomerPortalSession } from "@/lib/actions/stripe";
import { services } from "@/lib/content/services";
import { env } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Customer dashboard",
  description: "Follow up on a project, request help or manage your account.",
};

async function billingAvailable() {
  // The inquiry-only project has no user_credits table. Check availability
  // without fetching any balances before mounting the legacy billing tools.
  if (!env.STRIPE_SECRET_KEY?.trim()) return false;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("user_credits")
    .select("credits", { head: true })
    .limit(1)
    .abortSignal(AbortSignal.timeout(3000));
  return !error;
}

export default async function DashboardPage() {
  const showBilling = await billingAvailable();

  return (
    <main className="min-h-[65vh] bg-[#f8f8f4] py-10 text-[#191a18] sm:py-16">
      <div className="wrap">
        <header className="mb-10">
          <p className="eyebrow">Customer dashboard</p>
          <h1 className="text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">
            Welcome back.
          </h1>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
          <section className="rounded-xl border border-black/15 bg-white px-5 py-6 sm:px-8 sm:py-8">
            <h2 className="text-2xl font-semibold tracking-tight">
              Start a new request
            </h2>
            <p className="mt-2 text-[#5b5d57]">
              Choose a service to open the right form.
            </p>
            <ul className="mt-6 divide-y divide-black/10 border-y border-black/10">
              {services.map(({ id, title, icon: Icon }) => (
                <li key={id}>
                  <Link
                    href={`/contact?service=${id}`}
                    className="group flex min-h-18 items-center gap-4 py-4 font-medium sm:text-lg"
                  >
                    <Icon
                      size={23}
                      strokeWidth={1.7}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                    <span className="group-hover:underline group-hover:underline-offset-4">
                      {title}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={20}
                      className="ml-auto shrink-0 group-hover:text-[#c93609]"
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/services" className="text-link mt-6">
              Compare services <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
          <div className="grid gap-6">
            <section className="rounded-xl bg-[#191a18] p-6 text-white sm:p-8">
              <h2 className="text-2xl font-semibold tracking-tight">
                Already working with Gio?
              </h2>
              <p className="mt-3 mb-6 max-w-md leading-relaxed text-white/75">
                Include your project name and what’s changed so Gio can pick up
                where you left off.
              </p>
              <Link href="/contact?project=Project%20follow-up" className="cta">
                Follow up on a project{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </section>
            <section className="grid justify-items-start gap-5 rounded-xl border border-black/15 bg-white p-6 sm:p-8">
              <h2 className="flex items-center gap-3 text-xl font-semibold tracking-tight">
                <Wallet aria-hidden="true" size={21} />
                Account &amp; billing
              </h2>
              {showBilling && (
                <>
                  <BalanceBadge />
                  <form action={createCustomerPortalSession}>
                    <button type="submit" className="cta cta-outline">
                      <CreditCard size={18} aria-hidden="true" /> Manage payment
                      methods
                    </button>
                  </form>
                </>
              )}
              <Link
                href="/contact?project=Account%20and%20billing"
                className="text-link"
              >
                Ask about your account{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
