# AGENTS.md — Little Days

## Start here
- Read `PROJECT_CONTEXT.md`, `README.md`, `CHANGELOG.md` and the relevant source before editing. `ROADMAP.md` is optional future work, not approved requirements.
- This is a working iPhone Scriptable project, not a React/Node app. Preserve the paste-and-run single-file distribution and Chinese UI unless the maintainer requests otherwise.
- Main: `LittleDays.js` (v1.14.1). Widget: `LittleDays-Widget.js` (v1.6.1). Run all checks before proposing a release. Node is for development only, not needed on iPhone.

## Non-negotiable behavior
- Keep both fixed-anchor and completion-based recurrence, day/week/month/year calendar arithmetic, and one-off tasks. Fixed recurrence skips missed slots and retains its anchor. Completion recurrence uses actual local completion date. Never implement a month as 30 days or year as 365 days.
- Keep date and reminder time distinct; progress is elapsed calendar days clamped to 0–1. Fixed future instances in the calendar are previews, not independent tasks. Preserve user data, occurrence IDs and histories.
- UI: warm cream, natural muted colors, original pixel motifs, maintainer-approved Chinese pixel text with readable fallback, continuous bars. Lightweight micro-interactions; no XP, currency, punishment or pet economy by default.

## Approved interaction update (2026-12-15)
- Maintainer approved full pixel styling including text/forms, progressive disclosure, symmetric full swipes, brief stars and 5-second delete undo (latest three only). This supersedes earlier no-full-swipe guidance.
- Edit `ui/pixel.css` / `ui/interactions.js` / `ui/scene.js`, run `node scripts/build-ui.cjs` then `node scripts/build-preview.cjs`. Preserve single-file offline distribution and font OFL notices.
- Run `node tests/smoke.cjs`, `node tests/preview.cjs` and `node tests/interactions.cjs`. Browser verification does not replace iPhone acceptance.
- Maintain button pressed/success/error states, async duplicate-action protection, delayed successful completion animation, and horizontal swipe that does not obstruct vertical scrolling. Use custom confirmation UI instead of browser confirm().
- Preserve local database path `LittleDays/data.json`, schema version 1, existing backup behavior and migration compatibility. Never overwrite an unreadable database or silently reset it. Widget stays read-only. Avoid simultaneous writers; investigate atomic writes/concurrency explicitly before promising safety.
- System integrations are opt-in; never touch unrelated Apple reminders or calendar events. Calendar is read-only. Only sync non-demo records tagged with matching owner + occurrence IDs in dedicated list. Do not infer completion from missing records. Do not claim real-time background sync or guaranteed notifications.
- Keep WebView rendering independent of bridge readiness. Existing successful approach: initial JSON safely embedded, short non-callback evaluateJavaScript polling using native Timer after presentation. Do not reintroduce blocking callback or browser confirm without device evidence.
- Interactive launch: generated `URLScheme.forRunningScript()` + ordinary Open URLs. Keep headless `args.shortcutParameter === 'sync'` behavior. Never use widget to present WebView.

## Working agreement
- First establish baseline and inspect current implementation. Make focused changes; do not rewrite/port without explicit request. Add tests for recurrence and data operations. Report actual tests versus unverified iOS behavior; ask maintainer to run device acceptance tests when needed.
- Document relevant changes in README/CHANGELOG and keep instructions/context current when decisions change. Do not introduce external services, dependencies, credentials, telemetry, third-party copyrighted game assets, or license changes without approval.
- Before public push, inspect staged diff for personal data, database/backups, keys, private URLs and screenshots; confirm license and repository visibility with maintainer. Never publish personal chat history. Do not claim a release, GitHub push or device test happened unless it did.
- Follow-up: clear pixel typography is final; no weight comparison controls. History deletion must preserve the next cycle and clean only matching owned reminder occurrences. Run node tests/reminders.cjs after changing system sync; its mocks do not verify iOS.

- Shared raster icons, custom pickers and task forms live in ui/icons.js, ui/pickers.js and ui/task-form.js; refresh all via build-ui. Run tests/render.cjs and tests/list-recovery.cjs for their relevant changes. Recover stale reminder IDs only from matching owner markers; never adopt by title alone. Explicit confirmed repair may create a replacement when none can be recovered.
- Scriptable widget completion links must validate owner + task + occurrence in the main writer. Keep the companion read-only and small-widget single-target limitation explicit. Run tests/scriptable-widget-actions.cjs after changing launch routes or stale-page persistence checks; do not claim FileManager provides a transaction lock.
- Layered scene sources are in assets/scene; build-ui embeds them. Keep cached image URLs, shared sprite symbols, in-place clock updates, and a complete static layout when animations are off. Global animation preference and system Reduce Motion must also suppress UI effects, and hidden pages must stop the scene clock. Run scene.cjs and preview.cjs after relevant changes.

- v1.7: astronomy/environment modules precede scene. Maintain offline local astronomy, Shanghai fallback, explicit one-shot location, opt-in coarse Open-Meteo weather and its CC BY attribution/non-commercial API terms. Other Apple reminders are read-only, independently enabled by showReminders; do not route them into task mutations. Run tests/environment.cjs and tests/apple-display.cjs after changes.

- v1.8: fixed 64px icons and system/light/dark material palettes. Developer overrides are session-only illustration state: never replace global Date or use simulated time for tasks, logs, Apple sync or real weather caching. Cloud placement must stay stable and be driven by optional real cloud_cover. Run tests/appearance.cjs; preserve static layout and system Reduce Motion. Native shell/widget appearance is carried by the canonical theme preference, not scene time.

- v1.8.1: use the four approved fixed cloud drawings; procedural silhouettes are deferred by maintainer. Do not restore the rectangular overcast band. Dark UI uses night blues. Completed is a virtual Categories entry, absent from bottom tabs; preserve history data, delete guards and Apple sync semantics.

- v1.8.2: cloud silhouettes use readable fixed masters in assets/scene/cloud-shapes.json, compiled to half-scene-unit pixels by scripts/lib/cloud-pixels.cjs during build-ui. Preserve the small edge grid and existing on-screen size; no runtime rasterization or procedural silhouettes.

- v1.9: quota mode uses selected-start fixed anchors and optional quotaTarget/quotaDone; reset at next period, retain full task, rotate occurrence on each check-in. Do not derive counters from history. Run quota.cjs/reminders.cjs and regenerate native domain after changes. Cloud masters use fixed curves sampled only during build at .25 units; retain tiny edge pixels.

- v1.10: actual shared task row functions live in ui/interactions.js; build-ui replaces the embedded block. Quota dots must be rendered there and partial completion must preserve the row. Full quota canonical records remain, but list/widget rows hide until reset. Run task-form.cjs/task-row.cjs/render.cjs after changes. Cloud masters are now explicit integer-grid pixel artwork, no rounding; foreground-v3 uses real alpha, never restore the rough house mask.

- v1.11: ui/calendar.js owns the fixed six-row month / selected-week agenda; ui/settings.js owns disclosed explanations. Rebuild both modules. Undo latest-three eviction must preserve tombstones; run undo-stack.cjs/interactions.cjs. Foreground-v4 and window-panes.json are paired; derive light scale from source dimensions and the shared scenePlate, never estimated world-space rectangles.

- v1.12: preserve calendar date nodes during opening/closing; animate viewport height/row translation and outer frame together. Task/event scrolling stays inside the agenda. Run calendar-motion.cjs. Keep aspect-matched sceneViewport and meet rendering; do not restore right-anchored slice. Foreground-v5/window-panes.json are paired, and countryside translation must include all attached effects.

- v1.13: approved full UX restructuring supersedes old duplicated Today/All and category bottom tab. Read PRODUCT.md / DESIGN.md. ui/workspace.js owns renderer/page roles; ui/workspace.css is appended by build-ui. Today is actionable, Library searchable, Calendar has upcoming preview, Categories/Completed live under Library. Task/category composers share dirty-draft protection and native/visualViewport keyboard sizing; run composer-flow.cjs, task-form.cjs, render.cjs and calendar-motion.cjs. Do not claim keyboard or visual acceptance from mock tests. Scene debug preview is explicit; pause scene clock on ordinary non-Today pages.

- v1.14: CATEGORY_ICONS in shared helpers and categoryIconNames in icons.js must agree (32). Date/time wheels use 44px rows with scroll snap and any minute; run picker-wheel.cjs/ui-controls.cjs. Successful creation uses beforeRender to fold/close only after persistence, then afterRender to deliver. Target .mailbox-slot, never .mailbox-art (its clipped image has full-scene bounds). Mailbox uses real actionable work, independent of scene simulation; simulated time only affects meal smoke (11–14 / 17–20). demoRevision=2 guards one-time upgrade of unchanged built-in examples; preserve customizations/history and never resurrect deleted examples. Run demo-update.cjs/preview.cjs/scene.cjs; new static states must work with animations off.

- v1.14.1: beginMailboxReceipt invalidates stale callbacks. After the letter disappears, mailboxSaved waits ingress, then the actual door CSS transition (timer fallback), then impact/recovery. Keep CSS close/impact durations aligned with mailboxTiming; run mailbox-timing.cjs. Meal smoke is a periodic 32px ribbon moving upward through a fixed mask; do not restore oscillating whole-plume motion.

- Scriptable installer: scripts/build-installer.cjs pins LittleDays-Installer.js to one committed revision of the main/widget pair and refuses uncommitted source changes. After committing new main code, regenerate and commit installer. Keep download length/version/tail plus parse validation before writes, script backup/rollback and task-data isolation; run tests/installer.cjs. Do not claim an EOF is fixed on-device solely from host parser tests.

- Installer v1.1: local documentsDirectory() is not necessarily the active script library (non-iCloud scripts may live in App Group). Install beside the running installer via module.filename; do not choose storage by orphaned same-name files. Preserve library-unavailable rejection and direct run action. tests/installer.cjs must model documents and actual script directories separately.

- Installer v1.2 installs main + widget as a pair. Validate BOTH before writing either, back up both first, restore overwritten scripts/remove newly created partials on failure, and report rollback failures. Bind MAIN_SCRIPT using JSON.stringify plus a function replacement (names may contain $). Preserve separate names, real script-library path and task isolation; run installer.cjs and scriptable-widget-actions.cjs. Home Screen placement is manual.
