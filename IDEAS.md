# Ideas for later

Nothing here is built or planned in detail. Each one needs a short discussion before work starts.

## Open

1. **Automatic weight suggestions.** After a workout rated Very easy or Easy, suggest a slightly higher weight next time (for example +2.5 kg). After Hard or Very hard, suggest keeping or lowering it. The effort rating and the saved weights already exist.
2. **HYROX-style interval mode.** A timed session that alternates work and rest (or running and stations), with a large countdown instead of sets and reps.
3. **Exercise animations.** Show the movement on the exercise page. Today it shows two photos, start and end. Options researched in December 2026:
   - **Ready-made:** [Open Exercises Dataset](https://github.com/laurentwu/open-exercises-dataset) has 1,157 animated WebP/GIF illustrations under CC BY 4.0 (credit line required). 55 of our 112 match by name, most others under a different slug. White background, about 500 KB each. The repo is new and does not say who made the art, so check that before shipping.
   - **Our own, 2D (preferred):** run pose detection (MediaPipe) on each exercise's start and end photo, save the joints as JSON, and draw a figure in Skia that moves between them, using theme colours. About half a day for 5 exercises, 2–3 days for all 112.
   - **Our own, 3D:** pose the MIT [desk-break](https://github.com/shlomorsh/desk-break) mannequin with joint angles and render each exercise in Blender to WebP or MP4. About 2–3 weeks. Live 3D in the app (`three` + `expo-gl`) costs more again.
   - Equipment is the hard part in every option: the bar must stay in the hands, cables attached, 20-plus machines to draw.
   - Not usable: ExerciseDB-based GIF repos (the art belongs to Gym visual or JEFIT) and MoveKit's free previews (watermarked, evaluation only).
4. **Photos available offline.** Exercise photos load from the internet. Bundle them in the app so they work in a gym with no signal.
5. **Rest alert when the phone is locked.** The rest countdown only alerts while the app is on screen. A notification at zero would reach a locked phone.

## Dropped earlier, could come back

- **Avoid repeats.** The generator skips exercises used in the last workout for the same body area.
- **Quick workout option.** A shorter session with less rest for days with little time.
- **Different weight per set.** Record 20, 22.5, 25 for one exercise instead of one weight.

## Known gaps

- "Tap for how-to" next to the rest pill is not tappable itself. Tapping the exercise name or numbers opens the instructions.
- The weight drag has no vibration tick per step.
