# UX restructuring — 2026-12-17

## Findings and decisions

1. Today and All used one renderer and repeated future items. Split the actionable queue from the searchable, categorized task library.
2. Every route repeated the countryside header and daily summary. Keep the full scene on Today and use compact headers elsewhere, giving Calendar and Library working space.
3. Calendar hid all useful information until a date was selected. Add a real upcoming agenda and meaningful scheduling counts; keep the retained-row date interaction.
4. Category administration occupied a top-level destination. Put Categories and Completed under Tasks, with visible library entry points.
5. A high-anchored long form left little room above the keyboard. Use a large self-contained editor with persistent Cancel/Save, a scrollable form body and collapsed optional details.
6. Generic small explanatory labels and repeated borders reduced scanability. Use a shared type/spacing hierarchy, grouped settings, visible keyboard focus and calmer row separators.

## Acceptance paths
Today excludes future one-off tasks; Library finds them by search/category; Calendar previews actual upcoming dates without a first tap. Task creation works with a visible software keyboard, long names, repeated schedules and inline category creation. Cancel protects a modified draft. Complete/delete/undo and full quota hiding retain existing persistence and reminder semantics. Both themes, static motion and narrow layouts remain usable.

## Verification boundary
Automated renderer/domain checks verify scope and state rules. Simulator interaction checks are required for keyboard geometry, focus retention, scrolling and date motion; script output alone is not visual acceptance.

## Implemented validation
All shared Node suites pass, including composer viewport/draft checks, real renderer scope, Chinese-search handlers, retained calendar motion, inline category preservation, quota same-row check-ins, persistence and reminder ownership regressions. The native bridge suite passes and native 0.13.0 build 15 compiles, installs and launches on the existing iPhone 17 Pro iOS Simulator. Existing pixel art, offline font and domain schema are retained.

The current session has no desktop interaction tool. No new screenshot, real software-keyboard geometry, VoiceOver, touch gesture or two-theme visual acceptance is claimed. The localhost preview is for manual review and has its own data, separate from the native app and Scriptable.

A heuristic design scan reports bounded layout transitions, a legacy side-tab rule and the intentionally retained single pixel font. This is not a clean scan or proof of usability. The selected-week height transition is an explicit existing requirement; the current navigation overrides the older side-strip presentation.
