# PDF map plan: knowing where things are in a PDF, reading them only when asked

**Status:** plan + first mapper prototype (2026-11-24). Mapper and tests in `src/server/pdf/`, fixtures in
`scripts/pdfmap/`. Not wired into calls yet.

## 1. Idea

Like the site map: she doesn't memorize the PDF, she knows **where** each thing is.

| At mapping time (once per PDF, with the site map) | During a call (per question) |
|---|---|
| Outline / headings / TOC → sections with page ranges | `whereIs(map, question)` → the 1–3 best sections or tables |
| Tables: caption, page(s), column headers | `readPages(url, from, to)` → just those pages' text, tables kept as rows |
| Which pages have no text (scanned) | She answers only from what she read, says the page, opens `file.pdf#page=N` |
| Running headers/footers (removed) | Not in the map → "the prospectus doesn't cover that" |

Kept in the map: titles, page ranges, table captions and headers, and a short "about" line per section (its first
words) used only to locate. Never the answers themselves: those are read from the current file at question time, so a
replaced PDF is read fresh.

## 2. The mapper (`src/server/pdf/pdfmap.server.ts`)

1. **Text per page** with pdf.js (`unpdf`): each line with its font size, boldness, position.
2. **Scanned pages:** a page with (almost) no text but an image → `scanned`. Later: OCR (`models/images/ocr`), not in v1.
3. **Running header/footer:** lines repeated in the same place on most pages are dropped (otherwise every page looks
   like a new "Section: University Prospectus 2027").
4. **Sections, best source first:**
   - the PDF's **outline** (bookmarks) with their target pages;
   - else a **table of contents page** ("Fees ........ 14", "4.2 Hostel 22"), checked against where the title really appears (page offsets: printed page 14 may be PDF page 16);
   - else **headings by type size**: lines clearly bigger (or bold and short) than the body text, numbered ("4.", "4.2") or not.
   Each section gets `[page, endPage]` (until the next section of the same or higher level).
5. **Tables:** a caption line ("Table 4.2 – Fee structure") or a run of lines whose words line up in ≥3 columns;
   column headers = the first such line. A table continued on the next page (same columns) is one table.
6. **`whereIs`:** scores sections and tables by the question's words against title + headers + about line (plain
   word match with simple stems; synonyms list for the common admissions words: fee/fees/tuition/cost, hostel/
   accommodation, eligibility/criteria/qualification, last date/deadline…). Returns ranked hits with pages.
7. **`readPages`:** text of the pages, header/footer removed, table lines kept with ` | ` between columns, capped
   (about 6 KB per answer).

## 3. Where it can break (and the test for each)

| Risk | Test fixture |
|---|---|
| No outline, headings only by size | `no-outline.pdf` |
| TOC page with dotted leaders and printed page ≠ PDF page | `toc-offset.pdf` |
| Running header/footer on every page | all fixtures |
| Fee table across two pages, repeated header | `prospectus.pdf` |
| Two-column layout | `two-column.pdf` |
| Scanned (image only) pages | `scanned.pdf` |
| One-page notice, nothing to map | `notice.pdf` |
| Same word in many places ("fee" in 5 sections) → the right one ranks first | `prospectus.pdf` queries |
| Question not covered → no hit | queries with `expect: none` |
| Big PDF (300 pages) under the time budget | `big.pdf` |

## 3b. Prototype results (2026-11-24)

`node --experimental-strip-types --no-warnings --test scripts/pdfmap/pdfmap.test.ts` → **37/37**.
`npx tsx scripts/pdfmap/inspect.ts [file.pdf]` prints a map and where each question lands.

- Outline, contents page (printed page ≠ PDF page corrected), headings by size, two columns, running header/footer,
  a fee table across two pages (one table, 36 rows), scanned pages (reported, nothing invented), 255-page catalogue
  mapped in ~1.5 s.
- 25 questions incl. paraphrases, Hinglish ("BTech CSE AI ML kitni fees hai"), row lookups ("fees for MSc Data
  Science" → the fee table), deep facts ("NATA score" → 3.1) and out-of-scope ("weather in Jaipur" → none).
- Found while testing and fixed: a continued table counted twice; a parent section beating its sub-section; facts
  past a section's first words not locatable → each section now keeps a keyword index (acronyms, names).

**Known gaps:** fixtures are generated, so cleaner than real files: the next test is the university's own prospectus
and fee PDFs. Headings set bold at body size are not detected (size only). Two-column tables without a caption are
not detected (3+ columns needed). Synonyms are a hand list, English (plus ignoring Hindi filler words). No OCR.

## 4. Later (not in the prototype)

- Wiring: site mapper collects PDF links → `mapPdf` → stored with the site map (`SitePdf` rows); knowledge for a call
  includes the PDF sections; a voicebot step calls `readPages` when `whereIs` hits; a web action `open_pdf(url, page)`.
- OCR for scanned pages; Hindi / regional scripts; PDFs behind logins (not reachable).
