# Branchline

Paste a webpage selection, group it into a mind map, and trace an idea to its original passage. The page opens on an interactive example. Each branch has a color and a number. The selected idea’s identifier, such as 02A, appears beside its original quotation in the workspace and in shared cards. The Chat panel can add one quotation to the current draft. Reviewing Branchline context lets the user attach complete branches whose titles and quotations survive subsequent edits.

**Original structure** builds a bounded overview from headings, paragraphs, and sentences on this device. **By topic · AI** asks the model selected in Cove to group related excerpts and paraphrase them as short idea names in the source language. The editor suggests a method based on the pasted text. Users can change it before selecting **Generate map**. A model failure leaves the passage open for retry. Each idea links to an excerpt supplied by the app through a checked source identifier.

Long selections can span up to twelve branches with eight ideas per branch. The model reviews up to 48 sampled excerpts. Larger maps put branches on both sides of the source in a wide window. The panel provides a compact branch list.

Enable **Add sub-branches** to group ideas within main branches. The local method uses deeper Markdown headings and the AI method infers subtopics. Give ideas within a branch the same sub-branch name to group them manually. Shared branches retain these subheadings.

**Edit idea** changes the selected label or moves the idea with its quotation. **Move sub-branch** moves every idea in that group. **Add an idea** lets the reader reuse an exact excerpt from the original material. Delete an idea or a branch, then use **Undo edit** to restore it before leaving the map. Selecting **Save to library** keeps the changes in the current copy's local database. Shared snapshots and old Chat answers retain their captured evidence.

Use **Find a node** to search names and quotations. The desktop diagram has a main-branches overview, and the branch inspector can fold its idea list. **Export Markdown** shows an editable outline with quotations. Download it in Cove or select its text to copy in Chrome.

In a paired Ask Cove panel, select **Apps → Branchline → Paste text**. Paste text copied from a webpage, choose **Original structure** or **By topic · AI**, and select **Generate map**. Original structure runs without a model. For AI in Chrome, the selected Branchline copy needs Cove's AI grant and a managed on-device model. **Save to library** adds the result to that installed copy. Use **Library** in Chrome or Cove to search and reopen it.

**Read a webpage** uses the host's reviewed public page reader. Saved maps and language preferences live in the installed copy's SQLite database.

## Web selection input

The package's `selection({text, title, url})` function is the input boundary for manual paste and reviewed webpage imports. Ask Cove hosts the same editor in Chrome and does not need clipboard access for manual paste. `text` is the selected plain text, up to 12,000 UTF-16 code units. `title` and `url` are optional page metadata. Branchline requires an explicit mapping and sharing action.

The Chat result and Chrome selection flows are documented in [Branchline in Cove Chat and Chrome](chat-and-browser-design.md).

## Compatibility

Authored against the Cove beta.22 kit. The oldest targeted host is beta.18, which introduced reviewed webpage reading. The archive has no runtime dependencies or network-loaded resources. Run `node --test tests/branchline.test.mjs` from the repository root for the mapping and snapshot tests.

Branchline 1.8 adds a direct Chrome selection action, local draft recovery,
library renaming, source review and an on-device revision preview for one
branch, plus diagram navigation and PNG export. **Open in Branchline** requires
Ask Cove 0.4 and a matching Cove host. The selection opens as an editable local
draft. The application asks for a generation only after the reader chooses a
generation or branch revision action. View recovered drafts in **Library**.
Supported hosts confirm a full-map or selected-branch PNG download.

Branchline 1.8.1 batches passage draft writes during rapid edits and explains
how to use Original structure when there is no selected on-device model.

The catalog now stages 1.8.1 as the first public Branchline package. The
`local-previews/` sources remain available for upgrade checks. The manifest's
minimum version covers App installation. Before publishing the full workflow,
set the store compatibility version to the released Cove author kit that
includes saved Chat maps, direct selections and PNG export. Run the same
checks with the Chrome Web Store build of Ask Cove 0.4.0.
