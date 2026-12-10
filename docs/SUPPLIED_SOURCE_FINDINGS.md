# Supplied textbook extraction findings

## Source identity and OCR

| Source filename | Identified content | Physical pages | Extraction result | Review state |
|---|---|---:|---|---|
| `Math_EN_P4_T1 .pdf` | Primary 4 Mathematics Techbook, English, Term 1; 2026–2027 is printed on the end matter, edition number is not stated | 136 | OCR with Tesseract 5.5.5, `eng`: 136 pages processed, 135 nonempty, blank PDF page 6, 0 OCR failures | Unreviewed |
| `Social_studies_prim4_t1 .pdf` | `مصر في قلب العالم`, Grade 4, Social Studies, first term; edition number not stated | 114 | PyMuPDF text on 111 pages; Tesseract 5.5.5 `ara+eng` on scanned pages 1, 113, and 114; 0 extraction/OCR failures | Unreviewed |

Tesseract is installed through Homebrew. `ara.traineddata` from the official `tessdata_fast` set and Homebrew's `eng` data are present; `tesseract --list-langs` reports `ara`, `eng`, and `osd`. The Math source was OCR'd with `eng` after visual inspection showed its content is English. The Arabic model was used for Social Studies scan pages. The Math file is not an Arabic textbook.

OCR uses 300 dpi grayscale rendering, autocontrast, mild median denoising, Tesseract LSTM (`--oem 1`) and automatic page segmentation (`--psm 3`). Extracted text keeps one-based PDF page numbers and stores printed book page separately when known. Arabic text is normalized without reversing RTL order.

Representative Math OCR from PDF page 11: “I can explain how a digit’s location in a number affects its value.” It matches the visible lesson objective on that page. Visual comparison also found and corrected “One Milliard place” to “One Billion place” on PDF page 11; the correction is recorded in `data/manifests/ocr_corrections.json` and reapplied by the ingest script. The contents page at PDF page 3 lists the Term 1 lessons; no lesson title contains Fractions. The word “fractions” appears in a foreword describing the wider program, not as a lesson in this book.

## Social Studies lesson discovery

The printed table of contents is on PDF page 4. It lists 14 lesson titles over three units. The complete list and page ranges are in the unreviewed [chunk records](../data/curriculum/review/social_studies_chunks.jsonl). The locally inferred canonical subject ID is `Social Studies`; the Nile topic ID is `nile_river`.

The source does not have a standalone lesson titled “The Nile.” The Nile topic is mapped to three source lessons while preserving each printed title and citation:

| Lesson ID | Exact source lesson | PDF page(s) with directly relevant passage | Printed page(s) |
|---|---|---:|---:|
| `city_appearance` | `كيف تبدو مدينتنا؟` | 41 | 40 |
| `landforms` | `تضاريس أرضنا الجميلة` | 88 | 87 |
| `natural_human_resources` | `ثروات مصر الطبيعية والبشرية` | 92 | 91 |

Representative source content: PDF page 41 connects settlement to freshwater and fertile soil beside the Nile. PDF page 88 states the river flows south to north and connects floodplains beside the river with fertile soil suitable for agriculture. PDF page 92 identifies the Nile among Egypt’s natural resources. These and the rest of their lesson chunks remain unreviewed.

The web app now has separate Mathematics and Social Studies pages, a lesson/source review view, and a Nile topic route. It reads lesson IDs from the extracted records instead of relying on only the old hardcoded demo choices. The student Nile route withholds the material until a reviewed serving index exists; the educator review page shows exact text and source pages.

## Generated records and retrieval validation

- Math: 50 source lesson IDs, 137 chunks, subject `Mathematics`, topic IDs by unit. No Fractions lesson ID or chunk was created.
- Social Studies: 14 source lesson IDs, 108 chunks, subject `Social Studies`; the three Nile-related source lessons carry `topic_id: nile_river`.
- All 245 chunks have `review_status: unreviewed`. They include source filename, physical PDF page, printed page where mapped, lesson title/ID, concept, extracted learning objective, language, and the term/edition note.
- The curator-only Chroma collection at `data/curriculum/review/chroma` contains the 245 unreviewed chunks using deterministic test vectors. Retrieval was exercised with Grade 4, subject, topic ID, lesson ID, and page citation filters. This is a review index, not the BGE-M3 learner-serving index.
- No approved content is in `data/chroma`. The learner page therefore reports no grounded lesson until an educator signs off and a serving index is rebuilt.

## Pages needing review

- Math PDF page 6 is visually blank; no OCR text was produced. It appears to be an intentionally blank front-matter page. PDF page 11 has the noted correction.
- Math pages are image-based and OCR output can misread diagrams, operation symbols, tables, and small text. All 136 pages still need educator spot-checking before use. No OCR runtime failures were reported.
- Social Studies scan pages 1, 113, and 114 are cover/back matter; the small text and national-anthem page OCR need manual checking if those pages are ever used. The lesson passages on pages 11–106 have extractable text but still require page-by-page review.
- Textbook redistribution rights and educator approval have not been established. The supplied English Math book cannot support the requested Arabic Fractions lesson; a matching Arabic Math source is needed for that scenario.
