# Longway 2.3.1 verification

The Cove CLI validated 100 files. The package is 8,341,349 bytes compressed and 9,619,451 bytes unpacked. The standalone HTML preview is 12,511,487 bytes. These checks used temporary or in-memory data, an isolated browser and synthetic letters. They involved no real inference, player journeys, external recipients or production installation.

The 2.3.1 store build adds the Cove offline control stylesheet to the game and saved view. The volume indicator follows the music slider. Package identity, save schema, and permissions are unchanged from the 2.3.0 preview. The simulated host check below covers the 2.3.0 preview. The store build was also checked in an isolated browser, including the checkbox, volume slider, postcards and reunions.

## Pass 1 — writing and privacy

Separated journal entries, campfire turns and one-to-one mail. A local postcard can use the last three unsealed replies to its sender that predate its arrival. A manually requested Cove card omits reply text. No external model is substituted after failure. A scripted model exercised a valid local response, preservation across reload, a delayed response after cancellation, a later card, exclusion of the private reply from an external prompt and a second-seat greeting at camp. The greeting is absent from group history. Model previews require acceptance before they replace the authored story.

The Cove CLI host simulation tested startup, earlier journal workflows, model review and decline, generated text fallback, a shared walk, delivery, Unicode free replies, a token, reopen and forgetting the written reply independently. Simulated text is deliberately rejected for incoming postcards. A live model's voice, inference time and compliance with language or length instructions remain unverified.

## Pass 2 — persistence and continuity

Kept the original schema and positive journey identifier. Stored longer correspondence in separate rows to protect journal space. Writes use the journey revision as a guard for the entire transaction. In-memory SQLite tests cover a lost commit response, stale writer rollback, reload, erasure, retired cards, up to sixty cards alongside ninety full journal letters, and the encoded query and request limits. Long walks retain all forty original postcard views. The existing 1,400-camp test simulated 542 deliveries. All 123 original encounters and both branches remain available.

Replies belong to a single character. A new letter can be recalled on a later meeting. Leaving a fire with its sender immediately after writing counts as the same visit. Quiet and sealed mail skip reminders. Brief personal asides are separate from shared camp history. A card records the last line heard. Later reminders are spaced apart and do not continually replay on reload.

## Pass 3 — reading and small screens

Tested English, Japanese and Simplified Chinese, the envelope and journal paths, recovering a session draft, sending plain text with punctuation and markup, opening a letter from a greeting, and deleting a reply. Fixed the letterhead and counter inheriting the main HUD's positioning. Made the short landscape composer two columns and reduced the height on narrow screens. Inspected portrait widths of 320 and 390 pixels, landscape at 760 by 390 and desktop at 1,220 by 768. Extended the time to open a personal aside and stopped the mid-walk line from interrupting it. Verified the offline response to a reference to lemon cake.

Run the commands in README.md to repeat the checks. The browser model fixture supplies authored sample text solely for testing. The shipping app never treats simulated provider output as a real postcard.
