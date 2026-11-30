# Existing MERN Web Application Analysis

## 1. Architecture Overview

### Backend
- **Framework**: Node.js + Express.js + TypeScript
- **Port**: 5000 (configurable via PORT env var)
- **Database**: MongoDB (`gas_leakage` database)
- **Connection**: `mongodb://127.0.0.1:27017/gas_leakage`
- **API Base**: `http://localhost:5000/api`

### Frontend
- **Framework**: React + Vite + TypeScript + Tailwind CSS
- **Port**: 5173 (configurable via Vite)
- **API Base**: `http://localhost:5000/api`
- **Routing**: react-router-dom with Sidebar/Topbar layout

## 2. Database Models

### Device
- `deviceId` (String, unique) - ESP32 device identifier
- `ownerId` (String) - Always 'owner_1'
- `name` (String) - Device display name
- `status` ('ONLINE' | 'OFFLINE' | 'UNKNOWN')
- `wifiConnected` (Boolean)
- `sensorStatus` ('OK' | 'ERROR' | 'UNKNOWN')
- `lastSeenAt` (Date)

### GasReading
- `deviceId` (String)
- `ownerId` (String) - Always 'owner_1'
- `reading` (Number) - ADC value
- `unit` (String) - Typically 'adc'
- `gasPercentage` (Number | null)
- `monitoringStatus` ('SAFE' | 'DANGER' | 'UNKNOWN')
- `sensorStatus` ('OK' | 'ERROR' | 'UNKNOWN')
- `recordedAt` (Date) - When the reading was taken
- `receivedAt` (Date) - When received by server

### Alert
- `ownerId` (String) - Always 'owner_1'
- `deviceId` (String)
- `status` ('ACTIVE' | 'CLEARED')
- `triggerReadingId` (String) - GasReading _id
- `triggerValue` (Number)
- `unit` (String)
- `thresholdValue` (Number) - Default 500
- `startedAt` (Date)
- `clearedAt` (Date | null)
- `peakValue` (Number | null)

### EmergencyContact
- `ownerId` (String) - Always 'owner_1'
- `slot` ('PRIMARY' | 'SECONDARY')
- `name` (String)
- `mobileNumber` (String) - E.164 format, masked as +91********** in UI

### NotificationAttempt
- `ownerId` (String) - Always 'owner_1'
- `alertId` (String)
- `recipientType` ('OWNER' | 'PRIMARY' | 'SECONDARY')
- `recipientName` (String | null)
- `maskedRecipient` (String) - Display format +91**********
- `channel` ('SMS' | 'WHATSAPP' | 'EMAIL' | 'PUSH')
- `status` ('QUEUED' | 'SENT_TO_PROVIDER' | 'DELIVERED' | 'FAILED')
- `providerMessageId` (String | null)
- `failureCode` (String | null)
- `attemptedAt` (Date | null)
- `deliveredAt` (Date | null)

## 3. API Endpoints (All under /api prefix)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/device/readings` | Ingest sensor reading from ESP32 |
| POST | `/api/device/heartbeat` | Device liveness/connectivity update |
| GET | `/api/dashboard` | Dashboard data (latest reading, state, device) |
| GET | `/api/readings` | Paginated readings with date filter (from/to) |
| GET | `/api/readings/latest` | Latest valid reading with freshness status |
| GET | `/api/contacts` | Owner's two contact slots |
| PUT | `/api/contacts/primary` | Create or update primary contact |
| PUT | `/api/contacts/secondary` | Create or update secondary contact |
| DELETE | `/api/contacts/primary` | Delete primary contact |
| DELETE | `/api/contacts/secondary` | Delete secondary contact |
| GET | `/api/alerts` | Alert history with filtering (status, date range) |
| GET | `/api/alerts/:alertId` | One alert with its notification attempts |
| GET | `/api/notifications` | Notification attempts list with pagination |
| POST | `/api/notifications/provider-callback` | Provider delivery webhook (third-party callback) |

## 4. Web Application Features

### Core Features (All Must Be Replicated in Mobile)

1. **Dashboard Page** (`/dashboard`)
   - GasGauge component: Displays current ADC reading with color-coded state (SAFE/DANGER/UNKNOWN/STALE)
   - DangerBanner: Shows monitoring state alert (red/green/amber banner)
   - StatusCards: Multiple cards showing gas reading, device status, last update, WiFi
   - Recent readings table with last 10 entries
   - Real-time updates via Socket.IO

2. **Alert History Page** (`/alert-history`)
   - List of all alert episodes
   - Table with: Status, Trigger Value, Threshold, Started, Cleared
   - Status-colored badges (ACTIVE = red, CLEARED = green)
   - Date filtering support

3. **Device Status Page** (`/device-status`)
   - Device status (ONLINE/OFFLINE/UNKNOWN) with color coding
   - WiFi connectivity status
   - Sensor status (OK/ERROR/UNKNOWN)
   - Last seen timestamp

4. **Emergency Contacts Page** (`/contacts`)
   - Add/Update Primary and Secondary contacts
   - Form with: slot selector, name input, mobile number input
   - Phone number validation (E.164 format: +911234567890)
   - Phone number masking: +91********** in display
   - Delete contacts with confirmation
   - List of saved contacts

5. **Notifications Page** (`/notifications`)
   - List of notification attempts
   - Table with: Recipient, Channel, Status, Attempted
   - Status badges: QUEUED (amber), SENT_TO_PROVIDER (blue), DELIVERED (green), FAILED (red)
   - Timestamps for each attempt

6. **Home Page** (`/`)
   - Branding: "Gas Leakage Detection"
   - Quick stats: Gas Readings count, Emergency Contacts count
   - Navigation buttons: View Dashboard, Manage Contacts

### UI Patterns
- Tailwind CSS with daisyUI components
- Color primary: #0891b2 (cyan/teal)
- Color success: green variants
- Color warning: amber variants
- Color error: red variants
- Layout: Grid-based, responsive (mobile → tablet → desktop)
- Cards with bg-card background
- Status indicators with icons
- Tables for history data

### Navigation
- Sidebar menu (fixed left, 64 items) + Topbar (app header)
- react-router-dom for page navigation
- Active link highlighting

### Real-time Functionality
- Socket.IO client connection
- `reading:new` events from server
- `monitoring:status` events
- `alert:created` and `alert:cleared` events
- Automatic dashboard data refresh on new readings

### Validation & Error Handling
- API error responses with error codes (VALIDATION_ERROR, RATE_LIMIT_EXCEEDED, INTERNAL_ERROR)
- Form validation (contact phone number format)
- Loading states on all data fetches
- Error states displayed UI

### Security
- Rate limiting: max 10 readings per minute per device
- Global rate limiter: max 100 requests per 15 minutes
- helmet middleware, cors with credentials
- Phone number E.164 validation
- Owner-id based isolation ('owner_1')

## 5. Web-to-Mobile Feature Mapping

| Web Feature | Mobile Equivalent | API Endpoint |
|-------------|-------------------|--------------|
| Dashboard Page | Dashboard Screen (bottom tab) | GET /api/dashboard, GET /api/readings/latest |
| Alert History | Alert History Screen | GET /api/alerts |
| Device Status | Device Status Screen | GET /api/dashboard, GET /api/device/dashboard |
| Emergency Contacts | Contacts Screen | GET /api/contacts, PUT /api/contacts/primary, PUT /api/contacts/secondary, DELETE /api/contacts/primary, DELETE /api/contacts/secondary |
| Notifications | Notifications Screen | GET /api/notifications |
| Home Page | App launcher / home screen | Initial screen |

### Mobile Navigation Pattern
- **Bottom Tab Navigation**: Dashboard, Alerts, Contacts, Notifications
- **Stack Navigator**: Within each tab, detailed screens pushed onto stack
- Example: Dashboard → Device Details, Readings Detail

### Mobile UI Adaptations
- Replace Sidebar/Topbar with bottom tabs
- Replace grid layouts with column-based mobile layouts
- Replace tables with lists/flatlists
- Adapt card components for mobile sizes
- Handle safe areas and status bars
- Keyboard-aware forms for contact management

### State Management
- Current: React useState + useEffect for data fetching
- Mobile equivalent: React Context API or React Query for API state
- Real-time: Socket.IO or polling fallback

### Authentication
- Web: Session-based with ownerId='owner_1' hardcoded
- Mobile: Token-based storage with SecureStore
- No login/logout flow in current web app (single owner model)
- Mobile needs: Token storage, protected screens, session management

### File/Storage
- Web: No file upload/download functionality
- Mobile: May need image selection/camera for future features
- Current: API data only (readings, contacts, alerts)

### Third-Party Integrations
- Socket.IO for real-time updates
- Potential future: SMS/WHATSAPP/EMAIL provider webhooks
- Current: Only notification attempt tracking

## 6. Potential Compatibility Issues

1. **localhost API URLs**: Web app uses `http://localhost:5000/api`. Mobile on physical device cannot use localhost. Must use development machine's local IP address.

2. **Socket.IO real-time**: Web app relies on Socket.IO for real-time updates. Mobile will need Socket.IO client or polling fallback.

3. **Tailwind CSS → React Native**: Web uses Tailwind CSS. Mobile needs React Native Paper or NativeWind (Tailwind for React Native) or custom styling.

4. **react-router-dom → React Navigation**: Web uses react-router-dom. Mobile needs React Navigation with bottom tabs and stack navigator.

5. **Sidenav/Topbar layout → Bottom tabs**: Web has fixed sidebar on left + topbar. Mobile needs bottom tab navigation.

6. **Phone number masking**: Web masks as `+91**********`. Mobile needs same masking logic or React Native mask input component.

7. **No authentication in web**: Current web app uses single ownerId='owner_1'. Mobile may need token-based auth even for same owner model.

8. **No responsive design needed for web**: Web was desktop-first. Mobile needs mobile-first layouts.

9. **Touch vs mouse events**: Web uses mouse events (click, hover). Mobile needs touch-friendly targets.

10. **Status bar handling**: Web doesn't have status bars. Mobile needs safe area awareness.

## 7. Step-by-Step Implementation Plan

### Phase 1: Project Setup (Completed analysis)
- [x] Analyze existing application (done)
- [x] Document all features and APIs
- [x] Create feature mapping document

### Phase 2: Mobile Architecture
- [ ] Set up React Native with Expo and TypeScript
- [ ] Create folder structure matching the suggested pattern
- [ ] Configure React Navigation (bottom tabs + stack navigator)
- [ ] Configure theming (colors matching web: #0891b2 primary)
- [ ] Create reusable mobile components (GasGauge, StatusCard, etc.)
- [ ] Configure API connectivity with Axios (using development machine IP)

### Phase 3: Authentication
- [ ] Set up SecureStore for token storage
- [ ] Implement token interceptor in API service
- [ ] Create protected screen wrapper
- [ ] Test that existing screens work without modification (single owner model)

### Phase 4: Feature Implementation
- [ ] **Dashboard Screen**: Implement with Axios API calls to /api/dashboard and /api/readings/latest
- [ ] **Alerts Screen**: Implement with GET /api/alerts
- [ ] **Contacts Screen**: Implement with contact form, masking, CRUD operations
- [ ] **Notifications Screen**: Implement with GET /api/notifications
- [ ] **Device Status Screen**: Implement with dashboard data

### Phase 5: UI/UX Refinement
- [ ] Adapt all web component layouts for mobile
- [ ] Implement loading indicators on all API calls
- [ ] Implement error and success messages
- [ ] Add confirmation dialogs for delete operations
- [ ] Support keyboard-aware forms
- [ ] Handle safe areas and device status bars
- [ ] Verify Android and iOS compatibility

### Phase 6: Testing
- [ ] Test every screen with real API calls
- [ ] Test all user workflows (contact management, alert viewing, etc.)
- [ ] Test authentication flow
- [ ] Test network failure handling
- [ ] Verify existing web application continues working

### Phase 7: Final Build
- [ ] Configure application icons and splash screen
- [ ] Configure Android build (EXP)
- [ ] Configure iOS build
- [ ] Prepare production environment variables
- [ ] Generate installable builds using Expo EAS workflows