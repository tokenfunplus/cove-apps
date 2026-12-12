# Branchline

Paste a webpage selection, group it into a mind map, and trace an idea to its original passage. The page opens on an interactive example. Each branch has a color and a number. The selected idea’s identifier, such as 02A, appears beside its original quotation in the workspace and in shared cards. The Chat panel can add one quotation to the current draft. Reviewing Branchline context lets the user attach complete branches whose titles and quotations survive subsequent edits.

**Original structure** builds a bounded overview from headings, paragraphs, and sentences on this device. **By topic · AI** asks the model selected in Cove to group related excerpts and paraphrase them as short idea names in the source language. The editor suggests a method based on the pasted text. Users can change it before selecting **Generate map**. A model failure leaves the passage open for retry. Each idea links to an excerpt supplied by the app through a checked source identifier.

Long selections can span up to twelve branches with eight ideas per branch. The model reviews up to 48 sampled excerpts. Larger maps put branches on both sides of the source in a wide window. The panel provides a compact branch list.

Enable **Add sub-branches** to group ideas within main branches. The local method uses deeper Markdown headings and the AI method infers subtopics. Give ideas within a branch the same sub-branch name to group them manually. Shared branches retain these subheadings.

**Edit idea** changes the selected label or moves the idea and its original quotation to another branch. **Edit branch** changes its name or position. **Save map** keeps the edits locally. Rebuilding from source creates a fresh preview. Previously shared snapshots retain their saved names and quotations.

**Read a webpage** uses the host's reviewed public page reader. Saved maps and language preferences live in the installed copy's SQLite database.

## Web selection input

The package's `selection({text, title, url})` function is the input boundary for manual paste and reviewed webpage imports. A future Cove Chrome integration can adapt a host-authorized selection to the same object. `text` is the selected plain text, up to 12,000 UTF-16 code units. `title` and `url` are optional page metadata. Branchline requires an explicit mapping and sharing action.

The proposed chat result and Chrome selection flows are documented in [Branchline in Cove Chat and Chrome](chat-and-browser-design.md).

## Compatibility

Authored against the Cove beta.22 kit. The oldest targeted host is beta.18, which introduced reviewed webpage reading. The archive has no runtime dependencies or network-loaded resources. Run `node --test tests/branchline.test.mjs` from the repository root for the mapping and snapshot tests.
