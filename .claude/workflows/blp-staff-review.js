export const meta = {
  name: 'blp-staff-review',
  description: 'Full coaching-staff review of Blue Line Prep: specialists audit what each day really asks for, a head coach writes one change list, skeptics attack it',
  whenToUse: 'When Jeff wants the Blue Line Prep program reviewed or revised. Pass args {root, today, currentWeek, firstWeek, request, backup, notes}.',
  phases: [
    { title: 'Review', detail: 'nine specialists, each in one lane' },
    { title: 'Head coach', detail: 'one reconciled change list' },
    { title: 'Attack', detail: 'three skeptics try to break it' },
    { title: 'Final', detail: 'head coach answers every objection' },
  ],
}

const a = args || {}
const root = a.root || '.'
const first = a.firstWeek
if (!a.today || !first) throw new Error('Pass args.today (YYYY-MM-DD), args.currentWeek and args.firstWeek (the first app week that has NOT started).')

const BRIEF = `
You are on the coaching staff for one athlete, Jeff, a police cadet who trains from a phone app every day. READ ONLY: change no files.
Today is ${a.today}. The app is in Week ${a.currentWeek}. The first week that may be changed is Week ${first}: weeks already started never change.

WHAT HE ASKED FOR, in his words:
"${a.request || 'Make sure the program makes sense day to day and gets me through the academy standards with ease.'}"
${a.notes ? '\nWHAT IS KNOWN RIGHT NOW:\n' + a.notes : ''}

READ FIRST, in ${root}:
1. blue-line-prep/HANDOFF.md — goals, verified standards and sources, decision rules, evidence, and claims already found to be unsupported (section 7; do not bring those back). It is the source of truth.
2. blue-line-prep/PROGRAM_SPEC.md — every day as built, generated from the app's engine.
3. Run: node blue-line-prep/tools/audit.cjs ${first} 35${a.backup ? ' --backup ' + a.backup : ''}   (add --days and a narrower range to read days in full). It counts sit-up reps, core sets, push-up reps, neck sets and rough minutes per day.
4. src/blue-line-prep.html only where you need the code (code map: HANDOFF section 9).
${a.backup ? 'HIS REAL LOG is the JSON at ' + a.backup + ' (scores, lifts, weights, status, done, acad). Use it: what he actually did beats what was written.' : 'His log lives on his phone and was NOT provided. Say which of your conclusions would change with it, and never invent his numbers.'}

FIXED FACTS:
- Goals in order: 1.5 mile with real cushion; shins (history of shin splints, non-negotiable); push-ups 40+ and sit-ups 45+; a visibly strong build, upper body first, losing fat not muscle.
- Home gym: barbell, rack, pull-up bar, plates, dumbbells, bench, rower, Peloton, TrueForm. NO kettlebell, cables, bands or ab wheel unless you say plainly it must be bought. Academy gym from 4 Jan 2027.
- Class 2701: academy PT Mon and Wed 15:30-17:30, defensive tactics Tue and Thu, firearms range Sundays, long class days. Assessments Mon 1 Feb, Mon 8 Mar, final Fri 28 May 2027. An evening session longer than about 45 minutes will not happen.
- Running caps (RUN_CAPS7, RUN_CEIL) are hard limits. Nothing you propose may add running.
- He asked for daily shin screening to be removed. Do not bring it back.

HOW TO WORK:
- Stay in your lane. Tie every finding to a week, a day and the actual line in the program. No generic advice.
- Everything added must say what comes out or where the minutes come from.
- Check your own numbers by running the tools, not by eye. For a research claim give a link you actually opened; otherwise label it "coaching judgement".
- If the program already gets something right, say so and leave it. "No change" is a good answer.
`

const FINDINGS = {
  type: 'object', required: ['verdict', 'findings', 'keep'],
  properties: {
    verdict: { type: 'string', description: 'Two or three blunt sentences on your lane' },
    findings: { type: 'array', items: { type: 'object', required: ['severity', 'where', 'problem', 'fix', 'cost'], properties: {
      severity: { enum: ['critical', 'high', 'medium', 'low'] },
      where: { type: 'string', description: 'week, day and item, or the function/constant' },
      problem: { type: 'string', description: 'what is wrong and the evidence you checked' },
      fix: { type: 'string', description: 'exact exercise, sets, reps, rest, day and weeks' },
      cost: { type: 'string', description: 'minutes added per session, and what comes out' },
      basis: { type: 'string', description: 'link you opened, code you ran, or "coaching judgement"' },
    } } },
    plan: { type: 'string', description: 'Tables or week-by-week doses your lane owns, if any' },
    keep: { type: 'array', items: { type: 'string' } },
    needFromAthlete: { type: 'array', items: { type: 'string' } },
  },
}

const STAFF = [
  ['daily', 'DAY-TO-DAY AUDITOR. Walk every day of Weeks ' + first + ' to 19 in order, then Weeks 22, 25, 30, 32, 33, 34, 35, as if you had to do them on the real class schedule. For each: does it fit the time, is the order sensible, does any day fight the one before or after, does any instruction contradict another, is anything impossible to follow from the phone, does any week make no sense (check the week after the final assessment)? Recompute minutes yourself. This is the "does it actually make sense" job.'],
  ['core', 'CORE AND SIT-UP COACH. He says there is not enough core work and that sit-ups are getting harder again. Establish from the program what sit-up and trunk work he has actually been given since Week 5 and what comes next, and list the likely reasons his sit-ups are getting harder, ranked, with the test that would tell them apart (his 15-second splits at the mock help). Then write the core plan: which exercises (trunk flexion, anti-extension, anti-rotation, hip flexor, loaded carry), sets, reps, progression, which day and in what order, for the arrival weeks, the first two academy weeks and the rest. It must raise the 60-second sit-up score, protect the low back under heavy squats, deadlifts and duty gear, and fit. Look up what research says about core training versus sit-up practice for timed sit-up tests.'],
  ['strength', 'STRENGTH AND CONDITIONING COACH. Push-ups to 40+, lifting progression, recovery between sessions, and whether push-up and pressing volume holds up once the academy starts (check the weekly push-up reps from Week 13 on). Say exactly how much of his own test practice is needed each week when academy PT content is unknown.'],
  ['physique', 'PHYSIQUE COACH. He wants to look like someone people do not want to mess with: shoulders, upper back, traps, neck, forearms, chest, posture, and lean enough to show it. Count the weekly hard sets per muscle now and through the academy, find what is missing (check neck and forearms), and place the fewest additions that change how he looks in and out of uniform by February and by graduation. Trade, do not pile on.'],
  ['running', 'RUNNING COACH, 1.5 mile and 300 m. Check the path from the 22 Dec mock to 1 Feb, 8 Mar and 28 May under the running caps, the bike work that carries it, and what should happen for each plausible mock result. The passing line is 13:16; the aim is a cushion so big that a bad day still passes.'],
  ['injury', 'PHYSICAL THERAPIST AND LOWER-LEG SPECIALIST. Shins first, then low back, hips, shoulders, elbows, neck. Look at total load as the academy starts: boots, long days standing, PT, mat work, his own lifting and running. Set limits the other coaches must respect, including for added sit-ups, loaded trunk work and neck work.'],
  ['academy', 'POLICE ACADEMY PT AND DEFENSIVE-TACTICS INSTRUCTOR. What Mon/Wed PT and Tue/Thu mat work will demand in January, what grappling needs that he is not training (neck, grip, trunk rotation, getting off the ground), what the obstacle course needs (5 ft wall, 165 lb drag), and whether his own evening sessions on Tue/Thu, right after mat work, are placed sensibly.'],
  ['recovery', 'RECOVERY AND NUTRITION COACH. Sleep, calories, protein and total weekly stress from now to graduation. Fat loss versus performance across the arrival weeks and the academy, given he wants to look leaner and stronger. Say what gets cut first in a bad week, and check whether the program as built is recoverable.'],
  ['app', 'APP ENGINEER AND TESTER. Run sh blue-line-prep/tools/check.sh HEAD ' + (first - 1) + ' and read HANDOFF sections 1, 9 and 11. Then look for ways the app itself gives him the wrong plan on a normal day: stale text, wrong dates, targets that do not match, a dose that does not update after he logs a max, what missAdapt, reentryOf, runCaps and buildDay overlays do to newly added items, and what happens on test days. Say precisely how core, neck or other new items should be added so ticks, remembered days, missed-day moves and light weeks all still work: which functions, which id lists, which checks to add to unit.cjs.'],
]

phase('Review')
const reports = (await parallel(STAFF.map(([key, job]) => () =>
  agent(`${BRIEF}\nYOUR LANE: ${job}\n\nReturn your findings, most serious first, at most 10. Quality over quantity.`, { label: key, phase: 'Review', schema: FINDINGS })
    .then(r => r && ({ key, ...r }))))).filter(Boolean)
log(`${reports.length}/${STAFF.length} specialists reported, ${reports.reduce((n, r) => n + r.findings.length, 0)} findings`)
const missing = STAFF.map(s => s[0]).filter(k => !reports.some(r => r.key === k))
if (missing.length) log('No report from: ' + missing.join(', '))

const PLAN = {
  type: 'object', required: ['summary', 'changes', 'weeks', 'rejected', 'athleteQuestions', 'targets'],
  properties: {
    summary: { type: 'string', description: 'Plain words, under 200 words: what was wrong and what changes' },
    changes: { type: 'array', description: 'Ranked. Each one buildable without further decisions.', items: { type: 'object', required: ['id', 'title', 'why', 'spec', 'minutes', 'comesOut', 'code', 'source'], properties: {
      id: { type: 'string' }, title: { type: 'string' }, why: { type: 'string' },
      spec: { type: 'string', description: 'exact weeks, days, position in the session, sets, reps, rest, progression, wording shown to him' },
      minutes: { type: 'string' }, comesOut: { type: 'string' },
      code: { type: 'string', description: 'functions/constants to change' }, source: { type: 'string', description: 'which specialists' } } } },
    weeks: { type: 'string', description: `Markdown: every day of Weeks ${first} to 15 as they will read after the changes, a normal academy week from 17 on, and what differs in light weeks, 3-PT and 4-5-PT weeks and the graduation peak. Estimated minutes per day.` },
    targets: { type: 'string', description: 'What each mock result means and what changes because of it' },
    conflicts: { type: 'array', items: { type: 'string', description: 'who disagreed, who won, why' } },
    rejected: { type: 'array', items: { type: 'object', required: ['idea', 'reason'], properties: { idea: { type: 'string' }, reason: { type: 'string' } } } },
    athleteQuestions: { type: 'array', items: { type: 'string' } },
    answered: { type: 'array', items: { type: 'object', required: ['objection', 'answer'], properties: { objection: { type: 'string' }, answer: { type: 'string', description: 'fixed how, or why it stands' } } } },
  },
}

phase('Head coach')
const draft = await agent(`${BRIEF}
YOU ARE THE HEAD COACH. Below are your staff's reports. Write ONE change list.
- Injury limits beat performance; performance on the four tests beats looks; looks still matter to him, so do not drop them.
- He said core is missing and sit-ups are getting harder. Answer both directly.
- Keep it small enough to follow. Prefer fewer, better-placed items. Every day must fit: about 90 minutes at most before 4 Jan, about 45 on academy evenings.
- Resolve every conflict yourself. Reject what does not earn its minutes and say why.
- Verify key claims in the code or with the audit tool before relying on them.
STAFF REPORTS:
${JSON.stringify(reports)}`, { label: 'head coach', phase: 'Head coach', schema: PLAN, effort: 'high' })
if (!draft) return { reports, error: 'head coach did not return a plan' }

phase('Attack')
const VERDICT = { type: 'object', required: ['objections', 'survives'], properties: {
  survives: { type: 'boolean', description: 'true if the plan is safe to build as written' },
  objections: { type: 'array', items: { type: 'object', required: ['changeId', 'severity', 'objection', 'evidence', 'suggestedFix'], properties: {
    changeId: { type: 'string' }, severity: { enum: ['blocker', 'should-fix', 'minor'] }, objection: { type: 'string' }, evidence: { type: 'string' }, suggestedFix: { type: 'string' } } } } } }
const LENSES = [
  ['overload', 'INJURY AND OVERLOAD. Add up the real week: academy PT, mat work, range, class, plus this plan. Find the day or week that breaks him: low back, hip flexors, neck, elbows, shins, or simply no recovery before an assessment (1 Feb, 8 Mar, 28 May). Check nothing hard or new lands inside the days before a test.'],
  ['proof', 'NUMBERS AND EVIDENCE. Recompute every count, minute, date and target with the tools. Open the links behind any research claim and check they say that. Find any claim HANDOFF section 7 already banned. Would this plan really raise a 60-second sit-up score, or is it just more ab work?'],
  ['build', 'REAL LIFE AND BUILD. Read the changed days as he will see them on his phone after a class day. Is anything unclear, impossible with his equipment, or too long? Then check the code claims: positional ticks, remembered days, missed-day logic, light weeks, 3-PT and 4-5-PT templates, test tapers, the peak table. Anything unspecified that the builder would have to guess?'],
]
const attacks = (await parallel(LENSES.map(([key, job]) => () =>
  agent(`${BRIEF}\nYOU ARE A SKEPTIC. Your job is to break this plan before he trains on it. LENS: ${job}\nReport only objections you checked. Do not object for the sake of it.\nPLAN:\n${JSON.stringify(draft)}`, { label: 'attack: ' + key, phase: 'Attack', schema: VERDICT })
    .then(r => r && ({ lens: key, ...r }))))).filter(Boolean)
log(`${attacks.reduce((n, x) => n + x.objections.length, 0)} objections, ${attacks.reduce((n, x) => n + x.objections.filter(o => o.severity === 'blocker').length, 0)} blockers`)

phase('Final')
const final = await agent(`${BRIEF}
YOU ARE THE HEAD COACH. Skeptics attacked your draft. Fix what they got right, stand your ground where they are wrong, and return the COMPLETE final plan (not a diff). List every blocker and should-fix objection in "answered".
DRAFT:
${JSON.stringify(draft)}
OBJECTIONS:
${JSON.stringify(attacks)}`, { label: 'head coach: final', phase: 'Final', schema: PLAN, effort: 'high' })

return { final: final || draft, attacks, reports: reports.map(r => ({ key: r.key, verdict: r.verdict, findings: r.findings, keep: r.keep, needFromAthlete: r.needFromAthlete })), missing }
