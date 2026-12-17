# Changelog

## Installer v1.2 — 2026-12-17
- Install/update main and widget together from one pinned revision into the actual script library. Allow separate script names and bind the widget to the selected main name.
- Validate both downloads before any replacement; back up both existing scripts and attempt pair rollback after write failure, including removing newly created partial files. Preserve task data and inactive documents.
- Add paired validation, custom-name binding, duplicate-name rejection, second-file failure and clean-install rollback coverage. Home Screen placement remains a manual iOS step.

## Installer v1.1 — 2026-12-17
- Fix successful writes to an inactive documents folder: use the running installer's module.filename directory, including the non-iCloud App Group script library. Never select storage from an orphaned same-name file.
- Open the installed script from the success dialog and reject an unavailable actual library. Regression checks reproduce distinct local documents/App Group folders and retain iCloud, backup, rollback and task-data protection coverage.

## Scriptable installation fix — 2026-12-17
- Add a small pinned installer to avoid truncating the 2 MB embedded HTML line during copy/paste. Validate source length, version/header, completion tail and syntax before writing.
- Detect existing local/iCloud script, retain its name, back up prior source and attempt restoration after a failed write; never modify task data.
- Full v1.14.1 source parses in both Node and Apple JavaScriptCore. Physical Scriptable installation remains unverified.

## v1.14.1 main — 2026-12-17
- Sequence mailbox receipt after envelope ingress, await the actual flap transition before impact, then recover; invalidate stale callbacks on a new letter and preserve static states.
- Match the aperture to the arched door and move the flag closer to its front.
- Thicker periodic S smoke advects upward through a fixed emergence/dissipation mask with a seamless linear loop.
- Added mailbox phase, real transition completion, overlapping receipt and disabled-motion regressions. Native 0.14.1 build 17 shares the fix.

## v1.14.0 main — 2026-12-17
- Weekly three-check-in exercise and daily eight-check-in water examples; one-time guarded upgrade of original examples, preserving real tasks/history and user customizations.
- Backdrop dismissals retain dirty-draft protection; retained calendar weeks now fit full selected-date borders.
- Successful creation folds the editor into a travelling envelope; Today targets the live mailbox. Independent pixel mailbox flap/flag/quest marker follow actionable work, with a short arrival response.
- Meal-hour continuous S smoke and fine-pixel round sun; animations respect static/reduced-motion preferences.
- Equal date/time typography, scroll-snap hour/minute wheels with keyboard controls and exact minute preservation. 32 persistent category icons shown immediately in an 8 by 4 grid.
- Added demo-upgrade, wheel, icon whitelist and mailbox/smoke regression coverage. Native 0.14.0 build 16 shares the UI; actual visual acceptance remains pending because desktop connections fail.

## v1.13.0 main — 2026-12-17
- Four destinations: actionable Today, upcoming Calendar, searchable/filterable task Library, grouped Settings. Categories and Completed move under Library.
- Large task/category composers with persistent Cancel/Save, keyboard-aware independent scrolling, collapsed optional fields, validation and dirty-draft protection. Inline category creation retains drafts and reuses duplicates.
- Preserve navigation state and Chinese search composition; partial quota check-ins update their existing row. Scene clock pauses outside Today unless explicit developer preview is active.
- Shared Node regression suites and native bridge pass; native 0.13.0 build 15 compiles. Automated tests do not verify software-keyboard geometry or visual/gesture acceptance; desktop interaction tooling unavailable this session.

## v1.12.0 main — 2026-12-16
- Month-labelled return control; retained six-week grid slides continuously to the selected row while the same agenda frame fills the available screen above navigation. Events and tasks scroll inside the frame.
- Wooden chimney, smaller left near-tree, and grouped left shift of cottage/light/smoke/mailbox.
- ViewBox matches actual Banner width, height and safe area; removed right-anchored slice cropping.
- Retained-node motion and aspect-ratio regression tests. Native 0.12 built and installed; simulator verified month/week/return, contained tasks and day/night scene, then restored real time.

## v1.11.0 main — 2026-12-16
- All-timber cottage with a single left handle, source-glass pixel lighting aligned by the same foreground transform, and near trees rendered in front of terrain at a shared ground plane.
- Fixed six-row compact months; date selection lifts its week to the top with an agenda below and an explicit return-to-month control.
- Five-second undo limited to the latest three notices/records; existing deletion tombstones retained.
- Centered button scale feedback and title-adjacent settings help buttons.
- Added undo queue/eviction, six-week/week-agenda, disclosure and glass-transform regression coverage.

## v1.10.0 main / v1.6.1 widget — 2026-12-16
- Once default; floating top-anchored dialogs, keyboard-resized inner scroll area and save-to-mailbox feedback.
- Shared inline category creation with draft restoration and duplicate reuse.
- Quarter-width swipe threshold, quota dots updated in place, hide full quotas until next period, widget filtering.
- Initially collapsed month agenda, compact expansion and current-task gestures.
- Authored 64×32 pixel cloud contours/shading, weather-consistent cloud ceilings and grey precipitation sky.
- Corrected cottage foreground with transparent sky, coherent gable/single handle, inset composition and glass-aligned lights; removed coarse house mask.
- Behavioral renderer, partial-row completion and category-draft regression coverage.

## v1.9.0 main / v1.6 widget — 2026-12-16
- Sunday-first, actual 4–6-row compact calendar; larger dates, compact task rows and full-height icons.
- Independent nested modal scrolling and background position restoration; consistent settings action text.
- Native safe-area sky extension, soft bottom fade and fixed curved cloud masters compiled to a fine pixel grid.
- Bounded overcast/rain/snow/storm/fog/wind layers, real wind speed, developer preview and motion/lifecycle controls.
- Fixed anchored quota periods with 1–10 check-ins, dots, full-period retention, reset, history and scoped Apple-reminder cleanup. Shared Scriptable/native/widget domain and stale-action guards.
- Added quota, rollover, reminder, appearance, storage and actual JavaScriptCore widget coverage. Physical-device acceptance remains pending.

## v1.8.2 main — 2026-12-15
- Refined the four fixed cloud contours on a 128×64 source grid; small pixel steps replace oversized corner jumps while keeping the same display size, palette and weather/motion rules.
- Readable fixed masters compile into cached compound SVG paths at development time; no runtime curve sampling or random cloud generation.

## v1.8.1 main / v1.5.1 widget — 2026-12-15
- Replaced procedural silhouettes with a mixture of the four approved fixed cloud drawings; weather density, stable placement and motion retained.
- Removed the hard-edged overcast rectangle that produced a flat stripe at the banner top; continuous sky grading handles overcast color.
- Moved history out of bottom navigation into Categories → Completed, preserving single/bulk deletion and recurrence/reminder scope.
- Replaced moss-green dark materials with a night-blue palette across web UI, native shell/launch surface and widgets.

## v1.8.0 main / v1.5 widget — 2026-12-15
- Seeded procedural mixture of four approved cloud families, replacing old ellipsoid shading. Real cloud_cover controls density, sky/light visibility and shadows; bounded glyph cache and deterministic layout.
- Unequal meadow clumps, varied scale, sparse open lawn and clear door path.
- System-following light/dark themes with manual override across controls, sheets, native shell and widget palettes. Fixed 64px icons; removed resolution-choice UI and replaced old comparison page with a gallery.
- Session-only developer scene time/weather/cloud-cover controls, frozen/60×/360× clocks, explicit preview banner and one-tap reset. No task-domain, history, notification or weather-cache time overrides.
- Reference sheets generated from actual cloud paths; theme/simulation isolation, procedural stability/cache bounds and current cloud-cover response checks.

## v1.7.0 — 2026-12-15
- Compact landscape framing; cached volumetric cloud variants, one-way drift and intermittent smoke.
- Local orbital calculations for actual solar/lunar altitude, phase, visibility, twilight and stars; lightweight directional facade/cast shading.
- Shanghai default, explicit one-shot location/manual coordinates, opt-in coarse-location Open-Meteo weather with asynchronous cache and attribution. No background tracking or weather dependency for task use.
- Independent read-only display of other incomplete Apple reminders in Today/calendar; no import, foreign writes or dedicated-list creation. Existing scoped synchronization remains separate.
- Astronomy references, network/privacy/usage limits and numerical/cache/render tests. Shared UI synchronized to native 0.7 / Scriptable / preview; physical-device acceptance pending.

## v1.6.0 — 2026-12-15
- New generated bitmap landscape retains the accepted meadow/cottage style, adds a mailbox and clearer blue sky; separate tree art uses simplified canopy masses.
- Independent cloud/celestial, tree wind, reused flower/grass, smoke, stars and window-light layers. Sources are embedded offline, cached and instanced; clock updates avoid rebuilding images.
- Persistent Animation Effects setting controls scene and UI animation, with reduced-motion and hidden-page behavior. Static mode preserves all placement transforms.
- Motion/lifecycle, sprite reuse/cache, in-place clock update and preference-persistence checks; simulator visually verified the scene and disabled toggle.

## v1.5.0 main / v1.4 widget — 2026-12-15
- Full-width 640px pixel landscape with the cottage on the right, an open left lawn and readable day/night title overlay.
- Scriptable medium/large widgets link square checkboxes to the main writer, with database/task/occurrence guards. Small stays a single open target. Stale-page saves are refused; no transactional cross-process locking is claimed.
- Native app 0.5 uses app-process AppIntent completion and the generated shared recurrence helpers, with replay/deletion/namespace checks and compare-before-save protection. WidgetKit snapshots include only necessary occurrence IDs and an opaque database namespace.
- Actual simulator small-widget checkbox removed a one-off task without opening the app; returning to the app showed matching history/count. Physical EventKit and device acceptance remain pending.

## v1.4.0 main / v1.3 widget — 2026-12-15
- Transparent higher-density cottage with an irregular garden silhouette.
- Compact task form, larger values within 46px slots, custom pixel date/year/month and exact-minute time pickers, collapsed optional notes.
- Original raster icon families at 32 and 64px; persistent setting and side-by-side comparison page. Widgets use the new 32px sun.
- Quiet tap/navigation/selection sounds on enabled controls, with persisted completion/deletion feedback retained.
- Recover missing reminder-list identifiers using owned markers. Confirmed repair can rebuild a genuinely missing list; ambiguous matches and foreign/read-only lists are protected.
- Added real-render, icon family and stale-list recovery regression checks. Native bridge covers explicit repair and icon preference persistence; native policy/storage/widget tests pass. Physical-account acceptance remains pending.

## v1.3.0 — main (2026-12-15)
- Task category chips with one-row ellipsis expansion and selected-category visibility.
- Larger date/time values in task forms.
- Detailed original pixel cottage, clock-based sun/moon and palette, moving clouds, lit night windows, reduced-motion support. Decorative cycle only; no weather/location service.
- Original layered completion (0.44 s) and delete (0.28 s) earcons embedded offline, shared with the native app.
- Scene/form checks and simulator visual acceptance; Scriptable device audio remains pending.

## v1.0.2 — main (current)
- Custom confirmation modal for demo cleanup and destructive actions.
- iOS-inspired swipe-to-reveal delete action, confirmation and animated removal.
- Completion button with pressed/pending/success feedback, progress transition and delayed removal; duplicate-click guard.
- User reported basic tests passed on iPhone.

## v1.0.1 — main
- Addressed initial black WebView with embedded initial state, delayed short polling and startup/error logging.
- Deferred optional reminder sync until after presentation; forced light theme.
- User confirmed the new interface opened successfully.

## v1.0.0 — main
- Initial single-file Scriptable edition: tasks, calendar, categories, recurrence, history, local JSON and optional Apple integration.

## v1.0 — companion widget
- Separate read-only ListWidget with progress bars, size-specific item limits and tap URL.
- Shares main local database. Actual device behavior across all sizes and launch URLs still requires validation.

## Documentation handoff
- Repository preparation: source files preserved, README, agent context, roadmap, test and video outline added. No new application release or public push implied.

## Repository publication
- Maintainer approved public repository `wu0337/littledays` and MIT license (2026 Zane Wu).
- Added official LICENSE and updated license documentation. Application source unchanged.

## Desktop preview
- Added standalone browser preview generated from the existing Scriptable UI and task logic.
- Browser local storage, JSON download, stale-tab detection and safe storage error handling; Apple integrations disabled.
- Added preview persistence and failure-path checks. iPhone source unchanged.

## Preview encoding fix
- Keep the UTF-8 declaration before all scripts and within the first 1024 bytes.
- Repair exact Windows-1252 mojibake matches of built-in category and demo names in browser storage, retaining a previous-state backup and preserving custom text.
- Added encoding-order and stored-name migration regression checks.

## v1.1.0 — desktop verified; iPhone acceptance pending
- Unified pixel UI with offline Fusion Pixel Chinese font (OFL), custom selectors, and clear/bolder session font choices.
- Compact task rows with progressive detail/edit sheets.
- Right-complete/left-delete gestures: distance-linked button growth, reveal, release past threshold to commit, retreat/cancel to abort.
- Brief pixel star burst after successful completion and reduced-motion support.
- Independent 8-second undo records preserve task IDs/anchors and restore occurrence tombstones; expired/replayed tokens are rejected.
- Widget reads the host-generated main launch URL after an interactive launch. Scriptable remains the host.
- Chrome verified font comparison, custom category selection/save, right reveal/complete, full left delete and undo. Node checks cover recurrence, storage, undo and swipe boundaries. iOS remains unverified.

## v1.1 refinements
- Fixed clear pixel typography; removed weight comparison controls.
- Increased completion stars to 20–26px with nine particles, wider spread, stronger contrast and a brief 520ms burst. Detail-sheet completion uses the button's saved screen position.
- Added confirmed per-entry history deletion without modifying the next recurrence.
- Deletion markers now take precedence over completion pulls/pushes. Sync cleans matching completed records even without active tasks, queries stored deleted due dates for older records and retains markers for retry. Ownership/list scope remains mandatory.
- Added tests/reminders.cjs against the actual sync/action functions with in-memory Scriptable adapters. Phone permissions and actual EventKit behavior remain unverified.

## 0.2 app follow-up / shared UI
- Bulk history clear with explicit confirmation, deletion markers and next-cycle preservation.
- Optional short completion/delete sounds; native app uses ambient audio and original synthesized WAV files.
- Symmetric 8x8 sun, centered SVG add/close/calendar arrows, custom selector arrow alignment and explicit month-button pressed feedback.
- Independent iOS project now embeds a read-only WidgetKit extension backed by minimal atomic App Group snapshots, with pixel font and app deep link. iPhone provisioning and refresh behavior still require device acceptance.

## v1.2.0 main / v1.2 Scriptable widget
- Synchronized accepted app refinements into the paste-and-run Scriptable distribution: bulk completed-history clear, sound toggle/Web Audio feedback, centered vector controls, calendar pressed state and symmetric sun.
- Widget header now uses the same symmetric sun; strict local date validation rejects impossible calendar dates. Widget remains a read-only ListWidget using system fonts and the main script's generated launch URL.
- Existing schema 1 data, task anchors, histories and deletion/undo behavior preserved. Scriptable audio and widget behavior need device acceptance; Node checks do not emulate Scriptable APIs.
