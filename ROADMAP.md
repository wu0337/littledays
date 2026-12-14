# Roadmap

Directions for discussion, not promised features or deadlines.

## Before public release
- Confirm initial release version; MIT license and public repository `wu0337/littledays` are approved.
- Check user-facing installation steps against a fresh device; verify widget tap URL, all widget sizes, system permissions and notifications. Use real device captures with dummy tasks only for screenshots and tutorial.
- Inspect sync/backup edge cases; document known limitations and add regression tests.

## Near term
- Make backup restoration simpler and safer; validate atomic writes and concurrency with shortcuts.
- Improve notification/sync reliability within Scriptable limitations and expose sync status.
- Add easier launch-URL setup in settings and optionally configurable widget launch URL. Keep current proven method documented.
- Review accessibility, dynamic sizing, task information density, and completion feedback.

## Later, subject to user feedback
- Optional original pixel character micro-animation upon successful completion (no XP or currency).
- Widgets for individual task, category, upcoming items and long cycle progress.
- Evaluate iCloud or other explicit synchronization only with migration and conflict-handling plan.
- Consider Capacitor/native app if independent launch, deeper system integration or distribution becomes necessary. Preserve existing domain behavior and data migration. No commitment to a paid app or backend.
