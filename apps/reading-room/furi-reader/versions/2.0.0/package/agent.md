# Furi Reader

The learner selects a sentence from a passage and an explanation language. A study note may include a translation, a usage note, an example and a follow-up conversation. AI output is editable and may contain errors.

The manual read-only action `reader.notebook({})` returns recent saved sentences with their passage titles, explanation languages and optional meanings. Only the selections the learner attaches are available in Chat. A selected record starts with the original Japanese sentence and a blank line separates the optional meaning. The reader combines original edition readings with dictionary font hints. They are not part of the original text. No action generates or edits a note.
