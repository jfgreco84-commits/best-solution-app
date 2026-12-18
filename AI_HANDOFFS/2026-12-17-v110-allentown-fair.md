# v110 Great Allentown Fair 2027 booked, deposit paid (Dec 17 2026)

| | |
|---|---|
| **Branch** | `claude/serene-tesla-7mdj0c` |
| **App version** | v109 → **v110** |
| **Tests** | `node tests/allentown-fair-v110.test.js` (26 checks) |
| **Live data changed** | Adds one show, once, under marker `allentown_fair_2027_v110`. No Supabase read or write. |

## REQUESTED

Froggy, Dec 17, through Chief and then his own yes in the Claude Code session: mark the 2027 Great
Allentown Fair booked with the deposit paid, plus the Jan 1, May 15, COI and license to-dos. Chief's
email called it v109. v109 was already taken by the TJ leftover fix, so this is v110.

## WHAT IT ADDS

One show, `allentownFair2027V110`, registered in `MRG_SEED_RECORDS` as `great allentown fair`.

- **Great Allentown Fair**, Allentown, PA, Wed Sep 1 to Mon Sep 6 2027 (6 days), **confirmed**.
- Ag Hall, corner booth 346, 10 x 10. One parking space and 30 amp power included.
- Hours by day (Eastern): Sep 1 4pm to 10pm, Sep 2 to 5 noon to 10pm, Sep 6 noon to 9pm.
- Setup Aug 30, Aug 31, Sep 1 by noon. Teardown Sep 6 after close and Sep 7. Both "anticipated".

## THE MONEY

- Booth price $720. Quoted deposit, half, $360.
- Invoice 26-668 came to **$372.60**, paid Dec 17 2026. One booth payment, `bp_allentown2027_deposit`.
- The extra **$12.60** is not explained in the emails. It is exactly 3.5% of $360, so it looks like a
  card fee. **Not confirmed.** It is carried in the booth cost (**$732.60**) so the balance reads
  **$360.00**, not $347.40.
- `depositDue` = **2027-05-15**, so the Home deadline card fires a week before. Balance amount is not
  confirmed by the fair. If the balance is paid by card, expect another fee and raise the booth cost
  by that much in Edit Show.
- Paid in 2026 for a 2027 show, so it sits in **Paid ahead** and stays out of 2026 profit (v82 rule).

## TO-DOS (in the show notes and `sh.booking.todo`)

1. **Jan 1 2027** cancellation deadline.
2. Contract comes from the fair in January 2027. Sign and return.
3. **May 15 2027** balance due in full. Ask if check or ACH skips the fee.
4. COI, required, no date given.
5. City of Allentown business license, required, no date given.

Done already: Vendor Spotlight photos and links sent Dec 16.

The app has no to-do list of its own. Only the May 15 balance raises an alert. Jan 1, COI and the
license live in the notes, so the Calendar Bot / To-Do List should hold those dates.

## LEFT BLANK ON PURPOSE

Miles (about 800 one way, not a drive home every night show), gas, lodging, meals, crew, sales, PA
sales tax. Nothing is booked. The app's gas math is miles x 2 x days, which would be wrong here, so
miles stay 0 until Froggy enters the real trip.

## SAFETY

- A show he typed in himself for the fair (any "Allentown" show starting Aug 30 to Sep 6 2027) is
  adopted: blanks filled, his name, notes, booth cost and any payment kept. No second deposit.
- Reloads and replays never duplicate.
- Public repo: the contact's name, email, phone and the payment transaction id are **not** in the
  code. They are in the Allentown emails.

## VERIFIED

`allentown-fair-v110` 26/26. `replay-guard` 160/160 (was 159, one new seed record). Every other suite
gives the same result as unmodified `main`.

## STILL OPEN

- Confirm the May 15 balance amount and what the $12.60 was.
- Whole Bead Show (Oct 27) sales still not recorded, carried over from v109.
