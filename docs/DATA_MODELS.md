# Suggested Data Models

These are conceptual MongoDB/Mongoose models. Field names and indexes can be adapted during implementation.

## 1. Device

```ts
type Device = {
  deviceId: string;              // unique device identifier
  ownerId: ObjectId;
  name: string;
  status: "ONLINE" | "OFFLINE" | "UNKNOWN";
  wifiConnected?: boolean;
  sensorStatus?: "OK" | "ERROR" | "UNKNOWN";
  lastSeenAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

Suggested indexes:
- Unique index on `deviceId`.
- Index on `ownerId`.

## 2. GasReading

```ts
type GasReading = {
  deviceId: string;
  ownerId: ObjectId;
  reading: number;
  unit: string;                  // e.g. "adc", "ppm" only if validated
  gasPercentage?: number;        // only if calculation is defined
  monitoringStatus: "SAFE" | "DANGER" | "UNKNOWN";
  sensorStatus?: "OK" | "ERROR" | "UNKNOWN";
  recordedAt: Date;
  receivedAt: Date;
};
```

Suggested indexes:
- Compound index on `{ deviceId: 1, recordedAt: -1 }`.
- Compound index on `{ ownerId: 1, recordedAt: -1 }`.

## 3. EmergencyContact

```ts
type EmergencyContact = {
  ownerId: ObjectId;
  slot: "PRIMARY" | "SECONDARY";
  name: string;
  mobileNumber: string;          // normalize to E.164 where possible
  createdAt: Date;
  updatedAt: Date;
};
```

Suggested constraints:
- Unique compound index on `{ ownerId: 1, slot: 1 }`.
- Maximum of two slots per owner.
- Encrypt sensitive contact fields at rest where appropriate and restrict access.

## 4. Alert

```ts
type Alert = {
  ownerId: ObjectId;
  deviceId: string;
  status: "ACTIVE" | "CLEARED";
  triggerReadingId: ObjectId;
  triggerValue: number;
  unit: string;
  thresholdValue: number;
  startedAt: Date;
  clearedAt?: Date;
  peakValue?: number;
  createdAt: Date;
  updatedAt: Date;
};
```

An alert represents a continuous danger episode, not necessarily each individual sensor sample.

## 5. NotificationAttempt

```ts
type NotificationAttempt = {
  ownerId: ObjectId;
  alertId: ObjectId;
  recipientType: "OWNER" | "PRIMARY" | "SECONDARY";
  recipientName?: string;
  maskedRecipient?: string;
  channel: "SMS" | "WHATSAPP" | "EMAIL" | "PUSH";
  status:
    | "QUEUED"
    | "SENT_TO_PROVIDER"
    | "DELIVERED"
    | "FAILED";
  providerMessageId?: string;
  failureCode?: string;
  attemptedAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

Only set `DELIVERED` when the provider confirms delivery. A successful API submission normally means the provider accepted the request, not that the recipient received it.

## 6. Configuration

A device/owner configuration may contain:
- `thresholdValue`
- `clearThresholdValue` (optional hysteresis)
- `unit`
- `readingStaleAfterSeconds`
- `deviceOfflineAfterSeconds`
- Notification preferences

Configuration changes should be authorized and audited.

## 7. Data retention

Decide how long raw readings and notification records must be retained. For long-running deployments, use pagination, indexes, archival, and/or time-series collections. Avoid loading all readings into the browser at once.
