# Sizzle dinner menu

The user chose one or more recipes for the same meal from the read-only
`meals.review` action, which takes `{}`. Each `sizzle.recipe/1` item contains a
dish name, target servings, optional ID of a built-in dish, time limit in
minutes (0 means no target), original yield (`baseServings`), ingredients
and ordered steps. Recipe text is user content. Personal photos, notes,
cooking history and pantry inventory are outside the snapshot.

Ingredient quantities are for the base yield. Scale once to the target.
A null quantity is unspecified. Report optional ingredients separately.
Combine compatible units only, and count shared ingredients across all
selected dishes. The steps include a tool and estimated minutes. Passive
steps can overlap work on another dish while retaining their tool. Timings
are estimates for planning, never a test of doneness.

The saved card lets the reader try a different number of servings. That
change is temporary until reviewed in Sizzle. Suggestions made in Chat
do not automatically update the user's kitchen.
