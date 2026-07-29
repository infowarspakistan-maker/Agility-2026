# Security Policy & Vulnerability Reporting

The **Agility Travels** team prioritizes the safety, confidentiality, and data integrity of our pilgrims, travel applicants, and operational systems.

---

## 🛡️ Supported Versions

We actively issue security updates and patches for the following versions:

| Version | Supported | Notes |
| :--- | :--- | :--- |
| `1.2.x` | ✅ Yes | Current Main Release |
| `1.1.x` | ⚠️ Security Hotfixes Only | Legacy Release |
| `< 1.0.0` | ❌ No | Deprecated Beta |

---

## 🔒 Reporting a Vulnerability

If you discover a security vulnerability within the Agility Travels platform, please report it privately. **Do not create public GitHub issues or disclose vulnerabilities publicly until we have addressed them.**

### Disclosures Procedure

1. **Email Vulnerability Details**: Send an encrypted or plain-text report to `[SECURITY_EMAIL]`.
2. **Include Essential Details**:
   - Description of the vulnerability and its potential impact.
   - Affected routes, endpoints, components, or parameters.
   - Step-by-step proof-of-concept (PoC) or command snippets to reproduce.
   - Any proposed remediation or mitigation code.

### Expected SLA & Response Times

- **Initial Acknowledgment**: Within 24 hours of report receipt.
- **Triage & Status Assessment**: Within 3 business days.
- **Patch Resolution & Release**: Target within 7-14 business days depending on severity level.

---

## 🔑 Security Architecture Principles

- **No Public API Keys**: Client-side bundles are restricted to public Firebase configuration. Gemini API keys (`GEMINI_API_KEY`) and server secrets are strictly isolated to server-side Express handlers (`/api/*`).
- **Role-Based Access Control (RBAC)**: Firestore Security Rules strictly validate user authentication tokens and role claims (`super_admin`, `event_manager`, `inventory_staff`).
- **Data Protection**: Personal document uploads in the Pilgrim Wallet are validated against strict MIME type constraints.
