# Suggested API Specification

This document defines an initial REST API contract. Route names and payloads can be adjusted during implementation. All private user routes should require authentication and authorization.

## 1. Conventions

- Base path: `/api`
- Content type: `application/json`
- Timestamps: ISO 8601 UTC strings.
- IDs: MongoDB ObjectId strings.
- Validate all request bodies on the server.
- Use HTTPS outside local development.

### Standard error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid."
  }
}
```

## 2. Device ingestion endpoints

### `POST /api/device/readings`

Accept a new sensor reading from an authenticated device.

Example request:

```json
{
  "deviceId": "device-001",
  "reading": 612,
  "unit": "adc",
  "gasPercentage": null,
  "wifiConnected": true,
  "sensorStatus": "OK",
  "recordedAt": "2026-11-28T09:30:00.000Z"
}
```

Notes:
- Authenticate the device using a device-specific credential or signed request.
- `reading` is the raw or processed value with a clearly defined `unit`.
- `gasPercentage` is optional and must only be populated if the project defines and validates its calculation.
- The server should assign `receivedAt`.
- Do not accept a client-supplied `SAFE` status as authoritative; calculate status on the backend.

Example response:

```json
{
  "data": {
    "readingId": "6748abcd1234567890abcdef",
    "accepted": true,
    "receivedAt": "2026-11-28T09:30:01.000Z"
  }
}
```

### `POST /api/device/heartbeat`

Accept device liveness and connectivity information.

Example request:

```json
{
  "deviceId": "device-001",
  "wifiConnected": true,
  "sensorStatus": "OK",
  "firmwareVersion": "1.0.0"
}
```

## 3. Dashboard and readings

### `GET /api/dashboard`

Returns the latest reading, monitoring state, device state, and summary values.

### `GET /api/readings?from=...&to=...&page=1&limit=100`

Returns paginated readings in a selected date range.

### `GET /api/readings/latest`

Returns the latest valid reading and freshness information.

## 4. Contacts

### `GET /api/contacts`
Returns the owner's two contact slots.

### `PUT /api/contacts/primary`
Creates or updates the primary contact.

Example request:

```json
{
  "name": "Emergency Contact One",
  "mobileNumber": "+911234567890"
}
```

### `PUT /api/contacts/secondary`
Creates or updates the secondary contact.

### `DELETE /api/contacts/primary`
Deletes the primary contact.

### `DELETE /api/contacts/secondary`
Deletes the secondary contact.

The backend must validate ownership and normalize phone numbers. Do not expose contact records across users.

## 5. Alerts

### `GET /api/alerts?from=...&to=...&status=...&page=1&limit=50`

Returns alert history.

### `GET /api/alerts/:alertId`

Returns one alert and its associated notification attempts.

## 6. Notifications

### `GET /api/notifications?page=1&limit=50`

Returns notification attempts for the authenticated owner.

### `POST /api/notifications/provider-callback`

Optional provider webhook endpoint for delivery updates. Verify the provider's webhook signature before trusting callback data.

## 7. Device status

### `GET /api/device/status`

Returns:
- Device online/offline/unknown state.
- Last communication time.
- Wi-Fi status if reported.
- Sensor status if reported.
- Latest reading freshness.

## 8. Socket.IO events

Suggested server-to-client events:

| Event | Purpose |
|---|---|
| `reading:new` | New reading received |
| `monitoring:status` | SAFE/DANGER/UNKNOWN state changed |
| `alert:created` | New danger event created |
| `alert:cleared` | Danger episode cleared |
| `device:status` | Device connectivity changed |
| `notification:updated` | Notification status changed |

The server should authorize socket connections and only send a user's own device data.

## 9. API implementation notes

- Use request validation schemas.
- Apply rate limits.
- Log request IDs, not secrets or full phone numbers.
- Return appropriate HTTP status codes.
- Add pagination limits.
- Protect device ingestion separately from user routes.
- Treat provider callbacks as untrusted until signature-verified.
