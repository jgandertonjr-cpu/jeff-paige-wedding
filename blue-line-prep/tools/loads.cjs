// Synthetic rows only. Never print a lift, schedule, date or profile in diagnostics.
"use strict";
const fs = require("node:fs"), vm = require("node:vm");

function run() {
  let passed = 0, failed = 0;
  const check = (label, ok) => {
    if (ok) passed++;
    else failed++;
    console.log((ok ? "PASS " : "FAIL ") + label);
  };
  const today = relativeISO(25, 2), ago = n => shiftDay(today, -n);
  const rack = rack12({bar:45, pairs:[45,25,10,5,2.5], fixed:[15,50],
    adjustable:[5,10,15,20,25,30,35,40,45,50,55,60,65,70]});
  const advice = (m, lifts = [], opts = {}) =>
    weightAdvice12(m, {day:today, today, rack, lifts, ...opts});
  const row = (m, n, wt, extra = {}) => ({k:m.k, iso:ago(n), wt, reps:m.hi,
    rpe:7, unit12:m.unit, n12:m.n, top12:m.hi, ...extra});
  const full = (m, n, wt, extra) => Array.from({length:m.n}, () => row(m,n,wt,extra));
  const dose = (items, id) => prescription12(items.find(x => x.id === id));
  const total = strength11("T",false,15,5), brief = strength11("T",true,15,5);
  const prev = B(15,5), H = {built:{[prev]:{am:[],pm:total}},status:{[prev]:"done"}};
  const next = strength11("T",false,16,5,{H});
  const squat = dose(total,"squat"), dl = dose(next,"dl"), floor = dose(total,"bench");
  const calf = dose(total,"calfSol"), carry = dose(total,"suitcase");
  const previous = Array.from({length:7}, (_,d) => {
    const plan = buildDay(12,d,null,{H:{}, status:{}, e1:{}, today:dateOf(12,d), testsD:[], screenDone:true});
    return [...plan.am,...plan.pm];
  }).flat();
  const bench = dose(previous,"bench"), timed = dose(previous,"carry");
  const academy = [...next];
  for (let w=13; w<=35; w++) for (const kind of ["T","U","C"]) {
    for (const short of [false,true]) academy.push(...strength11(kind,short,w,5));
  }
  const original = JSON.stringify([previous,academy]);
  const loaded = [...previous,...academy].filter(x => x.dose10 &&
    (UPPER10.includes(x.id) || LOWER10.includes(x.id)) && x.id !== "chin");
  check("all weighted exercises have a matching set count and available starting check",
    loaded.length > 0 && loaded.every(x => {
      const m = prescription12(x);
      if (!m || m.n !== x.dose10.n || !m.lo || m.lo > m.hi) return false;
      const a = advice(m);
      return a && a.reps === m.lo && (m.unit === "bar" ? rack.bar.includes(a.wt) :
        rack.db.includes(a.wt) || m.calf && a.wt === 0);
    }));
  check("bodyweight skills never receive a working load",
    academy.filter(x => ["chin","sidePlank","puIso","suIso"].includes(x.id))
      .every(x => free12(x.id) && !prescription12(x)));
  check("alternating primary lifts retain distinct ranges and ramps",
    squat.k === "squat" && squat.lo === 4 && squat.hi === 6 && squat.ramp &&
    dl.k === "dl" && dl.lo === 3 && dl.hi === 5 && dl.ramp);
  check("shared checklist IDs distinguish floor press, barbell press and leg variations",
    floor.k !== bench.k && floor.unit === "each" && bench.unit === "bar" &&
    dose(brief,"slRDL").unit === "each" && dose(brief,"splitSq").unit === "one");
  check("Short uses the printed single-set target and full uses a range",
    dose(brief,"bench").n === 1 && dose(brief,"bench").lo === 8 && dose(brief,"bench").hi === 8 &&
    floor.n === 2 && floor.lo === 6 && floor.hi === 10);
  check("timed farmer carries are in seconds with two dumbbells",
    timed && timed.unit === "each" && /20\s*s/.test(advice(timed).target) && !/per side/.test(advice(timed).target));
  check("suitcase carries are in metres per side with one dumbbell",
    carry.unit === "one" && /20\s*m per side/.test(advice(carry).target));
  check("guidance leaves generated sessions untouched", original === JSON.stringify([previous,academy]));
  const gear = {bar:35,pairs:[10,10,2.5],fixed:[20],adjustable:[15,20]};
  const small = rack12(gear);
  check("duplicate pairs are usable once each and duplicate dumbbells collapse",
    small.bar.join() === "35,40,55,60,75,80" && small.db.join() === "15,20" &&
    small.bar.every(w => small.plates.get(w).reduce((a,p) => a+2*p,gear.bar) === w));
  check("invalid rack entries cannot be selected",
    [{bar:0},{pairs:[-5]},{fixed:[Infinity]},{adjustable:["20"]},{fixed:[],adjustable:[]}]
      .every(bad => !validRack12({...gear,...bad})));
  check("equipment changes round down without inventing plates or dumbbells",
    advice(squat,[row(squat,4,70)],{rack:small}).wt === 60 &&
    advice(floor,[row(floor,4,35)],{rack:small}).wt === 20);
  check("when the rack is too heavy, no load is prescribed",
    advice(floor,[row(floor,4,10)],{rack:small}).wt == null);
  const legacy = {k:"squat",wt:"135",reps:"6",rpe:"7",iso:ago(4)};
  const saved = JSON.stringify(legacy);
  check("a legacy barbell record informs the load without a rewrite or a promotion",
    advice(squat,[legacy,{...legacy,iso:ago(9)}]).wt === 135 && saved === JSON.stringify(legacy));
  check("no transfer from bench to floor, or from unspecified calf units",
    !advice(floor,[row(bench,1,135)]).latest && !advice(calf,[{...legacy,k:"sol"}]).latest &&
    !advice(floor,[row(floor,1,45,{unit12:"bar"})]).latest);
  check("malformed and future sets cannot displace usable evidence",
    [{iso:"bad"},{iso:ago(-1)},{reps:0},{reps:1.5},{wt:Infinity},{wt:"0xA0"},{reps:[7]},
     {rpe:[7]},{rpe:null},{rpe:11},{wt:-1}].every(bad =>
      advice(squat,[legacy,row(squat,1,200,bad)]).wt === 135));
  check("past days and holds suppress even a valid recommendation",
    !advice(squat,[legacy],{day:ago(1)}) && !advice(squat,[legacy],{hold:true}));
  check("a future preview does not learn from future logs",
    advice(squat,[legacy,row(squat,-1,180)],{day:ago(-3)}).wt === 135);
  check("age reduces matching work and expires very old records",
    advice(squat,[{...legacy,iso:ago(40)}]).wt < 135 &&
    advice(squat,[{...legacy,iso:ago(90)}]).wt < advice(squat,[{...legacy,iso:ago(40)}]).wt &&
    advice(squat,[{...legacy,iso:ago(180)}]).mode === "start");
  check("an expired failed set cannot trigger a heavier restart",
    !(advice(floor,[row(floor,180,5,{reps:1,rpe:10})]).wt > 5));
  check("a difficult bodyweight calf set cannot be reduced further",
    [1,35].every(age => advice(calf,[row(calf,age,0,{reps:2,rpe:10})]).wt == null));
  const first = row(squat,0,135), hard = {...first,rpe:9};
  check("one easy set today keeps the load and updates the count",
    advice(squat,[first]).wt === 135 && advice(squat,[first]).count === 1);
  check("a hard set lowers the next weight, a limit set ends the lift",
    advice(squat,[hard]).wt < 135 && advice(squat,[{...first,rpe:10}]).wt == null);
  check("all work sets logged suppress any extra set",
    advice(squat,[first,first]).done && advice(squat,[first,first]).wt == null);
  check("prior work below the top adds a rep at the same weight",
    advice(squat,[row(squat,4,135,{reps:4})]).wt === 135 &&
    advice(squat,[row(squat,4,135,{reps:4})]).reps === 5);
  const last = full(squat,3,135), prior = full(squat,10,135), twice = [...last,...prior];
  check("one complete day or two incomplete days cannot raise the weight",
    advice(squat,last).wt === 135 && advice(squat,[last[0],prior[0]]).wt === 135);
  check("two full days raise one step and reset reps regardless of array order",
    advice(squat,twice).wt === 140 && advice(squat,twice).reps === 4 &&
    advice(squat,[...twice].reverse()).wt === 140);
  check("partial, reduced, mismatched and interrupted days do not earn an increase",
    [{re:true},{light12:true},{top12:9},{n12:1},{reps:5},{wt:130},{rpe:9}].every(bad =>
      advice(squat,[...last,prior[0],{...prior[1],...bad}]).wt === 135) &&
    advice(squat,[...twice,row(squat,7,135)]).wt === 135);
  check("sick, skipped and partial status suppress progression",
    ["sick","skipped","partial"].every(s =>
      advice(squat,twice,{status:{[B(24,6)]:s}}).wt === 135));
  check("an easier day cannot promote a load and a missed target lowers it",
    advice(squat,twice,{light:true}).wt <= 135 &&
    advice(squat,[...prior,{...last[0],rpe:9},last[1]]).wt < 135);
  check("no oversized dumbbell step and no increase beyond the rack",
    [20,70].every(w => advice(floor,[...full(floor,3,w),...full(floor,10,w)]).wt === w));
  const home=rack12();
  check("default inventory produces only balanced loads and keeps fixed pairs",
    home.bar.length===37&&home.bar.every((wt,i)=>wt===45+10*i&&
      home.plates.get(wt).reduce((s,p)=>s+2*p,45)===wt&&
      [...new Set(home.plates.get(wt))].every(p=>home.plates.get(wt).filter(t=>t===p).length<=home.gear.pairs.filter(t=>t===p).length))&&
    home.db.at(-1)===70&&[15,50].every(w=>home.gear.fixed.includes(w))&&plateText12(home,225).includes("2 × 45"));
  check("malformed equipment blocks restore while old and new backups still work",
    validLog({v:6})&&validLog({v:6,gear12:gear})&&!validLog({v:6,gear12:{...gear,bar:0}}));
  const key=B(25,2),lock={...first,day12:key};
  check("only a matching dated set locks the workout",
    started11({lifts:[lock]},key)&&[{wt:-10},{unit12:"one"},{k:"?"},{iso:ago(-1)},{day12:prev}].every(
      bad=>!started11({lifts:[{...lock,...bad}]},key)));
  check("the completed checkbox suppresses the remaining prescription",
    advice(squat,[first],{checked:true}).done&&advice(squat,[],{checked:true}).wt==null);
  const standalone=advice(squat,[{...legacy,iso:ago(50)}],{status:{[B(18,1)]:"skipped"},rack:home});
  check("standalone legacy records on skipped days remain discounted references",
    standalone.wt>45&&standalone.wt<135&&standalone.mode==="return");
  const ended=advice(squat,[first,{...first,rpe:10}]);
  check("a limit set retains the stop warning even on the last set",
    ended.done&&ended.wt==null&&!ended.target&&ended.mode==="stop"&&ended.reason.includes("End"));
  check("hard leg work stops lower accessories without cancelling unrelated lifts",
    [calf,carry,dose(total,"slRDL")].every(m=>advice(m,[hard]).mode==="stop")&&advice(floor,[hard]).wt>0);
  const track=maxHistory12([first,hard,row(squat,4,105,{light12:true})],"squat");
  check("max tracker counts a single normal visit and separates per-knee work",
    track.length===1&&track[0]===first&&maxHistory12([row(calf,2,10)],"sol").length===0);
  const visits=[row(squat,28,135,{reps:4}),row(squat,28,135,{reps:4})],targets=[];
  for(const n of [21,14,7,0]){
    for(let i=0;i<squat.n;i++){
      const a=advice(squat,visits,{today:ago(n),day:ago(n),rack:home});
      targets.push([a.wt,a.reps].join("/"));
      visits.push(row(squat,n,a.wt,{reps:a.reps}));
    }
  }
  check("following every set target across full visits really earns one step",
    targets.join()==="135/5,135/5,135/6,135/6,135/6,135/6,145/4,145/4");
  const history=full(floor,25,15),loads=[];
  for(let n=21;n>=0;n-=3){
    const light=n%2===1;
    const a=advice(floor,history,{today:ago(n),day:ago(n),rack:home,light});
    loads.push(a.wt);
    history.push(...full(floor,n,a.wt,{reps:a.reps,light12:light}));
  }
  check("alternating full and easy sessions do not ratchet down a light pair",
    loads.every(v=>v===15));
  check("reduced work can hold but cannot raise the recent normal load",
    [125,225].every(w=>advice(squat,[...prior,...full(squat,3,w,{light12:true})],{rack:home}).wt===135));
  check("a reduced day with a missed target cannot restore the prior working weight",
    advice(squat,[...prior,...full(squat,3,125,{light12:true,rpe:9})],{rack:home}).wt<125);
  const briefFloor=dose(brief,"bench");
  const easySmall=[...full(floor,12,45),...full(briefFloor,6,10,{light12:true})];
  check("a change in rep range cannot create an oversized return from a light session",
    advice(floor,easySmall,{rack:home}).wt===10&&advice(floor,easySmall,{rack:home}).reps===8);
  check("a hard reduced set cannot prescribe above the recent normal load",
    advice(squat,[...prior,...full(squat,3,225,{rpe:9,light12:true})],{rack:home}).wt<=135);
  check("unknown weights show no target when even the smallest setting is too heavy",
    advice(move12("latRaise"),[],{rack:small}).wt==null&&!advice(move12("latRaise"),[],{rack:small}).target);
  check("different units never unlock a load on another movement",
    advice(floor,[row(bench,2,135)],{rack:home}).mode==="start"&&
    advice(carry,[row(timed,2,45)],{rack:home}).mode==="start");
  console.log(passed + " passed, " + failed + " failed");
  return failed;
}

const engine = fs.readFileSync(process.argv[2], "utf8");
if (vm.runInNewContext(engine + "\n;(" + run.toString() + ")()", {console})) process.exitCode = 1;
