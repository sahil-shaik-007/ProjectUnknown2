# Volt

Minimalist strength-training and nutrition tracker. One React Native (Expo) codebase runs on **iOS, Android, and Web**.

Track dumbbell weight, sets, reps, exercise name, date/time, and workout name per session, watch per-exercise progress charts, and log meals against daily macro/calorie goals — all stored privately on-device (no account, no server, no cost).

## Stack

- [Expo](https://expo.dev) + [Expo Router](https://docs.expo.dev/router/introduction/) (file-based navigation, shared across all 3 platforms)
- TypeScript, React 19, React Native 0.86
- [Zustand](https://github.com/pmndrs/zustand) + AsyncStorage for local, offline-first persistence
- `react-native-svg` + `react-native-reanimated` for custom animated charts (no paid charting SDK)
- Inter + Space Grotesk (Google Fonts, via `@expo-google-fonts`)

Everything runs on Expo's free tier. No cloud database, no paid API, no credit card required.

## Getting started

```bash
npm install
npx expo start
```

This prints a QR code. From there:

- **Physical phone (fastest, free):** install the **Expo Go** app (App Store / Play Store) and scan the QR code.
- **Web:** press `w` in the terminal, or run `npx expo start --web` directly — opens in your browser.
- **iOS Simulator** (requires Xcode, macOS only): press `i`.
- **Android Emulator** (requires Android Studio): press `a`.

No Apple/Google developer account is needed for any of the above — those are only required if you later want to publish to the App Store / Play Store.

## Project structure

```
app/                  Expo Router screens (file-based routing)
  (tabs)/             Bottom tab screens: Home, Train, Progress, Nutrition, Settings
  workout/[id].tsx     Active/completed workout session (log exercises & sets)
lib/
  store.ts             Zustand store — workouts, food log, goals, persistence
  theme.ts, theme-context.tsx   Design tokens + light/dark theme
  types.ts             Data model
components/            Shared UI primitives + custom SVG charts (LineChart, RingChart)
assets/brand/          Source SVG logo mark
scripts/gen-icons.js   Regenerates app icons/favicon/splash from the SVG mark (uses `sharp`)
```

## Design

Brand: **Volt** — dark-mode-first, card-based UI with a volt-green (`#C9FF3D`) accent, built around big numeric displays for fast in-gym logging (steppers instead of keyboards, one-tap set logging, animated progress rings/charts). Full light theme included; toggle in Settings.

To regenerate the app icon / favicon / splash screen after editing `assets/brand/mark.svg`:

```bash
node scripts/gen-icons.js
```
