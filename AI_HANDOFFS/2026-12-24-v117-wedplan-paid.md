# v117 WedPlan Madison booth logged as paid (Dec 24 2026)

- **Requested:** Froggy, Dec 23 (evening): the WedPlan Madison booth is paid. He also said so on Dec 22.
- **Changed:** one-time `wedplanPaidV117`, marker `wedplan_paid_v117`. Adds the unpaid part of the $990 booth, updates the
  show notes and booking. A payment Froggy already logged himself is never doubled. App v116 to **v117**.
- **Date:** logged as Dec 22 2026, the day he first said it was paid. Receipt and exact charge date are not on file.
- **Hours:** 11 AM to 4 PM both days, from the organizer's show page. Hours typed by hand are kept.
- **Still open:** move-in times. The two WedPlan forms are with Chief, not submitted.
- **Tests:** `node tests/wedplan-paid-v117.test.js` (12). `wedplan-madison-v111` 1e, 1f and 2b now expect the booth paid.
  Older failures, not from this change: `gas-area-v93`, `passed-not-doing`, `product-debt-invoices`.
