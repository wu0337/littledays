# Little Days — Project context

This is the handoff from the ChatGPT design/development conversation to a project-local coding workflow. It describes durable decisions, not a transcript. Source code is authoritative where descriptions differ.

## Product intent

A lightweight daily maintenance tool: Things-like task management, Tody-like time progress, and Stardew-inspired warm pixel aesthetics. The core insight is completion-based repeat as a cooldown, without forcing a game economy. Intended for personal household, work, health and maintenance tasks; future open-source use by others. A possible later feature is a Duolingo-like short original completion animation. No gamification mechanics have been approved beyond gentle feedback. Use clear Chinese UI and the maintainer-approved embedded pixel font with readable fallback.

## Current baseline

- Installer v1.2 combines main/widget installation from one committed revision, two configurable names (default Little Days / Little Days Widget) and automatic MAIN_SCRIPT binding. Both downloads must pass length/header/tail/syntax checks before backups and writes; failure attempts pair rollback and removes newly created partials. Uses the actual running script directory as confirmed working by the maintainer for v1.1. Home Screen placement remains manual. Main/widget app logic and versions unchanged.

- Installer v1.1 fixes a user-reported success dialog with no visible main script: old code inferred a library from local/iCloud documents paths, while non-iCloud scripts may be in App Group. Save beside the running installer using module.filename and select the cloud-aware manager if needed. Success offers direct run; unavailable directories fail before writes. Tests keep /local documents separate from /app-group script library. Actual phone acceptance is still pending.

- Scriptable install follow-up: full v1.14.1 has 162 lines, with a ~2.14M-character embedded HTML literal on line 111. User reported a copy ending there with Unexpected EOF; host Node and Apple JavaScriptCore parse the complete source. Added LittleDays-Installer.js (~3.6 KB), pinned to the committed main source, with length/header/tail/parser checks, local/iCloud detection and script-only backup/rollback. Existing task files are untouched. Regenerate via scripts/build-installer.cjs after committing future main-source changes. Physical phone install still needs acceptance.

- v1.14.1 / native0.14.1 build17: receipt now separates ingress, closing, impact, recovery; actual door getAnimations().finished gates impact, with a fallback timer. A new letter cancels the old phase sequence. Aperture uses the same inner arch as the flap, flag moves two world pixels toward the front. Meal smoke thickened, periodic 32px S ribbon moves upward linearly through a stationary fade mask, respecting motion preferences.

- v1.14 / native0.14 build16: weekly-three exercise and daily-eight water sample quotas. upgradeDemoTasks runs once using demoRevision=2, changes only original exercise defaults, preserves logs/real records and avoids resurrection. Category palette 32 icons (8×4 visible immediately), shared save whitelist. Time picker is a scroll-snap 24h/60min wheel with exact-minute confirm/keyboard access; date and time text use identical sizing. Backdrop dismissal shares draft protection. Calendar row=44, gap=4, viewport padding=2 to prevent border clipping. Successful new-task save folds composer then flies a pixel envelope to Today mailbox (or off-screen elsewhere); independent mailbox artwork has open flap/down flag when no actionable Today work, closed/up/quest marker otherwise. Use the small .mailbox-slot bounds for target. Meal-time S smoke (11–14,17–20) and pixel-disc sun; developer time drives smoke, never task/mailbox dates. Existing accepted cottage bitmap retained; mailbox is overlaid as independent vector pixel parts. Browser access unavailable and simulator AX connection times out, so no new visual acceptance claimed.

- v1.13 / native0.13 build15 (2026-12-17): maintainer authorized a full UX rethink while retaining core logic/art. Four tabs with distinct roles; actionable Today, searchable Library with Categories/Completed entry points, useful upcoming Calendar and grouped Settings. Full scene normally only Today; developer preview explicitly renders it elsewhere. Large task/category editors keep Save/Cancel fixed and body independently scrollable; combine native keyboard overlap and visualViewport once. Dirty cancel is protected; inline categories keep full parent draft. Navigation filters/scroll retained, Chinese search composition respected. Canonical renderer/styles are ui/workspace.js / ui/workspace.css; PRODUCT.md and DESIGN.md record decisions. Automated domain/render/bridge checks pass and simulator builds; this session has no desktop interaction tool, so keyboard/visual acceptance remains pending. Native project stays local, outside public Git.

- v1.12 / native0.12: calendar retains all 42 date nodes and transitions one clipped row viewport/outer agenda frame, without render() on selection. Month button displays its month, not generic return words. resize/data refresh refits agenda above navigation. Banner viewBox derives from CSS base/safe height and actual width, uses matching-aspect meet; countryside group shifts -32 world units, including pane mask/smoke/mail. Foreground-v5 has a wooden chimney; left near-tree is smaller with same root plane. Actual simulator month/week/return/day/night verified after booting the existing device; no data reset.

- v1.11 / native0.11: fixed six-week month; selecting a day shows only its Sunday-first week above the agenda, with an explicit return control. Five-second undo capped at three, oldest evicted without removing deletion tombstones. Centered scale feedback. Settings help is disclosed by title icons. Foreground-v4 is all timber with left handle; window-panes.json contains actual source-glass runs, transformed from source dimensions alongside the plate. Far trees remain behind terrain, near trees render in front at the cottage ground plane.

- v1.10 supersedes full quota visibility: retain canonical task but hide full-period rows/widgets until next reset. Partial check-ins update existing dots/row without render. Once default; floating top-anchored dialogs, keyboard-only scroll-height resizing, inline shared categories preserve draft. Calendar collapsed until date selection; current instances swipe, forecasts stay read-only. Pixel clouds authored at integer 64x32, no fillets. Foreground-v3 transparent sky replaces rough cottage exclusion mask; fixed pane coordinates and mailbox feedback.

- v1.9 / widget1.6 / native0.9: compact Sunday-first variable-row calendar; nested scroll locking; safe-top sky/fade; fixed curved cloud masters sampled at .25 units. Quota mode optional quotaTarget 1–10 and quotaDone, fixed chosen-start anchors, reset on next period; deleting history does not undo counts. Each check-in rotates occurrence, full has no pending reminder, pending reminders use period deadline. Weather effects are bounded and obey global motion/reduced-motion/hidden lifecycle; developer clocks never enter task arithmetic.

- Main v1.8.2 / native 0.8.2 refine fixed cloud edges on a 128×64 raster, retaining world-space size and four families. Masters: assets/scene/cloud-shapes.json; build-time compiler: scripts/lib/cloud-pixels.cjs. build-ui refreshes the embedded cloudPixelArt. Runtime only reuses compiled SVG paths; do not add curve sampling or random silhouettes.

- Main v1.8.1 / widget v1.5.1 / native 0.8.1 supersede procedural clouds: fixed four-shape mixture only, no generated silhouettes. Cloud placement may stay seeded; real cloud density still applies. Remove hard-edged overcast strip, use sky gradient. Bottom nav has five tabs; Completed history is a virtual entry inside Categories with original deletion/sync semantics. Dark UI is night blue, including native shell and widgets; nature art keeps its colors.

- Main v1.8 / widget v1.5 / native 0.8 use seeded procedural mixing of four approved stepped cloud families. Real cloud_cover affects density/light; glyph cache is bounded. Meadow is clustered with open lawn and path. Theme defaults system with manual light/dark override; native shell and widgets agree. All app icons fixed 64px (legacy preference ignored). Scene developer clock/weather overrides are session-only and must never enter domain dates, task database or weather cache. Source modules ui/theme.js, ui/developer.js, ui/clouds.js precede scene; test with appearance.cjs.

- Main v1.7 / native 0.7 add compact astronomical day/night scene, actual lunar phases, cloud variants/smoke and simplified shadows. Shanghai default; one-shot location is explicit. Opt-in Open-Meteo weather sends one-decimal coordinates, caches 30 minutes and does not block task UI. Independent showReminders switch displays other incomplete Apple reminders read-only; never import/mutate foreign rows. Weather and foreign rows do not enter the task schema. See docs/ASTRONOMY.md for calculation scope and provider terms.

- Main v1.6.0 supersedes the vector banner with a layered bitmap scene: accepted meadow/cottage style, bluer sky, mailbox and simplified separate tree. `assets/scene` contains selected WebP files and exact built-in image_gen prompts. Motion preference defaults on, honors system Reduce Motion, and controls scene plus UI animation; background pauses. Do not bake reusable wind elements into future backgrounds or rebuild images on each clock tick.

- Main v1.5.0 / Scriptable widget v1.4 use a full-width 640px cottage/lawn banner. Scriptable medium/large completion links launch the main writer with owner/task/occurrence guards; small opens the main app. Native 0.5 widgets use app-process AppIntents with identical generated recurrence rules and optimistic stale-save rejection. Only the native App writes its private database. The widget extension reads the App Group snapshot and sends action identities. Reading other Apple reminders is feasible but display/import is deferred.

- Main v1.4.0 / widget v1.3 supersede the previous UI. Transparent 192px cottage, raster 32/64 icons, custom pixel schedule pickers and compact task form are maintained in ui/*.js. New control sounds are embedded. Lost reminder-list IDs recover by owner markers; explicit confirmed repair may create a replacement, while ambiguous ownership blocks writes. No automatic name-only adoption. Do not erase local data to recover sync.

- Latest shared UI is main v1.3.0: clear Chinese pixel font, category chips with overflow expansion, enlarged schedule fields, original layered offline audio and a local-clock animated cottage. Edit scene in ui/scene.js; build-ui embeds CSS, scene, font and WAVs. Weather/location/dog are not included. Earlier baseline statements below describe history.

- Main v1.0.2 and companion widget v1.0 are copied unchanged from the existing delivered files (source names shortened for the repository).
- User confirmed simple WebView test, main v1.0.1 black-screen fix, basic v1.0.2 interaction tests, home-screen shortcut setup, and launch via URL generated by `URLScheme.forRunningScript()`.
- A widget-specific script was provided after main script failed as a widget. User confirmed shortcut setup, but did not explicitly report all widget sizes, tap routing, or refresh behavior passing. Apple integrations, all iOS versions, and notification delivery have not been exhaustively device-tested.
- Maintainer approved publishing to the public repository `wu0337/littledays` with the MIT license (2026 Zane Wu). No tagged release, video or screenshots have been published. No private chat contents or live user data in this package.

## Architecture

`LittleDays.js`: pure recurrence/date helpers at top; local FileManager database; native calendar/reminder adapters; `handle(action,v)` dispatches mutations and persists; optional short `sync` path; embedded HTML string contains styles, renderer, request queue, forms and gestures; initial state JSON escaped with `safeJSON`. `WebView.present(true)` and short Timer-driven `evaluateJavaScript` poll until closed. Keep initial view visible independent of native permissions and bridge readiness. Scriptable APIs are not available in Node or a standalone browser.

`LittleDays-Widget.js`: independent read-only ListWidget using local database, sorting by due then time, drawing bars via DrawContext, setting refreshAfterDate (request only). `MAIN_SCRIPT` is exact script name. Widget hardcodes a query-format URL in baseline; if it fails, use verified generated URL. For future release consider configurable tap URL without changing the working main script.

## Data contract (v1)

- `tasks`: id (stable task), occ (individual cycle ID), name, cat, mode (`once|fixed|completion|quota`), n (1–99 for repeats), unit (`day|week|month|year`), due (`YYYY-MM-DD` local), time (`HH:mm`), notes, anchor, index, start, last, demo.
- `cats`: id, name, color, icon. Default categories home/work/life/health; user can add more. At least one category stays. Removing category reassigns active tasks.
- `history`: id, taskId, occ, name, cat, done (ISO timestamp), due, next, source (`local|apple`), demo.
- `deleted`: occurrence tombstones for sync; `settings`: calendar/reminders switches, listId, owner; `lastSync`: ISO timestamp or null; top-level version=1.
- `data.previous.json` stores previous serialized data before write; manual export via ShareSheet. Current storage is not a transactional database and concurrent writers may conflict. No automatic import or cloud sync.
- Reminder notes contain `[LittleDays:<owner>:<occ>]`; only matching owner occurrences are managed. Completed occurrences read from due-date range; deleted occurrences remove matching pending records. Current local task edits authoritative. Existing system records are not automatically removed when disabling sync. Calendar events are read-only, fetched for visible month range.

## Historical regressions and fixes

| Symptom | Existing resolution / lesson |
| --- | --- |
| v1.0 black WebView with close/share | v1.0.1 pre-embeds initial JSON; uses short non-callback polling and native Timer with startup delay/retries; initializes screen independently of sync. Exact root cause not conclusively isolated. |
| Clear demo button apparently ineffective | v1.0.2 replaces native browser confirmation with custom modal; filter demo flag in tasks/history. |
| Completion had no feedback | v1.0.2 uses button, pending/success style, progress transition, brief retention and exit animation; avoid duplicate requests. |
| Swipe to delete | v1.0.2 adds gesture with horizontal/vertical distinction and confirmation. No full-swipe destructive commit. |
| Widget shows `Presenting a configured web view is not supported...` | Separate ListWidget companion; share JSON, never present main WebView as widget. |
| Run Script shortcut cancelled after long stay; Allow Long Running causes extra UI | Use ordinary Open URLs with generated URL, not Run Script or X-Callback to host the interactive view. Keep Run Script with `sync` for short background tasks. |
| Handwritten URL only opened Scriptable | Generate from inside main script: `Pasteboard.copyString(URLScheme.forRunningScript());` then remove temporary line. User confirmed this worked. |

## Acceptance checklist for next release

- Keep task data across closing/reopening and code updates; malformed file fails safely.
- Create/edit/complete once, fixed and completion tasks; test early/late, 31st, leap years, date-only behavior, day/week/month/year, time preservation, history, duplicate taps.
- Month calendar fixed preview and active completion occurrence; custom category add/edit/delete/reassignment; demo add/clear isolation.
- Swipe vertical/horizontal, cancel/delete, button feedback/error/animation and dark-mode readability; no black screen.
- iPhone: generated URL opens; long session and exit without shortcut cancellation; test widget preview and actual small/medium/large, tap launch and stale data.
- Test opt-in calendar permission and no writes; reminders list scope, no demos, exact completion recognition, no duplicate reminders, deletion/recreation semantics and disabling. Test system notifications explicitly; background sync not guaranteed. Test backup export and recovery plan.
- If automation enabled, test sync with UI closed; avoid concurrent writes until robust locking or transactional storage exists.

## Maintenance

Use git history and changelog for release decisions, keep this document updated as constraints change. Prefer small compatible changes over broad refactors. If future native app is requested, extract pure domain logic and adapters while preserving distribution and test coverage; do not prematurely migrate.

## Desktop preview

`preview/index.html` is a generated standalone browser preview. Rebuild with `node scripts/build-preview.cjs`; it extracts the pure helpers, demo/task actions and UI from the unchanged main script, embedding `preview/adapter.js`. Preview state uses localStorage `LittleDays.preview.v1` with a previous-state key. Apple integrations are blocked. Use a fixed local HTTP address for stable browser storage. Run `node tests/preview.cjs` alongside the existing smoke checks. No iOS runtime emulation or phone data sync.

## Approved v1.1 direction (2026-12-15)

The maintainer approved pixel styling including Chinese text/forms, compact rows/detail sheets, symmetric full swipes, brief stars and 8-second delete undo, superseding previous single-direction/reveal-only guidance. Current main v1.1.0 and widget v1.1 are desktop-verified candidates; phone acceptance is pending.

Edit ui/pixel.css and ui/interactions.js; run scripts/build-ui.cjs then scripts/build-preview.cjs. Fusion Pixel 12px proportional zh_hans release 2026.11.10 (OFL) is embedded offline. Settings compare regular/bolder rendering for the current session. System keyboard/date pickers and fallback glyphs remain platform UI.

Optional undoDeletes in schema 1 stores token/expiry/task snapshots. Restore preserves original task/occurrence IDs and anchors, removes occurrence tombstones, and falls back to a remaining category if the original category was removed. Expired tokens are rejected. Active undo prompts reappear after reload within the time window. The main script saves its generated launch URL to LittleDays/launch-url.txt; widget prioritizes it. System sync/widget routing require iPhone tests.

## Follow-up decisions

Maintainer chose regular/clear pixel typography; the comparison UI is removed. The full WOFF2 payload is already embedded in LittleDays.js as a data URL via @font-face. No iOS font installation or runtime download is needed for the WebView. Widget text still uses Scriptable system fonts; WebView font embedding does not automatically change ListWidget fonts.

History deletion removes only that completed occurrence, recording a durable deletion tombstone and optional deletedDue lookup date in schema 1. The next cycle remains unchanged. Both pending and completed owned reminders are cleaned in the dedicated list; dated lookups supplement allCompleted's limited range. Markers remain for retry; disabled sync defers all system operations until re-enabled. Independent calendar events stay read-only. tests/reminders.cjs validates scope, old records, no-active-task cleanup, next-cycle isolation and failed-delete retry using actual sync/actions with mocks, not device APIs.

## Native widget / polish follow-up

Default independent app scheme now embeds WidgetKit (small/medium/large) using an atomic minimal App Group snapshot with the app as sole writer. The user has installed the previous app successfully. Preserve their selected signing Team and main bundle ID on updates. Current Apple capability table marks App Groups available for free Apple Developer accounts; do not repeat outdated universal restrictions. Actual profile refresh may still be required.

Shared UI now includes bulk history clear, optional successful-action sound feedback, symmetric sun bitmap, SVG control icons and calendar pressed state. Native audio is original synthesized WAV played with ambient mode; browser/Scriptable uses a Web Audio fallback. Bulk history clear must mark non-demo occurrences for scoped system deletion without modifying current tasks/anchors.

## Scriptable distribution sync

Main v1.2.0 / widget v1.2 include the latest shared UI, bulk history clear and gesture-unlocked Web Audio completion/delete feedback. No sound downloads or new dependencies. Scriptable widget retains read-only ListWidget and system-font text; its symmetric sun and date validation were updated. It does not read the independent app's App Group or use that app's native font/audio APIs. Install by replacing the existing two scripts, preserving their names/data directory and launching main once for launch-url.txt. Six Node suites passed; physical Scriptable audio/gesture/widget acceptance is still pending.
