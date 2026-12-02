# Japanese Review Book

Published browser-runtime source for the CoveWeb download.
The host contains no study-specific renderer or scheduling code.

Build a package with `coveapp pack SOURCE_DIRECTORY OUTPUT.coveapp`, keeping the
output outside this directory. Import it into a browser-App-enabled Cove build.
Allow AI/Chat explicitly and select a model in App settings. External/compatible
models require approval for each input; Provider credentials stay outside the App.

Paste study text, generate candidate questions, edit answers and save the desired
candidates. Manual questions work without AI. Today's review reveals an answer;
Remembered schedules the next review at 1/3/7/14 days, while Practice again resets
progress and schedules tomorrow. The question library supports edits, search, pagination, archive, restore and explicit deletion. All data
lives in this copy's SQLite database. Review correctness yourself before saving.

The manual Chat actions are `review.listDue` and `review.addQuestion`. Select due
items to attach reference text; writes use an independent input form. Mac Services,
native App file picking, speech and Quick Panel actions remain deferred.

Version 2.0.0 appends the archive migration without modifying the original step.
Browser-runtime 1.0.0 copies retain their existing questions and review progress.
Old JSON/DSL copies require a separate explicit migration; this app does not erase
or silently convert them.
