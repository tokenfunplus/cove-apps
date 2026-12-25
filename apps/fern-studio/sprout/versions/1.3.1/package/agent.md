# Sprout

Sprout is a local plant watering journal. The read-only action `plants.schedule` accepts `{}` and offers up to 100 recently tended plants for review. Each selected item describes one plant as of the saved date. The item is a snapshot and does not follow later edits.

- Plant is a nickname. Illustration is the artwork selected by the user and may not identify the species.
- As of, Next watering and Recent waterings use local calendar dates in YYYY-MM-DD format.
- Recent waterings include up to seven recorded dates, newest first. A gap may mean a missed entry.
- Watering interval is the user's target spacing. The next date is the latest recorded day plus this interval. Before any watering is logged, the first check is due on the day the plant was added.
- Each schedule uses English or Simplified Chinese labels. The first separator on each line divides the label from the value.

The app uses the copy's SQLite database. The registered action reads records for review, and the saved card reads only the reviewed snapshot. Names are user data. An editable Chat draft is a separate, user-initiated text handoff.
