# rusz. roadmap

## Next — Test the full workout flow on iOS and Android

- [ ] Run the full workout on iOS and Android. Select areas and equipment, swap an exercise, plan and record different weights per set, pause, reopen the app, resume, finish and check the summary and history.

## Weight entry and carry-forward

- [x] **Make weight selection easier.** Tap the outlined weight to type a value, swipe to adjust it or use the − and + buttons. Direct entry accepts a decimal comma or point.
- [x] **Carry the first set's weight forward.** Unfinished sets of the same exercise follow set 1 unless they have an explicit weight. Changing reps alone keeps that link.
- [x] Ask a first-time user to change a weight without help. Check keyboard entry, cancellation and quick adjustments in the workout preview, live controls and set editor on iOS, Android and web.
- [x] **Check the result.** Plan 15 kg for set 3, then enter 20 kg for set 1. Set 2 should show 20 kg and set 3 should still show 15 kg. Reopen the app and confirm that all three weights persist and no sets are marked complete. After recording sets 1 and 2, correct set 1 to 22 kg. Set 2 should keep its recorded 20 kg and set 3 its planned 15 kg.

## Phase 1 — Stabilise the workout flow

- [x] Add Home and Gym workouts and expand the catalogue to 306 exercises.
- [x] Keep instructions and muscle diagrams available offline and remove remote photos.
- [x] Fix History on first open and keep the Settings title and footer visible. Verified on the iPhone 17 Pro Max simulator with iOS 26.4.
- [x] Capture [English and Polish screenshots](docs/screenshots/README.md).
- [x] Clean up merged branches and keep the promo export and source archive outside Git.
- [ ] Check scrolling and swipe dismissal on both sheets, including smaller screens. Verify language, accent and figure selections survive a restart.
- [ ] Check empty history, unavailable equipment and offline use on both platforms.
- [ ] Verify rest alerts on locked iOS and Android phones. Confirm that skipping rest or pausing cancels the alert and that returning to the app avoids duplicates. Test denied permissions too.

## More workout feedback — 28 December 2026

- [x] **Offer stretching after a workout.** Once the workout is saved, the summary offers a short, skippable routine for the areas trained: 19 stretches with our own drawings in both figures, 30 seconds each, in English and Polish.
- [ ] Try the stretching routine on iOS, Android and web. Check that the drawings follow the chosen accent and figure, that pause and skip work, and that the timer survives leaving and returning to the app.
- [ ] **Bring back exercise demonstrations.** Show the start and end positions alongside instructions and muscle diagrams. Source original or verified licensed photos or illustrations, check form and attribution, and bundle them for offline use. See [exercise demonstration research](#exercise-demonstration-research).

## Phase 2 — Make repeat workouts easier

- [ ] Remember the last equipment selection separately for Home and Gym.
- [ ] Start a new workout from a history entry with the previous exercises and weights.
- [ ] Translate exercise instructions into Polish. The interface and exercise names are already translated.

## Phase 3 — Beta distribution

- [x] Configure the App Store Connect app ID and Google Play internal draft track in EAS.
- [x] Publish privacy and support information in English and Polish and link both from Settings.
- [x] Confirm account verification and store credentials and prepare the store listings.
- [x] Send 1.1.0 to TestFlight and to Google Play closed testing (Alpha track).
- [x] Submit iOS 1.1.0 (build 4) to App Review. Waiting for review since 28 December 2026; it releases automatically once approved.
- [ ] Set up over-the-air updates (`expo-updates` with EAS Update channels) and ship a new store build that includes them. Builds 4 (iOS) and 7 (Android) cannot receive updates, and neither has weight entry, carry-forward or double-tap equipment selection.
- [ ] Recruit 12 Android testers through the [Google Group](https://groups.google.com/g/rusz-android-testers) and the [testing link](https://play.google.com/apps/testing/com.kzielonka.workoutbuilder). 0 of 12 on 29 December 2026.
- [ ] Keep the closed test running for 14 days with 12 testers, then request production access on Google Play.
- [ ] Resolve beta issues and review store disclosures before requesting public release.

## Later ideas

- Personal records, favourites, progress charts and saved equipment profiles.
- Optional weight suggestions based on previous weights and effort ratings.
- HYROX-style intervals with alternating work and rest periods.
- Avoid exercises from the previous workout for the same body area.
- Offer a quick preset with shorter rests. Users can already choose a time budget.
- Add a vibration tick when dragging through weight increments.

## Exercise demonstration research

Spike on 29 December 2026 against the current 306 exercises. Coverage is an automatic name match, so it is a lower bound: common moves such as Face Pull and Lateral Raise sit under other names and need mapping by hand.

| Source | Art | Licence | Matched of 306 |
|---|---|---|---|
| [Open Exercises Dataset](https://github.com/laurentwu/open-exercises-dataset) | 1,157 looping animations (WebP/GIF), grey figure with highlighted muscles, white background, about 170 KB each as WebP | CC BY 4.0, credit line required | 157 |
| [RepDB free tier](https://github.com/RepDB/exercise-dataset) | 708 exercises, start and peak stills, flat colour, 512 px WebP, about 22 KB each | Own licence: free in commercial apps with a visible "Exercise data by RepDB (repdb.co)" credit | 137 |
| [everkinetic](https://github.com/everkinetic/data) | 271 hand-drawn line pairs (relaxation and tension) as SVG and PNG | CC BY-SA 4.0, credit required, edited images stay under the same licence | 105 |

Open Exercises and RepDB together match 189; all three match 218.

- **Free Exercise DB photos stay out.** Its README says not to assume they are public domain, and [issue 13](https://github.com/yuhonas/free-exercise-db/issues/13) reports that some appear to come from ExRx.net. The maintainer is considering Gym visual.
- **Open Exercises Dataset:** the author states in issues [1](https://github.com/laurentwu/open-exercises-dataset/issues/1) and [3](https://github.com/laurentwu/open-exercises-dataset/issues/3) that every animation was generated with OpenAI's image model and may be used commercially. Files can be committed to this public repo. Nobody claims the form was reviewed, so check each exercise we ship. 306 animations would add about 50 MB unless downscaled.
- **RepDB:** made by a Berlin company with AI as one production step under human review. Recolouring and background removal are allowed; using the images as input for generative AI is not. The raw files must stay out of a public repo, so they would be fetched at build time and git-ignored.
- **everkinetic:** the only human-drawn set and the best fit for the dark theme, because the SVG strokes can take theme and accent colours. Coverage is the weakest, especially for kettlebell, cable and bodyweight moves.
- **Paid:** [Gym visual](https://gymvisual.com) and [WorkoutLabs](https://workoutlabs.com/exercise-illustrations-licensing/) license art for apps. Prices were not checked.
- **Our own:** generate a consistent set in rusz. colours with an image model, or draw 2D figures in Skia from pose data. Either gives full rights and full coverage, and either needs a form check on all 306 exercises. Equipment is the hard part: the bar must stay in the hands, cables attached, 20-plus machines to draw.
- **Not usable:** ExerciseDB-based GIF repos (the art belongs to Gym visual or JEFIT), Gym visual art redistributed by other repos (permission does not pass on), RepDB's paid-tier preview animations and MoveKit's free previews.

**Prototype result:** 10 Open Exercises animations were tried on the exercise page on 29 December 2026 and removed. The white background and red muscle colours do not fit the dark theme or the accent colour.

**Our own AI images:** seven generated illustrations matched the colours but failed on form. Start and end frames did not line up, and the bench press arms were anatomically wrong.

**Current prototype:** everkinetic line art, redrawn as white lines on the dark card, shows start and end drawings for Barbell Bench Press, Push-Up, Barbell Deadlift and Pull-Up (`src/data/exercise-illustrations.ts`). Checked on the iPhone 17 Pro Max simulator. The drawings cannot highlight muscles, some exercises have no SVG, and the Start and End labels follow everkinetic's order, which is not always ours.

**Next step:** decide whether the line art is the direction. If so, map our exercises to everkinetic by hand, fix the frame order per exercise, add the licence link to the credit and decide what to show for exercises without a drawing.
