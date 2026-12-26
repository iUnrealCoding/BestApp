# Best App — The Goddess Experience

A premium, cross-platform fitness + nutrition companion that unifies the strongest ideas from openGym and Fud AI into one elegant product.

**Brand:** Best App  
**Experience:** The Goddess Experience  
**Platforms:** iOS, Android, Web (Expo / React Native)

---

## Vision

One account. One intelligent ecosystem. Beautiful design. Real data. Real coaching.

- Advanced workout planning & guided training (openGym DNA)
- Intelligent nutrition tracking with quick logging (Fud AI DNA)
- AI Goddess coach that reads *your* actual history
- Progress, recovery, and body metrics
- Privacy-first, local-first (AsyncStorage today, Supabase-ready)

---

## Design System

Luxurious, feminine, sophisticated:

| Token        | Light          | Dark             |
|--------------|----------------|------------------|
| Background   | Warm ivory     | Deep plum        |
| Primary      | Plum           | Soft lavender    |
| Accent       | Champagne gold | Champagne gold   |
| Surfaces     | White / soft   | Plum elevated    |

---

## Current Features (v1.0 foundation)

### Implemented & working
- Beautiful onboarding (name, level, goal, equipment)
- 6-tab navigation: Home · Workouts · Nutrition · Progress · AI Goddess · Profile
- Home dashboard with live calorie / macro / water / workout status
- Workout library with starter templates
- Create / complete / delete workouts
- Exercise library (20+ exercises with instructions)
- Nutrition logging (quick foods + custom entries)
- Meal grouping (breakfast / lunch / dinner / snack)
- Water tracking
- Progress / weight check-ins
- AI Goddess coach that uses real user data for contextual replies
- Profile with stats and theme toggle (system / light / dark)
- Full persistence via Zustand + AsyncStorage
- Light & dark mode
- AI services layer ready for real LLM + vision
- Supabase schema with Row Level Security
- EAS build configuration
- iOS build documentation

### Architecture ready for
- Real LLM connection (OpenAI / Anthropic / Gemini / Ollama) via server-side proxy
- Supabase auth + PostgreSQL + Row Level Security
- Camera / barcode / voice food logging
- HealthKit / Health Connect
- Meal planner & shopping lists
- Progress photos & charts
- Exercise library with media

---

## Tech Stack

- **Expo SDK 52** + **Expo Router**
- **React Native** + **TypeScript**
- **Zustand** (state) + **AsyncStorage** (persistence)
- Modular folder structure under `src/`

```
app/                  # Expo Router screens
  (tabs)/             # Bottom tabs
  onboarding.tsx
  _layout.tsx
src/
  components/ui/      # Card, Button, ProgressBar
  theme/              # Colors, typography, spacing
  store/              # Zustand app store
  types/              # Domain types
  services/           # AI services
  constants/          # Exercise library
supabase/             # Database schema
docs/                 # Build & checklist docs
```

---

## Getting Started

```bash
git clone https://github.com/iUnrealCoding/BestApp.git
cd BestApp
npm install
npx expo start
```

Then press `i` for iOS simulator, `a` for Android, or scan the QR code with Expo Go.

---

## iOS Build

See [docs/IOS_BUILD.md](docs/IOS_BUILD.md).

**Important:** An unsigned IPA is not installable on a normal iPhone. Use EAS with your Apple Developer account:

```bash
npm install -g eas-cli
eas login
eas build --profile preview --platform ios
```

---

## Environment & Secrets

No API keys are currently required. When you connect a real AI provider:

1. Create a server-side endpoint (or Supabase Edge Function).
2. Store the provider key as a secret on the server only.
3. Never put API keys in the client bundle or this repository.

---

## Licensing Note

This is a **fresh implementation**. Ideas and product patterns were inspired by openGym (AGPL-3.0) and Fud AI (MIT). No substantial copyrighted code or assets were copied. Original design system, data model, and UI were created for Best App.

---

## Status

**Foundation is complete and runnable.**  
All core navigation, onboarding, local data, workouts, nutrition, progress, and the AI coach work today.

See [docs/CHECKLIST.md](docs/CHECKLIST.md) for what is done vs what requires external credentials.
