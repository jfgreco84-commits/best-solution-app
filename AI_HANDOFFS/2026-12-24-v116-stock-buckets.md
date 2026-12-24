# v116 Stock buckets: Garage, Truck, TJ, Batman, Martone + Dec 23 count (Dec 24 2026)

| | |
|---|---|
| **Branch** | `claude/epic-pasteur-krqf95` |
| **App version** | v115 → **v116** |
| **Tests** | `node tests/stock-buckets-v116.test.js` (28 checks), plus a phone-size browser run |
| **Live data changed** | Not until merged. Then once, under marker `stock_count_dec23_v116`. Supabase was read only. |

## REQUESTED

Froggy, Dec 23 (evening), photo of his handwritten count: put the buckets inside Stock, Batman included,
do the math, give a final tally, audit it.

## THE COUNT ("C5" = C5-S, "C5X" = C5-L)

| Size | Garage | Truck | TJ | On hand | Batman | Martone | Settled |
|---|---|---|---|---|---|---|---|
| 32oz | 98 | 12 | 10 | **120** | +13 | 0 | 133 |
| 16oz | 96 | 19 | 12 | **127** | +76 | 0 | 203 |
| 8oz | 172 | 0 | 43 | **215** | +37 | 0 | 252 |
| 2oz | 217 | 0 | 48 | **265** | −96 | 0 | 169 |
| C5-S | 133 | 0 | 107 | **240** | −234 | +194 | 200 |
| C5-L | 139 | 0 | 11 | **150** | +81 | +81 | 312 |
| SET | 25 | 0 | 0 | **25** | 0 | 0 | 25 |
| ALL | 880 | 31 | 231 | **1,142** | −123 | +275 | 1,294 |

Plus = they owe Froggy, minus = he owes them. 1,142 = 1,117 loose bottles + 25 whole sets.

## WHAT CHANGED

- Stock page tabs: Garage, Truck, TJ's, Batman, Martone, At Shows, and Everything with the **Final tally** table.
- **Truck** (`settings.truckStock`): on hand, counts in Master Inventory (`masterInv` = garage + truck + TJ).
- **Martone** (`settings.martoneOwes`): bottles sent back for refill. Owed, NOT on hand. Sent to refill takes
  from the garage, Refills came back returns to it. Separate from Product Debt, which is money.
- **Batman** moved into Stock; the Home button opens it there. New He owes you / You owe him split.
  `batmanBorrow` keeps its sign: positive = Froggy owes him.
- Moves for Truck and Martone are logged in `settings.stockMoveLog` and in Garage History.
- Accountant package `09_inventory.csv` gains `in_truck` and `martone_owes` at the end.
- One-time `stockCountDec23V116`: garage 110/95/159/220/325/183/37 → 98/96/172/217/133/139/25 (32oz, 16oz, 8oz,
  2oz, C5-S, C5-L, SET), truck and Martone filled. TJ and Batman already matched and are not touched. Waits until
  Aurora is closed on the device. Skipped, with an audit log line, if the garage moved after the count.

## STILL OPEN

- Second audit (Dec 23, late): the photo was re-read against the loaded count, the tally was redone outside the app and
  Batman's balance was replayed from his Oct 26 note. All agree.
- Garage plus truck against the old app count, and what explains it:

| Size | Gap | Explained | Left over |
|---|---|---|---|
| 32oz | 0 | | 0 |
| 16oz | +20 | Batman's 20 on Oct 28 | 0 |
| 8oz | +13 | Batman's 15 on Oct 28 | −2 |
| 2oz | −3 | | −3 |
| C5-S | −192 | 194 sent to Martone | +2 |
| C5-L | −44 | Batman's 41 on Oct 28, 81 sent to Martone | −4 |
| SET | −12 | not explained | −12 |

- Likely cause of the Oct 28 part: the Batman balance was changed with Set Exact Count, which never touches the garage,
  so 20 / 15 / 41 were not added. The Dec 3 return then came out of the garage. Inferred from the logs, not confirmed.
- Open: 12 small sets. Ask Froggy whether TJ has them or they were sold and not logged.
- TJ and Batman on the sheet equal the app exactly, so they may be copied from it and not a fresh count.
- Settled: C5-L is 81 for both Batman and Martone. Froggy confirmed Martone's 81 (what he sent him).
- Pack for Show still takes from the garage only: move truck stock Back to garage first.
- Older failures on main, same checks before and after: `gas-area-v93`, `passed-not-doing`, `product-debt-invoices`.
