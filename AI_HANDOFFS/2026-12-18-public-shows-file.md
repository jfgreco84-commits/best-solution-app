# Public shows file, shows.json (Dec 18 2026). REMOVED the same day

| | |
|---|---|
| **Branch** | `claude/charming-volta-cc6615` |
| **App version** | v109, untouched |
| **Live data changed** | No. Read only. |

## REQUESTED

Froggy, Dec 18: yes to a small public file next to the app with show names, dates and deadlines,
no dollars or contacts, so other Claude sessions can see the Best Solution shows without the app login.

## WHAT CHANGED

- New `shows.json` at the repo root. Once on `main` it is served at
  `https://jfgreco84-commits.github.io/best-solution-app/shows.json`.
- Holds upcoming shows only: name, start, end, days, open, close, place (venue or town), status, deadline.
- Left out on purpose: booth cost, payments, booking refs, organizer names, crew, pay, stock, notes.
- Left out: completed shows, Passed / Not Doing shows, and shows whose last day is before `asOf`.
- `deadline` is the show's `depositDue`. None of the 8 upcoming shows has one set on the board today.

## HOW TO REFRESH

It is a snapshot, not live. The app does not write it. To refresh, read `shows` from the cloud board
(Supabase `app_data`, `data_key='bs_state'`), keep the same fields and the same leave-outs, bump `asOf`.
Refresh any time a show is added, moved, passed or closed.

## STILL OPEN

- Nothing refreshes this on a schedule yet.

## REMOVED (Dec 18 2026)

Froggy, Dec 18: delete shows.json from the public site so show details stay private in his Drive.
The Best Solution Shows widget reads the private sheet "Widget Feed - Best Solution Shows" in his
Google Drive, filled by Chief's bots. Nothing read shows.json. The file is deleted and the daily
refresh task that would have rewritten it is deleted too. Do not bring it back: one source, the sheet.
The old copy is still in this repo's git history.
