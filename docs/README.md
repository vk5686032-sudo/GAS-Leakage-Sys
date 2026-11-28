# Gas Leakage Detection System — Website Documentation

A documentation pack for the website component of an MQ-2 + ESP32 gas leakage monitoring project.

## Documents

| File | Purpose |
|---|---|
| `PRD.md` | Product scope, users, pages, requirements, and acceptance criteria |
| `TECH_STACK.md` | Recommended technologies and why they are used |
| `FOLDER_STRUCTURE.md` | Suggested frontend/backend directory layout |
| `SYSTEM_ARCHITECTURE.md` | Website architecture and data flow |
| `API_SPECIFICATION.md` | Suggested HTTP API endpoints and payloads |
| `DATA_MODELS.md` | Suggested MongoDB collections and fields |
| `REALTIME_AND_ALERT_FLOW.md` | Live updates, threshold handling, and notification workflow |
| `UI_UX_GUIDELINES.md` | Page layouts, visual states, and responsive design guidance |
| `SETUP_AND_RUN.md` | Initial project setup and local development commands |
| `TESTING_PLAN.md` | Functional, integration, and reliability test cases |
| `SAFETY_AND_LIMITATIONS.md` | Safety-critical assumptions, limitations, and fallback behavior |

## Project scope

These documents describe **the website and its software interfaces only**. They do not specify ESP32 firmware, MQ-2 wiring, sensor calibration procedures, or physical alarm circuitry. The ESP32 is treated as an external data source.

## Recommended stack

- Frontend: React + Vite + TypeScript
- Styling: Tailwind CSS
- Routing: React Router
- Charts: Recharts
- Backend: Node.js + Express + TypeScript
- Real-time updates: Socket.IO
- Database: MongoDB + Mongoose
- Validation: Zod
- Testing: Vitest, React Testing Library, and Supertest

The stack is a recommendation, not a requirement. It can be adjusted to match the team's experience.

## Important implementation assumptions

1. The website receives readings from the ESP32 through a secured backend endpoint.
2. The backend, not the browser, is the authoritative place for threshold evaluation and alert event creation.
3. The website displays the configured gas value/scale. A percentage must be explicitly defined and calibrated; raw MQ-2 ADC values are not automatically a gas concentration percentage.
4. Notification status should distinguish `QUEUED`, `SENT_TO_PROVIDER`, `DELIVERED` (only when the provider confirms it), and `FAILED`.
5. The system must not describe an offline device or stale reading as `SAFE`.
6. The website is a monitoring aid, not a certified life-safety system. Follow the safety guidance in `SAFETY_AND_LIMITATIONS.md`.
