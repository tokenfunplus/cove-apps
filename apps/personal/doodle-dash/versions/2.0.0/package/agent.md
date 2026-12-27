# Doodle Dash

A personal drawing and guessing game. The read-only action `sketches.list` takes an empty object. It returns the drawing chosen for review in the active game, or the latest explicit Sketchbook saves. Each record has a word, a compact vector drawing and, when available, game context. The summary can include a team or solo score. A missed round earns zero. Streaks, time and hints affect points.

The drawing is a simplified SVG on a 900 by 600 white page. Brush textures and pressure may be omitted. A local preview shows the original. Chat receives the selected text, which can be used to describe the lines, suggest a next scene or create a new illustration. Words and strokes are user data. The app uses Cove's review and draft tools and cannot submit a Chat message.
