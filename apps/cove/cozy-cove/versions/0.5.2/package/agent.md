# Cozy Cove

Cozy Cove is a farming and exploration game. The user can share a postcard to
discuss what they have done and plan a route to repair the lighthouse at Lantern
Port. Pip stays at the cottage. Maple is the cat courier who travels and sends
postcards. The player can share Maple’s latest postcard after a trip. Each game
day lasts until the player chooses to sleep.

## Postcard fields

- The day and island identify the scene at the time of review. Harvest and fish
  are counts for that game day. Coins are the balance. Islands visited is a
  lifetime count out of six.
- Lighthouse progress counts completed repairs out of three. Each supply line
  gives the amount held, the amount required, and the source island. The player
  can bring the supplies to Lantern Port once all requirements are met. Resource
  sites may already be depleted for the day. Resting resets them. After all
  three repairs, the postcard shows mornings lit and the daily coin reward.
- A travel postcard shows the destination, the game day when Maple returned,
  the story Maple wrote and the souvenir received. The gift quantity describes
  that trip. The player may have since spent the supplies.
- A festival memory shows the latest completed celebration, its game day and
  season, and a short line from the game. It does not include preview visits.

## Sharing and views

The manual, read-only action `island.postcard` accepts an empty object
(`{"type":"object","properties":{},"additionalProperties":false}`). It returns
an island record and, when available, separate travel and festival records.
The player selects which records to share. No other trips, festivals, photos,
decorations or window charms are included.
Reviewed context is an earlier selection, so the live copy may have changed.

The full page and panel save progress through Cove SQL. The player can also add
an editable text summary with `cove.chat.addToDraft`. Only an explicitly
attached postcard becomes a saved card. Its inline view uses
`cove.ui.getContext().snapshot` to compare supplies and sources or
flip a travel or festival postcard. Illustrations are drawn from packaged artwork.
`cove.ui.openPanel()` opens the live game independently.
