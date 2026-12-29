# v120: Dec 28 website order, and the Square fee back to 3% (Dec 28 2026)

Froggy: "Add the $50 order and put Square fees back to 3%."

- **Order:** $50 paid by card through Square on Dec 28, one 32oz and one C5-S, free shipping, Cherry Hill NJ. Both come off the garage. **Postage is not entered yet** and shows as missing in Online Sales.
- **Square fee:** 0% → 3%. It was 3% until Oct 23 2026, then 0%, with no note saying why. It is one rate for the whole year, so every show with card sales gets its fee back.
- **Safe to repeat:** runs once (`dec28_order_fee_v120`). An order he typed in himself is not doubled, and a fee he set himself is kept.

| 2026, on a copy of the Dec 26 data | Before | After |
|---|---|---|
| Gross | $49,698.00 | $49,748.00 |
| Card fees | $0.00 | $601.62 |
| Net profit | $10,113.31 | $9,554.39 |
| Yours to keep | $7,281.58 | $6,879.16 |

The fee applies to show sales only. Online orders paid by Square do not get one, same as before.

Still open: a $15.82 website order from Dec 20 (maybe a test), business purchases after Aug 13, and matching card sales to Square itself.

Test: `tests/dec28-order-fee-v120.test.js`.
