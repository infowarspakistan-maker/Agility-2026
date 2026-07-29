# Changelog

All notable changes to the **Agility Travels** platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.2.0] - 2026-07-28

### Added
- **Retractable Control Center Tray**: Consolidated all floating UI elements and view toggles into a single, compact `44x44px` floating trigger button (`ControlCenterTray.tsx`).
- **Pilgrim Document Wallet**: Added client-side document vault (`/wallet`) for storing passports, eVisas, hotel vouchers, and vaccination certificates.
- **Interactive Umrah Ritual Guide**: Integrated step-by-step Umrah and Hajj rites visualizer (`/rituals`) with interactive checklist and du'a audio reference hints.
- **Visa Journey Tracking Page**: Dedicated eVisa status view (`/visa-status`) featuring milestone visualizer and digital PDF receipt downloads.

### Fixed
- **Duplicate Floating Controls**: Removed duplicate WhatsApp floating buttons across `MobileHomeView`, `MobileNewsView`, and `MobilePackageDetailsView`.
- **Conditional Hook Execution Bug**: Fixed React hook order in `Home.tsx` to prevent unexpected early return re-render crashes.
- **Icon Export Resolution**: Replaced unexported `FolderShared` icon reference with `FolderOpen` in `ControlCenterTray.tsx`.

### Changed
- Standardized mobile bottom navigation bar across all views.
- Updated top main navigation bar (`Navbar.tsx`) to highlight the Pilgrim Ritual Guide.

---

## [1.1.0] - 2026-07-15

### Added
- **AI Travel Assistant Integration**: Launched full-featured conversational assistant (`/assistant`) supporting queries on packing lists, flight schedules, and visa requirements.
- **WhatsApp Support Bridge**: Direct messaging integration for Lahore travel desk support (`+92 315 425 6263`).
- **Dynamic Passenger Customizer**: Interactive passenger configuration tool for group Umrah and study abroad package scoping.

### Changed
- Refactored `DeviceViewContext` to support viewport toggling and responsive state persistence.
- Enhanced package detail views with interactive tabs (Overview, Itinerary, Inclusions, Reviews).

---

## [1.0.0] - 2026-06-01

### Added
- Initial enterprise launch of Agility Travels platform.
- Umrah, Hajj, Corporate Expo, and Study Abroad package directories.
- User authentication and role-based access control (RBAC) powered by Firebase Auth.
- Admin management desk for inventory control, package creation, and lead tracking.
- Express backend proxy with Vite development middleware integration.
