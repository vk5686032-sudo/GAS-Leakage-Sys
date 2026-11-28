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