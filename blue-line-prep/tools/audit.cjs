// usage (repo root): node blue-line-prep/tools/audit.cjs [fromWeek] [toWeek] [--days] [--backup file.json]
// What each week actually asks for, counted from the app's own engine: sit-up reps, direct core sets,
// push-up reps, neck sets, and an ESTIMATE of minutes per day. --days also prints every day in full.
// --backup reads the file from Records → Export Backup, so doses use his real maxes and lifts.
// The minute estimates are for spotting days that do not fit, not for precision.
const fs=require("fs"),vm=require("vm"),path=require("path");
const args=process.argv.slice(2),flag=n=>args.includes(n),val=n=>{const i=args.indexOf(n);return i>=0?args[i+1]:null;};
const nums=args.filter((a,i)=>/^\d+$/.test(a)&&args[i-1]!=="--backup").map(Number);
const from=nums[0]||11,to=nums[1]||16;
const html=fs.readFileSync(path.join(__dirname,"..","..","src","blue-line-prep.html"),"utf8").split("\n");
let on=false;const eng=[];for(const l of html){if(/^const STORE="blp-v6";/.test(l))on=true;if(/^\/\* ── icons /.test(l))on=false;if(on)eng.push(l);}
const backup=val("--backup")?JSON.parse(fs.readFileSync(val("--backup"),"utf8")):null;
const sandbox={console,Date,Math,JSON,Object,Array,String,Number,RegExp,isNaN,parseInt,parseFloat,__b:backup,__r:null,__f:from,__t:to};
vm.createContext(sandbox);
vm.runInContext(eng.join("\n")+`
;(function(){
  const b=__b||{},last=k=>{const r=[...(b.scores||[])].reverse().find(x=>x[k]!=null&&x[k]!=="");return r?r[k]:null;};
  const e1={},acadPT=b.acadPT||{};
  const T=(b.tests&&b.tests.length?b.tests:MCC2701_TESTS).filter(x=>x&&x.date).map(x=>({...x,d:parseISO(x.date)})).sort((x,y)=>x.d-y.d);
  const dtf=(w,d)=>{const day=dateOf(w,d),nx=T.find(x=>x.d>=day);if(!nx)return null;const n=daysBetween(day,nx.d);return n<=(nx.d>=dateOf(ACADEMY_WK,0)?ACAD_TAPER_WINDOW:TAPER_WINDOW)?n:null;};
  LIFTS.forEach(L=>{const v=e1Track((b.lifts||[]).filter(x=>x.k===L.k));e1[L.k]=v||{squat:300,bench:225,dl:365,ohp:135,sol:200}[L.k];});
  const ctx={puMax:last("pushups")||30,suMax:last("situps")||37,run15:parseMMSS(last("run15"))||792,e1,trend:0,acadPT,dtf,testsD:T.map(x=>x.d),mock15:mock15Of(b.scores),last15:last15Of(b.scores),
    acadPlan:academyWeeks9({logged:acadLoggedOf(b.acad),ownPre:ownTotalsPre(null),ctx:{acadPT,gradT:gradOf(T)},peak:isGrad9({gradT:gradOf(T)})}),gradT:gradOf(T),screenDone:true,programDays:60,today:dateOf(__f,0)};
  const out=[];for(let w=__f;w<=__t;w++)for(let d=0;d<7;d++){const p=buildDay(w,d,dtf(w,d),ctx);
    out.push({w,d,date:isoOf(dateOf(w,d)),label:p.label,note:p.msg||p.offMsg||null,cls:p.cls||null,items:[...p.am,...p.pm].map(x=>({id:x.id,opt:!!x.opt,n:(LIBS[x.id]||{n:x.id}).n,rm:x.rm||0,sr:x.sr||(LIBS[x.id]||{}).sr||""}))});}
  __r={out,ctx:{pu:ctx.puMax,su:ctx.suMax,run15:ctx.run15,pt:Object.fromEntries(Array.from({length:__t-__f+1},(_,i)=>[__f+i,ptOf9(__f+i,ctx)]))},core:typeof CORE_IDS!=="undefined"?CORE_IDS:["kneeRaise"]};
})();`,sandbox);
const {out,ctx,core}=sandbox.__r;
const mid=(a,b)=>b?(+a+ +b)/2:+a;
function minutes(x){                                  // rough: work + rest
  const s=x.sr;
  if(x.opt)return 0;                                  // optional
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
function sit(x){const s=x.sr;let m;
  if(x.id==="suAmrap")return ctx.su;
  if(x.id==="ptSim"&&(m=/(\d+) sit-ups/.exec(s)))return +m[1];
  if(!/^su(Iso|Ladder|Pacing)$/.test(x.id))return 0;
  if((m=/≈(\d+) reps/.exec(s)))return +m[1]*(+(/^(\d+) set/.exec(s)||[0,1])[1]);
  if((m=/(\d+) sets? × (\d+) reps/.exec(s)))return m[1]*m[2];
  if((m=/(\d+) sets? × (\d+) s (?:ALL-OUT|· fast)/.exec(s)))return Math.round(m[1]*m[2]*48/60);
  return 0;}
function push(x){const s=x.sr;let m;
  if(x.id==="puAmrap")return ctx.pu;
  if(x.id==="ptSim"&&(m=/Push-ups (\d+)/.exec(s)))return +m[1];
  if(!/^pu(Iso|Clust|Pacing)$/.test(x.id))return 0;
  if((m=/≈(\d+) reps/.exec(s)))return +m[1]*(+(/^(\d+) set/.exec(s)||[0,1])[1]);
  if((m=/(\d+) sets? × (\d+) reps/.exec(s)))return m[1]*m[2];
  return 0;}
const setsOf=x=>{const m=/(\d+)(?:[–-]\d+)? sets?/.exec(x.sr);return m?+m[1]:1;};
const D=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
console.log(`Inputs: push-ups ${ctx.pu} · sit-ups ${ctx.su} · 1.5 mi ${Math.floor(ctx.run15/60)}:${String(ctx.run15%60).padStart(2,"0")}${backup?" (from his backup)":" (defaults — no backup given)"}\n`);
console.log("| Wk | Mon | PT | Sit-up reps | Sit-up days | Direct core sets | Core days | Push-up reps | Neck sets | Est. min per day (Mon–Sun, his own work) |");
console.log("|---|---|---|---|---|---|---|---|---|---|");
for(let w=from;w<=to;w++){const ds=out.filter(x=>x.w===w);let su=0,sd=0,c=0,cd=0,pu=0,nk=0;const mins=[];
  for(const d of ds){let a=0,b=0,t=0;for(const x of d.items){a+=sit(x);pu+=push(x);if(core.includes(x.id)){b+=setsOf(x);}if(/^neck/.test(x.id))nk+=setsOf(x);t+=minutes(x);}
    su+=a;if(a)sd++;c+=b;if(b)cd++;mins.push(Math.round(t));}
  console.log(`| ${w} | ${ds[0].date} | ${(ctx.pt[w]||[]).map(d=>D[d]).join(" ")||"–"} | ${su} | ${sd} | ${c} | ${cd} | ${pu} | ${nk} | ${mins.join(" · ")} |`);}
if(flag("--days"))for(const d of out){console.log(`\n${d.date} ${D[d.d]} (wk ${d.w})${d.cls?` [${d.cls}]`:""} — ${d.label}${d.note?` · ${d.note}`:""}`);for(const x of d.items)console.log(`  - ${x.n}${x.rm?` [${x.rm} run-min]`:""}${x.opt?" (optional)":""} — ${x.sr}`);}
