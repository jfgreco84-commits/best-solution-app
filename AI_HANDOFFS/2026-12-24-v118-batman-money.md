# v118: Batman cost and sell totals, and Martone in Everything, Dec 24 2026

Froggy asked for the cost of goods and the total potential sell price under the two Batman numbers.

- **Where:** Stock > Batman, under "He owes you" and "You owe him".
- **How:** worked out live from the app's current costs and prices (`bmSplit`, `bmMoneyHTML`). Nothing is typed in.
- **At this build:** he owes 207 bottles, cost $936.79, sell $4,020.00. You owe 330 bottles, cost $847.20, sell $3,108.00.
- **Did not change:** counts, costs, prices, or the net card below. Display only, no one-time update.

## Martone in Everything

Froggy: "His should definitely be added because those are owed to me."

- **Where:** Stock > Everything, the total card and each size row. The title now names Martone.
- **At this build:** 1,142 on hand + 275 Martone owes = 1,417 units, cost $4,929.24, sell $20,345.00.
- **Not counted twice:** the Final tally keeps him in his own column. Its On hand, Master Inventory and Home stay at 1,142, because those bottles are not here yet. Batman is not in Everything.

Tests: `tests/batman-money-v118.test.js` (11).
