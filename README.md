# rusz.

Pick up to three body areas or choose a full-body workout. Select your equipment and set a time limit or exercise count, then track each set and review your history.

## Screenshots

| Home | Pick areas | Generated plan |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="240" alt="Home screen with this week's workouts"> | <img src="docs/screenshots/build.png" width="240" alt="Body map with chest, shoulders and arms selected"> | <img src="docs/screenshots/plan.png" width="240" alt="Generated workout plan"> |

| Tracking a set | Summary | History |
| :---: | :---: | :---: |
| <img src="docs/screenshots/workout.png" width="240" alt="Active workout on set 2 of 3"> | <img src="docs/screenshots/summary.png" width="240" alt="Workout summary with trained muscles"> | <img src="docs/screenshots/history.png" width="240" alt="History sheet listing saved workouts"> |

[Full screenshot gallery in English and Polish](docs/screenshots/README.md) · [Project roadmap](IDEAS.md)

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with the Expo Go app on Android.

## Scripts

- `npm test` — run the regression tests with Node.js 22.6 or newer
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
- `npm run build:exercises` — rebuild `src/data/exercises.json` from Free Exercise DB. Pass `-- path/to/exercises.json` to use a local source snapshot.

[Support](docs/support.md) · [Privacy policy](docs/privacy.md)

## Credits

Exercise data only: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain).
Body figure: [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT).

## Exercise catalog

The importer in `scripts/build-exercises.mjs` keeps existing exercise IDs and corrections in `OVERRIDES`. It also imports beginner strength exercises and intermediate bodyweight and kettlebell exercises with supported muscles, equipment and instructions. Use `EXCLUDED` for unsuitable variants and `CUSTOM` for original exercises. Add Polish names by ID in `src/i18n/exercise-names.pl.json` and rerun the build.

New imports default to Gym. Add IDs to `HOME` only after checking the instructions for extra equipment, furniture or a partner. Home supports floor exercises, dumbbells and kettlebells.
