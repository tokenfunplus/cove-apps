# Duskbell Keep 2.1.0

Choose the existing Duskbell Keep copy when updating in Cove. This keeps its preferences and high score. No model or network service is required to play. The scribe and optional spoken tavern conversations retain their existing Cove model requirements. The entire expedition uses the existing language selector for English, Japanese, Simplified Chinese, Spanish, Korean and Russian. Changing languages also updates the map, last watch report, companion memories and unresolved choices.

## March east

A standard expedition has 16 waves and eight possible routes. Choose a site after waves 3, 6 and 10. Its perk lasts until the next castle. After wave 15 the army moves to the Cinder Gate. Each route has its own opponents and closing scenes. A choice of three blessings follows every third wave until all fifteen have been taken. Choose a bell between watches and recruit or upgrade troops in the armory.

Nightmare adds flanking units, faster reinforcements and heavier attacks. Endless continues past wave 16, opening a new fork every four waves. Daily watch uses the UTC start date for the curse, encounters and drafts, and disables building effects. The same date can be retried.

## Controls

Aim at the battlefield, hold to draw and release in the green window. Gold marks are weak spots. Shoot the Herald's cloud or incoming enemy spells to turn the attack. On a keyboard use arrows to aim, A to cycle targets, Space to draw, F for frost, H for hurricane, T for thunderstorm and P to pause.

B rings a fully charged bell. Use 1 to brace infantry, 2 to hold or release cavalry, 3 to prioritize flying targets, 4 to shelter priests and 5 to withdraw or advance. All commands have touch controls.

Use the tavern for one company decision per camp. Trust and veterans last one expedition. Surviving three active watches earns a veteran star. Fallen field troops appear in the memorial. The field book records achievements, bestiary counts, visited castles, mode records and stronghold buildings in Cove's local preferences table. A new achievement or defeated boss grants one seal. Buildings cost three seals.

## Autosave and continuation

Each installed copy in Cove has one active expedition slot shared by all modes. In combat the game saves every second of simulation time, on pause and after major actions. It also saves when a wave ends and after each road, blessing, purchase, order, bell or tavern decision. Wait for the save indicator before closing. A force quit can lose changes since the last completed write.

Reopen the same copy to load the latest checkpoint. Battles return paused with enemies, projectiles, cooldowns, orders and units in place. Press Resume battle to play. The game discards held input, sound cues and transient effects. Camp restores pending choices without rerolling the draft. The daily watch keeps its original UTC seed. Victory, defeat or confirming End this march clears the checkpoint and keeps the field book and scores.

Cove saves the field book and checkpoint in one local SQLite transaction. A failed write exposes a retry control. An unreadable checkpoint is left alone until a new march begins. With no storage connection, the game remains playable for the current session. Version 2.0.0 did not save an active expedition. Existing preferences, scores and field books remain usable when updating in place.

## Checks

Run `node --test tests/duskbell*.test.mjs` from the cove-apps root. Validate the package directory and any local archive with `coveapp validate`. The stable release uses the same beta.20 validation target as 1.3.3.
