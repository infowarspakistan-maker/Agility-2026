# Step-by-Step Usage Guide

This guide covers common operational tasks for developers, travel administrators, and end-users on the **Agility Travels** platform.

---

## 🛠️ Task 1: Setting Up the Local Development Environment

1. **Verify Environment Configuration**:
   Ensure `.env` exists in the project root:
   ```env
   PORT=3000
   NODE_ENV=development
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

2. **Boot Server in Watch Mode**:
   ```bash
   npm run dev
   ```
   The Express backend will start on port `3000` with Vite HMR middleware attached.

3. **Verify Dev Server Responsiveness**:
   Access `http://localhost:3000/api/health` in your browser or via `curl`:
   ```bash
   curl http://localhost:3000/api/health
   ```

---

## 🕋 Task 2: Navigating the Pilgrim Portal & Ritual Guide

1. Navigate to the **Pilgrim Ritual Guide** via `/rituals` or using the **Control Center Tray** (`...` floating button at bottom-right).
2. Select your pilgrimage type: **Umrah Rites** or **Hajj Journey**.
3. Step through the 4 core rites:
   - **Ihram & Niyyah**: Learn intention du'as and boundary (Miqat) guidelines.
   - **Tawaf Al-Umrah**: Perform 7 circuits around the Holy Kaaba with audio du'a reference support.
   - **Sa'i between Safa & Marwah**: Walk 7 laps with progress tracking.
   - **Halq or Taqsir**: Shaving or trimming hair to complete the rites.
4. Mark completed steps to preserve progress in local session state.

---

## 🛂 Task 3: Visa Status Tracking & Document Storage

1. **Track Visa**:
   - Access `/visa-status` directly or tap **Visa Tracker** inside the Control Center Tray.
   - View status timeline (Submission ➔ Verification ➔ Embassy Approval ➔ Ready).
   - Click **View Digital Visa** or **Download Receipt** to generate PDF documents.

2. **Access Document Wallet**:
   - Go to `/wallet`.
   - Upload copy of Passport, eVisa, Hotel Voucher, or Vaccination Certificate.
   - Preview uploaded files securely with download actions.

---

## 🤖 Task 4: Using the AI Assistant & Escalating to WhatsApp Support

1. Click **AI Travel Assistant** in the Control Center Tray or top bar to open `/assistant`.
2. Type queries like:
   - *"Track my Umrah Visa #UM-9921"*
   - *"Flight schedule for Lahore to Jeddah"*
   - *"Umrah packing checklist"*
3. For direct human support, tap the **WhatsApp Support** button inside the tray to open a direct chat line with Lahore Travel Consultants (`+92 315 425 6263`).

---

## 💻 Task 5: Switching Viewports (Mobile ↔ Desktop Mode)

1. Tap the floating **Control Center Button** (`SlidersHorizontal` icon) at the bottom-right corner.
2. In the top section **Display View Mode**, select either:
   - `📱 Mobile`: Renders responsive mobile layout with bottom navigation bar.
   - `💻 Desktop`: Expands wide container layout with top navigation header.

---

## 📦 Task 6: Building & Deploying to Production (Cloud Run)

1. **Run Production Build**:
   ```bash
   npm run build
   ```
   This compiles Vite assets to `dist/` and bundles `server.ts` into CommonJS format (`dist/server.cjs`).

2. **Test Production Entry Point**:
   ```bash
   npm run start
   ```

3. **Container Deployment**:
   The Docker container exposes port `3000` behind Nginx reverse proxy.
