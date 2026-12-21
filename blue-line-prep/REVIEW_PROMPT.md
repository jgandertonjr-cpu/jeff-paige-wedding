# Staff review prompt

Paste the block below into Claude Code, opened in this repo, whenever you want the whole coaching staff to go over the program again. Good times: after the May mock PFT, after each academy assessment (1 Feb, 8 Mar), or when something feels off.

**Before you paste it:** on your phone open **Records → Backup → Export Backup** and send the file to your Mac. Without it the coaches only see what was written, not what you did. Then fill in the four lines at the top.

```text
Run a full staff review of my Blue Line Prep program. Use the blp-staff-review workflow.

HOW IT FEELS RIGHT NOW: [e.g. sit-ups getting harder, low back tight, runs feel easy]
MY LATEST NUMBERS: push-ups [__], sit-ups [__], 300 m [__], 1.5 mile [__], bodyweight [__]
MY BACKUP FILE: [path to blue-line-prep-backup-YYYY-MM-DD.json, or "none"]
WHAT I WANT FROM THIS REVIEW: [e.g. more core, fix the academy weeks, look bigger]

1. Read blue-line-prep/HANDOFF.md first and follow its rules. Work on a branch in a worktree.
2. Work out today's app week. The first week that has not started is the first one you may
   change. Never change a week I have already trained or am in the middle of.
3. If I gave a backup, run
   node blue-line-prep/tools/audit.cjs <first week> 35 --backup <file>
   and compare what I did with what was written. Never invent numbers I did not give you.
4. Run the blp-staff-review workflow with my words, my numbers and the backup path. It sends out:
   a day-to-day auditor, a core and sit-up coach, a strength coach, a physique coach,
   a running coach, a physical therapist and shin specialist, a police academy PT and
   defensive-tactics instructor, a recovery and nutrition coach, and an app tester.
   Then a head coach writes one change list, three skeptics try to break it, and the head
   coach answers every objection.
5. Check the final plan yourself before you build it. Every day must fit the time I have
   (about 45 minutes on academy evenings), nothing may add running above the caps, and
   everything added must say what came out.
6. Build it. Run sh blue-line-prep/tools/check.sh origin/main <last week I must not lose>,
   add checks for the new rules, regenerate PROGRAM_SPEC.md, update HANDOFF.md, and test
   the app in a browser with realistic history.
7. Then stop. Show me what changed in plain words, one table, and what you turned down.
   Do not deploy until I say so.

My goals, in order: pass every academy fitness test with so much room that a bad day still
passes; keep my shins healthy; 40+ push-ups and 45+ sit-ups; look strong and lean, upper body
first. Be blunt. If part of the program is pointless, say so.
```

## What is behind it

| Piece | Where |
|---|---|
| The staff: who they are, what each one checks, how they are challenged | `.claude/workflows/blp-staff-review.js` |
| What each week really asks for: sit-up reps, core sets, push-ups, neck, minutes per day | `node blue-line-prep/tools/audit.cjs 12 20` (add `--days` to read every day) |
| Goals, verified standards, rules for changing the app | `HANDOFF.md` |
| Every day as built | `PROGRAM_SPEC.md` |

The review uses about 14 agents and takes a while. For a quick question about one day, just ask.
