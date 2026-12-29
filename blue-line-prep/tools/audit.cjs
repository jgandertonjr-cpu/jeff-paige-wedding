// usage (repo root): node blue-line-prep/tools/audit.cjs [fromWeek] [toWeek] [--days | --json] [--backup file.json] [--as-of YYYY-MM-DD] [--short]
// What each week actually asks for, counted from the app's own engine: sit-up reps, direct core sets,
// push-up reps, neck sets, and an ESTIMATE of minutes per day. --days also prints every day in full.
// --backup reads the file from Records → Export Backup, so doses use locally logged results.
// The minute estimates are for spotting days that do not fit, not for precision.
const fs=require("fs"),vm=require("vm"),path=require("path");
const args=process.argv.slice(2),flag=n=>args.includes(n),val=n=>{const i=args.indexOf(n);return i>=0?args[i+1]:null;};
const nums=args.filter((a,i)=>/^\d+$/.test(a)&&args[i-1]!=="--backup").map(Number);
const from=nums[0]||11,to=nums[1]||16;
if(from<1||to>35||from>to||flag("--backup")&&(!val("--backup")||val("--backup").startsWith("--")))throw Error("Invalid audit range or missing backup");
if(flag("--as-of")&&(!/^\d{4}-\d{2}-\d{2}$/.test(val("--as-of"))||new Date(val("--as-of")+"T00:00Z").toISOString().slice(0,10)!==val("--as-of")))throw Error("Use a real ISO date");
const html=fs.readFileSync(path.join(__dirname,"..","..","src","blue-line-prep.html"),"utf8").split("\n");
let on=false;const eng=[];for(const l of html){if(/^const STORE="blp-v6";/.test(l))on=true;if(/^\/\* ── icons /.test(l))on=false;if(on)eng.push(l);}
const asOf=val("--as-of")||null;
const backup=val("--backup")?JSON.parse(fs.readFileSync(val("--backup"),"utf8")):null;
const schedule=backup?.privateSchedule||(process.env.BLP_SCHEDULE?JSON.parse(fs.readFileSync(process.env.BLP_SCHEDULE,"utf8")):null);
if(!schedule)throw Error("Supply a local profile via BLP_SCHEDULE or a new export containing privateSchedule");
const sandbox={__schedule:schedule,console,Date,Math,JSON,Object,Array,String,Number,RegExp,isNaN,parseInt,parseFloat,__b:backup,__asOf:asOf,__short:flag("--short"),__r:null,__f:from,__t:to};
vm.createContext(sandbox);
vm.runInContext(eng.join("\n")+`
;(function(){
  if(!validSchedule(__schedule)||__b&&(!validLog(__b)||inferStart(__b)&&inferStart(__b)!==__schedule.start))throw Error("Invalid or mismatched profile");
  const b=__b||{},today=__asOf?parseISO(__asOf):todayMid(),nowW=weekOfDate(today);
  const H={done:{},built:{},acad:{},status:{},subs:{},pmPain:{},pmShape:{},amPain:{},flags:{},runAct:{},runLog:{},...b};
  const last=k=>[...(b.scores||[])].reverse().find(x=>!x.capped?.[k]&&x[k]!=null&&x[k]!==""&&(!x.iso||x.iso<=isoOf(today)));
  const e1={},acadPT=b.acadPT||{};
  const T=(Array.isArray(b.tests)?b.tests:[...(b.tests||[]),...COURSE_TESTS.filter(x=>!(b.tests||[]).some(y=>y.date===x.date))]).filter(x=>x&&x.date).map(x=>({...x,d:parseISO(x.date)})).sort((x,y)=>x.d-y.d);
  const dtf=(w,d)=>{const day=dateOf(w,d),nx=T.find(x=>x.d>=day);if(!nx)return null;const n=daysBetween(day,nx.d);return n<=(nx.d>=dateOf(ACADEMY_WK,0)?ACAD_TAPER_WINDOW:TAPER_WINDOW)?n:null;};
  LIFTS.forEach(L=>{const v=e1Track((b.lifts||[]).filter(x=>x.k===L.k));if(v)e1[L.k]=v;});
  const raw=runAnchor9(b.scores,today),pu=last("pushups"),su=last("situps"),gradT=gradOf(T),testsD=T.map(x=>x.d);
  const totals=k=>Object.fromEntries(Array.from({length:35},(_,i)=>[i+1,DAYS.reduce((n,_,d)=>n+(H.acad[B(i+1,d)]||[]).reduce((a,x)=>a+(+x[k]||0),0),0)]));
  const hard=hardWeeksOf(H.acad),status=H.status;
  const ctx={puMax:pu?.pushups||PU_BASE,suMax:su?.situps||SU_BASE,run15:raw?.sec||RUN15_ENTRY,e1,trend:0,acadPT,dtf,testsD,gradT,H,status,today,
    mock15:mock15Of(b.scores),last15:last15Of(b.scores),readiness:b.ready||{},shortDays:effectiveShort11(H,b.shortDays||{}),scores10:b.scores||[],rtr:b.rtr||null,acadHardWk:hard,acadHardAny:Object.values(hard).some(x=>x>0),acadPu:totals("pu"),acadJumps:totals("jumps"),
    acadPlan:academyWeeks9({logged:acadLoggedOf(H.acad),ownPre:ownTotalsPre(null),ownDone:ownDoneOf(H,nowW),nowW,ctx:{acadPT,gradT,testsD,status,H},peak:isGrad9({gradT})}),...runHistory9(H,today),screenDone:!!b.screen,programDays:daysBetween(START,today)};
  const out=[];for(let w=__f;w<=__t;w++)for(let d=0;d<7;d++){
    const k=B(w,d),f=H.built[k],c={...ctx,shortDays:__short?{[k]:true}:ctx.shortDays};
    let p=summaryDay9(w,d,c);
    if(f&&+dateOf(w,d)===+today&&coachDate11(w,d)&&started11(H,k))p=locked11(H,k,f,p);
    else if(f&&+dateOf(w,d)===+today&&!p.assessment&&!f.assessment&&!load10(w,d,c).skip&&(f._sub||null)===(H.subs[k]||null)){
      const rows=["am","pm"].flatMap(s=>f[s].map((x,i)=>[x,H.done[k+"-"+s+"-"+i]])).filter(([x])=>!x.opt),finished=L=>L.length&&L.every(x=>x[1]);
      const completed=finished(rows)||finished(rows.filter(([x])=>RUNIDS.includes(x.id)||x.id==="pz"));
      p=completed&&!p.impactHold&&!f.impactHold&&!painOn(H,k)&&status[k]!=="sick"&&!!f.manual10===!!c.shortDays[k]?f:preserve10(k,f,p,H.done);
    }
    const items=[...p.am,...p.pm].map(x=>({...x,opt:!!x.opt,n:strengthHow10(x)?.n||x.id,rm:x.rm||0,sr:x.sr||LIBS[x.id]?.sr||""}));
    out.push({w,d,date:isoOf(dateOf(w,d)),label:p.label,note:[p.msg,p.offMsg,...(p.why10||[]),...(p.adjust||[])].filter(Boolean).join(" "),cls:p.cls||null,items,p,acad:ctx.acadPlan[w]?.days?.[d]||null});
  }
  __r={out,ctx:{pu:ctx.puMax,su:ctx.suMax,run15:raw?.sec??null,source:{asOf:isoOf(today),pu:pu?.iso||"floor",su:su?.iso||"floor",run:raw?.date||"no score",fresh:raw?.fresh??false},pt:Object.fromEntries(Array.from({length:__t-__f+1},(_,i)=>[__f+i,ptOf9(__f+i,ctx)]))},core:typeof CORE_IDS!=="undefined"?CORE_IDS:["kneeRaise"]};
})();`,sandbox);
const {out,ctx,core}=sandbox.__r;
if(flag("--json")){process.stdout.write(JSON.stringify({out,ctx}));process.exit(0);}
const mid=(a,b)=>b?(+a+ +b)/2:+a;
function minutes(x){                                  // rough: work + rest
  const s=x.sr;
  if(x.opt)return 0;
  if(x.coachName&&Number.isFinite(x.duration))return x.duration;
  if(["bootWalk","walk"].includes(x.id)||x.id==="tender"||x.id==="slHop")return 0;      // done around the day, or a one-minute check
  if(x.id==="acadPT")return 0;
  if(x.id==="testday")return 25; if(x.id==="primer")return 3; if(x.id==="ptSim")return 15; if(x.id==="obRun")return 15;
  if(x.rm)return x.rm+(x.id==="quality"?8:2);
  const m=/^~?(\d+)(?:[–-](\d+))? min/.exec(s); if(m)return mid(m[1],m[2]);
  const st=/(\d+)(?:[–-]\d+)? sets? ?×/.exec(s)||/^(\d+) set/.exec(s), n=st?+st[1]:1;
  const secs=/×\s*(\d+)(?:[–-](\d+))? s\b/.exec(s), rp=/×\s*(\d+)(?:[–-](\d+))? reps/.exec(s), side=/\/ (?:leg|side)|per arm|each side|face up, then face down/.test(s)?2:1;
  const work=secs?mid(secs[1],secs[2])*side:(rp?mid(rp[1],rp[2])*3.5:35)*side;
  const r1=/(\d+)(?:[–-](\d+))? min rest/.exec(s), r2=/(\d+)(?:[–-](\d+))? s rest/.exec(s);
  const rest=r1?mid(r1[1],r1[2])*60:r2?mid(r2[1],r2[2]):45;
  const paired=/^paired with/.test(s.split(" · ")[1]||"");              // its rest is counted on the exercise it alternates with
  return (n*(work+(paired?0:rest)))/60+(["squat","bench","dl","ohp"].includes(x.id)?5:0.7);
}
function sit(x){if(x.dose10?.su!=null)return x.dose10.su;const s=x.sr;let m;
  if(x.id==="suAmrap")return 0;
  if(x.id==="ptSim"&&(m=/(\d+) sit-ups/.exec(s)))return +m[1];
  if(!/^su(Iso|Ladder|Pacing)$/.test(x.id))return 0;
  if((m=/≈(\d+) reps/.exec(s)))return +m[1]*(+(/^(\d+) set/.exec(s)||[0,1])[1]);
  if((m=/(\d+) sets? × (\d+) reps/.exec(s)))return m[1]*m[2];
  if((m=/(\d+) sets? × (\d+) s (?:ALL-OUT|· fast)/.exec(s)))return Math.round(m[1]*m[2]*48/60);
  return 0;}
function push(x){if(x.dose10?.pu!=null)return x.dose10.pu;const s=x.sr;let m;
  if(x.id==="puAmrap")return 0;
  if(x.id==="ptSim"&&(m=/Push-ups (\d+)/.exec(s)))return +m[1];
  if(!/^pu(Iso|Clust|Pacing)$/.test(x.id))return 0;
  if((m=/≈(\d+) reps/.exec(s)))return +m[1]*(+(/^(\d+) set/.exec(s)||[0,1])[1]);
  if((m=/(\d+) sets? × (\d+) reps/.exec(s)))return m[1]*m[2];
  return 0;}
const setsOf=x=>{if(x.dose10?.n)return x.dose10.n;const m=/(\d+)(?:[–-]\d+)? sets?/.exec(x.sr);return m?+m[1]:1;};
const D=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
console.log(`As of ${ctx.source.asOf} · push-ups ${ctx.pu} (${ctx.source.pu}) · sit-ups ${ctx.su} (${ctx.source.su}) · 1.5 mi ${ctx.run15==null?"no measured result":ctx.run15+" s on "+ctx.source.run+(ctx.source.fresh?"":" (historical)")}\nTargets only. Max sets are exposures, not predicted reps. PT and boot wear are separate.\n`);
console.log("| Wk | Mon | PT | Sit-up reps | Sit-up days | Direct core sets | Core days | Push-up reps | Neck sets | Est. min per day (Mon–Sun, his own work) |");
console.log("|---|---|---|---|---|---|---|---|---|---|");
for(let w=from;w<=to;w++){const ds=out.filter(x=>x.w===w);let su=0,sd=0,c=0,cd=0,pu=0,nk=0;const mins=[];
  for(const d of ds){let a=0,b=0,t=0;for(const x of d.items){a+=sit(x);pu+=push(x);if(core.includes(x.id)){b+=setsOf(x);}if(/^neck/.test(x.id))nk+=setsOf(x);t+=minutes(x);}
    su+=a;if(a||d.items.some(x=>x.id==="suAmrap"))sd++;c+=b;if(b)cd++;mins.push(d.p.assessment||d.p.rest?0:d.p.minutes10??Math.round(t));}
  console.log(`| ${w} | ${ds[0].date} | ${(ctx.pt[w]||[]).map(d=>D[d]).join(" ")||"–"} | ${su} | ${sd} | ${c} | ${cd} | ${pu} | ${nk} | ${mins.join(" · ")} |`);}
if(flag("--days"))for(const d of out){console.log(`\n${d.date} ${D[d.d]} (wk ${d.w})${d.cls?` [${d.cls}]`:""} — ${d.label}${d.note?` · ${d.note}`:""}`);for(const x of d.items)console.log(`  - ${x.n}${x.rm?` [${x.rm} run-min]`:""}${x.opt?" (optional)":""} — ${x.sr}`);}
