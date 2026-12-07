# Insurance Workbench — Angular test assignment

Underwriter **Dashboard** and **Account** screens built from the provided mockups.

- **Live demo:** https://insurance-workbench-chi.vercel.app
  (try [/dashboard](https://insurance-workbench-chi.vercel.app/dashboard) and
  [/accounts/103](https://insurance-workbench-chi.vercel.app/accounts/103) — *Maritime Logistics Corp*, the account from the mockup)
- **Repository:** https://github.com/maxduma/insurance-workbench

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | **Angular 22.3** — standalone components, zoneless change detection, signals, new control flow (`@if/@for/@switch/@let`), `OnPush` everywhere |
| Language | TypeScript 6 in `strict` mode + `strictTemplates` |
| UI | Hand-written SCSS with design tokens extracted from the SVG mockups, **Angular CDK** (Menu, Dialog, Overlay, A11y) — no Material theme |
| Data | `HttpClient` (fetch backend) + RxJS 7; mock REST API on **json-server 0.17** |
| Charts | Dependency-free SVG/CSS components (gauge, progress, line chart, bar meters) |
| Tests | **Vitest** (Angular CLI runner) + **Angular Testing Library**; **Playwright** e2e |
| Quality | ESLint (`angular-eslint` + stricter rules), Prettier, GitHub Actions |
| Hosting | Vercel — static Angular build + the same json-server app as a Vercel Function under `/api` |

## Running locally

Requires Node 22.

```bash
npm install
npm run dev          # mock API on :3001 + Angular dev server on :4200 (proxy /api → API)
```

Or separately:

```bash
npm run start:api    # json-server mock API → http://localhost:3001/api
npm start            # Angular dev server  → http://localhost:4200
```

| Script | What it does |
| --- | --- |
| `npm run start:api` | Mock API (`server/index.js`, port from `API_PORT`, default 3001; latency via `MOCK_DELAY_MS`, default 350 ms) |
| `npm start` | `ng serve` with `proxy.conf.mjs` forwarding `/api` |
| `npm run build` | Production build to `dist/insurance-workbench/browser` |
| `npm run lint` | ESLint for TS and templates |
| `npm test` | Unit tests once (Vitest); `npm run test:watch` for watch mode |
| `npm run e2e` | Playwright; starts its own API (3101) + app (4300). First run: `npx playwright install chromium` |

### Mock API

`server/seed.json` extends the seed from the brief (accounts, policies, workQueue, news) with goals,
alerts, winnability, recommendations, metrics and messages. `server/app.js` wraps json-server with the
behaviour a real backend would have:

- json-server routes with filters (`?status=Active`), full-text search (`q`), sorting
  (`_sort/_order`, multi-field) and pagination (`_page/_limit` + `X-Total-Count`).
- `GET /api/policies/check-unique?policyNo=…&excludeId=…` for the async validator; duplicate
  policy numbers are also rejected with **409** on POST/PUT/PATCH.
- `Authorization: Bearer mock-<role>` is required (**401** otherwise); the `viewer` role is
  read-only (**403** on writes).
- `X-Mock-Fail: 1` turns any write into a **503** — used to demonstrate optimistic-update rollback.
- Data is in memory (a clone of the seed): restarting the API, or a cold start on Vercel, resets it.

### Demo switches

The avatar menu (**AR**, top right) has:

- **Mock role** — *Underwriter* (can edit) / *Viewer* (read-only). The Account route is protected by a
  `CanActivate` guard; a viewer is redirected to `/forbidden` and can switch back and continue.
- **Simulate API failures on save** — every write fails, so you can watch optimistic updates roll back
  (add/edit/delete policy, Apply recommendation, Reply, Mark task completed).

## What's implemented

**Dashboard** (`/dashboard`)
- Header greeting with a derived open-task counter, global search (→ Accounts list with `?q=`), user menu.
- Main navigation with active tab, horizontal scroll and arrow buttons on overflow.
- **Work Queue** — WAI-ARIA tabs (arrow keys, Home/End) with derived counters; active tab stored in
  `?wq=`; sticky table header; row menu (open account, mark completed — optimistic).
- **Portfolio goals** — segmented gauges with target marker and verdict, currency progress bars.
- **Quick actions**, **Market intelligence** (news coloured by impact).
- **My accounts** — debounced search, Filter (status/appetite popover), Sort (menu + clickable
  headers with `aria-sort`), Group (status/appetite/broker/line), pagination with page size.
  All of it is mirrored in the URL (`q,status,appetite,sort,order,page,size,group`) and restored on
  reload, back/forward and from the header search. Rows are keyboard-navigable (roving tabindex,
  ↑/↓/Home/End, Enter opens the account) with an active-row highlight.

**Account** (`/accounts/:id`, resolver-prefetched, guarded)
- Breadcrumb, account header, **Needs Attention**.
- **Performance Metrics** — winnability, loss ratio vs target, premium growth (YoY, computed),
  exposure distribution (premium share per line, computed from policies).
- **Policies** cards, **Account Status** stepper, **Compliance & Documentation** checklist.
- **Account Details → Winnability** — overall score, historical trend chart, market position,
  increasing/decreasing factors, **AI-Powered Recommendations** with optimistic *Apply*.
- **Communication** — search, filter, group; NEW/Responded messages, attachments, inline **Reply**
  form (validation, submit-loading, optimistic "Responded" + rollback that keeps the draft).
- **Policies table** — all mockup columns, computed rate change (highlighted above 5%), loss-ratio
  pills, computed **TOTAL** row, search/filter/group, row menu with **Edit** / **Delete** (confirm dialog).
- **Add / Edit policy** dialog (Reactive Forms, typed): required + pattern + min/max validators,
  cross-field date rule, **async uniqueness validator** (debounced, cancels stale checks, excludes the
  edited policy), inline errors with `aria-describedby`, focus on the first invalid field, disabled and
  pending states, submit-loading, optimistic insert/update + rollback with the error kept in the dialog.

## Architecture

```
server/                  json-server app (shared by local dev and the Vercel Function), seed.json
api/index.js             Vercel Function entry → server/app.js
src/app/
  core/                  app-wide singletons only
    api/                 API_BASE_URL token
    auth/                Session (mock role, failure switch), roleGuard
    http/                authInterceptor, errorInterceptor, ApiError mapping
    data/                HTTP data-access services (stateless; caching/dedupe only)
    tasks/               TaskInbox — the one shared store (header counter + Work Queue)
    notifications/       ToastService + outlet
    layout/              Shell, AppHeader, MainNav
    models/              domain types
  shared/                presentational building blocks with no app state
    ui/ charts/ pipes/ utils/
  features/              lazy-loaded route bundles
    dashboard/           page + widgets
    accounts/            accounts table (+ URL-synced list store) — reused by Dashboard and /accounts
    account/             account page, AccountDetailStore, sections, policy form
    misc/                forbidden, not found, "coming soon" pages
```

- Every route is lazy (`loadChildren`/`loadComponent`); the initial bundle is ~122 kB gzipped.
- Inputs are bound from the router (`withComponentInputBinding`): the resolver result, route `data`
  and query params arrive as signal inputs.
- Components are small and mostly presentational; state lives in injectable stores.

### State management: Signals (no NgRx)

I used **Angular Signals with small, feature-scoped stores** (`@Injectable()` classes provided by the
component that owns the feature):

- `AccountsListStore` — provided by `AccountsTable`, so every table instance has its own state
  that is destroyed with it.
- `AccountDetailStore` — provided by `AccountPage`; all account sections inject it.
- `TaskInbox` (root) is the single deliberate exception: the header and the Work Queue both show the
  same tasks, and one source of truth keeps optimistic updates consistent.

Why not NgRx/ComponentStore: the state here is local to two screens, with no cross-feature
workflows, undo/redo or devtools-driven debugging needs. Signals give fine-grained, zoneless change
detection, and `computed`/`linkedSignal` express derived state (tab counters, totals, exposure, rate
change, page count, open tasks) without manual recalculation. RxJS stays where it is strongest: async
streams, cancellation and caching. If the app grew cross-feature workflows, `@ngrx/signals` would
be the natural next step with the same mental model.

### Data fetching, caching and errors

- **Last request wins:** query signals are turned into streams (`toObservable`) and fetched with
  `switchMap`, so a new search/sort/page or account id cancels the in-flight request. Search inputs are
  debounced (`debounceTime` + `distinctUntilChanged`).
- **Caching / de-duplication:** reference data (`me`, `news`, `goals`) uses
  `shareReplay({ bufferSize: 1, refCount: true })`; `AccountsApi.getById` keeps a per-id shared
  observable, so the resolver and any other caller share one request (evicted on error).
- **Load states:** a `LoadState<T>` union (`loading | success | error`) produced by a `toLoadState()`
  operator; `keepPreviousData()` keeps the table visible while the next page loads. Each section has
  skeletons, empty states and an error state with *Try again*.
- **Errors:** `errorInterceptor` retries idempotent GETs once on transient failures, maps
  `HttpErrorResponse` to an `ApiError` with friendly copy (offline, 401, 403, 404, 409 with the
  server's message, 5xx) and shows a toast. Requests that render errors inline (the async validator)
  opt out with the `SKIP_ERROR_TOAST` context token.
- **Optimistic updates:** stores patch `linkedSignal` collections immediately, mark rows as saving,
  then swap in the server entity or restore the previous value on failure.
- **No leaks:** template-bound streams use `toSignal`; manual subscriptions use `takeUntilDestroyed()`;
  HTTP calls complete on their own.

### Accessibility and responsiveness

Skip link, landmarks and heading hierarchy, labels for every input and icon button, `aria-sort`,
`aria-current` (nav, breadcrumb, stepper), WAI-ARIA tabs, roving tabindex in tables, CDK focus trap
and focus restore in dialogs and popovers, live regions for toasts and async validation,
`role="meter"/"progressbar"` with text alternatives for charts, visible `:focus-visible` rings and
`prefers-reduced-motion`. Layouts reflow for desktop (1920/1440) and tablet (≈768–1024); wide tables
scroll horizontally with sticky headers.

## Testing and CI

- **Unit — 45 tests in 10 files:** formatter and pipe, score helpers and gauge verdicts, URL query
  parse/serialize/sanitise, auth and error interceptors (headers, toast mapping, opt-out, retry),
  role guard, async uniqueness validator with fake timers and the cross-field date rule, policy
  totals/exposure maths, `AccountDetailStore` optimistic add/update + rollback, `AccountsListStore`
  URL restore and request cancellation, `WorkQueue` component (Testing Library: counters, tab switch
  → URL, keyboard navigation).
- **E2E (Playwright):** happy path — search on the dashboard → URL reflects it → reload keeps it →
  open the account → add a policy (duplicate number rejected by the async validator, then saved) →
  table and TOTAL update; plus the viewer → `/forbidden` → switch role flow.
- **CI:** `.github/workflows/ci.yml` runs lint, unit tests and build, and the Playwright suite in a
  separate job, on every pull request and on pushes to `main`.

## AI tools used

- **Claude Code (Anthropic)** — pair-programming assistant for the whole assignment: reading the brief,
  rendering the SVG mockups to pick tokens and layout, scaffolding, the mock seed generator, component
  and store implementation, tests, CI/Vercel setup and this README. All code was reviewed and verified
  in the browser and by the test suite.
- No Figma-to-code generators were used; the markup and styles are hand-structured components.

## Trade-offs, not done, next steps

- **Out of scope / stubs:** Brokers, Submissions, Organizations, Goals & Rules, Admin pages show a
  placeholder; Quick actions and "Needs Attention" links show an info toast; only *Winnability* is
  implemented in Account Details (other side-nav items show a placeholder); "+ New" account is not
  implemented (policies can be added on the Account page).
- **Mock persistence:** writes live in memory; on Vercel each function instance has its own copy, so
  data can reset between cold starts.
- **Mockup inconsistencies:** the Account mockup shows five policy cards but four rows in the table, and
  a TOTAL loss ratio that doesn't follow from the rows. Here everything is derived from the same data,
  so cards, table and totals always agree.
- **Next steps:** visual regression tests (Playwright screenshots), an axe-core accessibility pass in
  CI, i18n for currency/dates, `httpResource` once the team settles on it, Vercel preview deployments
  per PR (Git integration), and real auth instead of the role switch.
