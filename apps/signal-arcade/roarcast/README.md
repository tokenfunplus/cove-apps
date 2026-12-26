# Roarcast

In this four-language card game, Riptide, King Kelvin and Octoflux compete for one live camera. Play two cards in order. Whoever holds the camera hits both rivals and earns a star, but both rivals can hit back. Get 12 stars, survive the last knockout or lead after eight rounds.

## Try a round

- Tap a built-in rival to scout its opener. Mix a Hit with a Show to boost your closer. Drag an attack into the first slot to see targets before blocks.
- Hold Fight and release in the blue zone to reveal both rival closer types. Spend your Wild Cut once to change the second card. Tap an alternative to compare the two options before committing.
- Try Double K.O. in the game menu for a fixed three-round challenge. The replay button restages the last beat without changing the result.

## Optional Cove models

The built-in opponents need no model or account. For single-model on-device play, grant AI generation and choose **Cove on-device model** in the game menu.

For separate roles, add `lion` and `octo` under **Model roles** in the installed copy's settings. Both roles can use the same local language model. The optional `announcer` can write reactions and use its own compatible speech profile. Select **Cove · 2–3 roles** in the game menu, check the seats and choose the third role under **Commentary writer**. Set each role to an on-device target and leave external models disabled for local play.

Each living opponent receives four legal options for its own hand and the public scores. The announcer receives the revealed play. Cloud roles require Cove approval. An invalid or late response gives that seat to the built-in opponent for the round. Match history identifies these substitutions. Cancel a pending turn to keep your cards.

## Commentary

Choose English, Simplified Chinese, Japanese or Korean in the arena. The speaker opens the studio and stops an active reading. Choose **Ringside** for extra calls during play or **Highlights** for the main reveals. **Captions only** turns off commentary audio. The Mandarin arena mix includes locally rendered MeloTTS clips. Live speech uses Cove permissions and available local voices. Voice grit is available on recorded lines and on compatible hosts. Game settings and review panels never require speech.

Run `node --test tests/roarcast-*.test.mjs` from the repository root to check the engine, role prompts, commentary and audio processing.
