This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint, typecheck and `npx react-doctor@latest . --no-score` before declaring any task done. React Doctor should report no issues; accepted exceptions live in `doctor.config.jsonc` with the reason.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## This project

rusz. (repo and slug: `workout-builder`): pick up to three body areas and equipment, get a generated workout, track sets and weights, and review saved history. Everything is local to the device; there is no backend and no account.

- **Package manager:** npm (`package-lock.json`). Use `npx`, not `bunx` or `yarn`.
- **Dark theme only.** Take every colour, spacing and radius from `src/constants/theme.ts`; do not hard-code hex values. The accent colour is the user's choice: read `accent` and `accentDim` from `useAccent()` and apply them inline, never in `StyleSheet.create`. Every preset in `Accents` must stay light enough for `Colors.onAccent` text.
- **Tests:** `npm test` runs the Node unit tests in `tests/*.test.mjs` (generator, history, rest alert, session, stretching). Run it with lint, typecheck and React Doctor.

### Where things live

- `src/app/` — screens only: `index` (home), `build` (pick areas), `workout` (generated plan and live tracking), `exercise/[id]` (how-to), `summary/[id]`, `stretch/[id]` (the routine after a workout), `history` and `settings` (form sheets on native, pages on web).
- `src/components/` — presentational components. A `.web.tsx` sibling replaces a component on web (`body-map.web.tsx`).
- `src/lib/` — logic and state.
  - `generator.ts` — pure workout generation and set/rep prescriptions. Takes a `random` argument so it stays deterministic under test.
  - `history.tsx`, `weights.tsx`, `figure.tsx`, `accent.tsx` — one context provider plus its `use…` hook per file, mounted in `src/app/_layout.tsx`.
  - `session.ts` — `useSession`, the state of a workout in progress: sets done, the open exercise, rest and hold timers.
  - `stretching.ts` — pure stretch routine selection and its timer reducer; `stretch-routine.ts` builds the routine for a saved workout and `use-stretching.ts` runs it.
  - `format.ts`, `weight-steps.ts` — pure helpers.
  - `language.tsx` — `useLanguage`, which returns the chosen language and `t`, the translations for it.
- `src/i18n/` — `en.ts` defines every interface string and the `Translations` type; `pl.ts` must match it. `exercise-names.pl.json` holds Polish exercise names by id.
- `assets/stretches/` — one SVG per stretch and figure (`<id>-female.svg`, `<id>-male.svg`). The shirt uses `currentColor` so it takes the accent. `npm run build:stretches` copies them into `src/data/stretch-art.json`; run it after changing a drawing. The list and body areas are in `src/data/stretches.ts`, names and cues in `src/i18n`.
- `src/data/exercises.json` — generated by `npm run build:exercises`. Never edit it by hand; change `scripts/build-exercises.mjs` and regenerate. Types and lookups are in `src/data/exercises.ts`.

### Conventions

- A file that exports a component or provider exports nothing else except its hook. Pure helpers and constants go in their own `.ts` file, so Fast Refresh keeps state.
- No user-facing text in components or helpers. Add it to `src/i18n/en.ts` and `pl.ts`, read it from `useLanguage().t`, and pass `t` into pure helpers. Show exercise names with `t.exerciseName(exercise)`, not `exercise.name`. Exercise instructions are English only for now.
- Persisted state uses AsyncStorage under a versioned key (`history:v1`, `weights:v1`). Changing a stored shape means a new key version and a migration from the old one.
- React Compiler is on (`app.json`). Do not add `useMemo`, `useCallback` or `memo` by hand.
- Context uses the React 19 API: `<Context value>` and `use(Context)`.
- Animation uses Reanimated; gestures use `react-native-gesture-handler`.
- Lists that grow with user data (history) use `SectionList` or `FlatList`. Short fixed lists (the workout cards, at most 12) can stay in a `ScrollView`.
- Every `Pressable` has an `accessibilityRole`, and a label when its text is not self-explanatory. Touch targets are at least 44pt.
- Screens must work on iOS, Android and web.
