# Gas Leakage Detection & Monitoring System

Residential gas-leak monitor. An ESP32 with an MQ-2 sensor posts raw readings to a Node API; a React dashboard shows live status (SAFE / DANGER / STALE / UNKNOWN), reading and leakage-event history, device health, and the two emergency contacts notified during a leak.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, lucide-react |
| Backend | Node.js, Express, TypeScript (run via `tsx`), MongoDB + Mongoose, Socket.IO |
| Device | ESP32 + MQ-2 (raw ADC value only — no ppm/% calibration) |

## Requirements

- **Node.js 18+** and npm
- **MongoDB** running locally (or a MongoDB Atlas URI)
- Optional: Git, VS Code

## Setup

**1. Backend** → http://localhost:5000

```bash
cd backend
npm install
npx tsx src/server.ts
```

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/gas_leakage
FRONTEND_ORIGIN=http://localhost:5173
DEVICE_INGESTION_SECRET=change_me
READING_STALE_AFTER_SECONDS=60
DEVICE_OFFLINE_AFTER_SECONDS=120
```

**2. Frontend** → http://localhost:5173

```bash
cd frontend
npm install
npm run dev
```

Windows shortcut: run `start_backend.bat` and `start_dev.bat`.

Production build: `cd frontend && npm run build` (output in `frontend/dist`).

## Pages

Home · Dashboard · Contacts · Notifications · Device Status · Alert History

## API (prefix `/api`)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/device/readings` | ESP32 sends a reading |
| POST | `/device/heartbeat` | Device liveness |
| GET | `/device/dashboard` | Latest reading + state + device |
| GET | `/device/readings` | Paginated history |
| GET | `/device/readings/latest` | Latest reading + freshness |
| GET | `/contacts` | Both contact slots |
| PUT / DELETE | `/contacts/primary`, `/contacts/secondary` | Manage contacts |
| GET | `/alerts`, `/alerts/:alertId` | Leakage events |
| GET | `/notifications` | Notification attempts |
| POST | `/notifications/provider-callback` | SMS provider webhook |

## Behaviour notes

- Danger threshold is **500 raw ADC**; it clears at threshold − 100 (hysteresis), so one leak produces one alert.
- Readings older than `READING_STALE_AFTER_SECONDS` show **STALE** — never SAFE.
- Notification states: `QUEUED` → `SENT_TO_PROVIDER` → `DELIVERED` / `FAILED`; DELIVERED only on provider callback.
- Ingestion is rate-limited and validated; raw ADC is displayed as-is.

Full docs (PRD, architecture, data models, safety limits) are in `docs/`.
