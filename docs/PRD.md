# Product Requirements Document (PRD)
## Gas Leakage Detection System — Website

- **Product:** Gas Leakage Detection and Monitoring Website
- **Version:** 1.0
- **Status:** Initial requirements baseline
- **Platform:** Responsive web application

## 1. Product overview

The website provides a central interface for viewing gas readings received from an ESP32-based monitoring device, understanding the current monitoring state, managing two emergency contacts, viewing notification outcomes, and reviewing reading and alert history.

The website is one part of a larger system. Hardware sensing and firmware are outside this PRD.

## 2. Goals

- Present the latest available gas reading clearly.
- Show a clear `SAFE`, `DANGER`, or `UNKNOWN` monitoring state.
- Make device and sensor connectivity visible.
- Show leakage events and their timestamps.
- Allow a user to manage exactly two emergency contacts.
- Show notification processing and delivery outcomes.
- Provide historical readings and alert records.
- Work on desktop, tablet, and mobile screens.

## 3. Non-goals

- ESP32 firmware development.
- MQ-2 wiring, calibration, or hardware installation.
- Physical buzzer, relay, valve, or alarm control.
- Guaranteeing mobile network, internet, or third-party notification delivery.
- Replacing certified gas detectors or emergency procedures.

## 4. Users and permissions

### Primary user
The person responsible for the monitored premises. They can view the dashboard, manage the two emergency contacts, and review history.

### Optional authenticated roles
If the project later supports multiple users, use role-based authorization. For the initial version, a single authenticated owner account may be sufficient.

Emergency contacts are notification recipients; they do not automatically receive website accounts.

## 5. Website navigation

1. Home
2. Dashboard
3. Emergency Contacts
4. Notifications
5. Alert History
6. Device Status
7. About Project

Authentication pages may be added if the deployment requires private access. The exact authentication scope should be confirmed before implementation.

## 6. Functional requirements

### FR-01: Home page
- Display project name, short introduction, and purpose.
- Explain the high-level monitoring workflow.
- Provide clear navigation to the dashboard.
- Show key capabilities without presenting the website as a certified safety device.

### FR-02: Dashboard
- Display the latest received gas reading and its unit/scale.
- Display the latest reading timestamp.
- Display monitoring state: `SAFE`, `DANGER`, or `UNKNOWN`.
- Display ESP32 connection state: `ONLINE` or `OFFLINE`.
- Display sensor data freshness/health where available.
- Show a prominent danger banner when an active danger event exists.
- Show summary cards for current reading, status, device state, and recent alert count.
- Update when new readings arrive, without requiring a page refresh.
- If data is stale or unavailable, show `UNKNOWN` rather than implying `SAFE`.

### FR-03: Threshold and danger presentation
- Display the configured threshold and measurement scale to authorized users.
- Show `DANGER` when the backend reports a reading at or above the configured threshold.
- Show the measured value and event timestamp.
- Avoid repeatedly creating a new alert for every reading while the same danger condition remains active; use an alert lifecycle or deduplication rule.
- Show when the reading returns below the configured clear threshold, if hysteresis is configured.

### FR-04: Emergency contacts
- Provide two contact slots: Primary and Secondary.
- Each contact includes name and mobile number.
- Allow adding, editing, and deleting each contact.
- Validate required fields and mobile number format.
- Mask phone numbers in general views where appropriate.
- Require confirmation before deletion.
- Restrict access to contact details to authorized users.

### FR-05: Notifications
- Show notification attempts for the main user and both configured contacts.
- Show recipient, alert reference, timestamp, channel, and status.
- Support statuses such as `QUEUED`, `SENT_TO_PROVIDER`, `DELIVERED`, and `FAILED`.
- Show provider delivery confirmation only when the provider supplies it.
- Show a useful failure reason where safe and available.
- Do not claim that a notification was delivered merely because an API request succeeded.

### FR-06: Device status
- Display ESP32 `ONLINE` / `OFFLINE`.
- Display last communication timestamp.
- Display Wi-Fi state if the device reports it.
- Display sensor status if the device/backend provides it.
- Display monitoring service status where available.
- Distinguish device offline, sensor error, stale data, and safe gas conditions.

### FR-07: Gas reading history
- Display historical readings with value, unit, status, and timestamp.
- Display a time-series line chart.
- Provide filters for 24 hours, 7 days, 30 days, and custom date range.
- Support pagination or bounded result sizes.
- Clearly label missing data intervals rather than interpolating them as real readings.

### FR-08: Alert history
- Display past leakage events with start time, end/clear time if known, peak reading, and status.
- Allow filtering by date range and status.
- Allow opening an alert to view its associated notification attempts.

### FR-09: About page
- Display project description, objectives, high-level workflow, technologies, and team details.
- Team and guide names must be supplied by the project team; do not hard-code invented details.

## 7. Non-functional requirements

### Performance
- Initial dashboard should render promptly on a typical broadband/mobile connection.
- Live updates should appear with minimal practical delay after backend receipt.
- History queries must be paginated or time-bounded.

### Security
- Use HTTPS in deployment.
- Authenticate private dashboard and contact-management routes.
- Authorize every contact and history request on the server.
- Validate and sanitize inputs.
- Store secrets in environment variables, never in frontend source code.
- Apply rate limits to device ingestion and user-facing APIs.
- Avoid exposing full phone numbers in logs.

### Reliability
- Handle Socket.IO disconnects and reconnects.
- Display last successful update time.
- Detect stale readings using a configurable timeout.
- Persist alert events and notification attempts.
- Retry transient notification failures using bounded retries and backoff.
- Avoid duplicate alert events and duplicate notification sends.

### Accessibility and usability
- Do not communicate danger by color alone; include text and icons.
- Provide keyboard-accessible controls and visible focus states.
- Use readable contrast and responsive layouts.
- Confirm destructive actions.

## 8. Suggested page-level acceptance criteria

| Page | Acceptance criteria |
|---|---|
| Home | Project purpose and navigation are visible |
| Dashboard | Latest value, timestamp, state, and device status are visible |
| Contacts | Both contact slots can be created, edited, and deleted |
| Notifications | Each recipient attempt and its actual status are visible |
| Device Status | Offline and stale states are clearly distinguished |
| Reading History | Chart and table reflect selected date range |
| Alert History | Previous danger events and timestamps are listed |
| About | Project and team information can be displayed |

## 9. Success criteria

- Dashboard shows the latest backend reading and timestamp.
- Stale or missing data never appears as a confirmed safe state.
- Threshold-crossing readings produce a visible danger state.
- Repeated readings during one continuous event do not create uncontrolled duplicate alerts.
- Two emergency contacts can be managed.
- Notification statuses reflect provider-confirmed information.
- Device connectivity and sensor-data freshness are visible.
- Users can view historical readings and leakage events.
- Core pages work on supported desktop and mobile sizes.

## 10. Open decisions

Confirm these before final implementation:
- Is user login required, or is this a single-device demonstration?
- What exact value and unit will the MQ-2 data use?
- How is the displayed percentage calculated, if a percentage is required?
- What threshold and clear threshold will be configured?
- Which notification channel will be used: SMS, WhatsApp provider, email, or push?
- Does the ESP32 send data by HTTP, MQTT, or another protocol?
- What timeout defines a stale reading/device offline state?
