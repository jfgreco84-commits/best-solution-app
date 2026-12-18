# v111: WedPlan Show, Madison 2027 booked (Dec 18 2026)

Froggy asked for this himself in the apps and widgets session on Dec 18 ("you never updated the app with the WedPlan Madison show I just booked").

## What changed
- New one-time update `wedplan_madison_2027_v111` adds **WedPlan Show, Madison**: Sat Jan 9 and Sun Jan 10 2027, Madison WI (Alliant Energy Center), booth 116, 10 x 10, booked.
- Booth cost $990. **No payment is recorded.** Chief's midday mail on Dec 18 said the organizer reported the card was declined. He logs the payment under Booth Payments when it clears.
- Hours are not known, so the show carries the "hours need confirming" badge. Miles are blank.
- A show he already typed in for WedPlan that week is adopted, not doubled.
- This branch also carries v110 (Great Allentown Fair) from `claude/serene-tesla-7mdj0c`, PR 110, unchanged.
- Public repo: no contact name, email, phone, street address or billing email in the code.

## Tests
- `tests/wedplan-madison-v111.test.js` 18/18
- `tests/allentown-fair-v110.test.js` 26/26 (version check now reads "v110 or later")
- `tests/replay-guard.test.js` 161/161. One check assumed 50 or fewer seeded shows; the ledger log keeps its newest 50 lines, so the check now expects min(shows, 50).

## Open
- Show hours and move-in times for Jan 9 and 10.
- Whether $990 is booth only or includes add-ons.
- The Ramadan bazaars (Feb 19, Feb 20, Feb 26, Mar 7 2027) have been in the app since v100 as four pending shows. Froggy said the bazaars are missing; which ones he means is not confirmed.
