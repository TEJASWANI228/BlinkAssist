# BlinkAssist – Give Every Blink a Voice

An assistive communication web application that helps patients who cannot speak communicate with caregivers using **deliberate eye-blink patterns** detected by an **ESP32 and IR eye-blink sensor** (connected over USB via the **Web Serial API**), or tested directly in **SIMULATION MODE**.

## What's Included

1. **Dashboard** — BlinkAssist branding, live USB / simulation status, latest message, total messages, **unresolved emergency count**, recent communication history, and a **Hide/Show Demo** toggle.
2. **Blink Communication** — Connect an ESP32 over USB (Chrome/Edge) or simulate the 5 deliberate blink patterns. Includes a **5-second cancel countdown** for non-emergency messages, **Pause Mode**, browser Text-to-Speech, and instant emergency dispatch.
3. **Caregiver Panel** — Incoming patient messages labeled with `Demo` badges for sample data, timestamps, **Acknowledge** button (sends `ACK` back to the ESP32 to display *"Help is coming"*), and **Resolve Emergency** button.
4. **Settings** — Edit patient name, calibrate **Long Blink** and **Emergency Eye Closure** durations (synced to the ESP32 on save), adjust cancel countdown, toggle voice output, customize blink-to-message mappings, and clear history.
5. **Global Emergency Alert & Alarm** — Unacknowledged emergencies trigger a repeating Web Audio API alarm and a persistent red banner visible on every screen until acknowledged/resolved.

## Deliberate Blink Patterns

Short natural blinks (~100–300 ms) are ignored to avoid false triggers.

| Pattern Code | Blink Pattern | Default Message |
|---|---|---|
| `ONE_LONG` | 1 long blink (`600 ms+`) | Yes |
| `TWO_LONG` | 2 long blinks | No |
| `THREE_LONG` | 3 long blinks | Need water |
| `FOUR_LONG` | 4 long blinks | Need assistance |
| `LONG_HOLD` | Long eye closure (`2.5 s+`) | Emergency (immediate) |

## USB Web Serial Integration (ESP32)

Flash [`esp32/BlinkAssist_ESP32.ino`](esp32/BlinkAssist_ESP32.ino) to your ESP32 (`115200` baud).

- **ESP32 → Web App:** sends newline-terminated codes (`ONE_LONG`, `TWO_LONG`, `THREE_LONG`, `FOUR_LONG`, `LONG_HOLD`), all routed through `processBlinkCommand(pattern)` in `src/App.jsx`.
- **Web App → ESP32:**
  - `ACK` — when a caregiver clicks **Acknowledge** (beeps and shows *"Help is coming"* on OLED)
  - `RESOLVED` — when an emergency is resolved
  - `CAL:<longMs>,<holdMs>` — pushes calibration settings from the Settings page
- **Browser support:** Web Serial requires **Chrome or Edge on a desktop/laptop**. Other browsers fall back cleanly to Simulation Mode.

## Local Demo Limitation

Messages and settings are stored in `LocalStorage`, which lives inside a single browser. For a first demo, run everything on one laptop. A caregiver on a separate phone would require adding a backend or Firebase sync later.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
