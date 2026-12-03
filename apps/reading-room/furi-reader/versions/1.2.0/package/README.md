# Furi Reader

Import this folder or its packed .coveapp from Mini Apps in Cove 0.1.0-beta.16 or later. For on-device tutoring, grant AI access and choose an installed local chat model in this copy's settings. Leave external/compatible AI access off when using a managed local model. The SDK uses the model selected by the learner.

Choose a passage or paste Japanese text under **Change passage**. Select a sentence and the language you want to learn in. **Explain sentence** asks for a meaning, a usage note, a new Japanese example with a translation, and a suggested follow-up. Ask your own questions or practice replying to the suggestion. Review or edit the guide, then save the sentence to your notebook. A bookmark can also hold just the sentence. The text import, Markdown export, Chat draft and device voice each use their own Cove grants. Speech requires an installed local Japanese voice. Saved notes and reading preferences belong to this copy.

Version 1.2 uses Supertonic 3 for sentences and study examples on Cove hosts that support `speech.read`. Install Supertonic 3 under Settings > On this Mac > Discover and grant speech access to the app. The listening button stops synthesis or playback. Slow mode uses 0.8× the model's saved speed. Older hosts continue to use an installed Japanese Mac voice.

The opening passage also includes an editor’s guide for each sentence in English, Simplified Chinese and Traditional Chinese. Open it offline or compare it with the model’s response. All original reading passages and the illustration are bundled. The unmodified Furifont Serif Regular font comes from [Furifont v0.7.0](https://github.com/antfu/furifont/releases/tag/v0.7.0). It is distributed under the [SIL Open Font License](fonts/OFL.txt), with [upstream dictionary credits and data license](fonts/DATA-LICENSE.md). The font draws dictionary readings over plain Japanese. Some characters have multiple readings or no annotation. Hide furigana to practice recognition.

To build another copy, run `coveapp validate SOURCE_FOLDER` and `coveapp pack SOURCE_FOLDER OUTPUT.coveapp` with the output outside the source folder.

Version 1.1 adds ten passages to the original three, with three study sentences and pronunciation notes in each new passage. The language menu, speed switch and guide panels support keyboard use. Hosts that expose `speechPlayback` keep playback status and Stop on the button that started the sentence or example. Earlier beta.16 hosts provide their own Stop control and the reader offers Replay. Update the existing installed copy to retain its notebook.
