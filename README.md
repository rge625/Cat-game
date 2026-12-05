# Little Beans Cat Cafe

A browser-first cat café game prototype. Run `node build-standalone.mjs` to create `Little Paws.html`, which opens directly in a browser, or run `node preview.mjs` and visit http://127.0.0.1:4173. Run `node build-standalone.mjs` to refresh the standalone copy after changes.

## Playable features

- Seventeen cats named from the supplied Little Beans poster, with actual reference-photo portraits and independent care needs, coats, accessories, and bond levels.
- Petting, play, rest, and inventory-based feeding from a compact, non-blocking cupboard menu. Escape or an outside click closes it; the room keeps running.
- Offline care decay and sickness. Play with a sick cat is locked until medicine and recovery care are complete.
- Purrfect pairs (memory game) and Treat catcher (20-second reaction game) pay coins even while a cat is sick.
- Food, medicine, and reusable accessories purchased with earned coins.
- Daily care goals and their reward are available on The café page, alongside daily digital check-ins, visit streaks, and five-stamp coin bonuses.
- Editable resident profiles, coats, and locally stored replacement photos.
- Responsive layout, keyboard controls, reduced motion, and browser-local saved progress.
- An original 3D café with shadows, furniture, a garden window, and dimensional cats.
- Mouse/finger drag camera orbit, scroll zoom, arrow-key camera controls, and Reset view.
- Hover or touch strokes pet the cat, increase happiness, and trigger a purring animation. Toggle Sound on for the recorded purr.
- A clear home screen with four compact care stats shown as three-heart meters at the top, live coins in the bottom care dock, navigation, and a sound toggle at the top right. Minigames and daily rewards are accessible through their navigation pages. Phone controls use compact spacing and leave more of the room visible.
- One sound toggle controls real recorded purring and feeding, gentle UI clicks, resting chimes, and relaxed café music. Audio starts off and pauses when the tab is hidden.

The cat walks between safe resting spots with a four-beat gait, acceleration, braking and turns before walking. The uploaded model uses an approximate runtime skeleton; the procedural fallback uses a single torso with continuous care and walking morphs. Phone routes stay near the center, away from the bowl and scratching post. Hovering or petting the cat pauses it; feeding also pauses movement. Play brings out a feather wand for a ten-second chase with two paw swats, attentive head movement and a playful tail. The compact route returns to its starting spot; reduced-motion preferences keep the cat in place with a gentler toy reaction. Play still requires a healthy cat and at least 15 energy.

Rest settles the cat into a low loaf with closed eyes and slow breathing for 15 seconds. Feeding lowers the head into a temporary bowl with chewing and disappearing food; petting leans the head into the touch and softly kneads. Care poses blend in and out, and repeated strokes sustain the reaction. Reduced-motion preferences keep the cat stationary. Run `node motion-check.mjs` to verify routes, obstacles, pauses, and reduced motion.

Heart meters round proportionally to the nearest half-heart: 20/100 shows ½ of three hearts, 50/100 shows 1½, and 100/100 shows all three. Tap a stat for its exact value; a sick cat’s Health heart opens recovery care. Run `node cat-care-check.mjs` for heart mapping, paw continuity, and care animation lifecycle checks.

## Rendering performance

Static furniture and room surfaces are combined by material (514 meshes to 45 batches in the default scene). Static room sun shadows are cached. The smaller wandering cat uses an inexpensive moving contact shadow. Glass uses transparency without a transmission render pass. Pixel density starts at up to 1.25 on desktop and 2 on phones (1.5 on low-memory phones), bounded by the screen’s native density and a 1.6-million-pixel phone budget. Adaptation waits through shader startup and requires two slow samples. High-density phones stay at or above 1.25 (1 on low-memory phones), and quality recovers after sustained good frame rates. Rendering targets 60 FPS on desktop and 30 FPS on phones, pauses outside the home view, and stops drawing in hidden tabs. Camera smoothing uses elapsed time. The local desktop preview settled near 60 FPS after startup; actual performance depends on the device.

## Prototype boundaries

The café identity, logo, and resident references are supplied by the user. The poster is a historical reference, not a live availability list. All progress is saved in localStorage on this browser/device. No accounts, server database, real purchases, visit verification, bookings, or redeemable café offers are connected. Uploaded photos appear on resident profile cards; the room uses an original 3D cat with the chosen coat and accessory. 3D needs WebGL; care controls and games remain available if it is unavailable. Sound starts off and can be enabled with the Sound button.

The café room is an original Three.js scene. The default resident now uses the user-supplied **Cat 3D Model (FREE)** by **Empire**, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): [original model](https://sketchfab.com/3d-models/cat-3d-model-free-0db8c53b5b3d474b8a7c90e2350994f6), [creator](https://sketchfab.com/empire2ofearth). The supplied mesh and texture are in `dist/assets/cat-model/`, alongside the original attribution. Adaptations add resident coat colors, physical lighting, a simple runtime skeleton, eyelids, accessories and care/chase poses. The source has no supplied rig or animation clips; these deformations are approximate. Run `node imported-model-check.mjs` to check all 17 coats, skin weights and animated bounds. The procedural model remains a loading/error fallback. Enhanced portrait copies are made with the built-in image tool and labeled AI-enhanced; the cat selector can switch back to original reference photos. These infer detail and are not higher-resolution original photographs. Full prompt, file paths, material sources and licenses are in `dist/assets/credits.json`.

The imported cat has photographed fur detail, a continuous mesh, resident coat palettes, and a 0.57 overall scale. Its reference-coat adaptations preserve the broad colors and patterns; they do not reproduce every individual marking. The original procedural fallback has a continuous torso and fine guard hairs. Models are approximations, not hyperrealistic reconstructions of the low-resolution collage. Faithful photoreal likeness requires higher-resolution multi-angle references and custom 3D work. Resident cards display the original reference photos through CSS portrait windows. The compact 9 × 9.4 unit room keeps its camera inside all four walls. Transparent glass sits in a true window opening, looking onto a 3D garden and a photographed sunny environment. Furniture uses rounded edges, tailored cushions, detailed ceramic shapes, wood PBR maps, fabric weave, daylight shadows, and environmental reflections. These improve realism but do not constitute a fully photorealistic scene. The design takes broad cozy pet-game inspiration from Capy — Pet Capybara without using its assets. Three.js r160.1 is bundled in `dist/vendor/` with its MIT license.

Care decay per hour: 4 fullness, 2.8 happiness, 1.7 energy. At 15 fullness or 10 happiness, sickness begins. Recovery requires a care kit plus 40 fullness, 40 happiness, and 35 energy. Use How to play → Simulate 24 hours away to try recovery.

The static website is in `dist/`. It needs no package installation. Web fonts are optional; system fonts provide a fallback. Run `node interaction-check.mjs` for the mouse/touch gesture checks, and `node sound-check.mjs` for sound and mute lifecycle checks. The cat recordings and music are bundled locally in `dist/audio/`, so playback does not depend on third-party audio hosts. Credits and licenses are available in How to play → Music, sound & model credits and in `dist/audio/credits.json`. The background uses Kevin MacLeod’s Bossa Antigua (CC BY 4.0), with no added room noise or cup clinks. Purring is by Peter Hull (CC BY-SA 4.0); eating is by admin_phpbb / PDSounds (public domain). Only UI clicks and resting chimes are synthesized.

## Development journal and versions

Read the [development journal](dist/blog/index.html) or its [hosted version](https://little-paws-cafe-ronnie.verve-4139.chatgpt.site/blog/). It covers six gameplay iterations from November 1–2, 2026, plus the journal and repository handoff. The initial 2D build has a screenshot but no saved Git snapshot. Saved source versions are exported to the `v0.2.0`, `v0.3.0`, and `v0.4.0` GitHub branches; `main` is the current v0.6.7 uploaded-model build, also archived in `v0.6.7`. Version 2 of the save format migrates the old sample cats’ care to Zeus, Ralph, and Star, preserving the wallet, inventory, accessories, goals, and café card. See `versions.json` for original local commit hashes. GitHub export commits have their own hashes.

GitHub contains the portable source, bundled media, credits, and checks. The generated standalone HTML is rebuilt with `node build-standalone.mjs`; private Sites project metadata is not part of the public export. The repository is [rge625/Cat-game](https://github.com/rge625/Cat-game).
