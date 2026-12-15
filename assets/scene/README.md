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
