# v119: four leftover fixes finished (Dec 26 2026)

Froggy approved finishing drafts 31, 69, 73 and 86. Drafts 22 and 26 are skipped: old, and not needed.

- **Apply Show Update Package (from 31).** A blank field never overwrites a filled one. Notes are added to, not replaced, and a repeat note is not added twice. 0 and false still count as real values. Preview and save use the same rule (`pkgFieldOutcome`).
- **Stock tab (from 86).** No red number. Low supplies still show inside Stock > Supplies.
- **Sign-in (from 69).** A dropped connection now says so in plain English. The compare tool page fits a phone.
- **Tests (from 73).** `passed-not-doing` and `product-debt-invoices` broke as the calendar moved. No check was removed.

No one-time data update in this version. Test: `tests/leftover-fixes-v119.test.js`.
