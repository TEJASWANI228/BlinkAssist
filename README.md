# BlinkAssist – Give Every Blink a Voice

An assistive communication web application that helps patients who cannot speak communicate with caregivers using eye-blink patterns detected by an ESP32 and IR eye-blink sensor.

> **Status:** Running in **SIMULATION MODE** (hardware not connected). No ESP32 networking or Firebase backend is required for the demo.

## Sections

1. **Dashboard** — BlinkAssist branding, simulated device connection status, latest message, total messages, emergency alert count, and recent communication history.
2. **Blink Communication** — Simulator with 5 blink pattern buttons, instant message recognition, `LocalStorage` history, browser Text-to-Speech, and emergency alert banner.
3. **Caregiver Panel** — Incoming patient messages with timestamps, **Acknowledge** button, **Resolve Emergency** button, and visual emergency alerts.
4. **Settings** — Edit patient name, customize blink-to-message mappings, toggle voice output, and clear communication history.

## Blink Patterns

| Pattern Code | Blink Pattern | Default Message |
|---|---|---|
| `ONE_SHORT` | 1 short blink | Yes |
| `TWO_SHORT` | 2 short blinks | No |
| `THREE_SHORT` | 3 short blinks | Need water |
| `ONE_LONG` | 1 long blink | Need assistance |
| `FOUR_SHORT` | 4 short blinks | Emergency |

## Hardware Integration Prep

`src/App.jsx` exposes `processBlinkCommand(pattern)` (also attached to `window.processBlinkCommand` for console testing). It accepts `ONE_SHORT`, `TWO_SHORT`, `THREE_SHORT`, `ONE_LONG`, and `FOUR_SHORT`, updates the dashboard and caregiver panel, saves to `LocalStorage`, and triggers browser Text-to-Speech.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
