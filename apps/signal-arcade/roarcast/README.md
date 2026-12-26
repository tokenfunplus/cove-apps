# Roarcast

Roarcast is a four-language monster card game. In Arcade, three monsters fight for one live camera. The monster on air hits both rivals and earns a star, but both can hit back. Collect 12 stars, survive the last knockout or lead after eight rounds. Use **Back up & update** on the existing installed copy to keep your settings and model roles.

## Card packs in 1.4

From **Card packs**, tap one of 16 cards to see and hear its move. Equip a pack in Arcade or when starting a Doom Tour. Each monster gets a different pack. The first hand includes one Hit and one Show from that pack. An active bonus lights up the arena. Reduced motion keeps a visible cue.

| Pack | Bonus condition |
| --- | --- |
| Storm Circuit | Close a Hit and Show combo in either order. |
| Deep Freeze | Play on the first beat. |
| Starfall | Start the beat off camera. |
| Last Blaze | Start the beat with six HP or less. |

Check the preview again after the opening beat. A camera steal or a heal can change the bonus. For example, Phoenix heals four HP when Last Blaze is active. Healing above six can cost you the bonus on the next card. A saved Doom Tour retains its original pack even when you change the Arcade setup.

## League

Choose one of five fighters and evolve their deck in Arcade. Call your shot before scouting to earn cover stamps. In Doom Tour, pick a route, claim upgrades and take on Caldera. In Rewind, solve one-round challenges or revisit a close loss. The Daily puzzle uses the local calendar. Practice leaves the match record intact.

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

Run `node --test tests/roarcast-*.test.mjs` from the repository root to check the engine, elemental bonuses, routes, puzzles, role prompts, commentary and audio processing.
