# v112 Holiday Faire at the Square packed from the garage (Dec 19 2026)

| | |
|---|---|
| **Branch** | `claude/dreamy-goldberg-qyf4m7` |
| **App version** | v111 → **v112** |
| **Tests** | `node tests/faire-square-pack-v112.test.js` (21 checks) |
| **Live data changed** | Packs one show, once, under marker `faire_square_pack_v112`. Supabase was read to find the show and the garage count. Nothing was written to it. |

## REQUESTED

Froggy sent a photo of his handwritten pack sheet titled "Fair on Square" and asked for it to be
entered as the starting inventory for the show.

## WHAT IT DOES

One-time step `faireSquarePackV112(d)`, same as **Pack for Show → Start Show**, on
**Holiday Faire at the Square** (Pacifica Square, Aurora IL, Sat Dec 19 and Sun Dec 20 2026).

| Sheet | Size | Packed | Garage before → after (cloud copy, Dec 16) |
|---|---|---|---|
| 32 | 32oz | **22** | 122 → 100 |
| 16 | 16oz | **20** | 108 → 88 |
| 8 | 8oz | **48** | 214 → 166 |
| 2 | 2oz | **66** | 293 → 227 |
| C5 | C5-S | **80** | 456 → 376 |
| C5X | C5-L | **35** | 205 → 170 |
| | SET | 0 | 21 → 21 |
| | **Total** | **271** | |

- Garage down by the amounts above, `packedInventory` set, day 1 opening count set to the same.
- Prices frozen on the show, status → active.
- A note on the show, a 🎒 row in the show's inventory log, an audit log line, Garage History reason.

## SAFETY

- Matches only a non-passed show starting 2026-12-19 named "Faire at the Square" (or "Fair on the Square").
- Already packed or started by hand: nothing is changed.
- Garage lower than what went: show gets what went, garage stops at 0, shortfall is in the log.
- Waits (no marker) until the show is on the device.

## ASSUMED (confirm with Froggy)

- **"C5X" on the sheet = C5 Large.** If he meant something else, use ✏️ Fix Packed on the show.
- No Small Sets on the sheet, so SET is 0.

## VERIFIED

`faire-square-pack-v112` 21/21. Every other suite gives the same result as unmodified `main`
(same pre-existing failures: `gas-area-v93` 2, `product-debt-invoices` 3).
`wedplan-madison-v111` check 4a loosened from "is v111" to "v111 or later".

## NOTICED, NOT CHANGED

`confirmPack` (the Start Show button): the `if(!sh.prices)sh.prices=...` price freeze sits on the same
line after a `//` comment, so it never runs for shows packed by hand. Pre-existing. Ask Froggy before fixing.
