# Know Your Bible

IAFIM's Bible Facts and Quiz study tool. This is a standalone static site for a separate GitHub Pages repository. It does not modify WordPress, the Scripture memory tool, or DNS. It has not been published.

## Included

- 100 searchable Bible-fact entries, organized by topic and primary Bible book.
- 400 unique question stems: 200 Basic and 200 Beyond Basic.
- Basic, Beyond Basic and Mixed quizzes of 15 questions each.
- No automatic repeats until the browser's selected pool is exhausted. Mixed uses the same underlying history. There are thirteen full 15-question attempts per level, then five remaining questions. The final shorter attempt is disclosed. A confirmed restart is required before repeats.
- Optional reference hints; open Bible Gateway passages in a separate tab.
- Shuffled choices and question order; explanations after checking each answer, plus final review.
- Skip and return, previous/next navigation, numbered question navigation, and saved quiz/resume.
- No timer, account, payment, analytics, external JavaScript, or personal-information collection.
- Self-hosted official fonts and approved ministry logo. License files accompany fonts.
- Free external study links and guidance about optional reference books and church-based learning.

## Use

Serve this directory as static files, or open the provided self-contained HTML preview. On GitHub Pages publish the repository's main branch, root directory. Do not upload a ZIP to GitHub as the site itself; extract files first. A new repository is recommended. Do not overwrite the memory-verse repository. No custom domain is configured or assumed.

## Content and review

`bank.txt` contains 100 passage records, each with two Basic and two Beyond Basic questions. `build_data.py` generates the deployable `data.js`, editorial `content-review.csv`, and validation report. The build requires the downloaded KJV verification text locally; it is not needed at runtime.

`content-review.csv` contains every question, correct answer, explanation, reference and source passage. Check this before publishing. Verse ranges were checked to exist in the 66-book KJV source; structural validation is not a substitute for editorial judgment. Questions are textual or Bible-organization facts, not doctrinal interpretations. Descriptions of violence are non-graphic. Authorship questions distinguish an opening's named writer from an unnamed writer. The app does not claim a settled author for Hebrews.

Book counts/order use the Bible's table of contents. Scripture verification text is the public-domain KJV collection at https://github.com/thiagobodruk/bible/blob/master/json/en_kjv.json. The JSON downloaded for verification remains a build/review artifact and is excluded from the website ZIP. External links may contain interpretations; the further-study page distinguishes these from Scripture itself. No purchase recommendation or ministry endorsement of every external teaching is implied.

Stable question identifiers are stored in browser history. Preserve existing IDs when editing content. Append new records rather than moving existing rows, or migrate history explicitly.

## Storage

Only question IDs and the current quiz's answers/options are saved in localStorage under `iafim-bible-study-v1`. Nothing is sent to IAFIM. Different browsers/devices/origins have separate histories. Clearing browser data resets history. If storage fails, the app shows a warning and remains usable in memory. Starting a new quiz replaces unfinished work after confirmation. Pool restart also requires confirmation and clears the saved session.

## Verification

Run `node tests/test.cjs`. Checks cover the full pools, non-repeat history, Mixed sharing, exhausted pools, grading, answer choice integrity, malformed sessions, real UI control flow through a DOM adapter, resume, hints, skip/finish/review and unavailable storage.

No browser rendering test was run because a supported browser tool was unavailable in this session. Phone/tablet/desktop visual checks and keyboard/screen-reader review are still required before public release. The HTML and CSS include semantic forms, real buttons, visible focus, reduced-motion support, readable fonts, responsive layouts, and text feedback that does not rely only on color; this is not a claim of certified WCAG conformance.
