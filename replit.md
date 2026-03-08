# System Awakening — Replit Agent Guide

## Overview

**System Awakening** is a gamified calisthenics fitness app built with Expo (React Native). It presents itself as an RPG-style "hero awakening" experience where users progress from beginner to advanced through daily workout missions. The app features a dark, futuristic HUD interface inspired by RPG games.

**Core Features:**
- Onboarding "Awakening" screen where users choose their player name
- Daily workout missions with exercises, timers, and rep tracking
- XP system, rank progression (E → D → C → B → A → S → S+), and hero attributes (STR, AGI, VIT, DIS)
- Optional missions for bonus XP
- Portal challenges (special workout events) with equipment rewards
- Progress tracking with weekly completion visualization
- Streak system with badge rewards
- YouTube links to instructional videos for each exercise
- Haptic feedback throughout the app

---

## User Preferences

Preferred communication style: Simple, everyday language.

---

## System Architecture

### Frontend (Expo / React Native)

- **Framework:** Expo SDK ~54 with Expo Router v6 for file-based navigation
- **Navigation Structure:**
  - `app/(tabs)/` — bottom tab screens: Home (`index`), Missions, Profile (Hero), Progress (Evolution)
  - `app/awakening.tsx` — full-screen onboarding flow
  - `app/workout.tsx` — modal screen for active workout session
  - `app/portal.tsx` — modal screen for portal challenge events
- **Platform Support:** iOS, Android, and Web (portrait orientation enforced)
- **New Architecture:** Enabled (`newArchEnabled: true` in app.json)
- **React Compiler:** Experimental feature enabled

### State Management

- **GameContext** (`context/GameContext.tsx`) is the central state manager using React Context + `useState`/`useEffect`
- **Persistence:** Game state is saved to `AsyncStorage` (device-local storage) — no server-side save for game progress currently
- **TanStack Query** (`@tanstack/react-query`) is set up for server data fetching via `lib/query-client.ts`, though most game data is client-side

### Game Data

- All workout programs, exercise definitions, missions, and portal challenges are **hardcoded as constants** inside `GameContext.tsx`
- `constants/youtubeLinks.ts` maps exercise names to YouTube instructional video URLs
- `constants/colors.ts` defines the full design system (neon green, holographic blue, deep black palette)

### Backend (Express)

- **Server:** Express 5 running via `server/index.ts`
- **Routes:** `server/routes.ts` — currently a skeleton with no implemented routes (placeholder for future API)
- **Storage:** `server/storage.ts` — `MemStorage` class implementing `IStorage` interface (in-memory user store, not yet connected to the database)
- **CORS:** Configured to allow Replit dev domain, deployment domains, and localhost origins

### Database

- **ORM:** Drizzle ORM with PostgreSQL dialect
- **Schema:** `shared/schema.ts` defines a `users` table with `id` (UUID), `username`, and `password` fields
- **Migrations:** Output to `./migrations/` directory
- **Config:** `drizzle.config.ts` reads `DATABASE_URL` from environment
- **Note:** The database layer exists but is **not yet wired into the app's game logic** — game state lives in AsyncStorage and game data is hardcoded

### Styling & UI

- Strict dark mode only (`userInterfaceStyle: "dark"`)
- `expo-linear-gradient` for glowing gradient effects
- `expo-blur` for glassmorphism/blur panels
- `expo-haptics` for tactile feedback on interactions
- `react-native-reanimated` and `react-native-gesture-handler` for animations
- `Inter` font family via `@expo-google-fonts/inter`
- Custom `ErrorBoundary` + `ErrorFallback` components for error handling

### Development & Build

- **Dev Server:** Metro bundler with `EXPO_PACKAGER_PROXY_URL` set to Replit dev domain
- **API URL:** Configured via `EXPO_PUBLIC_DOMAIN` environment variable pointing to the Express server (port 5000)
- **Build Script:** `scripts/build.js` handles static Expo web builds, detecting Replit deployment domains automatically
- **TypeScript:** Strict mode enabled, path aliases `@/*` (root) and `@shared/*` (shared/)

---

## External Dependencies

| Dependency | Purpose |
|---|---|
| **Expo SDK ~54** | Mobile app framework and build toolchain |
| **Expo Router v6** | File-based navigation (React Navigation under the hood) |
| **AsyncStorage** | Local device persistence for game state |
| **TanStack Query v5** | Server state management / API data fetching |
| **Drizzle ORM + drizzle-zod** | Type-safe PostgreSQL ORM and schema validation |
| **PostgreSQL** | Database (via `DATABASE_URL` env var, provisioned separately) |
| **Express 5** | Backend API server |
| **expo-linear-gradient** | Gradient UI effects |
| **expo-blur** | Blur/glass UI panels |
| **expo-haptics** | Haptic feedback |
| **expo-image-picker** | Image selection (for avatar/profile features) |
| **expo-location** | Location access (available, not heavily used yet) |
| **react-native-reanimated** | Smooth animations |
| **react-native-gesture-handler** | Gesture recognition |
| **react-native-svg** | SVG rendering (for charts/icons) |
| **expo-glass-effect** | Liquid glass UI on supported iOS versions |
| **YouTube (external links)** | Exercise tutorial videos linked by name via `constants/youtubeLinks.ts` — opens in browser, no API key needed |
| **patch-package** | Applies patches to node_modules on install (via `postinstall` script) |

### Environment Variables Required

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string for Drizzle |
| `EXPO_PUBLIC_DOMAIN` | Public domain for API URL construction in the mobile app |
| `REPLIT_DEV_DOMAIN` | Replit dev tunnel domain (auto-set by Replit) |
| `REPLIT_DOMAINS` | Comma-separated production domains (auto-set by Replit) |