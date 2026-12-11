# Branchline

Paste a webpage selection, group it into a mind map, and trace an idea to its original passage. The page opens on an interactive example. Each branch has a color and a number. The selected idea’s identifier, such as 02A, appears beside its original quotation in the workspace and in shared cards. The Chat panel can add one quotation to the current draft. Reviewing Branchline context lets the user attach complete branches whose titles and quotations survive subsequent edits.

**Map passage** extracts a bounded overview from headings, paragraphs, and sentences on the device. **Group with Cove AI** uses the model configured in Cove. The model supplies topic labels and source indices. Branchline resolves every quotation against the original selection and asks the user to review the map before saving. **Read a webpage** uses the host's reviewed public page reader. Saved maps and language preferences live in the installed copy's SQLite database.

## Web selection input

The package's `selection({text, title, url})` function is the input boundary for manual paste and reviewed webpage imports. A future Cove Chrome integration can adapt a host-authorized selection to the same object. `text` is the selected plain text, up to 12,000 UTF-16 code units. `title` and `url` are optional page metadata. Branchline requires an explicit mapping and sharing action.

## Compatibility

Authored against the Cove beta.22 kit. The oldest targeted host is beta.18, which introduced reviewed webpage reading. The archive has no runtime dependencies or network-loaded resources. Run `node --test tests/branchline.test.mjs` from the repository root for the mapping and snapshot tests.
