# Pitch

Pitch plays one note at a time. The learner identifies a white key from C4 through C5 in equal temperament, with A4 at 440 Hz. Each standard round covers all eight keys and repeats two. A review includes only questions missed in the preceding attempt and keeps the original question numbers. Its score is separate from the original round.

The read-only action `pitch.results` accepts an empty object. It reads up to five recent completed attempts from this copy through the Cove SQL SDK. The learner selects which attempts to attach in Cove. The saved card replays only that selection.

Each answer line runs from the learner's choice to the actual note. For example, C4 → D4 means the learner picked a note two semitones below the target. Equal notes indicate a correct answer. An attached result describes one attempt, not overall proficiency. No microphone recording, audio file or unselected history is included.
