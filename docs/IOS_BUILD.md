# iOS Build & Unsigned IPA Guide

## Best App — The Goddess Experience

### Critical truth

An **unsigned IPA is not installable** on a normal iPhone.
Apple requires a valid provisioning profile and code signature.
This project is fully configured for Expo / EAS. You produce a signed IPA with your Apple Developer account.

---

## Prerequisites

1. Apple Developer account ($99/year)
2. Expo account (free) — https://expo.dev
3. `npm install -g eas-cli` then `eas login`
4. Apple credentials linked in Expo dashboard

---

## Local development

```bash
npm install
npx expo start
# press i for iOS simulator
```

---

## Development build

```bash
eas build --profile development --platform ios
```

## Preview / internal

```bash
eas build --profile preview --platform ios
```

EAS still signs with your credentials (or ad-hoc). You get an installable link for registered devices.

## Production

```bash
eas build --profile production --platform ios
eas submit --platform ios
```

---

## Bundle ID

`com.bestapp.goddess` (change in app.json before first production build if needed)

## Permissions declared

Camera, Photo Library, Microphone, HealthKit (prepared)

## What this sandbox cannot do

- Run Xcode
- Access your Apple certificates
- Produce a real .ipa binary

All build commands must run on your machine or CI with credentials.
