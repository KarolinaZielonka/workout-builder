# rusz. roadmap

## Next — Make set weights easier to enter

Workout feedback from 28 December 2026 points to two changes we can test together.

- [ ] **Make weight selection easier.** The current control is hard to discover and use. Try a clearly labelled weight field with direct number entry and quick adjustment buttons. Test whether a first-time user can change a set's weight without help.
- [ ] **Carry the first set's weight forward.** When the user changes set 1, use that weight for the remaining sets of the same exercise. Preserve completed sets and deliberate per-set overrides. For example, changing set 1 to 20 kg should fill sets 2 and 3 unless the user already chose a different weight for one of them.

**Check the result.** Plan 15 kg for set 3, then enter 20 kg for set 1. Set 2 should show 20 kg and set 3 should still show 15 kg. Reopen the app and confirm that all three weights persist and no sets are marked complete. After recording sets 1 and 2, correct set 1 to 22 kg. Set 2 should keep its recorded 20 kg and set 3 its planned 15 kg.

## Phase 1 — Stabilise the workout flow

- [x] Add Home and Gym workouts and expand the catalogue to 306 exercises.
- [x] Keep instructions and muscle diagrams available offline and remove remote photos.
- [x] Fix History on first open and keep the Settings title and footer visible. Verified on the iPhone 17 Pro Max simulator with iOS 26.4.
- [x] Capture [English and Polish screenshots](docs/screenshots/README.md).
- [x] Clean up merged branches and keep the promo export and source archive outside Git.
- [ ] Run the full workout on iOS and Android. Select areas and equipment, swap an exercise, plan and record different weights per set, pause, reopen the app, resume, finish and check the summary and history.
- [ ] Check scrolling and swipe dismissal on both sheets, including smaller screens. Verify language, accent and figure selections survive a restart.
- [ ] Check empty history, unavailable equipment and offline use on both platforms.
- [ ] Verify rest alerts on locked iOS and Android phones. Confirm that skipping rest or pausing cancels the alert and that returning to the app avoids duplicates. Test denied permissions too.

## More workout feedback — 28 December 2026

- [ ] **Offer stretching after a workout.** Once the workout is saved, offer a short, skippable routine using stretches from Free Exercise DB for the areas trained.
- [ ] **Bring back exercise demonstrations.** Show the start and end positions alongside instructions and muscle diagrams. Source original or verified licensed photos or illustrations, check form and attribution, and bundle them for offline use. See [exercise animation research](#exercise-animation-research).

## Phase 2 — Make repeat workouts easier

- [ ] Remember the last equipment selection separately for Home and Gym.
- [ ] Start a new workout from a history entry with the previous exercises and weights.
- [ ] Translate exercise instructions into Polish. The interface and exercise names are already translated.

## Phase 3 — Beta distribution

- [x] Configure the App Store Connect app ID and Google Play internal draft track in EAS.
- [x] Publish privacy and support information in English and Polish and link both from Settings.
- [ ] Confirm account verification and store credentials, then prepare English and Polish listings.
- [ ] Send builds to TestFlight and Google Play internal testing, then collect feedback on the full workout flow.
- [ ] Resolve beta issues and review store disclosures before requesting public release.

## Later ideas

- Personal records, favourites, progress charts and saved equipment profiles.
- Optional weight suggestions based on previous weights and effort ratings.
- HYROX-style intervals with alternating work and rest periods.
- Avoid exercises from the previous workout for the same body area.
- Offer a quick preset with shorter rests. Users can already choose a time budget.
- Add a vibration tick when dragging through weight increments.

## Exercise animation research

The exercise page uses local diagrams and instructions. Earlier test builds used remote photos. The December 2026 research below covered 112 exercises. Recheck coverage and production time against the current 306 before choosing an approach.

- **Ready-made:** [Open Exercises Dataset](https://github.com/laurentwu/open-exercises-dataset) has 1,157 animated WebP/GIF illustrations under CC BY 4.0 (credit line required). 55 of the original 112 match by name, most others under a different slug. White background, about 500 KB each. The repo is new and does not say who made the art, so check that before shipping.
- **Our own, 2D (preferred):** run pose detection (MediaPipe) on each exercise's start and end photo, save the joints as JSON, and draw a figure in Skia that moves between them, using theme colours. About half a day for 5 exercises, 2–3 days for all 112.
- **Our own, 3D:** pose the MIT [desk-break](https://github.com/shlomorsh/desk-break) mannequin with joint angles and render each exercise in Blender to WebP or MP4. About 2–3 weeks. Live 3D in the app (`three` + `expo-gl`) costs more again.
- Equipment is the hard part in every option: the bar must stay in the hands, cables attached, 20-plus machines to draw.
- Not usable: ExerciseDB-based GIF repos (the art belongs to Gym visual or JEFIT) and MoveKit's free previews (watermarked, evaluation only).
