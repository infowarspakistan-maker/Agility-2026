# Agility Travels

Agility Travels is an enterprise-grade, full-stack travel booking, pilgrimage management, and visa services platform.

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Overview
Built with React 18, TypeScript, Tailwind CSS, Express, and Firebase, Agility Travels delivers a unified experience for B2C travelers seeking Umrah packages, Expo tours, and Study Abroad visas. It also features an autonomous operational suite for travel consultants and super administrators, ensuring a seamless booking and management process.

## Features
- **🕋 Pilgrim Portal & Interactive Ritual Guide**: Comprehensive step-by-step guides for Umrah and Hajj rites, interactive progress tracking, and du'a collections.
- **🛂 Digital Visa Tracking Engine**: Real-time status updates, document verification timelines, and digital eVisa PDF previews.
- **📁 Document Wallet**: Encrypted cloud storage for passports, eVisas, hotel vouchers, and flight tickets.
- **🤖 AI Travel & Booking Assistant**: Instant AI support for travel queries, packing lists, flight schedules, and seamless human escalation via WhatsApp.
- **📱 Retractable Control Center Tray**: Consolidated floating control panel offering instant device viewport switching (Mobile ↔ Desktop), direct helpline access, and portal quick links without UI clutter.
- **📦 Comprehensive Package Explorer**: Filterable directory for Umrah, Hajj, Corporate Expo, and Study Abroad packages with dynamic pricing and passenger customizer.

## Installation
```bash
git clone https://github.com/[YOUR_GITHUB_ORGANIZATION]/agility-travels.git
cd agility-travels
npm install
```

## Quick Start
To start the local development server with Vite HMR:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

## Configuration
Copy the example environment file and populate the required secrets:

```bash
cp .env.example .env
```

| Variable | Description | Standard Default |
| :--- | :--- | :--- |
| `PORT` | Container HTTP binding port | `3000` |
| `NODE_ENV` | Runtime environment mode | `development` / `production` |
| `GEMINI_API_KEY` | Google GenAI API key for assistant backend | `[YOUR_GEMINI_API_KEY]` |
| `VITE_FIREBASE_API_KEY` | Firebase Client API key | `[YOUR_FIREBASE_API_KEY]` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project identifier | `[YOUR_PROJECT_ID]` |

## Documentation
- [REST API Documentation](docs/api.md)
- [Usage Guide](docs/usage.md)
- [Architecture & Design](docs/architecture.md)
- [SEO Strategy](SEO_Strategy.md)
- [Sitemap](sitemap.md)

## Contributing
We welcome contributions from the developer community! Please review [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines on code standards, pull request processes, and issue submission. Ensure you also review our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md) guidelines.

## License
Distributed under the MIT License. See [LICENSE.md](LICENSE.md) for full terms.

---

### How to keep these files updated
To maintain accurate project documentation across product evolutions:
1. **Automate Verification**: Run `npm run lint` and `compile_applet` before merging pull requests.
2. **Update API Specs**: When adding or updating Express routes in `server.ts`, update `docs/api.md` with updated parameters and response payloads.
3. **Record Version Changes**: Append all new features, bug fixes, and breaking changes to `CHANGELOG.md` following [Keep a Changelog](https://keepachangelog.com/) standards.
4. **Audit SEO & Sitemap**: Whenever adding new page routes in `App.tsx`, update `sitemap.md` and check `SEO_Strategy.md` for target meta tag compliance.
