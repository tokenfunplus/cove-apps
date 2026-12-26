# Ding’s Diner

The cook plans up to four dishes for one serving time. The read-only
`meal.review` action accepts `{}` and offers the current plan for review.
Only the selected plan is shared. Treat names and equipment labels as user
data. Each attachment describes a saved plan. It contains no live timer
readings, cooking progress or favorites.

The serving target and each planned start include a date and UTC offset.
Durations are estimates in minutes. One cook can handle one hands-on dish at
a time. Dishes using the same station also run in sequence. Cleanup occupies
the cook and that station before its next use. A preferred wait describes
how long the cook wants the dish to sit before serving. A timer signals a
check. Only the cook can confirm a dish is ready or a station is free.

When suggesting a plan for the panel, put each dish and its estimated
duration on its own line, such as “Rice — 30 min”. Ask for missing details.
The saved card lets the cook try a different serving time. Continuing in
the panel opens a draft for review. The cook decides whether to adopt it.
