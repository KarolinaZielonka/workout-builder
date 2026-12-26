# rusz. roadmap

## Phase 1 — Stabilise the workout flow

- [x] Fix History on first open and keep the Settings title and footer visible. Verified on the iPhone 17 Pro Max simulator with iOS 26.4.
- [x] Capture [English and Polish screenshots](docs/screenshots/README.md).
- [x] Clean up merged branches and keep the promo export and source archive outside Git.
- [ ] Run the full workout on iOS and Android. Select areas and equipment, swap an exercise, plan and record different weights per set, pause, reopen the app, resume, finish and check the summary and history.
- [ ] Check scrolling and swipe dismissal on both sheets, including smaller screens. Verify language, accent and figure selections survive a restart.
- [ ] Check empty history, unavailable equipment and offline use on both platforms.
- [ ] Verify rest alerts on locked iOS and Android phones. Confirm that skipping rest or pausing cancels the alert and that returning to the app avoids duplicates. Test denied permissions too.

The app already supports per-set weights and schedules local rest notifications. The remaining work is device testing. Screenshots alone do not verify gestures or notification delivery.

## Phase 2 — Make repeat workouts easier

- Remember the last equipment selection.
- Start a new workout from a history entry with the previous exercises and weights.
- Translate exercise instructions into Polish. The interface and exercise names are already translated.
- Add original or licensed exercise illustrations.
- [x] Add privacy and support information before store submission.

## Phase 3 — Beta distribution

- After account verification, configure store credentials and prepare English and Polish listings.
- Send builds to TestFlight and Google Play internal testing, then collect feedback on the full workout flow.
- Resolve beta issues and review store disclosures before requesting public release.

## Later ideas

- Offer an optional stretching section after a workout is saved. Use stretches from Free Exercise DB that match the areas trained.
- Personal records, favourites, progress charts and saved equipment profiles.
- Optional weight suggestions based on previous weights and effort ratings.
- HYROX-style intervals with alternating work and rest periods.
- Avoid exercises from the previous workout for the same body area.
- Offer a quick preset with shorter rests. Users can already choose a time budget.
- Add a vibration tick when dragging through weight increments.

## Exercise animation research

The exercise page uses local diagrams and instructions. Earlier test builds used remote photos. These options were explored in December 2026.

- **Ready-made:** [Open Exercises Dataset](https://github.com/laurentwu/open-exercises-dataset) has 1,157 animated WebP/GIF illustrations under CC BY 4.0 (credit line required). 55 of our 112 match by name, most others under a different slug. White background, about 500 KB each. The repo is new and does not say who made the art, so check that before shipping.
- **Our own, 2D (preferred):** run pose detection (MediaPipe) on each exercise's start and end photo, save the joints as JSON, and draw a figure in Skia that moves between them, using theme colours. About half a day for 5 exercises, 2–3 days for all 112.
- **Our own, 3D:** pose the MIT [desk-break](https://github.com/shlomorsh/desk-break) mannequin with joint angles and render each exercise in Blender to WebP or MP4. About 2–3 weeks. Live 3D in the app (`three` + `expo-gl`) costs more again.
- Equipment is the hard part in every option: the bar must stay in the hands, cables attached, 20-plus machines to draw.
- Not usable: ExerciseDB-based GIF repos (the art belongs to Gym visual or JEFIT) and MoveKit's free previews (watermarked, evaluation only).
