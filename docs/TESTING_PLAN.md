# Testing Plan

## 1. Purpose

Verify that the website displays readings and statuses correctly, manages emergency contacts, shows notification outcomes, and handles missing data and connectivity failures safely.

## 2. Dashboard tests

| ID | Scenario | Expected result |
|---|---|---|
| DB-01 | Fresh reading below configured safe threshold | Display reading and SAFE |
| DB-02 | Reading at/above danger threshold | Display DANGER banner and value |
| DB-03 | No reading exists | Display UNKNOWN, not SAFE |
| DB-04 | Latest reading exceeds freshness timeout | Display STALE/UNKNOWN |
| DB-05 | New reading arrives over Socket.IO | Dashboard updates without reload |
| DB-06 | Socket connection drops | Show connection/reconnecting state |
| DB-07 | Device goes offline | Show OFFLINE and last-seen time |

## 3. Contact tests

| ID | Scenario | Expected result |
|---|---|---|
| EC-01 | Add primary contact with valid details | Contact is saved |
| EC-02 | Add secondary contact with valid details | Contact is saved |
| EC-03 | Save with missing name | Validation error |
| EC-04 | Save invalid phone number | Validation error |
| EC-05 | Edit a contact | Updated details are displayed |
| EC-06 | Delete a contact | Confirmation required, then contact removed |
| EC-07 | Unauthorized user requests contacts | Access denied |

## 4. Alert tests

- Crossing the configured threshold creates a danger event.
- Continuous danger readings update the same active event rather than creating duplicates.
- Returning below the configured clear threshold clears the event.
- Alert history shows correct start time, clear time, and peak reading.
- A stale reading does not remain displayed as confirmed SAFE.

## 5. Notification tests

- A new alert creates an attempt for the owner.
- Attempts are created for each configured emergency contact.
- Provider acceptance is shown as `SENT_TO_PROVIDER`, not automatically `DELIVERED`.
- Verified provider delivery callback changes status to `DELIVERED`.
- Provider failure is displayed as `FAILED`.
- Transient failure retries are bounded and do not create duplicate messages.
- Missing contact details are handled without crashing the alert workflow.

## 6. History tests

- Date filters return readings in the selected range.
- Chart values match the API data.
- Units are displayed correctly.
- Empty date ranges show a useful empty state.
- Pagination works and does not load the entire database.

## 7. Device status tests

- Recent heartbeat displays ONLINE.
- Heartbeat timeout displays OFFLINE.
- Wi-Fi disconnected state is shown if reported.
- Sensor error is distinguished from device offline.
- Last-seen timestamp is correct.

## 8. Security tests

- Device ingestion rejects missing/invalid device credentials.
- Private routes reject unauthenticated requests.
- Users cannot access another user's contacts, readings, or alerts.
- Input validation rejects malformed values.
- Secrets are not included in frontend bundles or logs.
- Provider webhook signatures are verified.

## 9. Suggested test tools

- Vitest for unit tests.
- React Testing Library for UI behavior.
- Supertest for Express endpoints.
- Playwright for end-to-end browser testing.

## 10. Minimum release checklist

- [ ] Dashboard handles SAFE, DANGER, UNKNOWN, and STALE.
- [ ] Device online/offline state works.
- [ ] Both emergency contact slots work.
- [ ] Notification statuses are truthful.
- [ ] Reading and alert history work.
- [ ] Mobile layout is usable.
- [ ] Authentication/authorization is enabled where required.
- [ ] Device ingestion is secured.
- [ ] Failure and reconnection scenarios have been tested.
