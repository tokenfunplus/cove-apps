# Furi Reader 2.0

Import this package into Cove 0.1.0-beta.16 or later. Choose the existing Furi Reader copy when updating to retain your notebook. The app keeps the previous schema, note keys and permissions. Reading, study notes, quizzes and vocabulary practice run offline. The interface uses English. Built-in glosses support English and Simplified Chinese. Levels on graded reading are approximate.

## Reading

- Search by Japanese or English title or author. Bookmark a title to build a practice deck. The library remembers the last line selected in each title. Pasted texts can be revisited through saved notes.
- Select any sentence to read or save it. In narrow windows, close the study sheet to return to the same line. Left and right arrows step through sentences. Use the chapter button to jump by chapter or page. The magnifier finds exact Japanese text within individual lines.
- The vertical layout reads right to left and uses the edition’s own ruby. In horizontal layout, the dictionary font adds suggested readings to unannotated text. It can miss or misread words. Change text size, hide furigana or switch to night mode. Some older texts use historical spelling and period language.
- The 37 graded texts have line-by-line translations and vocabulary. The 17 Japanese literary works include their full text with bilingual guides for the openings. Each title has a grammar note and a comprehension question. Quizzes on classics cover their opening. Practice in rounds of up to ten and repeat missed items.
- Choose **Add text** to paste or import up to 2,400 characters of Japanese. The notebook stores a saved sentence with its context, optional guide and follow-ups. You can export a Markdown note or add it to a Chat draft.

## Optional Cove tools

Choose a local model and grant AI access for custom explanations and follow-ups in your preferred language. Keep external model access disabled for on-device tutoring. Check and edit generated answers before saving. Listening uses managed Japanese speech on supported hosts or an installed Mac Japanese voice. File access, speech, Chat drafts and AI have separate permissions.

## Texts and illustrations

The public-domain Japanese texts are converted from the ruby text editions at [Aozora Bunko](https://www.aozora.gr.jp/guide/kijyunn.html). Each book’s **Edition & credits** contains the source record, base edition, contributors and publication details. The [catalog](https://www.aozora.gr.jp/index_pages/list_person_all_extended_utf8.zip) is attributed to Aozora Bunko under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app selects and reformats catalog titles, author names and URLs.

The editions were decoded from Shift JIS. Layout annotations, indentation and emphasis marks were removed, chapter headings separated, JIS X 0213 character descriptions decoded and small kana normalized where needed. Line and page boundaries were added for study. Some long sentences are divided at clause boundaries. Ruby and bibliographic data are separate from spoken text. English titles, reading guides, translations, exercises, original graded stories and illustrations are additions to the editions. The anthology is independent of Aozora Bunko.

The unmodified [Furifont Serif Regular v0.7.0](https://github.com/antfu/furifont/releases/tag/v0.7.0) ships with its [SIL Open Font License](fonts/OFL.txt) and [dictionary credits and data license](fonts/DATA-LICENSE.md).
