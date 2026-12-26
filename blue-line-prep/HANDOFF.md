# Blue Line Prep maintenance guide

The public site delivers the program and an empty setup screen. The schedule and the training log belong on the training device. Never add exports, records, measured results, dates of attendance, names or profile data to this repository, a PR, CI logs or the site build. Do not put private inputs in URLs. This is browser storage on a shared website origin. It provides no account authentication or encryption.

## 1. Preserve training history

Leave the route and storage key `blp-v6` intact. Checkmarks refer to a position within an ordered session. Preserve the order, labels, doses, substitutions and stored snapshots of every started week. Place changes behind a constant for a future week. Keep the existing gates including `V9_FROM` and `V10_FROM`. Add fields to the loader and serializer together. Preserve unknown fields.

On first read the app verifies a byte-for-byte local copy at `blp-pre-update-v6` before saving. If the previous value changes between reads, reject stale writes. Avoid deleting any key to fix an import. Block writes after a read or quota failure. Backup restore is a separate confirmed operation with a local copy at `blp-before-restore`. The setup picker accepts only a matching schedule profile. Existing assessment dates can establish the start week before setup. Require the local schedule for academy programming. Exports made after setup include the private schedule.

## 9. Source and checks

The engine is in src/blue-line-prep.html, between the storage declaration and the icons marker. Edit the interface in blue-line-prep/interface.jsx. With esbuild 0.28.2 available, run `node blue-line-prep/tools/render.cjs` and check with `--check`. The production React and React DOM runtime is bundled separately under src with licenses. Keep the local content policy. The website build needs no remote scripts or private inputs.

Set BLP_SCHEDULE to the absolute path of an external schedule file in a private local shell. Run the following from the repository root. Substitute the last started week for N.

```sh
sh blue-line-prep/tools/check.sh origin/main N
node blue-line-prep/tools/spec.cjs > blue-line-prep/PROGRAM_SPEC.md
node blue-line-prep/tools/audit.cjs 12 35 --backup "$PRIVATE_BACKUP" --days
npm run build
npm test
```

Run the audit only on a trusted machine. Keep the output private. For reproducible comparisons, supply --as-of YYYY-MM-DD and compare with --short. The public spec describes file compatibility only. Avoid deriving dates, tasks or training volume from it. The check script runs the original and candidate schedules against eight contexts per day, checks exercise coverage, then runs the unit, impact, randomized schedule and time-budget suites. Require zero differences in protected weeks, no missing exercise IDs and zero failures.

## 11. Phone workflow

Use a disposable browser origin. Verify clean startup, returning progress, mismatched inputs, blocked storage, stale tabs, page hide, reload, completion and Undo, Short, symptom entry, lift logging, swapping, export and restore. Confirm the visible items match the engine audit. Keep test files outside the repository. Never clear a live browser to test setup.

## 14. Programming from Week 12

Preserve pre-academy arrival work without a new test, maximum or taper. Use the actual logged duration and a recent measured result for progression. Weekly minutes do not establish a continuous run. Reserve academy work first. Distinguish a confirmed zero from an unknown. Treat running limits as ceilings. Do not add catch-up intervals after missed sessions. Preserve symptom-triggered holds and graded return. Keep fatigue and short-session options, and protect recovery after hard training or late classes. Do not add mandatory daily pain ratings.

Align assessment and taper logic with local test settings. Keep graduation tentative until confirmed. Retest moved dates, overloaded and overlapping PT days, missed workouts, illness, low readiness and the end of the program. The private profile contains schedule-dependent data, including historical reference values for reproducing past sessions. Never commit a personalized daily spec.
