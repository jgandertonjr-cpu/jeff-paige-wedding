// Synthetic decision tests. Accept the same prepared engine as the other suites.
// No exports, real dates or per-session details in the fixtures or diagnostics.
"use strict";
const fs = require("node:fs"), vm = require("node:vm");

function run() {
  let passed = 0, failed = 0;
  const check = (label, ok) => {
    if (ok) passed++;
    else failed++;
    console.log((ok ? "PASS " : "FAIL ") + label);
  };
  const history = () => ({
    built:{}, done:{}, status:{}, subs:{}, runAct:{}, runLog:{}, acad:{},
    pmPain:{}, pmShape:{}, amPain:{}, flags:{}, scores:[], coach11:{}
  });
  const prior = (w, d, ago) => {
    const day = dayOf(dateOf(w, d - ago));
    return B(day.w, day.d);
  };
  const base = (w, d, ages = [4, 8, 11, 15]) => {
    const H = history();
    for (const ago of ages) {
      const k = prior(w, d, ago);
      H.runAct[k] = 20;
      H.coach11[k] = {longest:20, easy:true};
      H.built[k] = {am:[{id:"easyRun", rm:20}], pm:[]};
      H.done[k + "-am-0"] = true;
    }
    return H;
  };
  const ownPre = ownTotalsPre(null);
  const emptyPT = Object.fromEntries(Array.from({length:23}, (_, n) => [13 + n, []]));
  const day = (w, d, opt = {}) => {
    const k = B(w,d), today = dateOf(w,d), H = opt.H || base(w,d);
    const testsD = opt.tests || [parseISO(GRAD9)];
    const gradT = testsD.at(-1) || parseISO(GRAD9);
    const dtf = (a,b) => {
      const gap = testGap9(dateOf(a,b), {testsD}).until;
      return gap != null && gap <= ACAD_TAPER_WINDOW ? gap : null;
    };
    const acadPT = {...emptyPT, ...opt.pt}, status = H.status;
    const c = {
      H, status, today, acadPT, gradT, testsD, dtf, e1:{}, screenDone:true,
      trend:trendFor(H,w,d,{week:w,dow:d}), programDays:daysBetween(START,today),
      readiness:{[k]:{sleep:8,sore:1}, ...opt.ready}, scores10:[], rtr:opt.rtr,
      shortDays:opt.short == null ? {} : {[k]:opt.short}, sub:H.subs[k] || null,
      acadHardWk:hardWeeksOf(H.acad), ...runHistory9(H,today),
      acadPlan:academyWeeks9({logged:acadLoggedOf(H.acad), ownPre,
        ownDone:ownDoneOf(H,w), nowW:w, ctx:{acadPT,status,gradT,testsD}, peak:isGrad9({gradT})})
    };
    return buildDay(w,d,dtf(w,d),c);
  };
  const rows = p => [...p.am, ...p.pm];
  const has = (p, ids) => rows(p).some(x => ids.includes(x.id));
  const only = (p, id) => rows(p).length === 1 && rows(p)[0].id === id;
  const runMinutes = p => rows(p).reduce((sum,x) => sum + (+x.rm || 0), 0);
  const fast = p => has(p, ["quality","speedEnd","strides","t300","ttRun"]) || rows(p).some(x => +x.fastM > 0);
  const impact = p => runMinutes(p) > 0 || has(p, [...RUNIDS,...LOWER10,"pogo","bootWalk","obRun","primer"]);
  const idle = p => rows(p).length === 0 && p.minutes10 === 0;

  // This exception selects an existing list. It must never change a started list.
  const tue = B(12,1), H0 = history(), saved = {[B(15,2)]:true};
  const pref = effectiveShort11(H0, saved);
  check("untouched Tuesday defaults to Short without mutating saved choices",
    pref[tue] === true && pref[B(15,2)] && !(tue in saved));
  const spin = day(12,1,{H:H0, short:pref[tue]}), full = day(12,1,{H:H0, short:false});
  check("default Tuesday has exactly one easy 18-minute ride", only(spin,"z2") && spin.minutes10 === 18);
  check("explicit Tuesday choices survive and Full is still available",
    [true,false].every(v => effectiveShort11(H0,{[tue]:v})[tue] === v) && full.minutes10 > 18);
  check("an existing Full snapshot or tick prevents a new default",
    !effectiveShort11({...H0,built:{[tue]:full}}, {})[tue] &&
    !effectiveShort11({...H0,done:{[tue+"-pm-0"]:true}}, {})[tue]);
  check("the default Short snapshot survives the first save",
    effectiveShort11({...H0,built:{[tue]:spin}}, {})[tue] === true);

  const confirm = day(13,0), steady = base(13,0);
  steady.coach11[B(13,0)] = {stage:5};
  const easy = day(13,0,{H:steady}), brief = day(13,0,{short:true});
  check("opening confirmation counts breaks separately",
    runMinutes(confirm) === 12 && confirm.minutes10 === 23 && !fast(confirm));
  check("selected steady session includes setup and walking",
    runMinutes(easy) === 20 && easy.minutes10 === 28 && !fast(easy));
  check("Short keeps one timed easy exposure", [6,8].includes(runMinutes(brief)) &&
    brief.minutes10 === 16 && !fast(brief) && !has(brief, [...LOWER10,...RIDEIDS]));
  const total = day(13,5), briefTotal = day(13,5,{short:true});
  check("total body has separate full and short clocks", total.minutes10 === 42 &&
    briefTotal.minutes10 === 22 && [total,briefTotal].every(p => has(p,LOWER10) && has(p,UPPER10)));
  check("first upper opportunity is capped at 20 minutes", day(13,2).minutes10 === 20);
  check("protected evenings and school-only blocks stay free of extras",
    [[13,1],[14,2],[14,4],[26,2],[26,3],[26,4],[29,4],[29,5],[33,1],[33,3],[35,1]]
      .every(([w,d]) => idle(day(w,d))));

  // Thursday through the following Wednesday includes the booking at +6.
  // Moving just that one appointment to +7 frees the window.
  const thursday = {H:base(13,3,[3,8,11])};
  check("the last day of a forward cross-week window can veto even Short",
    !runMinutes(day(13,3,{...thursday,pt:{14:[0,2]},short:true})));
  check("a booking beyond all containing windows does not consume room",
    runMinutes(day(13,3,{...thursday,pt:{14:[0,3]},short:true})) > 0);
  const filled = base(13,3);
  filled.runLog[13] = 60;
  check("a full personal weekly total prevents an extra run", !runMinutes(day(13,3,{H:filled})));
  const entry = (run, rpe = 4) => ({type:"PT / calisthenics",run,rpe});
  const saturday = (latest, status) => {
    const H = base(14,5,[5,9,12]), k = B(14,3);
    H.acad[B(14,1)] = [entry("0")];
    if (latest) H.acad[k] = latest;
    if (status) H.status[k] = status;
    return day(14,5,{H,pt:{14:[1,3]}});
  };
  const zero = saturday([entry(0)]);
  check("light PT with confirmed zeros opens an easy replacement",
    runMinutes(zero) > 0 && !fast(zero) && !has(zero,[...RIDEIDS,...LOWER10,...UPPER10]));
  check("absent, blank and partly unknown PT hold extra impact",
    [null,[entry("")],[entry(0),entry("")],[entry(4),entry("")]].every(v => !impact(saturday(v))));
  check("a skipped personal session cannot turn unknown class work into zero",
    !impact(saturday([entry("")],"skipped")));
  check("jumps and hard work matter even at zero running minutes",
    !impact(saturday([{...entry(0),jumps:12}])) && !impact(saturday([entry(0,9)])));
  const heavyWeek = base(18,5,[6,10]);
  heavyWeek.coach11[B(18,5)] = {gap:true,fresh:true};
  const three = () => day(18,5,{H:heavyWeek,pt:{18:[0,1,2]}});
  check("an overloaded school forecast blocks a requested replacement", !impact(three()));
  for (const i of [0,1,2]) heavyWeek.acad[B(18,i)] = [entry(0)];
  const recovered = three();
  check("three light zero circuits can reopen only a short easy slot",
    runMinutes(recovered) > 0 && recovered.minutes10 === 16 && !fast(recovered));

  const w = 25, d = 5, k = B(w,d);
  const eligible = () => {
    const H = base(w,d);
    H.coach11[k] = {speed:1,stable:true};
    return H;
  };
  const pace = day(w,d,{H:eligible()});
  check("earned pace replaces the easy run without a second workout",
    fast(pace) && runMinutes(pace) > 0 && runMinutes(pace) <= 20 &&
    !has(pace,[...UPPER10,...LOWER10,...RIDEIDS]) && pace.minutes10 >= 30 && pace.minutes10 <= 40);
  const totals = eligible();
  for (const key of Object.keys(totals.runAct)) delete totals.coach11[key];
  totals.runLog[w-1] = 60;
  check("daily and weekly totals cannot establish a continuous speed base", !fast(day(w,d,{H:totals})));
  const adjacent = base(w,d,[4,5]);
  adjacent.coach11[k] = {speed:1,stable:true};
  check("adjacent efforts cannot establish the separated speed base", !fast(day(w,d,{H:adjacent})));
  check("time on the calendar cannot force speed without a selected stage", !fast(day(w,d)));
  check("Short and graded return each veto speed",
    !fast(day(w,d,{H:eligible(),short:true})) && !fast(day(w,d,{H:eligible(),rtr:2})));
  check("the full seven days on both sides of an assessment exclude speed",
    [-7,7].every(offset => !fast(day(w,d,{H:eligible(),tests:[dateOf(w,d+offset)]}))));
  const rehearsal = base(27,5);
  rehearsal.coach11[B(27,5)] = {speed:11,stable:true,paired:true};
  const partial = day(27,5,{H:rehearsal});
  const cues = p => rows(p).map(x => x.sr).join(" ");
  check("earned partial practice keeps the four-event sequence and rests",
    fast(partial) && partial.minutes10 >= 36 && partial.minutes10 <= 42 &&
    /sit[- ]?ups?.*?(?:60|100)\s*m.*?push[- ]?ups?.*?(?:400|800)\s*m/is.test(cues(partial)) &&
    /5\s*min/i.test(cues(partial)));
  rehearsal.coach11[B(27,5)].paired = false;
  check("a partial rehearsal requires both skills", !fast(day(27,5,{H:rehearsal})));
  const orderOnly = base(30,5);
  orderOnly.coach11[B(30,5)] = {speed:11,stable:true,paired:true};
  check("graded return vetoes even an order-only session", !fast(day(30,5,{H:orderOnly,rtr:2})));
  orderOnly.subs[B(30,5)] = "bike";
  check("a swap cannot leave an order-only run active", !runMinutes(day(30,5,{H:orderOnly})));
  for (const sub of ["row","bike","walk"]) {
    const H = eligible();
    H.subs[k] = sub;
    const p = day(w,d,{H});
    check(sub + " replaces the entire run", !runMinutes(p) && !fast(p) &&
      rows(p).filter(x => RIDEIDS.includes(x.id)).length === 1);
  }

  const recent = base(13,0);
  recent.amPain[prior(13,0,1)] = 1;
  const old = base(13,0);
  old.pmPain[prior(13,0,24)] = 2;
  check("first-step pain and unresolved older pain override the run",
    [recent,old].every(H => !impact(day(13,0,{H}))));
  const poor = {[B(13,0)]:{sleep:6.5,sore:1}};
  check("one short night removes impact", !impact(day(13,0,{ready:poor})));
  poor[prior(13,0,1)] = {sleep:6.5,sore:1};
  check("two short nights across a week boundary mean rest", idle(day(13,0,{ready:poor})));
  const sick = base(13,5);
  sick.status[B(13,4)] = "sick";
  check("illness cancels next-day personal work", idle(day(13,5,{H:sick})));

  const moved = [dateOf(25,2),dateOf(27,6)];
  const test = day(25,2,{tests:moved,pt:{25:[2]}});
  check("an assessment replaces overlapping PT and is counted once",
    test.assessment && only(test,"testday") && rows(test)[0].impactM === 25);
  check("the official test keeps the four events in order",
    /sit[- ]?ups?.*?300\s*m.*?push[- ]?ups?.*?1\.5\s*mi/is.test(cues(test)));
  check("a moved weekend assessment survives and the former date is released",
    only(day(27,6,{tests:moved}),"testday") && !day(33,4,{tests:moved}).assessment);
  const hold = base(27,6);
  hold.amPain[B(27,5)] = 1;
  const held = day(27,6,{H:hold,tests:moved});
  check("an assessment on hold stays visible with no warm-up",
    held.assessment && only(held,"assessmentHold") && !held.impact && !rows(held)[0].impactM);
  const overlap = base(25,2);
  overlap.status[B(25,2)] = "sick";
  check("illness supersedes even an overlapping test and PT appointment",
    only(day(25,2,{tests:moved,pt:{25:[2]},H:overlap}),"assessmentHold"));
  const extension = base(35,5);
  check("no extra sessions after the final by default", idle(day(34,0)) && idle(day(35,5)));
  extension.coach11[B(35,5)] = {passed:true,delayed:true};
  const delayed = day(35,5,{H:extension});
  check("a confirmed delay and pass allow an easy extension", runMinutes(delayed) > 0 && !fast(delayed));

  const contradictory=base(14,5,[5,9,12]), absent=B(14,3);
  contradictory.acad[B(14,1)]=[entry(0)];
  contradictory.built[absent]={am:[ACAD_PT9],pm:[]};
  contradictory.done[absent+"-am-0"]=true;
  contradictory.status[absent]="skipped";
  check("contradictory attendance keeps the reserve", !impact(day(14,5,{H:contradictory,pt:{14:[1,3]}})));
  const interrupted=base(w,d,[4]);
  interrupted.runAct[prior(w,d,4)]=4;
  interrupted.coach11[prior(w,d,4)]={longest:2,easy:true};
  interrupted.coach11[k]={stage:5};
  check("a broken effort cannot authorize a long continuous run", !impact(day(w,d,{H:interrupted})));
  const illness=eligible();
  illness.status[prior(w,d,2)]="sick";
  check("recent illness vetoes a saved speed selection",!fast(day(w,d,{H:illness})));
  const bouts=base(w,d,[4,8]);
  for(const key of Object.keys(bouts.runAct)){
    bouts.runAct[key]=12;
    bouts.coach11[key]={longest:3,easy:true};
  }
  bouts.coach11[k]={stage:1};
  check("three-minute bouts can progress to six on request",rows(day(w,d,{H:bouts})).some(x=>x.sr.includes("2 × 6 min")));
  check("reject inconsistent schedule and malformed safety fields",
    !validLog({v:6,ready:{x:null}})&&!validLog({v:6,coach11:{x:{stable:"false"}}})&&
    !validLog({v:6,coach11:{x:{stage:9}}})&&!validLog({v:6,privateSchedule:course,programStart:isoOf(dateOf(2,0))}));
  const ten=base(w,d);
  ten.built[k]={am:[],pm:[skill11(7)]};ten.done[k+"-pm-0"]=true;
  check("timed builds count as speed even without a distance",runEvidence9(ten,k).fast);
  const training = [], attendance = [];
  for (let week = 13; week <= 35; week++) for (let dow = 0; dow < 7; dow++) {
    for (const short of [false,true]) training.push({short,p:day(week,dow,{short,tests:[]})});
    if (dow < 5) attendance.push(day(week,dow,{pt:{[week]:[dow]},tests:[]}));
  }
  check("every weekday PT override is attendance only",
    attendance.every(p => only(p,"acadPT") && p.minutes10 === 0));
  check("no automatic maximum, trial, mock, boot walk or hard bike",
    training.every(({p}) => !p.mock && !p.retest &&
      !has(p,["suAmrap","puAmrap","ttRun","t300","check15","testday","bootWalk","pz"])));
  check("all academy personal sessions fit their displayed clocks",
    training.every(({short,p}) => Number.isFinite(p.minutes10) && p.minutes10 <= (short ? 22 : 45) &&
      (rows(p).length ? p.minutes10 > 0 : p.minutes10 === 0)));
  check("a personal run never stacks with a ride or lifting session",
    training.every(({p}) => !runMinutes(p) || !has(p,[...RIDEIDS,...LOWER10,...UPPER10])));
  console.log(passed + " passed, " + failed + " failed");
  return failed;
}

const engine = fs.readFileSync(process.argv[2], "utf8");
if (vm.runInNewContext(engine + "\n;(" + run.toString() + ")()", {console})) process.exitCode = 1;
