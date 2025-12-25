# 📄 Business Requirements Document (BRD)
## Prayer Time Reminder – Chrome Extension

---

## 1. Purpose
The purpose of this project is to build a **lightweight Chrome Extension** that:
- Calculates accurate daily prayer times based on the user’s location
- Sends **non-intrusive prayer reminders while working**
- Works fully **offline** without relying on external websites or APIs

---

## 2. Problem Statement
Many professionals spend long hours working in front of the browser and may:
- Miss prayer times unintentionally
- Find existing prayer apps distracting, ad-heavy, or resource-intensive

There is a need for a **minimal, privacy-friendly, work-focused prayer reminder** that integrates seamlessly into the browser.

---

## 3. Target Users
- Developers and engineers
- Office employees working long hours on Chrome
- Users who want accurate prayer reminders without distractions

---

## 4. In Scope
- Local calculation of prayer times
- Prayer notifications at adhan time
- Optional reminder before prayer (configurable)
- City or location-based prayer times
- Popup UI displaying today’s prayer schedule
- Support for Egyptian calculation method

---

## 5. Out of Scope (Phase 1)
- Full audio adhan playback
- Mobile or cross-device support
- User accounts or cloud synchronization
- Complex multi-country calculation presets

---

## 6. Functional Requirements

### 6.1 Prayer Time Calculation
The extension shall:
- Calculate the following prayer times:
  - Fajr
  - Sunrise
  - Dhuhr
  - Asr
  - Maghrib
  - Isha
- Use:
  - Latitude and longitude
  - A configurable calculation method (default: Egyptian General Authority of Survey)

---

### 6.2 Notifications
The extension shall:
- Send a notification at prayer time
- Optionally send a reminder before prayer (e.g., 5 or 10 minutes)
- Support a silent / minimal notification mode suitable for work environments

---

### 6.3 Popup Interface
The popup shall display:
- Selected city or location
- Current date
- Today’s prayer times
- Next upcoming prayer
- Quick toggle to enable/disable notifications

---

### 6.4 Settings / Options Page
Users shall be able to:
- Select a city manually or detect location automatically
- Choose calculation method
- Enable/disable daylight saving time
- Configure reminder timing
- Enable or disable individual prayer notifications

---

## 7. Non-Functional Requirements

| Category | Requirement |
|--------|------------|
| Performance | Prayer time calculation under 50ms |
| Reliability | Works offline after installation |
| Privacy | No data collection or external requests |
| Compatibility | Chrome version 100+ |
| Resource Usage | Low memory and CPU consumption |

---

## 8. Assumptions
- The user has Chrome running during work hours
- Internet is required only for initial installation
- The user usually stays within the same city

---

## 9. Constraints
- No backend services
- No third-party APIs
- Fully client-side JavaScript execution

---

## 10. Success Metrics
- User receives prayer reminders on time
- Zero advertisements
- Simple setup in under one minute
- Minimal impact on system performance

---

## 11. Future Enhancements (Phase 2)
- Optional soft adhan sound
- Weekly prayer timetable view
- Auto-mute during meetings
- Multi-language support
- Open-source release and Chrome Web Store publishing

---

## 📌 Notes
This BRD is designed to be:
- Clear and implementation-ready
- Suitable for Cursor-based development
- Reusable as a portfolio or open-source project document
