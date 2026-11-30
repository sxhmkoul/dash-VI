# dash-VI

A personal iPhone app in the spirit of the phone in GTA VI. It keeps you showing up for your partner, your body and your food. Each one uses the game's feedback loops: heart tiers, timed windows, neglect drain, and the "she'll appreciate this" nudges.

- **Horizon:** the home screen. The sky *is* your relationship tier: blazing sunset → pink dusk → washed-out evening → cold night with a broken heart.
- **Partner:** a four-tier meter (Running on Empty → Not So Hot → Crazy in Love → Hot Together), the windows that are closing, and one-tap logging.
- **Body:** Strength, Cardio and Focus, each with a level. Strength and Cardio have training windows, and missing a window costs XP. Hunger and tiredness cut your gains.
- **Fuel:** meals, hunger countdown, protein.
- **Missions:** prep checklists for big moments, modelled on the game's "Coming Home" errands. Finish everything for a bonus. Forget a critical task and it costs you.

Research and design notes: `docs/brainstorms/` and `docs/design/`.

## Stack

React 19 · Vite · TypeScript · TanStack Router (file routes, hash history) · Tailwind v4 · shadcn-style components on Radix/vaul · Zustand (persisted) · Capacitor 8 (local notifications, haptics) · Vitest · oxlint.

The game rules live in `src/engine/` as pure functions. The score is never stored: it's replayed from the event log, so deleting a log rewrites history correctly. Rules are tuned in `LOVE_RULES` and `BODY_RULES`.

## Develop

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # engine rules
npm run lint         # oxlint
```

Append `?demo=hot`, `?demo=love`, `?demo=cold` or `?demo=empty` to the URL to load two weeks of sample history. **This replaces your data.**

## Put it on your iPhone (needs a Mac with Xcode)

```bash
npx cap add ios      # first time only, creates ios/
npm run ios:sync     # build the web app and copy it into the iOS project
npm run ios:open     # open in Xcode
```

In Xcode, pick your Apple ID team under *Signing & Capabilities*, plug in your phone, and press Run.

- **Free Apple ID:** works, including local notifications. The app expires after **7 days**, and you rerun from Xcode to refresh it. AltStore or SideStore can automate that refresh over Wi-Fi.
- **Apple Developer Program ($99/yr):** installs last a year, and you get TestFlight, plus the push and HealthKit entitlements if you outgrow on-device reminders.

All reminders are scheduled on the device, so no server is needed.
