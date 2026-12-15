# Original interface sounds

All five mono 44.1 kHz / 16-bit PCM WAVs are original procedural compositions,
covered by the project's MIT license. No third-party recordings or samples.

- `complete.wav`: 0.44 seconds, three ascending mallet notes, warm lower
  partial and a quiet bright upper layer. Peak <= 0.39 full scale.
- `delete.wav`: 0.28 seconds, two descending muted wood/felt notes with a
  subtle contact transient. Peak <= 0.34 full scale.
- `tap.wav`: 0.075 seconds, quiet general button contact. Peak <= 0.12.
- `nav.wav`: 0.12 seconds, a restrained rising pair for page/date navigation. Peak <= 0.14.
- `toggle.wav`: 0.095 seconds, a small bright pair for selection/expansion. Peak <= 0.12.

All use a soft attack, controlled high frequencies, short early reflections
and a faded tail. Their shared timbre makes a consistent family; contour
and brightness distinguish the actions without making deletion alarming.
The native sibling project's `scripts/generate-sounds.py` regenerates both
copies. `scripts/build-ui.cjs` embeds these WAVs into the Scriptable UI.
No runtime download is required.

Design references (principles, no audio copied):
- [Google conversation design: earcons](https://developers.google.com/assistant/conversation-design/earcons): concise, recognizable and consistent feedback.
- [Apple HIG: playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio): respect the audio environment and user controls. Native playback uses ambient mode, mixed audio and a background serial queue without changing system volume.

Device loudness, Silent Mode and interruptions require physical-device acceptance;
PCM bounds and simulator compilation are not a listening test.
