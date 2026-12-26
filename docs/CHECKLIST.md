# Development Checklist — Best App Goddess

## Implemented & Working (local persistence)

- [x] Project scaffold (Expo + TypeScript + Expo Router)
- [x] Goddess design system (colors, typography, spacing, light/dark)
- [x] Onboarding (name, level, goal, equipment)
- [x] Bottom navigation (Home, Workouts, Nutrition, Progress, AI Goddess, Profile)
- [x] Home dashboard (calories, macros, water, today's workout, quick actions)
- [x] Workout templates + create / complete / delete
- [x] Exercise library constant (20+ exercises with instructions)
- [x] Nutrition logging (quick foods + custom, meal types)
- [x] Water tracking
- [x] Progress / weight check-ins
- [x] AI Goddess coach (data-aware local responses + service layer for real LLM)
- [x] Profile + theme toggle
- [x] Zustand + AsyncStorage persistence
- [x] AI services module (food image / voice structure, coach system prompt)
- [x] Supabase schema with RLS
- [x] EAS build configuration
- [x] iOS build documentation

## Requires external credentials / further work

- [ ] Real vision model for food photos (server proxy + API key)
- [ ] Real STT + LLM for voice food logging
- [ ] Live barcode product lookup
- [ ] Supabase project + auth + client wiring
- [ ] HealthKit / Health Connect native modules
- [ ] Full guided workout player with rest timer UI
- [ ] Meal planner + recipes + shopping list
- [ ] Progress photo storage
- [ ] Charts (weight trend, volume, etc.)
- [ ] Unit tests / integration tests
- [ ] App icons & splash final assets
- [ ] Signed IPA via EAS + Apple Developer account

## Credentials needed

| Service | Purpose | Where to store |
|---------|---------|----------------|
| OpenAI / Anthropic / Gemini | AI coach + food vision | Server only |
| Supabase URL + anon key | Auth + DB | Expo env |
| Apple Developer | Signing, HealthKit, TestFlight | Local / EAS |
| Expo account | EAS builds | eas login |
