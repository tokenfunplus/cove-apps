# Reading Inbox

An App-owned browser interface using cove.browser-app/1. No reading-specific host
code or external network access is required. Source URLs are saved references,
not automatically retrieved pages. Each copy has its own SQLite data.

Add a title, optional source and note. Read later schedules the first deferral two
local-calendar days ahead and later deferrals seven days ahead. Archive keeps the
item out of the active queue; Restore resets its deferral counter and date. Edit,
search, page through, or explicitly delete items. The manual Chat actions are
inbox.queue and inbox.add. Add to Chat prepares an unsent reference draft.

Version 2.0.0 is the browser-runtime release. Legacy JSON/DSL downloads cannot
run in the new runtime. Import into a matching browser-App-enabled Cove build.
