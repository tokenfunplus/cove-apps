# Roarcast · Smash League

Turn a whole city into a pinball table. On each turn, launch a fighter, change direction once, and time a special to knock out the opposition. Destroy fuel trucks for chain blasts, smash diners to recover HP and watch for hazard warnings before the second shot. After 30 shots the team with the greatest share of health remaining wins.

## Reading the arena

The pale section of the health bar shows damage just taken. Repeated hits within 240 ms on the same fighter share one damage number. Shields and healing have separate counters. A shrinking strip under J shows the follow-up window, and the strip under O shows awakening energy. A move cut-in appears on the opposite side of the court from the attacker.

The hazard warning shows what is coming. Watch the rails for a train, the right edge for the wave, the fractures for earthquake centers and the marked impact zone for an eruption. Burning pavement stays visible until the fire goes out. Reduced motion keeps these cues while suppressing embers, airborne debris and fast trails.

## Getting started

Drag **back** anywhere on the court, then release. A short tap sets your aim instead. Drag the yellow power bar for a finer adjustment. Tap Fire to shoot, tap the court again in flight to boost toward that point, or choose Brake to stop and gain a shield. Try Riptide's homing move to catch a rival after a ricochet. Try Slime King's clones for demolition. Tap the mode title or the map to browse the events.

| Action | Keyboard | Standard gamepad |
| --- | --- | --- |
| Choose a fighter or event | Left / Right or Up / Down | Stick or D-pad |
| Switch player or squad slot | X | X |
| Next arena | J | D-pad in the arena menu |
| Career | C | Right bumper on the roster |
| Moves and comic album | L and B | Right and left triggers on the roster |
| Start, skip intro or confirm | Enter or Space | A |
| Aim and power | Left / Right and Up / Down, hold left Shift for fine aim | Left stick direction and distance or D-pad |
| Fire or boost | H or Space, hold a direction to redirect | A, use stick to steer |
| Special and follow-ups | J, J, J | X, X, X |
| Awakening or fallback special | O | Y in flight |
| Squad assist | T | Left bumper |
| Parry, dodge or store against CPU | H, K or J | A, B or X |
| Couch defender | U, I or P | On-screen buttons |
| Brake | K | B |
| Pause or back | Esc or G | Start |
| Language | Q | Y outside combat |

On the roster, press H for help, Z for a palette, K to cycle CPU difficulty and R for records. M toggles music. F requests fullscreen where supported. Choose reduced motion in Options to disable camera kicks and hit stops. The installed edition offers optional host speech when available. Press V to silence the current call.

**Perfect boosts.** Watch the white ring around a fighter flash yellow after a fast bank against a wall or a bumper. Press Boost during the 0.36-second window to speed up, pierce one more building and score 500 bonus points. The green meter above the button shows the time left. This works in every mode.

## Career

Press C on the roster. You can keep a World Tour checkpoint and a club at the same time. Start with 36 coins, sign another captain for 25 or spend 14 on the first gym lesson. Use 1 through 5 to open Fight, Gym, Gear, Contracts and Evolutions. Gear occupies one slot. Training benefits the whole team.

Win six matches in each of three leagues. Each title adds a champion to your roster. An optional grudge match pays coins without advancing the season. A rival remembers victories and adjusts their opening shield. Each interview offers a choice between extra energy, a tougher opponent for a larger prize or recovery and coins. At 30 fans, sponsors pay for winning with a featured move. Their bonuses rise at 100 and 200 fans.

Career drafts last one season. Combine schools to discover eight fusions. Cursed upgrades reduce maximum health until you rest or start a new season. After the eighteenth win, the next season retains recruits, gear, training, fans and rival memories.

Press L on the roster to see a fighter’s move chain. In flight, press J again within 0.95 seconds for each follow-up. A perfect boost, a four-hit chain or awakening unlocks an alternate finisher. During the opponent's turn, react once when the white ring turns yellow. See the [combat guide](combat.md) for move effects, defenses, terrain and boss phases.

## Modes

- **World Tour** visits 16 arenas with eight boss fights. Between cities take one of three cards or redraw once. Each of the 20 powers has three ranks. Check Your powers while paused. Collect up to three stamps per stage and finish Crown Circuit to claim a cup.
- **Couch Clash** is a two-player match with alternating turns on one device.
- **3 vs 3** rotates the surviving fighters in your squad against the CPU.
- **Boss Hunt** lets you pick any of the eight bosses and collect their crowns.
- **Daily Break** challenges you to break three vaults in three shots. The layout changes at midnight UTC.
- **Wreck Wave** carries your powers and remaining shots to the next city. Ammunition rewards diminish as waves advance.
- **Neon Relay** sets a target number of shots on each of 16 courses. Press N on the roster or select the event. All courses are open from the beginning.

### Neon Relay

1. Steer through each numbered ring in order. Follow the yellow ring. Passing through it slows time and refills Boost.
2. Tap Boost, press H or press the A button without a direction to aim at the next ring. Tap the court for a manual redirect, or hold a direction while boosting to aim freely.
3. In this event all monsters share **Phase**. Use J or gamepad X to slip through buildings, bumpers and portals for 0.62 seconds. Each launch gives you one use.
4. Aim for three stars by meeting or beating par. One extra shot earns two stars and two extra shots earn one. Press R or tap the circular arrow to retry.

Collect 3, 12, 24 and 48 stars for the Solar, Polar, Inferno and Supernova color trails. Equip them on the results screen or use Z or the color selector on the roster. You can use each unlocked color in every event.

On the results screen, choose Comic for a three-panel rendering of the highest-rated shot or Replay to watch it in slow motion. Both are generated from physics snapshots in memory. No video files or network access are needed.

## Saves and builds

Cove 0.1.0-beta.30 or later stores the tour checkpoint, pending draft, relay bests, colors, records and preferences in instance SQL. The standalone HTML uses browser local storage where available. Resume starts a stage from its opening shot. Replays and individual turns are temporary. Speech is optional. Both editions include local music and effects, the display font license, and artwork from the Roarcast series.

From this folder, with Node 24 and the matching Cove CLI on your PATH, use fresh output paths.

```sh
node --test tests/*.test.mjs
node build.mjs /tmp/Smash-League.html
coveapp validate versions/2.1.0/package
coveapp pack versions/2.1.0/package /tmp/Smash-League.coveapp
coveapp validate /tmp/Smash-League.coveapp
```

## Portable launch options

The portable build accepts an optional language and featured event, e.g. `#lang=en&event=1`. Supported language tags are `en`, `zh-CN` and `ja`. An ordinary launch keeps the saved preference. These shortcuts are ignored in Cove. Use `#pro=1` to open Career or `#comic=1` to open the comic album. Existing 1.0.0 and 1.1.0 saves remain compatible.

## The Pier Nine album

Open Comics from the title screen. Select a locked panel to see its goal. The six-page story tracks boss defeats, trophies, chef achievements, nights and rescues. A defeated challenger can visit the diner. A perfect Flavor Lab dish grants three extra parts in non-daily Dead Signal runs. Rescuing a survivor recruits Riptide in Smash League Career and adds eight shield at the start of each match.

The portable arcade shares these milestones in the same browser storage. In isolated installations, use Link Saves and enter the six digits displayed by the other game. Repeat with the new combined code in the remaining game. The code contains only the five milestones. Individual game progress and settings remain separate. Use the arrows to turn pages, Tab to switch sections and Escape to close.
