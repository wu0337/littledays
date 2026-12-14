# Changelog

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
