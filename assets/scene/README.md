# Layered countryside banner

Selected production assets generated with the built-in `image_gen` tool:

- `countryside-base-v2.webp` — clear blue sky, meadow, small cottage and mailbox; 1983 × 793.
- `oak-concept-v2.webp` — simplified grouped tree canopy with transparency; 1254 × 1254. Its sprite design uses a restrained 64px-style detail vocabulary; this delivered source file is not a 64 × 64 bitmap.
- `prompts.json` — exact generation/edit prompts for both assets.

The accepted meadow/cottage visual language was retained, while the tree was
abstracted and the sky made brighter and bluer. Source images were encoded as
lossless WebP with decoded pixels verified unchanged. No third-party game art
or runtime image service is included. These project assets use the project MIT license.

`scripts/build-ui.cjs` embeds both images into the single-file distribution.
`ui/scene.js` creates one cached Blob URL per image where supported and reuses
the tree through an SVG symbol. Four tree instances and sixteen meadow accents
share sources; grass and two flower motifs are SVG symbols. A depth mask keeps
the trees behind the cottage/mailbox. Clock ticks update only celestial content,
coordinates and the phase, without rebuilding bitmap layers.

Clouds, sun/moon, wind, smoke, stars and window light are separate scene elements.
The sky uses local astronomy; opt-in coarse Open-Meteo conditions control cloud cover and bounded weather layers, with Shanghai as the location fallback. In Settings, Animation
Effects controls scene and UI animation together; system Reduce Motion also
stops them. Hidden pages pause the scene and its clock. Disabled animations
retain a complete static composition.

Clouds use four fixed curve masters in `cloud-shapes.json`, sampled during build at 0.25 scene units into 256×128 pixel runs. Shading is clipped to each silhouette. No runtime curve rasterization or procedural silhouettes. Weather layers cap rain at 30 strokes, snow at 22 flakes, fog at 3 bands and wind at 8 streaks; all share motion and lifecycle controls.

## v1.10 foreground and pixel masters

Production base is now `countryside-foreground-v3.webp` (1984×793, alpha), edited with built-in image_gen from v2 to correct the gable and single handle. SVG places the foreground at x=66 in the 640-unit world so the cottage/mailbox end up slightly left of their old position, with right margin. A discrete alpha transfer discards only partially transparent edge matte; no coarse geometric house mask. Window glass coordinates and smoke are aligned to the new asset. Retained v2 is a historical source.

Cloud masters supersede the curve experiment: explicit integer pixel contours and shaded clusters on 64×32, radius zero. The compiler simply fills these authored pixels. Sustained precipitation has a connected cloud ceiling and grey sky; weather code sets a sensible coverage minimum when raw cloud cover disagrees.

## v1.11 all-timber foreground and glass lighting

Production foreground is `countryside-foreground-v4.webp` (1983×793, real alpha), corrected with image_gen for horizontal timber walls and one left door handle. Source positions are unchanged. Lossless WebP conversion preserves opaque pixels. `window-panes.json` stores the opaque blue-glass runs read from three bounded source windows; all 2,846 pixels are transformed using the source width/height and shared scenePlate used by the image itself, rather than estimated rectangles. No per-frame image processing.

Far trees render before the foreground plate; the two near trees render afterwards. Their aspect ratios and ground positions account for SVG symbol fitting so their roots sit on the cottage lawn instead of disappearing behind distant hills.

## v1.12 composition

Production foreground-v5 changes the chimney to timber; glass runs are recalculated from its 1983×793 source (2,767 pixels). The `scene-countryside` group shifts the plate, attached lighting/smoke/mail and vegetation left by 32 world units together. Left near-tree is 64×72 versus right 94×104, with roots on the same plane. `sceneViewport()` derives the viewBox height from actual CSS Banner base/safe height and available width; matching-aspect `meet` prevents extra cropping.
