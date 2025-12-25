# Prayer Time Reminder - Chrome Extension

A lightweight Chrome Extension that calculates accurate daily prayer times and sends non-intrusive reminders while you work. Fully offline, privacy-friendly, and designed for professionals.

## Features

- ✅ **Offline Prayer Time Calculation** - No external APIs, works completely offline
- ✅ **Egyptian Calculation Method** - Based on Adhan.js reference implementation (EGAS method)
- ✅ **Smart Notifications** - Configurable reminders for each prayer
- ✅ **Stateless Popup UI** - Lightweight, reads data on-demand
- ✅ **Location Support** - Select from Egyptian cities or use geolocation
- ✅ **MV3 Compliant** - Built for Chrome Extension Manifest V3

## Project Structure

```
Azan/
├── manifest.json                 # MV3 manifest
├── package.json                  # TypeScript build config
├── tsconfig.json                 # TypeScript configuration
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
│   │   └── cities.ts             # City database (Egyptian cities)
│   └── types/
│       └── index.ts              # TypeScript type definitions
├── icons/
│   ├── icon16.png               # Extension icon (16x16)
│   ├── icon48.png               # Extension icon (48x48)
│   └── icon128.png              # Extension icon (128x128)
└── dist/                         # Compiled JavaScript (build output)
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Chrome browser (v100+)

### Installation

1. **Clone or download this repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Generate extension icons:**
   - Open `icons/generate-icons.html` in your browser
   - Click "Generate Icons"
   - Right-click each canvas and save as PNG:
     - Save `icon16.png` (16x16)
     - Save `icon48.png` (48x48)
     - Save `icon128.png` (128x128)
   - Place all three PNG files in the `icons/` directory

4. **Build the extension:**
   ```bash
   npm run build
   ```
   This compiles TypeScript to JavaScript in the `dist/` directory.

5. **Load the extension in Chrome:**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the `Azan` directory (the root directory containing `manifest.json`)

### Development

For development with auto-rebuild on file changes:

```bash
npm run watch
```

After making changes, reload the extension in `chrome://extensions/` by clicking the reload icon.

## Usage

1. **First Time Setup:**
   - Click the extension icon in Chrome toolbar
   - Click "Settings" at the bottom
   - Choose your location:
     - Select a city from the dropdown (Egyptian cities)
     - Or use "Auto-detect" to use your current location
     - Or enter coordinates manually
   - Configure notification preferences
   - Click "Save Settings"

2. **View Prayer Times:**
   - Click the extension icon to see today's prayer times
   - The next upcoming prayer is highlighted
   - Toggle notifications on/off with the checkbox

3. **Notifications:**
   - Notifications appear at prayer times
   - Configure reminders (minutes before prayer) in Settings
   - Enable/disable individual prayers in Settings

## Technical Details

### Prayer Time Calculation

- Based on **Adhan.js** open-source reference implementation
- Calculation logic embedded directly (no external dependencies)
- Implements Egyptian General Authority of Survey (EGAS) method:
  - Fajr angle: 19.5°
  - Isha angle: 17.5°
  - Asr: Standard shadow ratio method
- All calculations use local solar time with timezone and DST adjustments

### Service Worker Lifecycle (MV3)

The service worker handles MV3 lifecycle constraints:
- Re-registers alarms on:
  - Extension install/update (`chrome.runtime.onInstalled`)
  - Browser startup (`chrome.runtime.onStartup`)
  - Date change (daily recalculation)
  - Settings changes affecting prayer times

This ensures notifications work reliably even when the service worker is terminated.

### Architecture

- **Stateless Popup**: Reads from `chrome.storage.local` on open, computes locally
- **Background Service Worker**: Handles calculation and notification scheduling
- **Options Page**: Full settings interface for configuration
- **Storage**: All settings persisted in `chrome.storage.local`

## Permissions

The extension requires:
- `storage` - To save user settings
- `alarms` - To schedule prayer time notifications
- `notifications` - To display prayer reminders
- `geolocation` - For optional location auto-detection

## Browser Compatibility

- Chrome 100+
- Manifest V3 only

## Building for Production

1. Build the extension:
   ```bash
   npm run build
   ```

2. Test thoroughly in Chrome

3. Create a ZIP file of the entire project (excluding `node_modules`, `.git`, etc.)

4. Submit to Chrome Web Store (if publishing)

## License

MIT

## Future Enhancements (Phase 2)

- Optional soft adhan sound
- Weekly prayer timetable view
- Auto-mute during meetings
- Multi-language support
- Global city database expansion

## Contributing

This is a minimal MVP implementation. Contributions welcome for Phase 2 features.

## Support

For issues or questions, please refer to the implementation plan in `IMPLEMENTATION_PLAN.md`.

