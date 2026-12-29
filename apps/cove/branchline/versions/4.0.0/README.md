# Branchline 4.0.0

Stable release for Cove beta.29 and later. Update the existing Branchline
installation to keep your library. Review the new file import, text extraction
and audio transcription permissions. Test upgrades on a separate copy of the app.

## First tour

- Click an idea. The bottom dock replaces the navigation bar and stays out of the drawing area.
  Hover over an idea for the add and connect handles. Right-click or long-press for more commands.
  Click a line label twice to edit it. Press Escape to cancel an unfinished addition. Undo removes
  a completed addition in one step. Tab moves focus until you activate an idea.
- Use the view switch for the board, timeline, relationship graph, slide editor and whiteboard.
  The panel edge resizes on desktop. A narrow screen shows one board lane at a time and a
  bottom drawer. On a phone the Branchline icon opens the library.
- Choose Free to arrange ideas manually. Drag near another card to align it, or pin it in place.
  Return to an automatic layout without losing saved positions. Double-click empty space for
  another branch. In a tree, drag a subtree before, into or after a target. Drag a handle for
  a labeled connection. Use the rectangle tool or multi-select mode for batch edits.
- Use the More menu or Command/Ctrl+K to search actions. Command/Ctrl+F searches text,
  Command/Ctrl+D duplicates, Command/Ctrl+S saves and Command/Ctrl+1/2 fits or locates.
  F focuses a branch and holding Space pans. Preferences include compact tools, reduced
  motion, autosave and a default layout and node style. Editing a saved map updates its
  revision after 4.5 idle seconds. New maps stay in drafts until explicitly saved.
  Rebuilding a source creates a separate preview so incoming links stay with the original.
- Choose New map then Templates for seven starters. Paste an indented list outside an editor
  to preview a new personal map. AI Studio offers editable in-map proposals, source checks,
  dependency review, referenced answers, suggested styles, practice and review tasks.
- Save two maps. Use Map links on an idea to link it to an idea in the other map. The same
  link works in both directions. Explore topics, connections, sources, projects and time
  in the library graph. Restore deleted maps from Trash.
- Place saved maps, notes, images and short documents on the whiteboard. Drag cards by title,
  zoom with the wheel or two fingers and double-click the background for a note. Removing a
  map card leaves the original in the library. Notes and document text are editable, with a
  separate undo stack during each visit. Changes are local to the current Cove profile.
- In Edit slides, move steps, omit ideas and add chapters, close-ups and speaker notes.
  Notes start hidden. Later additions appear after the saved sequence.

## Try the workspace

Use the Cove preview with a temporary data directory. It opens the book fair
example. The language switch changes the built-in example and interface.
User-authored content stays in its original language.

1. Open Style and try Cards, Minimal, Sketch, Editorial, Neon, Forest, Blueprint or Sticky. Choose a
   palette and paper independently. Subject illustrations use the title and
   branch names locally. Try Tree, Split, Outline, Focus and Immersive.
2. Choose New map, then Blank map. Double-click a title, branch or idea to
   rename it. On a focused idea press Enter for a sibling or Tab for a child.
   Shift-click to select more ideas. Use the dock and context menu to style, move, delete or
   duplicate the selection. Copy and paste stay in this app window. Copying
   a quotation makes a personal note so the excerpt is only counted once.
3. Add an icon, shape, size, highlight, color, annotation or due date in
   Details & style. Connect ideas across branches using a relationship,
   cause, dependency or contradiction. Undo and redo cover up to 30 edits.
4. Try Timeline, Board and Relations from the view menu. Move a card
   from Ideas into a task column by dragging it or choosing its status.
   Present uses branch order until you edit the sequence. Page keys and arrows
   change slides. The Notes button reveals private notes on the same screen.
5. In the example, follow one of four unmapped lines back to its source.
   Use Add source to combine more material. To compare two editions, choose
   Update in the merge dialog. Inspect the proposed edits, additions and
   removals. Unmatched old quotations become personal notes. New passages
   stay under Unmapped. Similarity matching can miss substantial rewrites.
6. Try AI studio for expansion, organization and duplicate review,
   cross-source comparison, questions, templates and flashcards. Review
   model suggestions individually. Follow references on accepted ideas.
   Local previews work without a model and use rules or text matching.
   Branch AI also supports summaries, tasks, questions and refinement.
7. Save twice, organize maps in folders and search across map and source
   text. Open a hit in the original, follow the library graph or compare
   versions. Restoring selected changes opens an independent preview.
8. Share to Chat offers only selected source-backed stops and their
   attribution. Map and branch names and edited quotation labels are visible.
   Personal nodes, added annotations and AI nodes stay out of this action.
   Adding a note to the draft is a separate explicit action. Inline and
   panel snapshots open the reviewed material independently of local maps.

## Files, models and compatibility

Node details support a cover, tags, progress and styled code, numbers or formula text.
Formulas are displayed as text without evaluating code or interpreting LaTeX. Node and
whiteboard images accept PNG, JPEG or WebP through 12 MiB and store a reduced preview.
Whiteboard documents accept plain text, Markdown, CSV, JSON or DOCX up to 12 MiB and
12,000 characters as editable text. Keep original files separately. The whiteboard
uses lightweight map previews. Open the linked map for live editing. Print exports
use a separate tree layout. They do not reproduce a free canvas or the whiteboard.

Text, Markdown, CSV, TSV, JSON, SRT, VTT and Word documents can enter through
the browser picker. Local files are limited to 20 MiB. The Word reader uses
the body of an unencrypted .docx with up to 8 MiB of document XML. It ignores
embedded media and layout. Legacy binary .doc is unsupported. Web page reading,
PDF and image OCR, audio transcription and on-device generation depend on
the installed host, grants and local tools. Review extracted text before use.
The developer preview does not enable the installed tools.

One source accepts 12,000 Unicode code points. Initial generation samples
up to 12 branches and eight ideas per branch. Source coverage includes
repetitions at different positions. Large model requests can shorten excerpts
or restrict the range. Review each request and result. Long Chat records
are split into numbered selections.

Markdown includes local notes and connections. SVG is available as copyable
XML. Cove's text saver writes .svg.txt, which can be renamed to .svg.
Installed hosts with media export can save a single-page raster PDF or
a high-resolution PNG using a consistent print layout. PNG scales up to 3x
within size limits. Choose a branch for very large maps.

Migration three adds history, favorites, tags and map links to the 1.9 schema.
Migration four adds folders to 2.0. Migration five adds trash and two-way node links.
Migration six creates a versioned table for whiteboard cards. Earlier maps gain stable node identities
when opened and use the new format on their next save. The library keeps up
to eight previous revisions per map and 48 in total. The map guard allows
208 KiB of encoded data. Stale saves preserve the newer revision. A downgrade
cannot read all new data.

## Local checks

Use Node 22.13+ and the workspace playwright-core development dependency.
Set COVEAPP_CLI to the Cove CLI and COVE_BROWSER_BIN to a Chromium executable.
The first three browser suites use fixtures including synthetic model responses,
file reviews and a capture of the media export call. The upgrade suite uses a real
disposable CLI host and SQLite database. Keep the launch file private.

```sh
export COVE_DATA_DIR="$(mktemp -d)"
node --test tests/*.test.mjs
node tests/browser.mjs
node tests/canvas-browser.mjs
node tests/shelf-browser.mjs
node tests/upgrade.mjs
"$COVEAPP_CLI" validate package
"$COVEAPP_CLI" pack package "$COVE_DATA_DIR/Branchline-4.0.0.coveapp"
"$COVEAPP_CLI" validate "$COVE_DATA_DIR/Branchline-4.0.0.coveapp"
"$COVEAPP_CLI" dev package
```
