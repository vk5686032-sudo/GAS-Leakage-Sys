# UI/UX Guidelines

## 1. Design direction

Build a clean, modern monitoring dashboard. Prioritize legibility and immediate understanding over decorative effects.

Suggested visual language:
- Neutral background and clear card surfaces.
- Green for confirmed safe state.
- Red for danger state.
- Amber for warnings or stale information.
- Gray for unknown/unavailable information.

Do not use color alone to communicate status. Always include text labels and, where useful, icons.

## 2. Global layout

### Desktop
- Sidebar navigation on the left.
- Top bar with page title and user/device context.
- Main content area with responsive cards and tables.

### Mobile
- Compact top bar.
- Collapsible navigation or bottom navigation.
- Cards stacked vertically.
- Tables adapted to scrollable rows or compact list cards.

## 3. Page layouts

### Home
- Project title and short description.
- Primary action: Open Dashboard.
- Simple “How it works” section.
- Feature overview.

### Dashboard
Top row:
- Current gas reading.
- Monitoring status.
- ESP32 status.
- Last update.

Main area:
- Large gas gauge or reading visualization.
- Active danger banner when applicable.
- Recent readings chart.
- Recent alert summary.

### Emergency Contacts
- Two clearly labelled contact cards: Primary and Secondary.
- Name and mobile number fields.
- Save, Edit, and Delete actions.
- Confirmation dialog before deletion.
- Inline validation messages.

### Notifications
- Summary of latest notification outcomes.
- Table/list with recipient, channel, status, timestamp, and related alert.
- Clear distinction between submitted and delivered.

### Device Status
- ESP32 connection state.
- Last heartbeat.
- Wi-Fi state if reported.
- Sensor status if reported.
- Last reading and freshness.
- Helpful explanation for offline/stale/error states.

### Reading History
- Time-range filter.
- Line chart with labelled axes and units.
- Table of timestamped readings.
- Pagination for large datasets.

### Alert History
- List of danger episodes.
- Start time, clear time, peak value, and status.
- Link to associated notification attempts.

### About
- Project description and objectives.
- High-level system workflow.
- Technology stack.
- Team and guide details supplied by the project team.

## 4. Status vocabulary

| State | Meaning | Suggested treatment |
|---|---|---|
| SAFE | Latest fresh reading is below configured safe/clear condition | Green + text |
| DANGER | Latest valid reading meets danger condition | Red + text |
| UNKNOWN | No valid reading or status cannot be established | Gray + text |
| STALE | Latest reading is older than allowed freshness window | Amber + text |
| ONLINE | Recent valid device communication | Green + text |
| OFFLINE | Device heartbeat timeout exceeded | Red/gray + text |
| SENT_TO_PROVIDER | Provider accepted notification request | Blue + text |
| DELIVERED | Provider confirmed delivery | Green + text |
| FAILED | Notification attempt failed | Red + text |
| QUEUED | Notification is waiting to be processed | Amber + text |

## 5. Forms and validation

- Name is required.
- Mobile number is required and validated.
- Show validation beside the relevant field.
- Disable duplicate submission while saving.
- Show success/failure feedback.
- Do not reveal full contact numbers unnecessarily.

## 6. Accessibility

- Ensure keyboard navigation.
- Use semantic headings and labels.
- Provide visible focus states.
- Maintain readable text contrast.
- Add accessible names to icon-only controls.
- Announce important danger-state changes to assistive technology without creating excessive repeated announcements.

## 7. Empty and error states

Design explicit states for:
- No readings received yet.
- No alerts recorded.
- No emergency contact configured.
- Device offline.
- Sensor error.
- Network disconnected.
- History request failed.
- Notification provider unavailable.

Never leave an empty card that could be mistaken for a zero reading or a safe state.
