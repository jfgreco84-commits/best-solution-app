# v113 Holiday Faire at the Square: Saturday count, Sunday opening, Saturday cash (Dec 20 2026)

| | |
|---|---|
| **Branch** | `claude/vibrant-brahmagupta-jipdv3` |
| **App version** | v112 → **v113** |
| **Tests** | `node tests/faire-square-day1-v113.test.js` (23 checks) |
| **Live data changed** | Fills blanks on one show, once, under marker `faire_square_day1_v113`. Supabase was read only. Nothing was written to it. |

## REQUESTED

Froggy, Dec 20, from the show: the count from last night and this morning, fill in the stock on
the app for this show and do the math. Sales: check Square, and he had $110 in cash. The sets were
made from stock he brought to the booth.

## WHAT IT DOES

One-time step `faireSquareDay1V113(d)`, after the v112 pack:

| Size | Packed (v112) | Sat night = Sun opening | Sold Saturday |
|---|---|---|---|
| 32oz | 22 | **20** | 2 |
| 16oz | 20 | **19** | 1 |
| 8oz | 48 | **38** | 10 |
| 2oz | 66 | **41** | 3 (25 gone, 22 into sets) |
| C5-S | 80 | **56** | 2 (24 gone, 22 into sets) |
| C5-L | 35 | **27** | 8 |
| SET | 0 | **22** | 0 (22 built at the booth) |
| **Total** | 271 | 223 bottles on the table (22 of them are sets of 2) | **26 units** |

- Saturday night count and Sunday opening count set to the same numbers.
- Saturday cash $110.
- The v97 rule reads the 22 sets as built from 2oz + C5-S, not sold. No "made today" number is set, so sets built and sold Saturday (if any) are not counted.
- Saturday at the show's frozen prices (32oz $25, 16oz $20, 8oz $15, 2oz $8, C5-S $10, C5-L $20): **$424**. With $110 cash in, the app shows **$314 short** until Square is entered.
- Saturday bottle COGS: $103.57 at the app's bottle costs on the Dec 16 cloud copy (32oz 4.50, 16oz 3.75, 8oz 3.25, 2oz 2.00, C5-S 2.80, C5-L 5.84).

## NOT DONE: SQUARE

- Square was not read. The Zapier Square connection needs Froggy's sign-in.
- No Square recap email is in either Gmail box (jfgreco84 or the bots box). The newest Square mail there is Oct 30 and is not a sales recap.
- Square for Saturday is blank. He types it in on the show's money screen, or sends the number.

## SAFETY

- Fills blanks only. A night count, Sunday opening or Saturday money he already typed is left alone.
- Locked Saturday is not touched. Garage is not touched. Sunday night is not touched.
- Waits (no marker) until the show is on the device and packed.

## VERIFIED

`faire-square-day1-v113` all pass, `faire-square-pack-v112` 21/21. Every other suite gives the same
result as unmodified `main` (pre-existing failures: `gas-area-v93` 2, `product-debt-invoices` 3,
`passed-not-doing` 7, the last one date dependent).

## ALSO

New `CLAUDE.md`: Froggy's standing rule (Dec 20) to post every change to the bots box for Chief,
Scout, ChatGPT, Tadpole and any bot it touches.
