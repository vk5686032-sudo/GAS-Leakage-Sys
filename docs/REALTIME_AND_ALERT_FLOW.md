# Real-Time Updates and Alert Workflow

## 1. Purpose

This document describes how readings move from the ESP32 to the website and how the backend manages danger events and notification attempts.

## 2. Reading workflow

```mermaid
sequenceDiagram
    participant ESP as ESP32
    participant API as Express API
    participant DB as MongoDB
    participant Alert as Alert Service
    participant Socket as Socket.IO
    participant UI as React Website

    ESP->>API: Submit authenticated reading
    API->>API: Validate device and payload
    API->>DB: Store reading
    API->>Alert: Evaluate threshold
    Alert->>DB: Create/update alert if needed
    API->>Socket: Publish reading/status
    Socket-->>UI: reading:new and monitoring:status
    UI->>UI: Update dashboard
```

## 3. Threshold behavior

- Configure a threshold using a documented measurement scale.
- Compare readings on the backend.
- If a reading reaches/exceeds the danger threshold, set monitoring state to `DANGER`.
- Create an alert only when entering a new danger episode.
- While the episode remains active, update peak value and last-seen information instead of creating duplicate alerts.
- When readings return below a configured clear threshold, clear the alert.
- Consider hysteresis (a separate clear threshold) to prevent rapid SAFE/DANGER flickering.

The actual threshold and clear threshold must be determined through appropriate sensor calibration and project testing. Do not copy arbitrary example values into production.

## 4. Stale readings and offline devices

- Track the server receipt time of each reading/heartbeat.
- If no recent reading is received, show `STALE` or `UNKNOWN`.
- If no heartbeat is received within the configured offline timeout, show the device as `OFFLINE`.
- Never display `SAFE` based only on an old reading.
- When the device reconnects, update the device status and show the latest timestamp.

## 5. Notification workflow

```mermaid
flowchart TD
    A[Backend creates new danger alert] --> B[Load owner and two contact slots]
    B --> C[Create notification attempt records]
    C --> D[Queue notification jobs]
    D --> E[Send through selected provider]
    E --> F{Provider accepted request?}
    F -->|Yes| G[Mark SENT_TO_PROVIDER]
    F -->|No| H[Mark FAILED or retry if transient]
    G --> I{Delivery callback available?}
    I -->|Confirmed| J[Mark DELIVERED]
    I -->|Not confirmed| K[Keep provider-submitted status]
    H --> L[Display failure/retry status]
    J --> M[Display delivery confirmation]
    K --> N[Display pending confirmation]
```

## 6. Notification rules

- Send to the main user and each configured emergency contact.
- Create a separate attempt record for each recipient.
- Use idempotency keys or deduplication to avoid duplicate sends.
- Retry only eligible transient failures, with a bounded retry count and backoff.
- Do not retry permanent failures indefinitely.
- Record timestamps and provider message IDs where available.
- Never show `DELIVERED` unless delivery is confirmed by the provider.
- Display failures clearly to the website user.

## 7. Socket.IO event payload examples

### `reading:new`

```json
{
  "reading": 612,
  "unit": "adc",
  "monitoringStatus": "DANGER",
  "recordedAt": "2026-11-28T09:30:00.000Z",
  "receivedAt": "2026-11-28T09:30:01.000Z"
}
```

### `device:status`

```json
{
  "deviceId": "device-001",
  "status": "OFFLINE",
  "lastSeenAt": "2026-11-28T09:20:00.000Z"
}
```

These are illustrative contracts. The backend should validate and authorize every event.
