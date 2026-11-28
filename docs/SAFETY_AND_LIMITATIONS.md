# Safety, Assumptions, and Limitations

## 1. Important limitation

This student project website is a monitoring interface and must not be treated as a certified gas detector, fire alarm, or life-safety system. It cannot guarantee detection, connectivity, or delivery of emergency notifications.

Users should follow local emergency guidance and use appropriately certified gas detection and safety equipment.

## 2. Sensor values and percentages

The MQ-2 sensor's raw analog/digital readings are not automatically a percentage of gas concentration and are not automatically a calibrated ppm value.

Before displaying a percentage or concentration:
- Define exactly what the number represents.
- Establish a valid calibration method for the sensor and target gas.
- Document the measurement unit and limitations.
- Avoid presenting an uncalibrated ADC reading as a precise gas concentration.

If the project has not established a calibrated percentage, display the raw/processed sensor value with its actual unit and label it clearly.

## 3. Threshold configuration

Threshold values must be selected and validated for the project's sensor, target gas, environment, and measurement scale. Example values in mock data are not suitable as real safety thresholds.

Consider separate danger and clear thresholds (hysteresis) to prevent status flicker.

## 4. Internet and notification failures

The website may not be reachable during an internet outage. Third-party SMS, WhatsApp, email, or push services may be unavailable or delayed.

The UI must:
- Show device and data freshness separately.
- Show notification failure or pending confirmation.
- Avoid promising delivery.
- Avoid implying the system is monitoring correctly when data is stale.

The backend should persist notification attempts and use bounded retries for eligible failures.

## 5. Device authentication

Do not accept arbitrary public readings as trusted device data. Use a device-specific credential or signed message, HTTPS, request validation, rate limiting, and credential rotation.

Do not place device secrets in the React application.

## 6. Alert lifecycle and duplicates

Create an alert event for a transition into danger, then update the same event while the condition remains active. Define clear/recovery behavior and deduplication rules. This reduces repeated notifications caused by every sensor sample.

## 7. Privacy

Emergency contact names and phone numbers are personal information:
- Restrict access to authorized users.
- Use HTTPS.
- Avoid logging full phone numbers.
- Store secrets securely.
- Define retention and deletion behavior.
- Obtain appropriate consent before sending messages to contacts.

## 8. UI wording

Recommended states:
- `SAFE`: only when there is a fresh, valid reading and the backend has evaluated it as safe.
- `DANGER`: a valid reading meets the configured danger condition.
- `STALE`: the last reading is older than the freshness limit.
- `UNKNOWN`: no valid status can be established.
- `OFFLINE`: device heartbeat timeout exceeded.

Never show `SAFE` merely because no danger message has arrived.

## 9. Emergency guidance

The website should not attempt to replace official emergency instructions. Include a project-approved safety notice and direct users to follow local emergency procedures. Do not invent specific response steps without checking applicable local authority guidance.
