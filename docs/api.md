# REST API Documentation

The **Agility Travels** backend API runs via `server.ts` (Express server) proxied on port `3000`. All sensitive server operations, third-party credentials, and AI integrations are isolated behind these REST endpoints.

---

## 🌐 Base URL & Headers

- **Base URL**: `http://localhost:3000/api` (Development) / `https://[YOUR_DOMAIN]/api` (Production)
- **Content-Type**: `application/json`
- **Authentication**: Optional Bearer token header (`Authorization: Bearer <FIREBASE_ID_TOKEN>`) for administrative routes.

---

## 📌 Endpoints Reference

### 1. Health Check

Verifies server status and container responsiveness.

- **Method**: `GET`
- **Path**: `/api/health`
- **Access**: Public

#### Response (`200 OK`)
```json
{
  "status": "ok",
  "timestamp": "2026-07-29T05:22:25.000Z",
  "uptime": 14205.4
}
```

---

### 2. Package Catalog Query

Retrieves active travel packages with optional category and search filtering.

- **Method**: `GET`
- **Path**: `/api/packages`
- **Access**: Public
- **Query Parameters**:
  - `category` (optional, string): Filter by `umrah`, `hajj`, `expo`, `study-abroad`, `visa`.
  - `query` (optional, string): Keyword search in title or destination.

#### Example Request
```http
GET /api/packages?category=umrah&query=executive
Host: localhost:3000
Accept: application/json
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "pkg-umrah-exec-14d",
      "title": "14-Day Executive Umrah Package",
      "category": "umrah",
      "pricePKR": 345000,
      "durationDays": 14,
      "makkahHotel": "Makkah Clock Royal Tower (5-Star)",
      "madinahHotel": "Dar Al Taqwa Madinah (5-Star)",
      "inclusions": ["eVisa Processing", "Direct Flight", "VIP Private Transport"],
      "featured": true
    }
  ]
}
```

---

### 3. Visa Status Tracker

Queries real-time eVisa processing state by application ID or passport number.

- **Method**: `GET`
- **Path**: `/api/visa-status/:applicationId`
- **Access**: Public / Applicant

#### Response (`200 OK`)
```json
{
  "success": true,
  "applicationId": "UM-9921",
  "applicantName": "Muhammad Malik",
  "visaType": "Saudi Umrah eVisa",
  "status": "Approved",
  "issuedDate": "2026-07-17T11:30:00Z",
  "expiryDate": "2026-10-17T23:59:59Z",
  "timeline": [
    { "step": "Application Submitted", "date": "2026-07-12T10:45:00Z", "completed": true },
    { "step": "Document Verification", "date": "2026-07-13T14:15:00Z", "completed": true },
    { "step": "Embassy Processing", "date": "2026-07-15T09:00:00Z", "completed": true },
    { "step": "Visa Approved", "date": "2026-07-17T11:30:00Z", "completed": true },
    { "step": "Passport Ready for Departure", "date": null, "completed": false }
  ]
}
```

---

### 4. Create Service Quotation Request

Submits a scoping wizard payload for bespoke enterprise or group travel quotes.

- **Method**: `POST`
- **Path**: `/api/quotes`
- **Access**: Public

#### Request Body
```json
{
  "fullName": "Ahmed Khan",
  "phone": "+92 300 1234567",
  "email": "ahmed.khan@example.com",
  "packageType": "Corporate Expo",
  "groupSize": 8,
  "departureCity": "Lahore",
  "travelDate": "2026-09-15"
}
```

#### Response (`201 Created`)
```json
{
  "success": true,
  "quoteId": "QT-2026-8812",
  "message": "Quotation submitted successfully. A travel consultant will contact you within 2 hours."
}
```

---

### 5. AI Assistant Query Execution

Proxies conversational queries safely to the Google Gemini API without exposing credentials to the browser.

- **Method**: `POST`
- **Path**: `/api/assistant/chat`
- **Access**: Public

#### Request Body
```json
{
  "message": "What items are essential to pack for Umrah?",
  "conversationHistory": []
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "reply": "Essential Umrah Packing Items: 2 sets of unstitched Ihram (for men), comfortable walking sandals, unscented soap and sanitizer, travel power bank, and essential prescription medications.",
  "timestamp": "2026-07-29T05:22:25Z"
}
```
