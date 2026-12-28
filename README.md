# Extrahand Web App

Extrahand's public website and signed-in marketplace share a Next.js 16 App Router application. Visitors browse services, cities, jobs and profiles or request a partner callback. Signed-in users access tasks, applications, chat, notifications, profiles and payments.

The stack includes React 19, TypeScript, Tailwind CSS 4, Radix UI, TanStack Query, Zustand, React Hook Form and Zod. Socket.IO supports real-time features. Firebase messaging, Mixpanel and mapping libraries support notifications, analytics and location interfaces.

## Run locally

Use Node.js 20 (the CI major) and npm. Set development service origins in an untracked `.env.local` before starting. **The API gateway and partner form have production fallbacks.** Set both explicitly before testing submissions.

| Variable | Local configuration |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Development API gateway origin, without `/api/v1`. The shared client adds the prefix. |
| `NEXT_PUBLIC_TASKER_ONBOARDING_URL` | Use `http://localhost:4008` when running the onboarding backend locally. |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL` | Use `http://localhost:4000` for local app and site links. |
| `NEXT_PUBLIC_CONTENT_ADMIN_URL`, `CONTENT_ADMIN_URL` | Public and server-side content service settings for categories, blogs and page data. |
| `NEXT_PUBLIC_CHAT_SERVICE_URL`, `NEXT_PUBLIC_NOTIFICATION_SERVICE_URL`, `NEXT_PUBLIC_TASK_SERVICE_URL` | Service-specific endpoints for the corresponding features. |

```sh
npm ci
npm run dev
```

Open [localhost:4000](http://localhost:4000). The development script uses Webpack and a 4 GB Node heap limit. Check [the city source endpoint](http://localhost:4000/api/city-pages/source) for a local route check. Inspect the browser's Network panel to confirm API destinations before testing authenticated actions.

## How requests travel

```mermaid
flowchart LR
  Browser --> Next[Next.js pages and route handlers]
  Browser --> Client[Shared API client]
  Client -->|Cookies and /api/v1| Gateway[Marketplace gateway]
  Next --> Content[Content service]
  Browser -->|Socket.IO| Realtime[Real-time services]
  Browser -->|Partner enquiry| Leads[Tasker Onboarding Backend]
  Editor[Content publisher] -->|Authorized revalidation| Next
```

- **Discovery and content** — Public routes combine local city data with content endpoints. `GET /api/city-pages/source` returns city source data. Authorized `POST /api/city-pages/revalidate` invalidates the city cache tag and `/locations/{citySlug}` path. Set `CITY_PAGE_REVALIDATION_SECRET` only on the server.
- **Sessions and marketplace** — The root layout provides authentication and query state. `proxy.ts` handles route redirects, including app-store redirects for new-task requests. `lib/api/client.ts` includes cookies and attempts session refresh and retry on HTTP 401. Domain clients cover tasks, applications, completion, reviews, payments and more.
- **Real-time updates** — `lib/socket/SocketProvider.tsx` and socket hooks manage real-time connections. `lib/firebase/messaging.ts` handles browser messaging. Zustand stores track dashboard, user, notification and payment state.
- **Partner callbacks** — The ad page and earn-money modal share `lib/hooks/usePartnerLeadSubmission.ts`. It posts directly to `/api/v1/onboarding/website-leads/public` on the onboarding service. Staff list and claim those submissions in the separate onboarding dashboard.

## Code map

```text
app/
  layout.tsx                    Root providers, metadata and shared UI
  (public)/                     Landing, services, locations, jobs and blog pages
  (auth)/                       Account access routes
  (protected)/                  Dashboard, tasks, chat, payments and profile
  api/city-pages/               Source and revalidation route handlers
  robots.ts, sitemap.ts         Search engine metadata
components/                     Feature UI, shared controls, maps and providers
lib/
  api/client.ts, api/base.ts    Request helpers
  api/endpoints/                Domain-specific API functions
  auth/, config/                Session context and environment configuration
  data/, hooks/                 Page data and reusable behavior
  socket/, firebase/, state/    Real-time connections, messaging and stores
proxy.ts                        Request matching and redirects
scripts/                        CSS optimization and MinIO upload utilities
```

`_server_api_routes/` and `_server_og_images/` sit outside `app/`. Next.js does not automatically register these files as App Router endpoints or metadata images.

## Additional configuration and persistence

- For Firebase web configuration, use `NEXT_PUBLIC_FIREBASE_` with suffixes `API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID` and `MEASUREMENT_ID`. Push messaging uses `NEXT_PUBLIC_VAPID_KEY`. Analytics uses `NEXT_PUBLIC_MIXPANEL_TOKEN`.
- `NEXT_PUBLIC_PARTNER_APP_STORE_URL` and `NEXT_PUBLIC_PARTNER_PLAY_STORE_URL` configure partner download destinations. `NEXT_PUBLIC_ENV` participates in environment detection. Public values are embedded at build time.
- Marketplace records are accessed through services. The repository also contains `lib/models/IssueReport.ts` and a Mongoose helper in `lib/mongodb.ts`. The helper reads `MONGODB_URI`, `MONGO_URI` or `DATABASE_URL` and supports `MONGODB_URI_FALLBACK` or `MONGO_URI_FALLBACK`. The active city routes do not use this helper.
- Keep database credentials and the Firebase Admin settings `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` server-side.

## Build and deployment

Run `npm run lint` and `npx tsc --noEmit` separately because `next.config.ts` ignores TypeScript build errors. `npm run build` runs Next.js with Webpack and then `scripts/optimize-static-css.mjs`.

**Standalone server** — Production configuration selects `output: "standalone"`. The Dockerfile copies `public/`, `.next/standalone/` and `.next/static/` into the runtime image and starts `node server.js` on port 3000. Provide public settings at build time and server secrets at runtime.

**Deployment mismatch** — On pushes to `main`, `.github/workflows/deploy.yml` expects `out/index.html` and then runs `npm run upload:build` for MinIO. The configured standalone build does not generate that static export. The CSS optimizer skips a missing `out/`, and the workflow's export check will fail on a clean standalone build. Use the Docker path for the current server features. `npm run upload:build:dry` previews an existing static export only.
