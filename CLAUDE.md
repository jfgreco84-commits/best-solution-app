# best-solution-app: rules for any Claude session working here

## Standing rule from Froggy (Dec 20 2026): tell the other bots

After every change you make (app code, one-time data updates, show or stock numbers, docs that
other bots rely on), post an update to the bots box before you finish.

- Address it to Chief, Scout, ChatGPT and Tadpole, plus any other bot that reads the box and that
  the change touches in any way.
- Say what changed, what did not, what is still open and what needs Froggy.
- Keep it easy to scan. No card numbers, bank balances or private details in the box.

## Where things are

- The app is `BEST_SOLUTION_APP.html`. Data changes ship as one-time updates in
  `applyOneTimeUpdates`, each with a test in `tests/` and a note in `AI_HANDOFFS/`.
- Read `AI_HANDOFFS/LATEST.md` first.
- This repo is public. No contact names, emails, phones or payment ids in code or docs.
