# Holly Pain Tracker

Expo and React Native app in TypeScript, Android first. Read README.md for the layout.

- **Never put real diary data** in code, tests, screenshots or prompts. Use `src/model/sample.ts`.
- **Never fall back to unencrypted storage.** `src/storage/open.ts` must refuse to open the diary if SQLCipher is missing.
- Every change to an entry goes through `src/storage/diary.ts`, which also writes the change log.
- A missing day is a gap, never zero. Pain logs never change the daily score.
- Wording is plain and never says one thing caused another. No streaks, and no mention of missed days.
- Screens are Expo Router files in `src/app`. `android/` is generated, so configure it in `app.json`.
- Install packages with `npx expo install`. Check the docs for the SDK version in `package.json`: https://docs.expo.dev
- Before finishing: `npm run typecheck && npm test`.
