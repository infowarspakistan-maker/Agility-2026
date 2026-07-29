# High-Level Architecture Documentation

The **Agility Travels** platform is designed as a hybrid full-stack web application combining a React 18 single-page application (SPA) with an Express Node.js API server and Firebase cloud infrastructure.

---

## 🏗️ System Overview Diagram

```text
+-----------------------------------------------------------------------+
|                            USER BROWSER                               |
|                                                                       |
|   +--------------------------+        +---------------------------+   |
|   |    React 18 SPA UI       |        |   DeviceViewContext       |   |
|   |  (Desktop / Mobile)      | <----> |  (Viewport Switcher)      |   |
|   +--------------------------+        +---------------------------+   |
|                 |                                   |                 |
|                 v                                   v                 |
|   +---------------------------------------------------------------+   |
|   |           ControlCenterTray & MobileBottomNav                 |   |
|   +---------------------------------------------------------------+   |
+-----------------------------------------------------------------------+
                                    |
                        HTTP / REST Requests (Port 3000)
                                    |
                                    v
+-----------------------------------------------------------------------+
|                         EXPRESS BACKEND SERVER                        |
|                               (server.ts)                             |
|                                                                       |
|   +--------------------------+        +---------------------------+   |
|   |    API Routes (/api/*)   |        |   Vite Middleware (Dev)   |   |
|   +--------------------------+        +---------------------------+   |
|                 |                                                     |
+-----------------|-----------------------------------------------------+
                  |
        +---------+---------+
        |                   |
        v                   v
+---------------+   +--------------------+
| Firebase Auth |   | Google Gemini API  |
| & Firestore   |   | (Server-Side Only) |
+---------------+   +--------------------+
```

---

## 🧩 Key Architectural Modules

### 1. Unified Control Center Tray (`ControlCenterTray.tsx`)
- **Purpose**: Eliminates visual clutter by consolidating scattered floating chat buttons, mode switches, and quick links into a single retractable drawer panel.
- **Trigger**: Fixed `44x44px` floating trigger button located at bottom-right viewport (`z-[9990]`).
- **State Management**: Listens to viewport resize and `Escape` key events to prevent overlay blocking or layout shift (CLS).

### 2. Viewport & Device Context (`DeviceViewContext.tsx`)
- **Purpose**: Dynamically simulates mobile vs. desktop component trees (`MobileHomeView`, `MobileProfileView`, etc.) based on manual toggle overrides or automated media query checks.
- **Persistence**: Remembers user view selection across session navigation.

### 3. Server-Side Express Proxy (`server.ts`)
- **Port Requirement**: Binds strictly to port `3000` on host `0.0.0.0`.
- **Vite Integration**: Operates Vite in `middlewareMode: true` during development (`NODE_ENV !== 'production'`), fallback serving static files from `dist/` in production.
- **API Isolation**: All secret keys (such as `GEMINI_API_KEY`) remain strictly on the server side.

### 4. Database Schema & Security (Firestore & Auth)
- **Authentication**: Firebase Auth supporting Email/Password and Google OAuth login.
- **Firestore Collections**:
  - `packages`: Travel package definitions, inclusions, and prices.
  - `bookings`: Active pilgrim itinerary bookings and traveler records.
  - `visas`: Visa application tracking records with step timestamps.
  - `quotes`: Custom corporate scoping wizard submissions.
- **Security Rules**: Enforces strict user ownership (`request.auth.uid == resource.data.userId`) and admin role claims (`request.auth.token.role == 'super_admin'`).

---

## 🔄 Data Flow Scenario: Visa Application Tracking

1. Traveler opens `/visa-status` or taps **Visa Tracker** in the Control Center Tray.
2. React mounts `VisaTracking.tsx` and executes client query to `/api/visa-status/:applicationId`.
3. Express server validates request and fetches application status record from Firestore.
4. UI renders milestone tracking journey timeline (Submission ➔ Verification ➔ Embassy ➔ Approval).
5. Traveler clicks **View Digital Visa**, triggering instant PDF document preview.
