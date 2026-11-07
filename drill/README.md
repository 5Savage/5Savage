# Recall Drill

An active-recall exam drill. The engine is exam-agnostic: a new exam needs only a new content file.

```
engine/engine.js     scheduling, shuffling, grading, ratings, plans, sync merge (pure logic, runs in Node too)
engine/ui.js         screens
engine/styles.css    look
engine/shell.html    page template
exams/<exam>/content.js   topics, concept cards, questions, sources  ← the only thing that changes per exam
tools/validate.js    content checks: counts per topic/format, duplicates, explanations N of N, sources
tools/simulate.js    answer-position fairness, no-repeat ordering, pre-test + 30/45-min plan mix
tools/build.js       bundles engine + content into dist/<exam>.html
REPORT.md            latest validate + simulate output
```

## New exam

1. Copy `exams/pharm-exam-3/content.js` to `exams/<new-exam>/content.js` and replace `exam`, `sources`, `topics`, `concepts`, `questions`.
2. `node tools/validate.js exams/<new-exam>/content.js` until it reports 0 hard errors.
3. `node tools/simulate.js exams/<new-exam>/content.js`
4. `node tools/build.js exams/<new-exam>/content.js` and publish `dist/<new-exam>.html`.

Progress is stored per exam id, so exams never mix.

## Rules the engine enforces

- Think first: choices hidden for `thinkSeconds` (12 s); not for true/false or typed calc.
- The correct multiple-choice answer never lands in the same spot as the last time that question was shown; over many showings it lands evenly on A–D.
- Never the same topic twice in a row, including follow-ups added after misses.
- After a miss: why your pick is wrong, the key idea, the concept card, and a different question on the same concept about 3 questions later. The pre-test stays a clean 3-per-topic diagnostic and adds no follow-ups.
- Rest: a miss is due again in 30 min, a guessed right in 6 h, clean rights in 20 h → 2 days → 4 days.
- Solid = the full question right (not guessed) the last two times, at least 8 h apart.
- Ratings: Strong 80%+, Okay 60–79%, Weak under 60% (a guessed right counts half).
- 30 / 45-minute plans: 20 / 30 questions: about half weak topics, a third rested misses, the rest new; shortfalls are backfilled.
- Last pass: questions tagged `hy`, shakiest first; all or the 20 weakest.
- Sync: the page saves to the signed-in viewer's private claude.ai record (`data/users/<id>/<exam>`), with a device copy as fallback, and merges both on open and when the tab comes back into view.
