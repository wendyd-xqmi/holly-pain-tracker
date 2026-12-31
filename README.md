# Holly Pain Tracker

A fast, private pain diary for Android that turns short daily entries into a report to share with a clinician.

**This is a prototype. Use made-up entries only.** There is no backup yet, so anything saved could be lost.

## Try it

**In a browser** (made-up data, nothing is kept). Needs Node 22.18 or later.

```sh
npm install
npm run web
```

**On an Android phone.** Open the repo's **Actions** tab, choose the latest **Android app** run, and download `holly-pain-tracker-apk`. Unzip it, then install the APK over USB:

```sh
adb install -r app-release.apk
```

With Android Studio installed, `npm run android` builds and installs it directly. The app starts empty. To fill it with 90 days of samples, go to **Settings > Add made-up entries**.

It may also open in Expo Go, but Expo Go can't encrypt, so entries there are kept in memory only.

## What works

- **Daily check-in:** one 0 to 10 answer is a complete entry. Sleep, mood, notes and more are optional.
- **Pain logs:** at any moment, or after an activity. They never change the daily score.
- **Body map:** front, back or list, with an optional rating for each place.
- **Diary:** calendar, trends over 7, 30 or 90 days, and averages by time, activity and place.
- **Report:** 4 or 12 weeks, shared as a PDF. Private notes are left out unless included.
- **Undo, pause, delete everything**, and a timer for testing the 30-second target.

## Not built yet

- Encrypted backup and restore. **Build this before logging anything real.**
- Adding treatments and the weekly PEG check. The ones shown are samples.
- Reminders, app lock, CSV export and the weekly "is tracking helping?" question.
- Clinician review of the "When to get help" wording.

## How entries are stored

- Entries go into a SQLite database encrypted with SQLCipher. The random key is held by the Android Keystore.
- The app checks that encryption is really on each time it opens. If it isn't, it refuses to save.
- Each entry has a unique ID, and every add, edit, delete and restore is logged with its time.
- Android's automatic backup is off. There are no accounts, analytics or servers.
- A PDF you share is not encrypted. The app clears its own copies the next time it opens.

## Layout

| Folder | What it holds |
| --- | --- |
| `src/app` | Screens (Expo Router) |
| `src/ui` | Shared components, colours, body map and chart |
| `src/state` | The diary as the screens see it, with undo |
| `src/storage` | Encrypted database, and the in-memory version for previews |
| `src/model` | Questions, dates, averages, report and sample data |
| `tests` | Tests for storage, averages and the report |

Run `npm run typecheck` and `npm test` before committing.

## Signing

Test builds use Expo's shared debug key, which is public. Before using the app for real, create a private signing key and keep a copy somewhere safe. Changing keys means uninstalling the app, which deletes the diary.
