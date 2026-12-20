# PageSkiff 1.0.1 verification

The test suite uses synthetic documents. All model input was drawn from the sample journals. The installed Cove beta.26 CLI validated the app directory and its unsigned archive. The source comparison matched all 25 files byte for byte. The CLI issues advisory direct postMessage warnings for pdf.js, pdf.worker.js, jszip.min.js and the offline HTML containing them. The app preloads PDF.js on the UI thread. Its own host requests use the Cove SDK.

| Item | Bytes |
| --- | ---: |
| Installable archive | 5,134,036 |
| Unpacked app | 10,641,864 |
| Offline HTML | 5,320,320 |
| Unpacked app plus offline HTML | 15,962,184 |

The 20,000,000-byte threshold covers distribution resources. Working memory, user documents and optional host-managed models are separate. One Chromium run in the isolated developer host took 108 ms from preview navigation to the sample control, then 166 ms to import eight sample pages. The peak sampled JavaScript heap plus backing stores was 25,897,721 bytes at 45 ms intervals. This excludes native buffers, GPU memory and the host process. It is a single measurement on this Mac.

## Results by feature

| Tools | Verified outcome |
| --- | --- |
| 01, 02, 03 | Reopened the eight-page merge and the three selected search hits with pypdf. Text and order matched the sources. Three-page interval split produced a ZIP of 3, 3 and 2 pages. Rejected invalid duplicate breaks. |
| 04, 05, 08, 09 | Removed and restored three sheets, moved a group, dragged and undid, inserted a blank, and verified original text of positions 1, 3, 5 and 7 in a new PDF. |
| 11, 12 | A 480 pt sheet cropped 5% on both sides gave a 432 pt crop. Resize gave A4 at 595.28 pt wide. Source text survived. |
| 14, 15, 16, 19 | Generated a PDF from JPEG and PNG inputs with A4 fit. An opaque RGB photo trial produced a smaller PDF. Decoded the embedded 680 by 880 image and exported a marked page at 96 dpi. |
| 17, 18, 20 | Reopened text, inferred Markdown headings and a table with an escaped formula prefix and preserved 001. The Cove trusted text download was also verified. |
| 25, 26, 27, 28, 29, 31, 32 | Combined mixed-script text, drawn signature, watermark, number, header, highlight and ink. PDFium rendered the result within mean absolute channel differences of 2.67, 2.07 and 1.90 on a 255 scale versus the separately exported preview. Also checked an original with 90-degree rotation. |
| 33 | Verified text including Japanese characters, a checkbox, dropdown and radio selection via pypdf. Inspected the rendered appearances in PDFium. |
| 35, 36 | Reopened a revised title. Confirmed removal of the source document Info and catalog XMP in a separate read. |
| 37, 50 | Three source hits for harbor, masked synthetic email and explicit reveal. Checked encrypted and invalid input rejection alongside valid files. |
| 39 | Tested unavailable OCR in Cove developer preview. A test-only SDK delivered a real macOS Vision transcript of a sample scan. Verified mandatory source selection, search and undo. PP-OCRv6 Small was absent on this Mac. Its installed-host inference path was not tested. |
| 40, 41, 43 | Ran summary, Chinese translation and Q&A with an installed Gemma 3 1B IT model using Cove developer preview and a loopback-only inference server. All three returned nonempty results with a valid source link. Verified Chinese characters, the separate model review in simulation and rejection of an unknown reference in a fixture. Model accuracy still needs human review. |
| 42 | Verified three source references in the isolated developer draft and a blocked 16,385-byte input. No real composer or conversation was modified. |
| 46 | Verified Cove review and cancellation. Tested text and language arguments and Stop with a controlled SDK. Audible voice playback was not verified. |

## Interaction and compatibility

- Exercised every tool dialog in Chromium at 320, 480 and 1300 px, five interface languages and both color schemes. All 1,020 layout checks passed. These check names, descriptions and layout overflow. They do not certify usability with real readers.
- Checked keyboard shortcuts, Shift range, drag, preview navigation, hidden-selection review, undo/redo, language persistence and cancellation. A macOS WebKit offscreen smoke test also imported eight pages, found three passages and generated 24,877 bytes. The WebKit harness supplies a timer when its invisible window has no animation clock.
- Verified a user-reviewed JSON download in Cove, reload into the offline page and byte equality of the PDF through a synthetic drop. Cross-window dragging and clipboard permissions can differ by browser. The trusted JSON fallback works only within the host text limit.
- The locale and option lists use styled triggers. The tests exercise the visible choices. Keyboard entry, arrow navigation, Escape and focus restoration are also covered by the shared control tests. The browser still handles the operating system file chooser.

## Reproduce locally

The package folder is complete. With Node 24 and Cove beta.26 CLI on PATH, run `node build.cjs --pack`. Rebuilding vendored assets with `--vendor` is optional and expects pdfjs-dist 5.6.205, pdf-lib 1.17.1 and jszip 3.10.1. The tests use Playwright Chromium, Python with reportlab, pypdf, pypdfium2 and Pillow, and Swift on macOS. Developer previews run with temporary data directories. The local model test expects the bundled Cove inference server and the separately installed Gemma model.

```sh
python3 tests/fixtures.py
swift tests/ocr.swift
node tests/local.cjs
node tests/host.cjs
python3 tests/verify.py
node tests/boundaries.cjs
node tests/layout.cjs
node tests/perf.cjs
swift tests/webkit.swift
python3 tests/local-model.py
```

The test-only Vision fixture, simulation and service doubles are outside the installable archive. No test server is needed to run the app.
