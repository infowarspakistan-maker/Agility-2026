# Contributing to Agility Travels

First off, thank you for considering contributing to **Agility Travels**! It is contributions like yours that make this platform a powerful solution for pilgrims, travelers, and travel administrators worldwide.

Please take a moment to review these guidelines before submitting code or opening issues.

---

## 📋 Code of Conduct

This project and everyone participating in it is governed by the [Agility Travels Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to `[YOUR_EMAIL]`.

---

## 🛠️ How Can I Contribute?

### 1. Reporting Bugs

Before creating a bug report, please check existing issues to ensure it hasn't already been logged. When submitting a bug report, include as much detail as possible:

- **Use a clear and descriptive title**.
- **Describe the exact steps to reproduce the issue**.
- **Provide specific examples** (e.g., sample inputs, device view mode, screen orientation).
- **Describe the behavior you observed** versus **what you expected to happen**.
- **Include screenshots or console logs** where applicable.

### 2. Suggesting Enhancements

Feature requests are tracked as GitHub Issues. When creating a feature request:

- Use a clear and descriptive title.
- Provide a step-by-step description of the suggested enhancement.
- Explain why this enhancement would be useful to Agility Travels users (e.g., pilgrims, visa applicants, travel agents).

### 3. Submitting Pull Requests (PRs)

1. **Fork the Repository**: Create your own copy of the repository.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/amazing-new-feature
   # or for bug fixes
   git checkout -b fix/issue-description
   ```
3. **Make Your Changes**: Adhere strictly to the project's coding standards.
4. **Run Linter & Verification**:
   ```bash
   npm run lint
   ```
   Ensure TypeScript compilation finishes cleanly without errors.
5. **Commit Your Changes**:
   Follow conventional commit messages:
   - `feat: add digital document scanner modal`
   - `fix: resolve mobile tray overlay touch propagation`
   - `docs: update API endpoints reference`
6. **Push to GitHub**:
   ```bash
   git push origin feature/amazing-new-feature
   ```
7. **Submit a Pull Request**: Target the `main` branch. Provide a clear summary of changes and reference any related issue numbers (e.g., `Fixes #42`).

---

## 🎨 Coding Standards & Guidelines

### TypeScript & React
- **Strict Typing**: Avoid using `any`. Define interfaces and types in `/src/types/` or within component modules.
- **Functional Components**: Use functional React components with standard hooks (`useState`, `useEffect`, `useContext`, `useRef`).
- **Imports**: Place imports at the top of the file. Group third-party imports before internal imports.

### Styling & Tailwind CSS
- **Tailwind Utility Classes**: All styling must use Tailwind utility classes.
- **Touch Targets**: Mobile controls and buttons must maintain minimum touch target sizes (44x44px).
- **Consolidated Controls**: Do not add floating UI controls directly to pages. Integrate all floating quick controls into `ControlCenterTray.tsx`.

### Architectural Boundaries
- Keep client components modular. Split large screens into sub-components in `/src/components/` or `/src/components/mobile/`.
- Maintain server-side secrecy for API keys (e.g., `GEMINI_API_KEY`). Proxy sensitive operations via Express `/api/*` routes in `server.ts`.

---

## 🧪 Testing Guidelines

Before requesting a code review:
1. Verify layout across both **Mobile UI Mode** and **Desktop Web Mode**.
2. Test responsive breakpoints (`sm`, `md`, `lg`, `xl`).
3. Run `npm run lint` to verify zero type-checking errors.

---

## 📧 Questions?

If you have questions regarding architecture or contributions, reach out to the project maintainer at `[YOUR_EMAIL]`.
