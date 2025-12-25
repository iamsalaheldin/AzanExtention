# Prayer Time Reminder Chrome Extension - Implementation Plan

## Architecture Overview

The extension follows a standard Chrome Extension MV3 architecture with:

- **Service Worker** (background): Handles prayer time calculation, notification scheduling, and state management
- **Popup UI**: Stateless interface that reads from storage on open, displays today's prayer times and next prayer
- **Options Page**: Settings for location, calculation method, reminders, and notification preferences
- **Storage**: Chrome storage API for persisting user settings
- **Prayer Calculator**: Self-contained module based on Adhan.js reference implementation, adapted for offline use

### Data Flow

```
User Input (Options) → chrome.storage → Service Worker → Calculate Prayer Times → Schedule Notifications
                                                              ↓
                                                         Update Popup UI
```

## Project Structure

```
Azan/
├── manifest.json                 # MV3 manifest
├── package.json                  # TypeScript build config
├── tsconfig.json                 # TypeScript configuration
├── README.md                     # Setup and usage instructions
├── src/
│   ├── background/
│   │   └── service-worker.ts    # Background service worker
│   ├── popup/
│   │   ├── popup.html           # Popup UI markup
│   │   ├── popup.ts             # Popup logic
│   │   └── popup.css            # Popup styles
│   ├── options/
│   │   ├── options.html         # Options page markup
│   │   ├── options.ts           # Options page logic
│   │   └── options.css          # Options page styles
│   ├── lib/
│   │   ├── prayer-calculator.ts  # Prayer time calculation engine
│   │   ├── storage.ts            # Storage utilities
│   │   └── cities.ts             # City database (lat/long)
│   └── types/
│       └── index.ts              # TypeScript type definitions
├── icons/
│   ├── icon16.png               # Extension icon (16x16)
│   ├── icon48.png               # Extension icon (48x48)
│   └── icon128.png              # Extension icon (128x128)
└── dist/                         # Compiled JavaScript (build output)
```

## Key Components

### 1. Prayer Calculator (`src/lib/prayer-calculator.ts`)

- Based on **Adhan.js** open-source reference implementation
- Calculation logic copied and adapted directly into the project (no CDN, APIs, or runtime dependencies)
- Implements Egyptian General Authority of Survey (EGAS) calculation method
- Calculates: Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha
- Pure functions, fully local and offline
- Performance target: <50ms per calculation
- **Rationale**: Lower risk, better accuracy, battle-tested logic, fully compliant with "no external APIs" requirement

### 2. Service Worker (`src/background/service-worker.ts`)

- **MV3 Lifecycle Handling**: Service worker is non-persistent and may be terminated at any time
- **Alarm Re-registration**: Critical logic to re-register alarms on:
  - `chrome.runtime.onInstalled` (extension install/update)
  - `chrome.runtime.onStartup` (browser startup)
  - Date change detection (daily recalculation at midnight)
  - `chrome.storage.onChanged` (settings updates affecting prayer times)
- Calculates daily prayer times on each service worker wake-up
- Schedules Chrome notifications using `chrome.alarms` API
- Handles notification clicks
- **Risk Mitigation**: Without proper alarm re-registration, notifications may fail silently when service worker is terminated

### 3. Popup UI (`src/popup/`)

- **Stateless Design**: No persistent state or background listeners
- On popup open: Reads required data from `chrome.storage.local`
- Computes next upcoming prayer locally using prayer calculator
- Displays current location/city
- Shows today's prayer times in a clean table
- Highlights next upcoming prayer
- Quick toggle for notifications on/off (saves to storage immediately)
- Lightweight, on-demand data loading

### 4. Options Page (`src/options/`)

- Location selection:
  - Manual: Dropdown with Egyptian cities only (Phase 1 MVP)
  - Auto-detect: Browser geolocation API (optional)
- Calculation method selector (default: Egyptian)
- DST toggle
- Reminder configuration (minutes before prayer, per-prayer toggles)
- Individual prayer notification toggles
- Save/load settings via chrome.storage

### 5. Storage Module (`src/lib/storage.ts`)

- Type-safe wrappers for chrome.storage.local
- Default settings management
- Settings schema validation

### 6. Cities Database (`src/lib/cities.ts`)

- **Phase 1 Scope**: Egyptian cities only
- Embedded array of major Egyptian cities with lat/long coordinates
- Lightweight JSON structure
- **Phase 2**: Global/multi-country city databases deferred to future enhancement

## Technical Decisions

1. **TypeScript**: Chosen for type safety, better maintainability, and Chrome Web Store readiness
2. **Build System**: Simple TypeScript compiler (tsc) with watch mode for development
3. **Prayer Calculation**: Based on Adhan.js open-source reference implementation, with calculation logic copied and adapted directly into the project. No CDN usage, APIs, or runtime dependencies. Fully local and offline. Chosen for lower risk, better accuracy, and battle-tested logic while maintaining compliance with "no external APIs" requirement.
4. **Notifications**: Chrome notifications API with `chrome.alarms` for scheduling
5. **Storage**: chrome.storage.local (persistent, syncs across extension restarts)
6. **UI Framework**: Vanilla HTML/CSS/TypeScript (no frameworks to keep bundle size minimal)
7. **Styling**: Modern CSS with CSS variables for theming, minimal design

## Implementation Details

### Manifest V3 Configuration

- Permissions: `storage`, `alarms`, `notifications`, `geolocation`
- Action: Popup UI
- Background: Service worker (persistent: false)
- Icons: 16x16, 48x48, 128x128 (placeholder icons initially)

### Prayer Time Calculation Algorithm

- Based on **Adhan.js** reference implementation (calculation logic adapted directly into project)
- Implements EGAS (Egyptian General Authority of Survey) method
- Fajr angle: 19.5°, Isha angle: 17.5°
- Asr: Standard shadow ratio method
- All calculations use local solar time with timezone and DST adjustments
- Fully offline, no external dependencies

### Notification Scheduling

- Service worker calculates next prayer time on wake-up
- Sets chrome.alarm for exact prayer time
- Sets additional alarms for reminders (if enabled)
- **Alarm Re-registration**: Must re-register alarms on:
  - Extension install/update (`chrome.runtime.onInstalled`)
  - Browser startup (`chrome.runtime.onStartup`)
  - Date change detection (daily recalculation)
  - Settings changes affecting prayer times (`chrome.storage.onChanged`)
- Recalculates daily at midnight or on date change
- Handles timezone changes and DST transitions
- **Critical**: Without proper re-registration, alarms may be lost when service worker terminates

### Default Settings

- Calculation method: Egyptian (EGAS)
- Location: Prompt user on first install
- DST: Auto-detect from system timezone
- Reminders: Disabled by default (user must configure)
- All prayers: Enabled by default

## Assumptions & Notes

1. **City Database**: Phase 1 MVP limited to Egyptian cities only. Global/multi-country coverage deferred to Phase 2.
2. **Geolocation**: Uses browser's native geolocation API (requires user permission, client-side only).
3. **Icons**: Placeholder icons will be created (simple geometric design).
4. **Timezone**: Uses browser's Intl API to detect timezone and DST automatically.
5. **Notification Persistence**: Chrome alarms persist across browser restarts, but service worker must re-register alarms on wake-up to ensure reliability. Service worker lifecycle events must be handled explicitly to prevent silent notification failures.

## Build & Development

- TypeScript compilation to ES2020 target
- Source maps for debugging
- Watch mode for development
- Output to `dist/` directory
- Manifest references compiled JS files

## Testing Considerations

- Test prayer calculations against known prayer time websites (for validation)
- Test notification scheduling across date boundaries
- Test DST transitions
- Test offline functionality
- Verify storage persistence

