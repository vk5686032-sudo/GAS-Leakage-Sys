# Recommended Technology Stack

## 1. Recommendation

Use **React + Vite + TypeScript, Tailwind CSS, Node.js + Express, Socket.IO, and MongoDB**.

This is a practical stack for a student project that needs a responsive dashboard, live updates, contact management, and historical data.

## 2. Frontend

| Technology | Responsibility |
|---|---|
| React | Component-based website UI |
| Vite | Frontend development server and build |
| TypeScript | Type safety |
| Tailwind CSS | Responsive styling |
| React Router | Page navigation |
| Recharts | Gas reading charts |
| Socket.IO Client | Live dashboard updates |
| Axios or Fetch | HTTP API calls |
| Zod | Client-side form validation (server must validate too) |
| Lucide React | Icons |

## 3. Backend

| Technology | Responsibility |
|---|---|
| Node.js | JavaScript runtime |
| Express | HTTP API |
| TypeScript | Type safety |
| Socket.IO | Push live updates to connected browsers |
| Mongoose | MongoDB models and queries |
| Zod | Request validation |
| Pino or Winston | Structured application logs |

## 4. Database

**MongoDB** is suitable for storing:
- Gas readings
- Alert events
- Emergency contacts
- Notification attempts
- Device heartbeat/status records
- User records, if authentication is implemented

Use indexes on device ID and timestamp fields. For high-volume readings, consider MongoDB time-series collections or a retention/aggregation strategy.

## 5. Device communication

The ESP32 should send readings to the backend using a defined and secured protocol. For a straightforward project, use an authenticated HTTPS POST endpoint. MQTT can be considered if the system later needs broker-based IoT messaging.

Do not expose database credentials or notification-provider secrets to the ESP32 or browser.

## 6. Notifications

Choose a provider based on the required channel and regional availability:
- SMS provider for text messages.
- WhatsApp Business messaging provider for WhatsApp notifications.
- Email provider for email alerts.
- Firebase Cloud Messaging for browser/mobile push notifications.

Provider integration, templates, opt-in/consent, cost, and delivery receipts must be checked before selection.

## 7. Testing

- Vitest: unit tests.
- React Testing Library: frontend component tests.
- Supertest: backend API tests.
- Playwright: optional end-to-end browser tests.

## 8. Why this stack?

- React supports reusable dashboard components.
- Socket.IO makes live updates straightforward.
- Express provides a simple API layer.
- MongoDB supports time-stamped reading and event records.
- Recharts is suitable for historical trend charts.
- TypeScript helps keep frontend and backend data contracts consistent.

## 9. Keep the first version manageable

Start with React, Express, MongoDB, and simulated readings. Add Socket.IO after the dashboard works. Integrate the real ESP32 and notification provider only after the data contract and threshold behavior are tested.
