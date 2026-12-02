# Pocket Tarot browser-runtime Spike

Unpublished developer example for Cove's experimental browser runtime. It does
not work in a released Cove or the legacy declarative Mini App installer.

The package has its own HTML/CSS/module JavaScript and 22 original geometric SVG
card illustrations. Application code implements drawing, per-card flip state,
AI request construction and SQL history. No Tarot-specific host code is needed.
The illustrations were authored for this example; no third-party deck images
are included.

Validate this folder with the matching `coveapp` CLI, then import the folder or
pack it as a `.coveapp` archive into the normal Cove development build. The
separate `coveapp-spike` preview accepts the same source. Both acceptance modes
use temporary data. Real local compatible-model integration was exercised through
normal installation, drawing, per-card flipping, reviewed inference and SQLite
journal save/reopen; model quality is not guaranteed by that integration check.

This source is not registered in the public catalog and is not a supported
download. It uses the browser App v1 contract documented in the public author kit.
