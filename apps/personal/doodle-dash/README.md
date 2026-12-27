# Doodle Dash 2

Import the [package folder](versions/2.0.0/package/) or packed app in **Mini Apps** on a Mac running Cove beta.29 or later. For a v1 installation, choose **Update** on the existing copy. Its original migration is unchanged. The new migration adds daily scores, language preferences and the current match comic. Open the updated copy on the Mac once before pairing.

The top language control switches between English, Simplified Chinese and Japanese. Mac and paired views can choose different languages. The interface follows the browser language until changed. The built-in deck accepts all three answer languages, including Japanese kana. Custom and generated terms stay in their supplied language.

## Play

- **Guess** has 40 original drawings. Five rounds progress through full color, black ink, an upside-down picture, a movable spotlight and a 15-second finale. The first countdown waits for typing or a hint. Later rounds begin on entry. Hint one gives a clue. Hint two reveals letters and removes the visual effect. A correct guess earns 50 points plus two per second left and ten per previous consecutive win, up to five. Each hint costs 25 points, with a minimum award of ten.
- **Daily** uses the Mac calendar date when connected. Both screens receive the same three questions, time limits and hint rules. Solve two to earn a sticker. The strip shows seven dates. Retrying keeps the best score and highest number solved independently.
- **Draw** supports pressure, adjustable width, mirror ink and four brushes. Tap the brush for its settings and the corners for the full board. Tap with two fingers to undo. Press and hold a color on the canvas to sample it. The board adapts to phones and portrait, landscape and split-screen tablets.
- **Pass & guess** hides the prompt while you hand over the screen. The artist report uses the drawing, guesses and actual brush statistics for a playful verdict. With a local vision model, **Let Cove guess** sends the reviewed drawing and earlier misses without the answer. After a hit or three distinct guesses the report opens automatically.
- **Finish sketch** offers three built-in decorations. With local text generation **Ask Cove** supplies the subject, bounds and sampled coordinates to a local model. The app accepts only bounded vector strokes and supported effects. Compare both previews, add the new lines and undo the addition as one action.
- **Pick a word** accepts your own word or a six-card local AI deck with hints. Pick an individual suggestion or activate the full deck for Draw and new Duo invitations. Movie prompts use generic props. Custom prompts and local model results may require an exact answer in the chosen language.
- **Sketchbook** keeps the last 12 explicit saves. Replay them or hand the shuffled deck to a friend. Saving a thirteenth drawing replaces the oldest. Only the regular solo deck changes the solo high score.
- **Results** replays each round as a comic. Pause, skip to the score or tap a thumbnail to revisit a round. Reduced motion disables automatic page turns.

## Pair a tablet or phone

Follow [Phone access](https://github.com/tokenfunplus/cove/blob/main/docs/phone-access.md). Keep both devices on Wi-Fi, select **Pair a Phone…** in Cove on the Mac and show the QR code. Scan it on the tablet or phone and tap **Connect**. Compare all six digits. When they match, select this installed copy, allow **Add photos and edit records** and choose **Allow Once**. Keep the Mac awake and the pairing window open. The window can be minimized.

Open **Duo** on both devices. Choose a starting role on one, then join on the other. The first stroke starts the 60-second clock. The artist sees recent guesses. Swap roles after each reveal for six rounds. Leaving the tab keeps the match running. **End game** closes it on both screens.

## Local data and optional grants

The installed copy stores its best score, Sketchbook, preferences, daily records and one shared board in Cove SQLite. The shared board includes prompts, the latest three guesses, active strokes and completed pages until a new match or reset. Both players share this database. Hiding an answer is a game convention for trusted partners. Local practice stays in memory unless saved. Read-only views can play locally. A reconnect reloads the shared board and may lose unsent strokes.

- Vision requires **Recognize photos** and a compatible local model. Theme generation and AI completion require **Generate text on this Mac** and a local chat model.
- Narration starts off. Choose a managed speech model and enable the host under the sound control. Paired devices also need voice access and **Enable voice** in the trusted toolbar. Where supported, the mascot follows the playback level. Stop or revoke narration in the sound menu.
- File access enables PNG and time-lapse export. Video format depends on browser recording support. For video on a paired device select **Local HTTPS** during pairing. Standard pairing supports PNG.
- **Chat** previews a chosen sketch and optional score before adding a compact SVG to an editable draft. Brush texture can differ in the simplified drawing. Where supported, **Review artwork** opens Cove's App reference review with a local preview. No message is submitted by the game. The read-only action otherwise offers recent explicit Sketchbook saves.

No cloud model or deletion grant is required. The game ships its own drawings, effects and icons. Fredoka and Kalam are bundled under their [Fredoka](versions/2.0.0/package/fredoka-license.txt) and [Kalam](versions/2.0.0/package/kalam.txt) font licenses.

## Local checks

Use Node 24 and the Cove beta.29 CLI. Run the following from the repository root.

```sh
node --test apps/personal/doodle-dash/tests/*.test.mjs
coveapp validate apps/personal/doodle-dash/versions/2.0.0/package
COVE_DATA_DIR="$(mktemp -d)" coveapp dev apps/personal/doodle-dash/versions/2.0.0/package
```

In the developer preview, play a solo round, replay the comic, save a drawing and reload. Verify the score and sketch persist. In an installed copy, check paired editing and the optional local model features. For an upgrade from a personal 1.0.0 copy, verify the first migration and the original word identifiers still match.
