# ruizTechServices

The [public site](https://www.ruiztechservices.com) is the service and inquiry site for Gio Ruiz, a Bronx-born developer serving New York City and remote clients. It runs on Next.js 15, React 19, Tailwind and Supabase.

## Client journeys

| Service | Public page | Contact selection |
| --- | --- | --- |
| Website Tech Rescue | [/tech-rescue-sprint](app/tech-rescue-sprint/page.tsx) | `tech-rescue` |
| Local Tech Help | [/local-tech-help](app/local-tech-help/page.tsx) | `local-tech-help` |
| Web Development | [/web-development](app/web-development/page.tsx) | `web-development` |
| AI Implementation | [/ai-implementation](app/ai-implementation/page.tsx) | `ai-implementation` |

The catalog in `lib/content/services.ts` supplies navigation, cards, service links, analytics paths, sitemap entries and customer shortcuts. The fixed $300 offer covers one qualifying website issue. Its deliverables and exclusions come from `lib/jobs/jobs.ts`. All other services are quoted separately. See [illustration sources](docs/illustrations.md) for the artwork.

Each service links to `/contact?service=…`. An account is optional. Returning clients can use `/dashboard` for a new request, project follow-up or account question. Signed-in contact details are editable. The form uses the existing server validation, consent requirement, honeypot, and anonymous insert without inbox readback. Confirmation appears after a successful save. A failed insert keeps the draft available for retry. If Supabase is unavailable, the visitor can prepare a message to send in their own email app. An email draft does not create a database record or trigger a notification.

The private `/admin` inbox displays new requests first by submission time, including the sender, service, message, relevant optional fields and project context. Search and filter within the loaded results. Refresh to fetch new submissions. Opening the email link starts a reply in your mail app. Change the status separately after responding. Older messages are shown in full when the structured headers are missing.

## Local development

Use Node 24 and `npm ci`, then `npm run dev`. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the same project in your ignored `.env.local`. Keep all administrative keys server-side. The public contact form writes to the configured database, even during local development.

- `npm test` runs validation, contact persistence, inbox, authorization, OAuth and service-role regression tests.
- `npm run test:browser` runs an isolated Next app and the installed Chrome binary with in-memory Auth and PostgREST. Set `CHROME_PATH` outside macOS. Append `-- --screenshots` for temporary images. This tests service cards and calls to action, mobile navigation, keyboard focus, failed saves and retry, prefill, a returning client, dashboard access and managing submissions. The intentional rejected insert logs `fixture_rejection`.
- `npm run typecheck`, `npm run lint` and `npm run build` check the application. For a local build without live AI calls, use `MISTRAL_API_KEY=local-build-only OPENAI_API_KEY=local-build-only npm run build`. Keep these placeholders out of hosted settings.

## Connection and release checks

Production uses the Vercel project `ruiz-tech-services-nextjs` and GitHub branch `main`. Check the environment for the actual deployment target. The public URL and key are compiled into the browser build. A working preview can have different values from production. Verify that the configured key returns HTTP 200 from the project's Auth settings endpoint and Google is enabled. A mismatched key can cause both sign-in and database intake to fail. Redeploy after a setting change.

The checked-in `.env.production` contains only the [Supabase browser publishable key](https://supabase.com/docs/guides/getting-started/api-keys) for the website. Never add secrets or server configuration to this tracked file. The release test checks that it contains exactly one public setting. For `https://wvkfwtuobrzwpomvfsbk.supabase.co` the build uses `NEXT_PUBLIC_RTS_SUPABASE_PUBLISHABLE_KEY` ahead of the stale Vercel `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Other projects use their own settings. Rotate the publishable value by updating the public default and any same-named Vercel override before rebuilding. Remove the stale production variable once the public binding is verified and its remaining consumers are checked. Keep service-role configuration separate.

The website database is `ruiztechservices-db`. Its existing [migration](supabase/migrations/20261102183026_initialize_inquiry_inbox.sql) covers `admins` and `contact_submissions`. Keep row-level security enabled. Use the [rollback fixture](supabase/tests/inquiry_inbox_access.sql) to check anonymous, authenticated and owner privileges without modifying customer records. Configure Google OAuth for the project's Auth callback and allow the website’s `/auth/callback` return URL. Only grant an explicitly approved, verified Auth user ID membership in `public.admins`. Google sign-in alone grants no inbox access.

Start and finish Google sign-in on the same origin. Supabase can send a code to its Site URL if the requested redirect is missing from the allowlist. The homepage sends these returns through the same server-side PKCE exchange as `/auth/callback`. A local or preview sign-in cannot finish on a different domain because the verifier cookie belongs to the original browser origin. Add the exact local or preview callback URL to Supabase before live OAuth testing there. The browser suite covers both callback paths with isolated fixtures.

After release, verify the deployed commit and domain, navigate from a service page to the correct contact selection, submit one clearly labeled synthetic inquiry and confirm it under the signed-in owner. Confirm anonymous requests to the dashboards require sign-in and customers cannot read the inbox. Check the fallback separately from verified database delivery. Earlier setup notes in `docs/resume-here.md` are a historical checkpoint.

## Deferred maintenance outside the redesign

- **Credit balance and payments.** The inquiry database lacks `user_credits`, the credit RPC and legacy chat tables. The historical generated types in `lib/database.types.ts` still describe those resources. `components/sections/BalanceBadge.tsx` can render a failed read as zero. The customer dashboard checks for the existing billing configuration and table before showing those controls. Before restoring legacy billing, verify the original billing project and its server-only service role URL/key pair, map account identities, validate read policies and test customer portal and webhook behavior in Stripe test mode. Give an unavailable balance a separate state. Avoid treating a 0 display as confirmation of a real account balance.
- **Internal chat selection.** The effect in `components/main/ChatbotPanel.tsx` reads `selectedChatId` while depending on `activeChatId` alone. ESLint warns about the dependency. Verify conversation changes during slow loads, new conversations and the mobile drawer before changing it. A late response could select an old conversation.
- **AI provider initialization and types.** `lib/mistral/inference.ts`, `lib/mistral/embeddings.ts` and `lib/openai/client.ts` initialize clients during module import. A missing provider key can block Next route collection on an otherwise functional marketing site. Move construction to first use in a separate change and test builds without credentials, plus authorized and unauthorized API calls. Three unused ESLint suppression comments in `lib/openai/inference.ts` should be reviewed along with the SDK request, tool and stream typings. No AI service, data migration or payment operation is needed to submit an inquiry.
