# Setup and Run Guide

This guide describes a suggested local development setup. Exact commands may vary with package manager and installed versions.

## 1. Prerequisites

Install:
- Node.js LTS
- npm (included with Node.js) or another package manager
- MongoDB Community Server or a MongoDB cloud database
- Git
- VS Code or another code editor

## 2. Create the project folders

```bash
mkdir gas-leakage-system
cd gas-leakage-system
mkdir frontend backend docs
```

Place the project documentation in `docs/` and this README at the repository root.

## 3. Frontend setup

```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
npm install react-router-dom socket.io-client recharts axios lucide-react zod
npm install -D tailwindcss @tailwindcss/vite
```

Configure Tailwind according to the current Tailwind CSS + Vite installation guide for the version installed.

Start the frontend:

```bash
npm run dev
```

## 4. Backend setup

Open another terminal:

```bash
cd backend
npm init -y
npm install express mongoose cors dotenv socket.io zod
npm install -D typescript tsx @types/node @types/express @types/cors
npx tsc --init
```

Add suitable scripts to `backend/package.json`, for example:

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

Create the initial `src/server.ts` and `src/app.ts` entry points.

## 5. Environment variables

Create `backend/.env` locally and add it to `.gitignore`.

Example placeholders:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/gas_leakage
FRONTEND_ORIGIN=http://localhost:5173
DEVICE_INGESTION_SECRET=replace_with_a_long_random_secret
READING_STALE_AFTER_SECONDS=60
DEVICE_OFFLINE_AFTER_SECONDS=120
```

These timeout values are examples only. Choose values based on the actual device reporting interval and testing.

Never commit `.env` or real credentials.

## 6. Suggested development order

1. Build the React layout and navigation.
2. Create dashboard components with mock readings.
3. Create contact-management forms using temporary local mock data.
4. Build Express routes and MongoDB models.
5. Connect the frontend to the API.
6. Add Socket.IO updates.
7. Add backend threshold and alert lifecycle logic.
8. Add device ingestion after the ESP32 payload contract is agreed.
9. Add the notification provider and delivery-status handling.
10. Test offline, stale, danger, recovery, and provider-failure scenarios.

## 7. Local integration

Suggested local URLs:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- API base: `http://localhost:5000/api`

Configure CORS to allow only the intended frontend origin during development. Production origins must be explicitly configured.

## 8. Before deployment

- Enable HTTPS.
- Use managed secrets/environment variables.
- Restrict database network access.
- Configure authentication and authorization.
- Secure device ingestion.
- Configure provider webhooks and signature verification.
- Add monitoring, backups, and log retention.
- Test failure and recovery behavior.
