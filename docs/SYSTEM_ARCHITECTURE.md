# System Architecture — Website

## 1. Overview

The website consists of a React frontend, a Node.js/Express backend, a MongoDB database, a real-time event channel, and an external notification provider.

The ESP32 is an external system that submits sensor readings. The browser must not communicate directly with MongoDB or hold provider secrets.

## 2. High-level architecture

```mermaid
flowchart TD
    A[MQ-2 Sensor] --> B[ESP32 Device]
    B -->|HTTPS reading / heartbeat| C[Express API]
    C --> D[Validation and Device Authentication]
    D --> E[Reading Service]
    E --> F[(MongoDB)]
    E --> G[Threshold and Alert Service]
    G --> F
    G --> H[Notification Service]
    H --> I[SMS / Email / Push Provider]
    E --> J[Socket.IO Server]
    G --> J
    J -->|Live events| K[React Website]
    K -->|HTTP requests| C
```

## 3. Main components

### React website
- Displays readings and monitoring state.
- Receives real-time updates over Socket.IO.
- Manages emergency contact forms.
- Displays notification outcomes and historical data.
- Shows stale/offline states clearly.

### Express API
- Accepts authenticated device readings.
- Serves dashboard, contacts, notifications, and history data.
- Validates requests and enforces authorization.
- Returns consistent API responses.

### Reading service
- Validates and stores readings.
- Associates readings with a device and timestamp.
- Publishes new reading events to connected clients.

### Alert service
- Applies configured threshold and clear-state rules.
- Creates one alert event for a continuous danger episode.
- Prevents duplicate alert creation for every incoming sample.
- Publishes alert-state changes.

### Notification service
- Creates notification attempt records.
- Calls the selected provider.
- Updates status based on provider responses and delivery callbacks.
- Retries eligible transient failures with bounded backoff.

### MongoDB
Stores users (if used), devices, readings, alerts, contacts, and notification attempts.

## 4. Data flow

1. ESP32 sends a reading and device metadata to the backend.
2. Backend authenticates the device and validates the payload.
3. Backend stores the reading.
4. Backend evaluates the configured threshold.
5. Backend creates or updates an alert event when required.
6. Backend queues notification attempts for the main user and configured contacts.
7. Backend emits a live reading/status event through Socket.IO.
8. React updates the dashboard.
9. Notification provider responses update notification status and are shown in the website.

## 5. Device online/offline logic

A device should send periodic heartbeats or readings. The backend records `lastSeenAt`.

- `ONLINE`: last valid communication is within the configured timeout.
- `OFFLINE`: no valid communication within the timeout.
- `UNKNOWN`: no heartbeat has ever been received or status cannot be determined.

The timeout is a project configuration decision. Do not hard-code a value without considering the device's reporting interval.

## 6. Reading freshness

The dashboard should compare the latest reading timestamp with the current server time. If it exceeds the configured freshness limit, display `STALE` or `UNKNOWN`. Do not retain a green `SAFE` indication based on old data.

## 7. Deployment boundary

Use HTTPS between device, backend, browser, and notification provider. Keep database access private to the backend. Store credentials in deployment secrets/environment variables.
