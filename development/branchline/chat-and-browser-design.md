# Branchline in Cove Chat and Chrome

Interaction design for the standard single-target Chat flow. The local preview pairs Branchline 1.6.0 with updated Cove Chat and Ask Cove for Chrome.

## The experience

A reader highlights a passage on a book fair’s planning page. From the selection menu they choose **Map in Cove**. Cove brings the passage into the draft for their chosen conversation. When the reader sends it, the reply contains an interactive map. Selecting **Stage program → Livestream → Camera position after rehearsal** reveals the captured sentence, including the qualification that the position is still undecided. Closing the tab and reopening the conversation tomorrow yields the same evidence.

The same result is available entirely inside Chat. A reader can ask “Map the meeting notes above” or choose **Make a mind map** on a specific message. The first release represents topics, subtopics and cited ideas as a tree. Cross-links between entities can be designed separately when they have a concrete use.

## From a conversation to a map

1. **Resolve the source.** An action on a message selects that exact message. A request in the composer uses the passage or attachment identified in the turn. If several passages fit “the notes above”, Chat asks the reader to choose an answer or paste a passage. A request to map an assistant explanation can use that answer as the source. Its citation reads **From Cove’s answer**.
2. **Generate once.** The model handling the reply can return a short written answer and a typed map result in the same Generation. Only the passages already admitted to that Generation are eligible as sources. An explicit map request or the browser’s map intent asks for the result directly. An action on an earlier answer stages that answer and the map request in the composer.
3. **Read it inside the answer.** Show a map preview immediately, with the title, branch/idea counts and a small set of legible branches. Clicking a node updates a reserved quote area with its path and exact source sentence. The overview for a 57-node map shows the main branches and opens one branch at a time. Labels such as **8 branches · 32 ideas** use counts from the whole captured result. **Explore map** opens the side panel at the same node.
4. **Explore, edit and reply.** The 320 px panel shows a vertical branch list, the selected subtopic and its ideas. Keep navigation controls in place as quotes change. Returning from a long quote restores the node, scroll position and keyboard focus. **Add quote to draft** targets the conversation that opened the panel. **Edit a copy** creates a local map where renaming and moving branches are available. Sharing an edit creates a new attachment. When a user shared only one existing branch, the panel opens only that branch and labels the action **Explore shared branch**.

## From a browser selection to a conversation

| Moment | Reader sees and controls | Owner |
| --- | --- | --- |
| Select | Highlight text and choose **Map in Cove** from the Chrome selection menu. The captured words stay stable if the page changes. | Chrome extension |
| Review | Preview the actual text and source domain. **Include page link** is off initially. When enabled, show the exact HTTP(S) address to be shared, initially stripped of query and fragment. The reader can omit the link entirely. | Extension, with a local handoff to Cove |
| Choose conversation | Cove opens a destination picker with a named recent conversation or **New chat**. Display distinguishing context for conversations with the same title. The confirmed destination is bound by ID. | Cove |
| Draft | Open the chosen conversation in the newly authenticated tab with a removable **Web selection.txt** attachment and an editable map request. Other tabs keep their working drafts. Show a preview, the source metadata that will be included, and the current model destination. The reader can change the question, remove the attachment or cancel. | Cove Chat |
| Send | One explicit **Send** submits the reviewed content and starts the normal Generation. The extension can close after Cove acknowledges the local handoff. It receives a delivery status only. | Cove Chat |

For an empty selection, invite the reader to select text. For a selection above Branchline’s existing 12,000 UTF-16-unit limit, let the reader shorten it before attaching. Whole-page capture would require a separate, visible scope choice. Cove’s reviewed public webpage reader remains available from the installed app as a separate workflow.

## Local integration contracts

- **Capture.** Use a versioned local handoff containing a capture ID, the `mind-map` intent, selected plain text and reviewed metadata. Preserve the text for citation. The official Ask Cove extension sends this envelope through its existing paired, origin-checked loopback connection. The Local Service opens an authenticated Cove review window and binds the capture to its session. When the reader opens the answer in Branchline, the app frame receives the validated map snapshot. Conversation search, model choice and sending stay inside Cove. The Chrome selection menu supplies the text. [Chrome context menus](https://developer.chrome.com/docs/extensions/reference/api/contextMenus)
- **Map result.** Use the `cove-mind-map-v1` response format and persist the validated version 1 tree as `message.mind_map`. The host supplies a list of excerpt IDs from the selected source. The model returns a map title, ordered branch names, optional subtopics and short idea labels with those IDs. The host verifies the schema and resolves each ID within this turn. It reconstructs quotes from the stored source. The opening selection identifies a branch and idea by position within the frozen snapshot. The app receives the validated snapshot, which contains the tree and the evidence required to display it. This design invokes a renderer and requires no general model-to-app execution facility.
- **Discovery.** Chat renders the saved map inline. It offers **Explore map** for an enabled `cove/branchline` installation from 1.6 onward with a panel view. Readers choose an instance when several are available. The panel receives the snapshot and opens at the chosen node. **Edit a copy** saves an independent map in that instance.
- **Limits.** Start with Branchline’s current bounds of 12 main branches and 8 ideas per branch. Its existing AI workflow samples up to 48 excerpts. If the turn exceeds the admitted source window, show coverage, such as **Mapped 48 of 63 excerpts**, and offer to map a smaller selection. If a generated citation does not resolve, preserve the written answer and offer a retry or a local outline from the same source. An invalid citation never becomes a quotation.
- **Ownership.** Chat owns generation and selects the compatible installed renderer. Persistence stores the accepted source and versioned result with the answer. Branchline owns rendering, navigation and edits to explicit copies in its instance database. Renderer updates, an absent app or a disabled copy can fall back to Cove’s stored, readable outline and quotes. A legacy share still opens through the existing branch-reference view. Its captured scope is the upper bound on what that card can show.
- **Delivery and retry.** Cove stages a capture locally and acknowledges its ID. Retrying the same delivery restores the existing pending import. Closing or changing conversations during delivery cannot redirect it. If the destination is busy, hold the draft for review. If it is deleted, require a new choice. On bridge failure, offer **Retry** and **Copy selected text**. Cancel discards the pending import. Pending source text leaves transient staging on handoff, dismissal or expiry. Keep a short-lived receipt for an accepted or dismissed capture ID so a lost acknowledgement cannot duplicate or revive a draft attachment. Only the normal Chat send path transmits source text to the chosen provider.

## Build and acceptance

| Increment | Local acceptance |
| --- | --- |
| Chat result and Branchline renderer | Paste the original book fair notes directly in Chat and request a four-level map. Verify reply prose, source references and meaningful hierarchy. Explore a large map at desktop width and in the 320 px English panel, then repeat in Simplified Chinese and both themes. |
| History and editing | Open a node, edit a copy and reopen the old answer. Compare its labels, structure and source sentences with the original snapshot. Test the host outline after the renderer becomes unavailable. Reopening a single shared branch must reveal only that branch. |
| Chrome capture | Use a real selection on a public and an authenticated page with the installed extension. Confirm the domain, optional link and exact text at review. Try an existing draft, a new conversation, cancel, duplicate delivery and a closed tab. Verify the requested graph appears only in the chosen conversation after Send. |

Local approval requires the matching Chat host, Mini App and extension. Install the extension as an unpacked build and pair it with the preview host in **Settings → General → Chrome extension**. The Mini App package can also open as a standalone workspace.

## Package compatibility

Branchline 1.8.1 declares Cove beta.18 as its minimum installation version. **Original
structure** runs offline, and **By topic · AI** uses a managed on-device model
on a compatible host. The first store release needs a Cove author kit matching
the released host that provides saved Chat maps, direct Chrome selections, and
PNG downloads. Build the local candidate from `apps/cove/branchline/versions/1.8.1/package` with the
beta.18 author CLI.

With Ask Cove 0.4 and a compatible host, **Open in Branchline** stages an
editable passage in the Chrome sidebar and acknowledges the selection after
the App has saved its local draft. Generation requires an explicit action in
Branchline. Saved maps and drafts belong to the same installed copy in Chrome
and Cove.
