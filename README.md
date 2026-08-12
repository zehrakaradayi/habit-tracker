# Habit Tracker

Exposure AI Academy · Project 9 — React Native + Expo habit/goal tracker with local
notifications and daily streaks. Fully local-first: no backend, no login, no external API.
All data lives on-device in AsyncStorage.

## Features

- **Goal Management** — create, edit, delete and complete unlimited goals with title,
  optional description, deadline and an optional "remind me X days before" setting.
  Active / Overdue / Completed are shown as separate sections with badges.
- **Deadline Notifications** — `expo-notifications` schedules a local notification at
  `deadline - X days`. Editing or deleting a goal cancels/reschedules its notification.
  Completing a goal cancels its pending reminder; undoing completion reschedules it.
- **Daily Streak** — current & best streak are derived from the set of calendar days that
  had at least one completed goal, so duplicate same-day completions and undo are handled
  correctly, and a missed day breaks the streak.
- **Persistence** — goals, notification IDs and streak data survive app restarts via
  `@react-native-async-storage/async-storage`.

## Tech stack

| Piece         | Library                                          |
| ------------- | ------------------------------------------------ |
| Framework     | React Native + Expo (SDK 54)                     |
| Navigation    | Expo Router                                      |
| Data          | `@react-native-async-storage/async-storage`      |
| Notifications | `expo-notifications`                             |
| Date picker   | `@react-native-community/datetimepicker`         |

## Project structure

```
app/(tabs)/index.tsx   Goals list (Overdue / Active / Completed)
app/(tabs)/streak.tsx  Current & best streak, total completed
app/goal/[id].tsx      Create/edit form (id === "new" → create)
context/goals-context.tsx  Global state: goals, streak, notification permission
lib/                   types, AsyncStorage access, streak math, notification scheduling
components/goal/       GoalCard, EmptyState, PermissionBanner
```

## Setup

```bash
npm install
```

## Run (Expo Go, for fast UI/UX + local notification iteration)

```bash
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). Notifications work in
Expo Go for local scheduled notifications.

## Development build (for full native testing before a real build)

```bash
npx expo install expo-dev-client
npx expo run:android   # requires Android Studio
npx expo run:ios       # requires Xcode, macOS
```

## EAS build (installable Android APK / iOS build)

```bash
npm install -g eas-cli
eas login
eas build:configure

# Android preview APK (installable without Play Store / TestFlight)
eas build -p android --profile preview

# iOS build (requires an Apple Developer account)
eas build -p ios --profile preview
```

`eas build:configure` generates `eas.json` with `development` / `preview` / `production`
profiles — use the `preview` profile for a shareable installable build.

## Testing notes

- Grant notification permission the first time a reminder is enabled on a goal.
- To verify a real device notification: create a goal with a deadline ~5 minutes out and
  a reminder set to "same day" (0 days before) — or temporarily set a deadline 1-2 minutes
  in the future to see the notification arrive.
- Force-quit and reopen the app to confirm goals, streak and notification IDs persist.
- Edit a goal's deadline/reminder and confirm the old notification is replaced, not
  duplicated (check via a second reminder never firing twice).
- Complete a goal, then use "Geri Al" (undo) to confirm the streak count and reminder are
  restored correctly.
- Let a full calendar day pass with no completions and confirm the streak shows as broken
  the next time the app is opened.

No secrets, API keys or credentials are used anywhere in this project.
