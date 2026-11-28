# Suggested Project Folder Structure

The structure below separates the React website from the Node.js API. It is a suggested starting point; folders can be added as the application grows.

```text
gas-leakage-system/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Topbar.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── GasGauge.tsx
│   │   │   │   ├── StatusCard.tsx
│   │   │   │   └── DangerBanner.tsx
│   │   │   ├── charts/
│   │   │   │   └── GasHistoryChart.tsx
│   │   │   └── common/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── EmergencyContactsPage.tsx
│   │   │   ├── NotificationsPage.tsx
│   │   │   ├── DeviceStatusPage.tsx
│   │   │   ├── ReadingHistoryPage.tsx
│   │   │   ├── AlertHistoryPage.tsx
│   │   │   └── AboutPage.tsx
│   │   ├── features/
│   │   │   ├── readings/
│   │   │   ├── alerts/
│   │   │   ├── contacts/
│   │   │   └── notifications/
│   │   ├── hooks/
│   │   ├── services/
│   │   │   ├── apiClient.ts
│   │   │   └── socketClient.ts
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── readingService.ts
│   │   │   ├── alertService.ts
│   │   │   └── notificationService.ts
│   │   ├── sockets/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   ├── package.json
│   └── tsconfig.json
│
├── docs/
│   ├── PRD.md
│   ├── TECH_STACK.md
│   ├── FOLDER_STRUCTURE.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── API_SPECIFICATION.md
│   ├── DATA_MODELS.md
│   ├── REALTIME_AND_ALERT_FLOW.md
│   ├── UI_UX_GUIDELINES.md
│   ├── SETUP_AND_RUN.md
│   ├── TESTING_PLAN.md
│   └── SAFETY_AND_LIMITATIONS.md
│
├── .gitignore
└── README.md
```

## Folder responsibilities

### Frontend
- `components/`: reusable UI elements.
- `pages/`: route-level screens.
- `features/`: feature-specific components, hooks, and logic.
- `services/`: HTTP and Socket.IO clients.
- `types/`: shared frontend TypeScript types.
- `utils/`: formatting and helper functions.

### Backend
- `config/`: environment and database configuration.
- `controllers/`: HTTP request handlers.
- `middleware/`: authentication, validation, and error handling.
- `models/`: Mongoose schemas.
- `routes/`: API route definitions.
- `schemas/`: request validation schemas.
- `services/`: business logic for readings, alerts, and notifications.
- `sockets/`: Socket.IO setup and event broadcasting.
- `tests/`: API and service tests.

## Naming conventions

- React components and pages: `PascalCase.tsx`.
- Hooks: `useSomething.ts`.
- Utilities and services: `camelCase.ts`.
- Environment variables: uppercase with underscores.
- API routes: plural nouns, such as `/api/readings`.
