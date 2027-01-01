import { ContactSubmissionsManager } from "@/components/admin/ContactSubmissionsManager";
import { getContactSubmissions } from "@/lib/actions/admin-contact";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Admin dashboard",
  description: "Review inquiries and follow up with clients.",
};

export default async function AdminPage() {
  const { data: submissions, error } = await getContactSubmissions();

  return (
    <main className="min-h-[65vh] bg-[#f8f8f4] py-10 text-[#191a18] sm:py-16">
      <div className="wrap">
        <header className="mb-8">
          <p className="eyebrow">Admin dashboard</p>
          <h1 className="text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">
            Inquiry inbox
          </h1>
        </header>
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
          >
            {error}
          </p>
        ) : (
          <ContactSubmissionsManager submissions={submissions ?? []} />
        )}
      </div>
    </main>
  );
}
