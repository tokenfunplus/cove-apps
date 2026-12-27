# Smash League 2.1 combat

The arena advances in steps of 1/120 second. The shot guide, CPU search and live game all use the same simulation. Windows below count simulated time, so a hit pause does not consume them. Aiming previews use private copies of the destructible city, fighters, reactions and meters.

## Shots and reactions

Each side starts with 40 energy. Launching, scoring contacts and trading blows build energy up to 100. The defending side gets one reaction per shot. A reaction queued during aim starts when the attacker launches. Wait for a closer approach if the attacker needs to travel across the arena.

| Action | Timing | What to expect |
| --- | --- | --- |
| Guard | 0.38 s | Reflect the next hostile hit, throw back the attacker and gain 24 energy. |
| Evade | 0.32 s | Spend 20 energy to dash clear of fighters, terrain and projectiles. |
| Counter | 0.82 s | Store 68% of one hit, up to 48 charge. At 30% HP or below, block the entire hit and strike back immediately. |
| Charged launch | Next shot | Consume stored charge for speed, an extra pierce and damage on the first hit. |
| Team pass | Once per squad shot | Send the closest living teammate toward an enemy or along the chosen heading. |
| Awakening | 100 energy, once per shot | Gain shield, two pierces, a signature burst and stronger damage for 1.35 s. In squads, every other surviving teammate launches and fires a projectile. |

The active fighter can use a signature and two follow-ups. Each follow-up must begin within 0.95 seconds of the preceding input. A bank during the sequence, a perfectly timed boost, a streak of four or an awakening unlocks the hidden finisher. A perfect boost follows a bounce within 0.36 seconds. Awakening in the middle of the sequence preserves the current step.

## Fighter routes

| Fighter | How to use the follow-ups |
| --- | --- |
| Kumo | Catch the opponent at close range with Sun Claw, then throw them into a crater blast. |
| Nova | Set up the freeze, fire a fan of lances and shatter a chilled opponent. |
| Razor | Cut back across the arena with rear shots and finish with crossing blades. |
| Bunker | Roll into reach and spend up to 12 shield on a heavy press. |
| Volt | Mark a target, send a seeker and conduct another strike through nearby buildings. |
| Riptide | Close the gap, grab and hurl the opponent away while peeling off to the side. |
| Slime King | Recall surviving clones for size and armor, then release their energy as a blast. |
| Magnetron | Draw in a distant opponent and sling them across the city. |
| Blaze | Lay mines in a burning trail and detonate the surviving mines together. |
| Octoflux | Swap positions, hook the target, then freeze nearby enemies. The hidden route adds a second swap. |
| Bass | Pull an opponent into a series of pulses, then collapse the sound wave into one large hit. |
| Ronin | Reverse the opening volley and finish with a radial burst. |
| Caldera | Leave a fissure behind and surround the target with a staggered mine attack. |
| Overdrive | Mark the target with a crosshair and fire a second blast at their position. |
| The Dealer | Spread fast shots across the field and finish with explosive projectiles. |

Daily vaults and Neon Relay retain their puzzle rules. They exclude chains, powers, reactions, persistent terrain and awakenings. Relay uses Phase as its shared signature. Wreck Wave supports powers and offensive routes but has no opposing side.

## Power combinations

Tour, career and Wreck Wave accept up to three ranks per school. One rank in each listed school activates the effect for that match. A combination can trigger repeatedly even though its announcement appears once per shot.

| Combination | Schools | Effect |
| --- | --- | --- |
| Fireworks | Ember + Ruin | Demolished buildings explode immediately. |
| Storm hive | Arc + Echo + Void | Clones turn toward enemies and strike with lightning. |
| Mirror pack | Echo + Swarm | A signature releases two more clones. |
| Arc shield | Aegis + Arc | Absorbing damage with a shield shocks the attacker. |
| Gravity bomb | Void + Ruin | Collapsing buildings pull enemies inward. |
| Revenge | Fury + Aegis | Countering restores half the charge gained as HP. |
| Phoenix | Fury + Ember | Survive one knockout per match at 25% HP. |
| Orbit guard | Swarm + Void | Intercept the first two incoming projectiles that approach the defender each shot. |

## The changing city

A collapsed tower leaves rubble that banks a moving fighter. Rubble on the railway derails the express, setting fire to the track. Flames spread to a nearby destructible lot and burn each eligible fighter once per patch. Floods clear existing flames. Earthquakes open fissures that pull in fighters and launch them back toward the center. Magma strikes ignite the marked point. Up to 32 patches persist across shots and expire in simulation time.

A wall impact above 640 arena units per second can ring out an unprotected defender at 11% HP or less. Giant champions enter their second phase when they first survive a hit at half health or below. They grow, gain armor and mark the player's location for a blast 0.55 seconds later. Their next launch gains speed and an extra pierce. Each champion also changes their signature, from Bass's longer pulse sequence to Ronin's rear volley.

## Verification

Run `node --test tests/*.test.mjs` from the game directory with Node 24. The combat tests include all 15 ordinary, hidden and awakened routes, every champion phase change, power interactions, environmental events, reaction windows, CPU preview isolation and complete matches with maximum power ranks.
