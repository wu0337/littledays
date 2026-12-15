# Form and pixel artwork decisions — 1.4

The existing cream paper (#f5eedc), warm ink (#604a36), timber border and
Fusion Pixel font remain the design system. These are production UI changes,
not a new framework or copied game skin.

References reviewed:

- [Stardew Valley Player Menu](https://stardewvalleywiki.com/Player_Menu): separate categories into clear tabs and keep related operations together.
- [Story of Seasons official Nintendo quick guide, Menu Screen](https://www.nintendo.com/eu/media/downloads/games_8/quick_start_guide/QuickStartGuide_3DS_StoryOfSeasons_EN.pdf): contextual descriptions and stable category/action regions. The menu screenshot on PDF page 4 was inspected.
- [Apple EventKit change notifications](https://developer.apple.com/documentation/eventkit/updating-with-notifications): refetch current objects as the system store changes. Local reminder ownership markers remain authoritative when recovering an unavailable saved list identifier.

Applied decisions:

- Divide task identity, reminder schedule and repeat rules with simple timber
  rules. Keep one primary save action. Collapse optional notes.
- Date/time slots stay 46px tall. Enlarge the values inside them; use matching
  pixel pickers with explicit confirm/cancel instead of platform date/time UI.
- Date picker supports year/month navigation, today and an explicit day selection.
  Time picker supports 24 hours and all 60 minutes in two clearly labeled pages.
- Draw original icons on real 32/64 source grids, not by enlarging old 8px icons.
  64px adds finer outlines, highlights and material details at the same display size.
  Navigation, category and operation controls use the same raster family.
- The 1.5 cottage occupies the right side of a full-width 640px landscape;
  the left lawn is open for future characters. Title/date have day/night
  contrast adjustments. Its cycle remains decorative local time.
- Enabled controls share quiet tap/navigation/selection sounds. Completion and
  deletion feedback still waits for successful persistence. No game samples or
  game artwork are included.

System reminder recovery searches only writable lists and requires records
tagged with this database's owner ID. A same-named list is not sufficient.
Without an unambiguous candidate, automatic sync stops. The explicit confirmed
repair action may create a replacement; it retains tasks, histories, anchors
and deletion markers. Actual account/permission restoration requires device
acceptance; mocks and simulator compilation do not establish that result.
