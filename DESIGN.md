# Little Days interaction system

## Identity
Retain approved offline pixel art, clear Chinese pixel type, warm cream light theme and night-blue dark theme. Product hierarchy comes from space, meaningful grouping and familiar controls, not more decorative cards.

## Information architecture
Four stable destinations: Today, Calendar, Tasks, Settings. Categories and Completed are task-library subpages. Banner belongs to Today; other pages use compact navigation headers. A page must answer a distinct question and retain its own scope.

## Hierarchy
One primary add action in each actionable page header. Today contains only actionable work, with overdue/date/period groupings. Library exposes search and category/repeat filters. Calendar adds upcoming entries so people need not tap random dates to find information. User-facing copy describes outcomes, not storage/implementation details.

## Editing
A self-contained composer fills the viewport above the keyboard, anchored at the safe top. Header Cancel/Save stay visible, content scrolls independently. Name is the only required first-view decision. Category and scheduling are compact; repetition and notes reveal detail on demand. Preserve unsaved drafts when creating categories. Ask before abandoning a changed task.

## Measurements and states
Spacing follows 4/8/12/16/24; controls have 44px touch targets. Body 16–18px, task names 18px, headings 22–26px, secondary labels 14px. Use semantic paper/card/ink/muted/green/edge/line tokens in both themes, with accessible text contrast. Include keyboard focus, pressed scale, disabled, busy, error and success states.

## Motion and safety
Motion explains a change: swipe reveal, one quota dot lighting, calendar row movement, save feedback. Keep existing reduced-motion/global controls. Current fixed recurrence previews remain read-only. Deletion undo is latest three / five seconds; system reminder ownership and durable write guards remain authoritative.

## Basis
- Apple HIG tabs separate top-level destinations: https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Apple HIG text fields/keyboard and clear entry flows: https://developer.apple.com/design/human-interface-guidelines/text-fields
- NN/g recognition rather than recall: https://www.nngroup.com/articles/recognition-and-recall/
