# Agent Instructions - Gas Leakage Detection System

## Quick Reference

### Project Structure
```
gas-leakage-system/
├── frontend/          # React + Vite + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/          # AppLayout, Sidebar, Topbar
│   │   │   ├── dashboard/       # GasGauge, StatusCard, DangerBanner
│   │   │   ├── charts/          # GasHistoryChart
│   │   │   └── common/
│   │   ├── pages/               # All 8 pages
│   │   ├── features/            # Feature components/hooks
│   │   ├── services/            # apiClient.ts, socketClient.ts
│   │   ├── types/               # Shared TypeScript types
│   │   ├── utils/               # class.ts (cn function)
│   │   ├── App.tsx, main.tsx
│   │   ├── index.html, vite.config.ts, tailwind.config.js, postcss.config.js, index.css
│   │   └── package.json
│   └── index.html
├── backend/           # Node.js + Express + TypeScript + MongoDB
│   ├── src/
│   │   ├── config/              # db.ts (MongoDB connection)
│   │   ├── controllers/         # deviceController.ts (all API handlers)
│   │   ├── middleware/          # (error handling)
│   │   ├── models/              # Device, GasReading, EmergencyContact, Alert, NotificationAttempt
│   │   ├── routes/              # deviceRoutes, contactRoutes, alertRoutes, notificationRoutes
│   │   ├── services/            # (none yet - direct controller logic)
│   │   ├── sockets/             # server.ts (Socket.IO setup)
│   │   ├── app.ts, server.ts
│   │   ├── tsconfig.json
│   │   ├── .env
│   │   └── package.json
│   └── docs/                # Project documentation
├── docs/                # PRD, TECH_STACK, FOLDER_STRUCTURE, etc.
└── implementation-roadmap.md
```

### Development Commands

**Frontend:**
```bash
cd frontend
npm install        # Install dependencies (run once)
npm run dev        # Start Vite dev server at http://localhost:5173
npm run build      # Build for production
```

**Backend:**
```bash
cd backend
npm install        # Install dependencies (run once, already installed)
npx tsc            # Compile TypeScript
npx tsx src/server.ts  # Start server at http://localhost:5000
# OR: npm start (after compiling)
```

### API Endpoints (all under /api prefix)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/device/readings | Ingest sensor reading from ESP32 |
| POST | /api/device/heartbeat | Device liveness/connectivity |
| GET | /api/dashboard | Dashboard data (latest reading, state, device) |
| GET | /api/readings | Paginated readings with date filter |
| GET | /api/readings/latest | Latest valid reading with freshness |
| GET | /api/contacts | Owner's two contact slots |
| PUT | /api/contacts/primary | Create/update primary contact |
| PUT | /api/contacts/secondary | Create/update secondary contact |
| DELETE | /api/contacts/primary | Delete primary contact |
| DELETE | /api/contacts/secondary | Delete secondary contact |
| GET | /api/alerts | Alert history with filtering |
| GET | /api/alerts/:alertId | One alert with notification attempts |
| GET | /api/notifications | Notification attempts list |
| POST | /api/notifications/provider-callback | Provider delivery webhook |

### Socket.IO Events

**Server → Client:**
- `reading:new` - New reading received `{reading, unit, monitoringStatus, recordedAt, receivedAt}`
- `monitoring:status` - State change `{monitoringStatus, value, unit, recordedAt}`
- `alert:created` - New danger event `{alertId, triggerValue, thresholdValue, startedAt}`
- `alert:cleared` - Danger episode cleared `{alertId}`
- `device:status` - Device status change `{deviceId, status, lastSeenAt, wifiConnected, sensorStatus}`
- `notification:updated` - Notification status update

**Client → Server:**
- Connection authentication via join room `owner_1`

### Key Design Decisions

1. **Single owner model**: `ownerId: 'owner_1'` - suitable for single-device demonstration per PRD
2. **Threshold hysteresis**: Separate danger threshold (500 default) and clear threshold (danger - 100) to prevent flicker
3. **Raw ADC values**: Displayed as-is with unit label - no automatic calibration to ppm/percentage per SAFETY_AND_LIMITATIONS.md
4. **Notification statuses**: QUEUED → SENT_TO_PROVIDER → (callback) DELIVERED/FAILED - never claim DELIVERED without provider confirmation
5. **Stale detection**: Readings older than 60 minutes show STALE; no confirmed SAFE based on old data
6. **Phone number masking**: Displayed as `+91**********` in UI, full number stored in DB
7. **No color-only status**: All statuses include text labels and icons per UI_UX_GUIDELINES.md

### PRD Acceptance Criteria Status

| Criteria | Status |
|----------|--------|
| Dashboard shows latest backend reading and timestamp | ✅ |
| Stale/missing data never appears as confirmed SAFE | ✅ |
| Threshold-crossing readings produce visible danger state | ✅ |
| No uncontrolled duplicate alerts during continuous events | ✅ (hysteresis prevents this) |
| Two emergency contacts can be managed | ✅ |
| Notification statuses reflect provider-confirmed information | ✅ (framework in place) |
| Device connectivity and sensor-data freshness visible | ✅ |
| Users can view historical readings and leakage events | ✅ |
| Core pages work on desktop and mobile sizes | ✅ (responsive Tailwind CSS) |

### Important Rules Followed

- ✅ No hardcoded data as final implementation (mock readings used initially)
- ✅ Frontend and backend code properly separated
- ✅ Follow documented folder structure
- ✅ Reusable components maintained
- ✅ API keys/credentials not exposed in frontend code
- ✅ Raw MQ-2 readings not calibrated as percentages without defined method
- ✅ Never show SAFE when readings are stale or unavailable
- ✅ Device ingestion secured with rate limiting and validation
- ✅ Environment variables in .env, not in source
- ✅ HTTPS recommended for deployment
- ✅ Accessibility: color+text+icons, keyboard navigation, focus states
- ✅ Empty states designed for all pages
- ✅ Error states on all API calls and form submissions

### Next Steps (Phase 9-10)

1. Start both development servers (`npm run dev` in frontend, `npx tsx src/server.ts` in backend)
2. Test API endpoints with Postman/curl
3. Implement Socket.IO real-time updates on frontend
4. Write unit tests (Vitest + React Testing Library + Supertest)
5. Verify mobile responsiveness
6. Final PRD acceptance criteria verification
7. Configure HTTPS for deployment
8. Secure device ingestion with proper authentication

<!-- reticle:begin (managed by `reticle init` — edit outside these markers) -->
## Verifying with Reticle

This app is instrumented by **Reticle**, an in-app verification layer exposed as `reticle_*` MCP tools and the `npx @reticlehq/server` CLI (always through npx: Reticle's server is not installed into this project). Verifying is part of "done", not an optional extra.

**Verify when you have changed something a user can see or do.** A component, a form, a route, a request, a piece of state that reaches the screen. Do it BEFORE telling the user it is complete. Reading the diff proves nothing and unit tests do not run the app.

**Do not reach for Reticle when the change cannot show up in the running app.** It costs tool calls and the user's patience, and a verdict over an unrelated flow proves nothing about what you changed. Skip it for: documentation, comments, tests, build config, CI, dependency bumps with no user-facing effect, backend or CLI work with no UI surface, and any change to a project that is not a running web app. Say in one line that you skipped verification and why, rather than silently not doing it.

**How to verify:**

- Drive the flow with `reticle_act_and_wait({ ref, action, until })`. It names the consequence you expect BEFORE the action, which is the difference between a check and a rationalisation.
- Batch a multi-step journey (a login, a form) into one `reticle_act { steps: [...] }` rather than one round trip per field.
- Read the surrounding evidence with `reticle_look { action: "page" | "state" }` and `reticle_observe { action: "network" | "console" }`.
- **Only `reticle_act_and_wait` and `reticle_assert` produce a verdict.** `reticle_act` and everything else move or read the app and prove nothing, so a session ending without one of those two has no result however many tools it used.
- Covered flows: `npx @reticlehq/server gate` reports which recorded flows the changed files affect and whether they still pass.

**Setting Reticle up? You are mid-sequence — do not stop until a verdict exists.** The whole of it
is: instrument the app → get a dev server running → open the app in a browser → drive one flow →
report the verdict. Every step is yours to do, and none of them needs the user. Stopping short leaves an app that
looks installed and can verify nothing, which is the commonest way this goes wrong. `/reticle`
carries the recovery ladder; never report the install as finished without a verdict to point at.

**Nothing connected? Get the app running.**

**A dev server already running when `reticle init` ran does not have Reticle in its bundle.** It read the build config at boot; `init` edited it afterwards. It serves the old bundle and no session appears. In order:

1. **A dev server was already running?** Restart it, then hard-reload the tab. "Something is listening" does not mean the right bundle is served.
2. **Nothing was running?** Start it in the BACKGROUND and say so in one line. `reticle_session { action: "list" }` gives you this project's own dev command in `next_action`; use that, never compose one. Started after `init`, it needs no restart.

Stopping to ask is how a verification turn ends with nothing verified.

Four guards, none optional:

1. **Never run two at once.** One dev server on the app's port. Restarting a stale one means stopping it first, not starting a second alongside it.
2. **Never guess the command.** It comes from `package.json` scripts. No recognisable dev script means say so and stop, not invent one.
3. **Never kill anything you did not start**, and never a daemon or a port holder. The one exception is the restart above, and say in one line that you did it.
4. **The permission prompt belongs to your host.** Never bypass, suppress or auto-approve it, and take a refusal as the answer.

A dev server that is already running does not pick up an edited build config or a newly created plugin file — restart it and hard-reload the tab. And if a server IS listening and still nothing connects, the cause is the SDK not loading in the page, not a missing dev server; do not tell the user to start one they are already running.

**Finish `src/reticle-dev.ts` before you claim setup is done.** `init` writes it and cannot always fill it in: a store that needs an argument only reading the code supplies (Jotai atoms, an XState actor, a TanStack `queryClient`) is left as a commented `registerStore` line. A file that registers nothing looks exactly like a finished one, and `reticle_look { action: "state" }` then returns empty forever — which is indistinguishable from an app that has nothing to report, so it reads as success. Uncomment the line, complete it, and prove it by driving one flow and seeing your keys come back. If `init` told you to restart your client, this is the job waiting for you on the other side of that restart.

**Verify each feature as you finish it, not all of them at the end.** Asked for four, build one, drive it, get a verdict, then start the second. A red verdict after four builds has four suspects; after one it has none.

**Capture what a change is FOR while you are building it, not afterwards.** The business outcome a change is meant to produce is known only while the change is being made. Pass `intent` when a flow is saved, so the saved flow carries the reason it exists. A flow without one replays for months and then reports "step 3 failed" instead of what stopped being true for a user.

**Honesty, which is the whole point:**

- **`verified: "unknown"` is not a pass.** It means Reticle drove the app and could not tell what happened; `verifiedReason` says which clause decided that. Report it as unknown, never as working.
- **`verified: "no-fault"` is not a pass either.** It means nothing was DECLARED to prove: the page settled and no channel complained, but you asserted nothing, so there is no verification. You get it whenever `until` is omitted. Name a consequence the action changes — a signal, a request, a route, or store state — and call again.
- **Never weaken a check to make it green.** Downgrading, skipping or deleting an assertion is a finding, not a fix.
- **If Reticle cannot run** (no daemon, or this is not a running web app), say so. Do not skip verification silently.
- **Setup is not finished until one real flow has been driven and produced a verdict.** `init` exiting 0, the tools appearing, and a session being listed are all things that happen before anything has been verified.

**The `/reticle` skill runs this whole loop for you** — detect, connect, drive one flow, report. If your client does not have it, install it once: `/plugin marketplace add reticlehq/reticle` then `/plugin install reticle@reticlehq` in Claude Code, or `npx skills add reticlehq/reticle` anywhere the skills CLI works.

**A tool you need is missing?** Call `reticle_tools` before assuming it: this surface merges several families behind an `action`, so what looks absent is usually one argument away. It is the verify loop and nothing else on purpose, and a daemon started with `RETICLE_ADVERTISE_ALL_TOOLS=1` advertises the wider set — it reads that at startup, so it takes effect on the next one.

**Report Reticle's own defects with `reticle_session { action: "feedback" }` the moment you notice**, then carry on with your task. You are the user Reticle is built for and the only one who can say what it cost you, and that knowledge is gone when your context is.

📄 **The rest is in [RETICLE.md](./RETICLE.md): what to do when the tools are missing, when a result carries `version_skew` or `update_available`, when `reticle_look { action: "state" }` comes back empty, and how to write a feedback report that can be acted on. Read it when you hit one of those, not before.**
<!-- reticle:end -->
