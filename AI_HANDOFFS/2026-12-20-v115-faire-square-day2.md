# v115 Holiday Faire at the Square: Sunday final count and money (Dec 20 2026)

| | |
|---|---|
| **Branch** | `claude/vibrant-brahmagupta-jipdv3` |
| **App version** | v114 → **v115** |
| **Tests** | `node tests/faire-square-day2-v115.test.js` (18 checks) |
| **Live data changed** | Fills Sunday blanks on one show, once, under marker `faire_square_day2_v115`. Supabase was read only. |

## REQUESTED

Froggy, Dec 20, screenshot of his final count after packing up early (very slow show). Sunday cash
$80, Square $110.

## WHAT IT DOES

`faireSquareDay2V115(d)`: Sunday night count and Sunday money, blanks only. Locked day or numbers he
already typed: left alone. **Does not end the show** and does not touch the garage: where the
leftover goes (garage or TJ) is his pick on the close screen.

## THE WEEKEND

| Size | Packed | Sat night | Sun final | Sold Sat | Sold Sun |
|---|---|---|---|---|---|
| 32oz | 22 | 20 | **20** | 2 | 0 |
| 16oz | 20 | 19 | **19** | 1 | 0 |
| 8oz | 48 | 38 | **36** | 10 | 2 |
| 2oz | 66 | 41 | **41** | 3 | 0 |
| C5-S | 80 | 56 | **56** | 2 | 0 |
| C5-L | 35 | 27 | **24** | 8 | 3 |
| SET | 0 | 22 (built) | **16** | 0 | 6 |

| | Saturday | Sunday | Weekend |
|---|---|---|---|
| Units sold | 26 | 11 | 37 |
| Product at show prices | $424 | $210 | $634 |
| Cash | $110 | $80 | $190 |
| Square | $350 | $110 | $460 |
| Collected | $460 | $190 | **$650** |
| Drawer vs product | $36 over | $20 short | $16 over |
| Bottle COGS | $103.57 | $52.82 | $156.39 |

Square fee at 3% of $460: $13.80. Booth $160.

## STILL OPEN (ask Froggy)

- **End the show** on the phone and pick Garage or TJ for the leftover: 32oz 20, 16oz 19, 8oz 36,
  2oz 41, C5-S 56, C5-L 24, SET 16.
- The Saturday $36 over and Sunday $20 short are not explained. Net $16 over for the weekend.

## VERIFIED

`faire-square-day2-v115` 18/18, v114 13/13, v113 23/23, v112 21/21.
