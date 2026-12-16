# Tests

The app is a single HTML file served straight from `main` by GitHub Pages, with
no build step and no package.json. These tests need nothing installed:

```
node tests/phase2b.test.js
node tests/replay-guard.test.js
node tests/booking-pipeline-filters.test.js
node tests/product-debt-invoices.test.js
node tests/passed-not-doing.test.js
node tests/booth-splits-and-calendar.test.js
node tests/garage-transfers.test.js
node tests/money-by-person.test.js
node tests/cranberry-scoreboard.test.js
node tests/sync-safety.test.js
node tests/compare-tools.test.js
node tests/previous-years.test.js
node tests/burgoo-restock-fix.test.js
node tests/inventory-alert.test.js
node tests/batman-history.test.js
node tests/batman-oct19-fix.test.js
node tests/garage-history-v89.test.js
node tests/fox-found-oct-pack.test.js
node tests/womens-expo.test.js
node tests/expense-audit.test.js
node tests/gas-area-v93.test.js
node tests/vehicles-v94.test.js
node tests/simplify-v79.test.js
node tests/pay-rules-v80.test.js
node tests/off-crew-pay-v92.test.js
node tests/show-day-safety-v81.test.js
node tests/paid-ahead-v82.test.js
node tests/supplies-once-v83.test.js
node tests/auditor-v84.test.js
node tests/bulletproof-v85.test.js
node tests/full-audit-v96.test.js
node tests/sets-built-at-show-v97.test.js
node tests/royale-2027-v100.test.js
node tests/oct31-updates-v101.test.js
node tests/july-web-orders-v102.test.js
node tests/tj-stock-v107.test.js
node tests/return-to-tj-v109.test.js
bash tests/server-guard.test.sh   # needs a local Postgres 14+ (initdb/pg_ctl/psql)
```

`harness.js` extracts the inline `<script>` blocks from `BEST_SOLUTION_APP.html`,
runs them in a Node `vm` with a stub DOM, and returns the sandbox so a test can
call the app's own functions directly. The app file is never modified.
`boot(seed)` optionally pre-fills localStorage, which is how a test simulates a
page refresh that finds a value already on the device.

`booking-pipeline-filters.test.js` covers the three tap-to-filter cards on the
Shows page. The invariant it exists to protect is that a card's displayed count
and the list that card opens are the same array — both come from
`pipelineBuckets()` — so they can never drift apart.

`product-debt-invoices.test.js` covers the Product Debt page, where a supplier
is a stack of sequential invoices rather than one rolling balance. The
invariant it protects is that no figure on the page or in an export is ever
produced by adding one invoice's total or payments to another's: a settled
invoice is frozen history, the open invoice is the only one a payment can land
on, and a new invoice changes neither. The expected ledger is read from the
app's own `PD_MM_SEED`, and the pre-migration fixture is rebuilt from it, so
the figures are not duplicated here.

`passed-not-doing.test.js` covers the Passed / Not Doing show state, the
Apply Show Update Package feature, and the v2 package correction. The invariant it protects has two halves
that pull against each other: a passed show must be invisible to every
forward-looking surface (Upcoming, the pipeline buckets and owed total,
deposit alerts, booth owed/due, booked counts, calendar, .ics, conflicts,
stock transfers) while being completely preserved as a record — including
booth money already spent, which stays in the books. A change that satisfies
one half by breaking the other is the failure this file exists to catch, so
most checks assert both sides of the same fact. It also replays the shipped
package twice to prove no duplicate show and no duplicate payment can be
created, and asserts that Wonderful World of Weddings comes through the whole
sync byte-for-byte unchanged.

Sections 10 and 11 pin the v2 correction. The live cloud held "The Last Fling
Artisan Market" while the v1 package named "The Last Fling"; those normalize
differently, so v1's exact name+date match missed and the operation fell
through to CREATE a second record on the same day at the same venue. Section 10
runs both packages against a board carrying the real record and asserts v2
updates it in place while two decoys - the same event name on another date, and
a same-named event at another organizer - are left byte-for-byte untouched.
Section 12 pins the v3 correction. Party on the Pavement is absent from the
real board while its migration marker still suppresses re-seeding, so v2's
markPassed - which only ever matches an existing record - returned UNMATCHED
and the decision left no trace. Section 12 covers create-when-absent,
update-in-place-when-pending, no-change-when-already-passed, blocked-and-
untouched when a same-named show sits in the wrong town, and reapply producing
nothing. It also pins each half of the passed contract separately: out of every
bucket, alert, total, calendar, conflict and transfer target, AND present in
Passed / Not Doing history.

Section 13 covers the v35 one-tap loader. The rules that make a one-tap fetch
safe at all are the ones under test: the catalog is validated before it is
trusted, a catalog-supplied filename can only ever resolve inside the app's own
packages/ folder (a table of two dozen off-limits shapes -- other hosts,
protocol-relative, absolute, traversal, encoded traversal, data:, javascript:,
file:, query, fragment -- must all be refused), a SHA-256 that is anything other
than a clean 64-hex match refuses (including a null digest, which must never
read as 'fine'), the two spellings of the v3 package id are recognised as one
package in both directions, and the already-current screen offers no Apply
control.

Section 11 covers the guards that make that class of bug hard to reintroduce:
near-duplicate detection on same-date overlapping names, an update refusing to
proceed when it matches more than one record, and startDate genuinely narrowing
a nameContains selector.

`booth-splits-and-calendar.test.js` covers multi-booth shows and the tappable
calendar. The invariant it protects is the rule the booth feature is built on:
a booth is an INPUT and the day is the TOTAL. Per-booth entries live in
`day.boothCounts[boothId]` and the day's own counts and payments are rebuilt
from their sum, so a change that lets a booth total and the day total drift
apart is the failure this file exists to catch — most checks assert both sides
of the same fact at once. Two halves pull against each other here as well:
splitting the COUNTING must not split the STOCK (`showOnHand`, `atShowsInv`,
transfers and `endShowReturns` stay show-level), and turning booths on for a
show that already has numbers must not move a single figure. Section 2 pins the
half-closed day: while one booth has closed and two are still open, the day
posts no evening at all, because summing them would book a sale that never
happened. Section 8 changes a show's booth fee and asserts break-even moves
with it, which is the check that would have caught booth rent quietly going
missing from the number. Section 10 pins that the calendar grid and the
conflict-day picker read the same filter, so a red day always has a list behind
it and a passed show is on neither. Sections 11 and 12 cover per-booth stock
and booth-to-booth transfers, and pin both halves of the transfer contract at
once: the per-booth credit MUST change (the sending booth is credited with what
it actually sold, not with the case it gave away) while the day total, at-show
stock, gross, COGS and unit count MUST NOT move by a unit, because what leaves
one booth arrives at another. They also pin that a booth's on-hand figure is
arithmetic while the booth is open and the counted number once it has closed,
and that a finalized day refuses a move, an undo and a stock edit alike.

`garage-transfers.test.js` covers bringing more product from the garage to a
show that is already running (v38, reworked in v39). Transfer Stock used to
list only other shows, and Pack for Show runs once when a show starts, so
"I'm at the show and need to bring more from home" had no button. The rule
the feature is built on since v39 is that A DELIVERY IS PART OF THE OPENING
COUNT: what comes from the garage for a day is written to `day.garageIn` (per
booth on a booth show, rolled up to the day) and added straight onto that
day's morning count if it is already in, or offered as the default (last
night's ending + brought) if it is not. The reconciliation ladder expects
exactly that, so the number on the table and the number on the screen agree
with no flag, and sold is still opening + restock − ending with nothing
counted twice. Most checks assert the three-way invariant (garage down,
packed up, the day up, all by the same amount, so garage + at-shows never
changes by a unit) and that undo puts all three back. Section 4 pins that
every size comes in one tap as one batch with one undo. Section 8 pins that
show → show transfers still write no day and never touch the garage. Section
9 pins the one-time migration of v38 rows, which landed as +Restock, onto the
opening count, including the case where the morning had already been
recounted with the new product on the table and must not be raised twice.

`money-by-person.test.js` covers splitting a money drawer between the people
who took the money. The rule is the booth rule one level down: A SELLER IS AN
INPUT, THE DRAWER IS THE TOTAL. Per-person entries live in
`<drawer>.sellerPayments[repId]` -- the day on an ordinary show, the booth
entry on a show that runs booths -- and whenever the split is non-empty the
drawer's own `payments` are rebuilt from the sum, so the day total, the
cash-vs-product check, collected revenue, the P&L and every export keep
reading `payments` and get the right number for free. A change that lets a
person's total and the drawer total drift apart is the failure this file
exists to catch, so most checks assert both sides at once. Section 4 pins the
composition on a booth show (seller to booth to day), including that a second
rollup changes nothing. Section 6 pins that the split and the total can never
disagree: an all-zero row is dropped, an all-zero split is no split, and
turning the split off leaves exactly one flat count behind. Section 9 pins
that `saveMoney` handed an explicit target never writes to the day the modal
happened to have open.

## Fixtures are synthetic

Every fixture in this directory is invented. No real export, no real financial
figures, and no customer information is committed to this repository, which is
public. The Supabase client in the Phase 2B tests is a fake the test file fully
controls, so no test can reach a real account.

The three show identities in `P2B_MANIFEST` are read from the app rather than
retyped, so the tests assert against the real manifest without duplicating it.

`sync-safety.test.js` (v70) runs the real sync code against a fake Supabase
table. The invariant: a device writes the cloud only after a successful read,
only when its copy descends from the row it read (the sync base), only as a
compare-and-swap, and never while a restored copy is quarantined. Divergence
blocks until the owner resolves it. Section 6 boots the unmodified v69 app
(from git) to show a stale tab overwrites without the server guard and is
refused with it.

`server-guard.test.sh` applies `tools/proposed-server-guard.sql` to a
throwaway local Postgres and replays the SQL a v69 upsert and a v70
compare-and-swap produce. It never touches Supabase.

`harness.js` `boot(seed, appPath)` can boot another copy of the app.
