// usage: node unit.cjs <engine.js> — unit checks on the v7 rules
const fs=require("fs"),vm=require("vm");
const src=fs.readFileSync(process.argv[2],"utf8");
const harness=`
;(function(){
  const out=[];const ok=(name,cond,extra)=>out.push((cond?"PASS ":"FAIL ")+name+(extra?"  ["+extra+"]":""));
  // shinVerdict
  const v=(a,b,c,d)=>{const r=shinVerdict(a,b,c,d);return r?r.k:null;};
  ok("nothing entered → null",v(null,null,null,0)===null);
  ok("0 pain → carry",v(0,null,null,0)==="carry");
  ok("2/10 that faded, clean morning → carry",v(2,"settles",0,0)==="carry");
  ok("2/10 with no shape → ask",v(2,null,null,0)==="ask");
  ok("2/10 that stayed → backoff",v(2,"plateau",null,0)==="backoff");
  ok("3/10 → backoff",v(3,null,null,0)==="backoff");
  ok("4/10 faded → backoff",v(4,"settles",0,0)==="backoff");
  ok("morning 1/10 only → backoff",v(null,null,1,0)==="backoff");
  ok("5/10 → stop",v(5,null,null,0)==="stop");
  ok("2/10 that got worse → stop",v(2,"climbs",null,0)==="stop");
  ok("warning sign → stop",v(null,null,null,1)==="stop");
  // caps table vs engine
  const OWN=ownTotalsPre(null), acadPlan=academyWeeks9({ownPre:OWN});
  const base={puMax:30,suMax:37,run15:792,e1:{squat:300,bench:225,dl:365,ohp:135,sol:200},acadPlan,trend:0,gradT:parseISO(GRAD_T_DEFAULT),screenDone:true,programDays:30,today:new Date(2026,10,4)};
  const FAST=["quality","check15","ttRun","t300","speedEnd"];
  for(let w=5;w<=12;w++){
    const[tot,days,longest,fast]=RUN_CAPS7[w];let t=0,dn=0,lg=0,fm=0;
    for(let d=0;d<7;d++){const p=buildDay(w,d,null,base);let dm=0;[...p.am,...p.pm].forEach(x=>{if(RUNIDS.includes(x.id)){dm+=x.rm||0;if((x.rm||0)>lg)lg=x.rm;}});
      if(dm){dn++;t+=dm;}
      [...p.am,...p.pm].forEach(x=>{if(x.id==="quality"){const g=w===11?[3,4]:GP_REPS[w],gx=w===11?[1,2]:GP_EXTRA[w];fm+=g?g[0]*g[1]+(gx?gx[0]*gx[1]:0):0;}if(x.id==="check15")fm+=13;if(x.id==="ttRun")fm+=13;if(x.id==="t300")fm+=1;});}
    ok("W"+w+" total "+t+" = cap "+tot,t===tot);ok("W"+w+" run days "+dn+" = "+days,dn===days);ok("W"+w+" longest "+lg+" ≤ "+longest,lg<=longest);ok("W"+w+" fast "+fm+" ≤ "+fast,fm<=fast);
  }
  // longest-run rule: no single run >10% longer than the longest of the previous 30 days (Weeks 5–12, default plan)
  const runs=[];for(let w=1;w<=12;w++)for(let d=0;d<7;d++){const p=buildDay(w,d,null,base);let dm=0;[...p.am,...p.pm].forEach(x=>{if(RUNIDS.includes(x.id))dm+=x.rm||0;});if(dm)runs.push({t:(w-1)*7+d,dm,w,d});}
  let worst=0;runs.filter(r=>r.w>=5).forEach(r=>{const prev=runs.filter(q=>q.t<r.t&&q.t>=r.t-30).map(q=>q.dm);const mx=Math.max(...prev);const ratio=r.dm/mx;if(ratio>worst)worst=ratio;if(ratio>1.12)out.push("FAIL long-run spike W"+r.w+" d"+r.d+" "+r.dm+" vs "+mx);});
  ok("no run more than ~10% longer than the longest of the prior 30 days",worst<=1.12,"worst ratio "+worst.toFixed(3));
  // a shin flag (trend>0) removes fast running, time trials and jumps in Weeks 5–10
  let bad=0;for(let w=5;w<=11;w++)for(let d=0;d<7;d++){const p=buildDay(w,d,null,{...base,trend:1});[...p.am,...p.pm].forEach(x=>{if(["quality","check15","pogo"].includes(x.id))bad++;});}
  ok("shin flag removes goal-pace reps, time trials and jumps (Weeks 5–11)",bad===0,"left "+bad);
  // ... and takes own running out in the academy
  let own=0;for(let w=15;w<=29;w++)for(let d=0;d<7;d++){const p=buildDay(w,d,null,{...base,trend:1});[...p.am,...p.pm].forEach(x=>{if(RUNIDS.includes(x.id))own+=x.rm||0;});}
  ok("shin flag removes own running in the academy",own===0,"left "+own);
  // time-trial repeat on 28 Nov when the first was slower than 13:05
  const s7=buildDay(7,5,null,{...base,tt1Slow:true});ok("slow first time trial → repeat on Sat 28 Nov",s7.am.some(x=>x.id==="check15"));
  // missed-day handling in v7 weeks: nothing throws, notes appear
  const st={"7-0":"skipped","7-2":"skipped","7-3":"skipped","7-4":"skipped","8-5":"skipped"};
  const cx={...base,today:new Date(2026,10,20),status:st};
  let notes=0,throws=0;for(let w=5;w<=14;w++)for(let d=0;d<7;d++){try{const p=buildDay(w,d,null,cx);if(p.adjust)notes+=p.adjust.length;[...p.am,...p.pm].forEach(x=>{if(!LIBS[x.id])throw new Error("lib "+x.id);});}catch(e){throws++;out.push("THROW W"+w+" d"+d+" "+e.message);}}
  ok("missed-day handling runs without errors in Weeks 5–14",throws===0,notes+" adjustment notes");
  const tue7=buildDay(7,1,null,cx), wed7=buildDay(7,2,null,cx), sat9=buildDay(9,5,null,cx);
  ok("missed Monday → bench moves to Tuesday",tue7.pm.some(x=>x.id==="bench"));
  ok("missed Monday → goal-pace run moves to Wednesday",wed7.am.some(x=>x.id==="quality"));
  ok("missed time trial (5 Dec) → next Saturday",sat9.am.some(x=>x.id==="check15"),sat9.label);
  const sick={...base,today:new Date(2026,11,7),status:{"8-5":"skipped","9-0":"sick","9-1":"sick","9-2":"sick","9-3":"sick"}};
  const s9=buildDay(9,5,null,sick);
  ok("first week back after 4 sick days → no time trial, relabelled",!s9.am.some(x=>x.id==="check15")&&/First Week Back/.test(s9.label),s9.label);
  // 21 Dec 2026: no mock in Week 11 — full training, sit-ups twice and first, core three times
  const W11=[0,1,2,3,4,5].map(d=>buildDay(11,d,null,base)), has=(p,L)=>[...p.am,...p.pm].some(x=>L.includes(x.id));
  ok("Week 11 has no mock, max or time trial",!W11.some(p=>p.mock||has(p,["testday","t300","ttRun","check15","suAmrap","puAmrap"])));
  ok("Week 11 sit-ups twice, first in the second list",[0,2].every(d=>SU_IDS.includes(W11[d].pm[0].id)));
  ok("Week 11 core on Tue, Thu, Fri",[1,3,4].every(d=>has(W11[d],["sidePlank","deadbug","kneeRaise"])));
  const m11=(st,d)=>buildDay(11,d,null,{...base,today:new Date(2026,11,21),status:st});
  ok("Week 11 missed Monday → bench on Tuesday, no mock",has(m11({"11-0":"skipped"},1),["bench"])&&!m11({"11-1":"skipped"},2).mock);
  const w3=m11({"11-0":"skipped"},2);ok("Week 11 missed Monday → goal-pace run on Wednesday, one rep fewer",w3.am.some(x=>x.id==="quality"&&/3 × 4 min/.test(x.sr))&&!!w3.adjust);
  const aft=m11({"10-5":"skipped","10-6":"done"},0);ok("Monday after a long run moved to Sunday is easy",aft.am.some(x=>x.id==="easyRun")&&!aft.am.some(x=>x.id==="quality")&&/^Easy Run/.test(aft.label)&&!!aft.adjust,aft.label);
  ok("Monday goal-pace stays when Saturday was run",m11({},0).am.some(x=>x.id==="quality"));
  ok("Week 11 missed Wednesday → overhead press on Saturday",has(m11({"11-2":"skipped"},5),["ohp"]));
  // lift log classification: Week 6 logs now count; taper logs do not; Week 4 unchanged
  ok("Week 6 lift log counts",isEasyLog({week:6})===false);ok("Week 11 lift log counts",isEasyLog({week:11})===false);ok("Week 12 lift log is easy",isEasyLog({week:12})===true);ok("Week 4 lift log counts",isEasyLog({week:4})===false);

  /* ═══ v9 (Week 12 on) ═══ */
  const TESTS=MCC2701_TESTS.map(x=>({...x,d:parseISO(x.date)})), dtOf=T=>(w,d)=>{const day=dateOf(w,d),nx=T.find(x=>x.d>=day);if(!nx)return null;const n=daysBetween(day,nx.d),win=nx.d>=dateOf(ACADEMY_WK,0)?ACAD_TAPER_WINDOW:TAPER_WINDOW;return n<=win?n:null;};
  const mk=o=>{const T=o&&o.T||TESTS,{T:_,...r}=o||{};return{...base,testsD:T.map(x=>x.d),dtf:dtOf(T),gradT:gradOf(T),acadPT:{},...r};};
  const c0=mk(), day=(w,d,c)=>{c=c||c0;return buildDay(w,d,c.dtf(w,d),c);}, items=p=>[...p.am,...p.pm], ids=p=>items(p).map(x=>x.id);
  const hasAny=(p,L)=>items(p).some(x=>L.includes(x.id)), cnt=(w,L,c)=>[0,1,2,3,4,5].filter(d=>hasAny(day(w,d,c),L)).length;
  const runM=p=>items(p).reduce((a,x)=>a+(RUNIDS.includes(x.id)?x.rm||0:0),0);
  // every subset of PT days, every week
  const subsets=[];for(let m=0;m<32;m++)subsets.push([0,1,2,3,4].filter(i=>m>>i&1));
  const every=(L,a,z)=>{const o={};for(let w=a;w<=z;w++)o[w]=L;return o;};
  {let miss=0,su=[],core=[],dup=[],calfPT=[],hardEve=[];
  for(const pt of subsets){const acadPT=every(pt,14,29),c=mk({acadPT,acadPlan:academyWeeks9({ownPre:OWN,ctx:{acadPT}})});
    for(let w=13;w<=35;w++)for(let d=0;d<7;d++)items(day(w,d,c)).forEach(x=>{if(!LIBS[x.id])miss++;});
    for(let w=14;w<=29;w++){if(w===16||w===21)continue;
      const min=(pt.length===5?1:2)-(w===17||w===22?1:0);if(cnt(w,SU_IDS,c)<min)su.push(w+":"+pt.join(""));if(cnt(w,CORE_IDS,c)<2)core.push(w+":"+pt.join(""));
      for(let d=0;d<6;d++){const I=ids(day(w,d,c));if(new Set(I).size!==I.length)dup.push(w+"-"+d+":"+pt.join("")+" "+I.filter((x,i)=>I.indexOf(x)!==i));if(I.includes("calfStr")&&pt.includes(d+1))calfPT.push(w+"-"+d+":"+pt.join(""));}
      if(ids(day(w,4,c)).includes("pz")&&runM(day(w,5,c))>0)hardEve.push(w+":"+pt.join(""));}}
  ok("every academy week builds for all 32 PT-day patterns",miss===0,"missing "+miss);
  ok("every pattern has 2 sit-up days, a test day counting as one (1 with PT all five days)",su.length===0,su.slice(0,6).join(" "));
  ok("every pattern has 2 core days",core.length===0,core.slice(0,6).join(" "));
  ok("no exercise appears twice in one day, any pattern",dup.length===0,dup.slice(0,6).join(" | "));
  ok("no loaded calf raises the night before PT, any pattern",calfPT.length===0,calfPT.slice(0,6).join(" "));
  ok("no hard ride the night before the Saturday run, any pattern",hardEve.length===0,hardEve.slice(0,6).join(" "));}
  // running stays inside the caps
  {const lg=(per,upto)=>{const o={};for(let w=13;w<upto;w++){const n=calOf(w).pt.length;if(n)o[w]={run:n*per,per,days:n};}return o;};
  let over=[],step=[],tt=[],w19=[];
  for(const per of [15,20,25,30,45])for(const upto of [13,17,19,23,27,30]){const L=lg(per,upto),P=academyWeeks9({logged:L,ownPre:OWN,nowW:upto,ownDone:{},ctx:null});
    for(let w=13;w<=35;w++){const x=P[w],cap=RUN_CEIL[w];if(w<upto)continue;if(cap&&x.acad<=cap&&x.total>cap&&!(w===27&&x.own===14))over.push(per+"/"+upto+" W"+w+" "+x.total+">"+cap);
      if(x.own>22||x.own+x.easy>40)step.push("W"+w+" "+x.own);}
    const c=mk({acadPlan:P,today:dateOf(27,0)});if(!ids(day(27,5,c)).includes("ttRun"))tt.push(per+"/"+upto);
    if(upto>=17&&upto<=19&&per<=30&&!(P[19].own>0))w19.push(per+"/"+upto);}
  ok("weekly total stays under its ceiling whenever the academy alone does",over.length===0,over.slice(0,5).join(" | "));
  ok("no own run over 22 min, no week over 40",step.length===0,step.slice(0,5).join(" "));
  ok("17 Apr time trial is there at 15–45 min per PT",tt.length===0,tt.join(" "));
  ok("Week 19 keeps an own run at 15–30 min per PT",w19.length===0,w19.join(" "));
  ok("45 min per PT leaves no own run in Week 17",academyWeeks9({logged:lg(45,17),ownPre:OWN,nowW:17})[17].own===0);}
  // assessments: any weekday
  for(const [nm,date] of [["Mon 1 Feb","2027-02-01"],["Wed 3 Feb","2027-02-03"],["Thu 11 Mar","2027-03-11"],["Fri 9 Apr","2027-04-09"]]){
    const T=[{date,label:"PT test",d:parseISO(date)},TESTS[2]],c=mk({T}),L=[];for(let n=9;n>=-1;n--){const t=new Date(T[0].d);t.setDate(t.getDate()-n);const x=dayOf(t);L.push({n,...x,p:day(x.w,x.d,c)});}
    const bench=L.filter(x=>ids(x.p).includes("bench")).map(x=>x.n);
    ok(nm+" test: bench never two days running",!bench.some(n=>bench.includes(n-1)),bench.join(","));
    ok(nm+" test: day off three days out",L.filter(x=>x.n===3).every(x=>x.d===6||!items(x.p).filter(y=>y.id!=="acadPT").length));
    ok(nm+" test: no core, legs or carries inside 6 days",!L.some(x=>x.n<=6&&x.n>=0&&hasAny(x.p,[...CORE_IDS,"squat","dl","calfStr"])));
    ok(nm+" test: sit-ups on two days in the week before",L.filter(x=>x.n>0&&x.n<=7&&hasAny(x.p,SU_IDS)).length>=2,L.filter(x=>hasAny(x.p,SU_IDS)).map(x=>x.n).join(","));
    ok(nm+" test: no sit-ups or push-ups the day after",!L.some(x=>x.n===-1&&hasAny(x.p,[...SU_IDS,...PU_IDS])));
  }
  // sit-ups
  {let low=[],over=[];for(let sm=30;sm<=48;sm++)for(let w=12;w<=29;w++){if(w===16||w===21)continue;const x=su9(w,sm,MAX_FRI.includes(w)||w===MAX_MON);if(x.reps>suCeil9(w))over.push(w+":"+sm+"="+x.reps);if(!x.c&&x.n<2&&w!==MAX_MON)low.push(w);}
  ok("own sit-ups under the weekly ceiling for every max from 30 to 48",over.length===0,over.slice(0,6).join(" "));ok("two or three paced sets always stay",low.length===0);
  const line=(w,d,sm)=>(items(day(w,d,{...c0,suMax:sm})).find(x=>x.id==="suIso")||{}).sr;
  ok("the paced sit-up line follows his max (30, 37, 44)",new Set([30,37,44].map(m=>line(19,1,m))).size===3,line(19,1,37));
  const few=[];for(let w=12;w<=29;w++)if(cnt(w,SU_IDS)+(w===17||w===22?1:0)<2)few.push(w);ok("two sit-up days in every week from 12 to 29, a test day counting as one",few.length===0,few.join(","));
  const late=[];for(let w=13;w<=32;w++)for(let d=0;d<6;d++){const p=day(w,d),I=p.pm.map(x=>x.id),i=I.findIndex(x=>SU_IDS.includes(x));if(i>0&&!p.mock)late.push(w+"-"+d+"@"+i);}ok("sit-ups come first in the evening list",late.length===0,late.join(" "));}
  // core
  {const few=[];for(const w of [12,13,14,15,17,18,19,20,22,23,24,25,26,27,28,29])if(cnt(w,CORE_IDS)<2)few.push(w+"="+cnt(w,CORE_IDS));ok("two core days in Weeks 12–15, 17–20 and 22–29",few.length===0,few.join(" "));
  let late=0;for(let w=32;w<=33;w++)for(let d=w===32?1:0;d<7;d++)if(hasAny(day(w,d),CORE_IDS))late++;ok("no core work after Mon 17 May",late===0);}
  // Weeks 12–14
  ok("Week 12: no jumps, 50 min of running",![0,1,2,3,4,5].some(d=>hasAny(day(12,d),["pogo"]))&&[0,1,2,3,4,5].reduce((a,d)=>a+runM(day(12,d)),0)===50);
  ok("Week 12: nothing required on New Year's Day",dayKeys("12-4",day(12,4)).all.length===0);
  ok("5 Jan (exam) is empty",items(day(13,1)).length===0);ok("7 Jan has the 10 min run",runM(day(13,3))===10);
  // push-ups, bench line
  {const few=[],two=[];for(let w=15;w<=29;w++){if([16,17,21,22,29].includes(w))continue;if(cnt(w,PU_IDS)<2)few.push(w);}ok("push-ups twice a week in the academy (test weeks and Week 29 aside)",few.length===0,few.join(","));
  for(let w=13;w<=35;w++)for(let d=0;d<6;d++)items(day(w,d)).forEach(x=>{if((x.id==="bench"||x.id==="ohp")&&/2 good reps/.test(x.sr)&&/1 short of failure/.test(x.sr))two.push(w+"-"+d);});ok("never both bench lines at once",two.length===0);
  const wrong=[];for(let w=15;w<=29;w++)for(let d=0;d<5;d++){const p=day(w,d);if(p.taper!=null)continue;items(p).forEach(x=>{if(x.id==="bench"||x.id==="ohp"){const m=calOf(w).dt.includes(d);if(m!==/2 good reps/.test(x.sr))wrong.push(w+"-"+d);}});}ok("mat days get the softer last set, other days the harder one",wrong.length===0,wrong.join(" "));}
  // the 1.5 mile decides the second ride
  {const sc=(iso,t)=>({iso,run15:t,week:weekOfDate(parseISO(iso))});
  ok("no 1.5 since 22 Dec → early-December trial + 10 s",mock15Of([sc("2026-12-05","12:40")])===770);
  ok("a 1.5 logged on 28 Dec is found",mock15Of([sc("2026-12-05","12:40"),sc("2026-12-28","12:50")])===770&&last15Of([sc("2026-12-28","12:50")])===770);
  ok("nothing logged → base plan",mock15Of([])===null&&ride2of9(17,{mock15:null,last15:null})===0);
  const r=(w,m,l)=>ride2of9(w,{mock15:m,last15:l});
  ok("12:45 or better → no second ride; 12:46–13:00 → one; slower → no legs",r(17,765,null)===0&&r(17,766,null)===1&&r(17,781,null)===2&&r(19,781,760)===0&&r(23,781,760)===0&&r(20,800,null)===0);
  const p=day(17,5,{...c0,mock15:800,last15:null});ok("second-ride Saturday: own run 12 min at most, no squat, deadlift or carry",runM(p)<=12&&ids(p).includes("pz")&&!hasAny(p,["squat","dl","suitcase"]),p.label);}
  // hard PT weeks
  {const h=(...r)=>hardWeeksOf(Object.fromEntries(r.map((x,i)=>["19-"+i,[{type:"PT / calisthenics",rpe:x}]])))[19];
  ok("hard-week level: none / some / all",h(5,6)===0&&h(5,8)===1&&h(8,9)===2);
  const b=l=>day(19,2,{...c0,acadHardWk:{19:l}});ok("some hard PT → 4 × 3; all hard → easy ride",/4 × 3/.test(items(b(1))[0].sr)&&ids(b(2)).includes("z2")&&!ids(b(2)).includes("pz"));}
  // swaps and the ladder look at both lists
  {let left=[],lad=[];for(let w=12;w<=35;w++)for(let d=0;d<7;d++){if(runM(day(w,d,{...c0,sub:"bike"}))>0)left.push(w+"-"+d);const r=day(w,d,{...c0,rtr:5});if(items(r).filter(x=>RUNIDS.includes(x.id)).length>1||hasAny(r,["quality","ttRun","t300","speedEnd"]))lad.push(w+"-"+d);}
  ok("a swap leaves no running, Weeks 12–35",left.length===0,left.join(" "));ok("the return-to-run ladder replaces every run, Weeks 12–35",lad.length===0,lad.join(" "));
  let own=0;for(let w=13;w<=35;w++)for(let d=0;d<7;d++)own+=runM(day(w,d,{...c0,trend:1}));ok("a shin flag removes every own run from Week 13 to the final",own===0,own+" min left");}
  // the missed upper-body day
  {const m=(st,w,d,o)=>day(w,d,{...c0,today:dateOf(w,d),status:st,...o});
  const f=m({"19-1":"skipped"},19,4),g=m({"23-1":"skipped"},23,4);
  ok("missed Upper A → bench and pull-ups on the Upper B day",ids(g).includes("bench")&&ids(g).includes("chin")&&!ids(g).includes("curl")&&!!g.adjust,g.label);ok("… and the 60-second maxes stay",ids(f).includes("suAmrap")&&ids(f).includes("bench"));
  ok("missed bike or Saturday changes nothing",!m({"23-3":"skipped"},23,4).adjust&&!m({"22-5":"skipped"},23,1).adjust);
  const n=m({"19-4":"skipped"},20,4);ok("missed maxes move to the next free Friday",ids(n).includes("suAmrap")===!(testGap9(dateOf(20,4),c0).until<=9),"until "+testGap9(dateOf(20,4),c0).until);}
  // what he actually did
  {const bl={},st={};for(let w=11;w<=17;w++)for(let d=0;d<7;d++)bl[w+"-"+d]=JSON.parse(JSON.stringify(day(w,d)));
  const H=o=>({built:bl,status:{},subs:{},runAct:{},runLog:{},acad:{},done:{},flags:{},pmPain:{},pmShape:{},amPain:{},...o});
  ok("own minutes come from the saved days",ownDoneOf(H(),18)[12]===50&&ownDoneOf(H(),18)[13]===10);
  ok("a skipped run counts 0, a partial one its minutes, a typed total wins",ownDoneOf(H({status:{"13-3":"skipped"}}),18)[13]===0&&ownDoneOf(H({status:{"13-3":"partial"},runAct:{"13-3":"4"}}),18)[13]===4&&ownDoneOf(H({runLog:{13:7}}),18)[13]===7);
  const sw={...bl,"13-3":JSON.parse(JSON.stringify(day(13,3,{...c0,sub:"bike"})))};ok("a swapped run counts 0",ownDoneOf(H({built:sw}),18)[13]===0);
  const h1=runHistory9(H(),dateOf(15,5));ok("a gap with no missed run is not a comeback",h1.comeback===null&&h1.longest===26,JSON.stringify(h1));
  const h2=runHistory9(H({status:{"15-5":"skipped"}}),dateOf(17,5));ok("a missed run and 7+ days → easy, no longer than the last one",h2.comeback===10&&h2.backDays>=7,JSON.stringify(h2));
  const cb=day(17,5,{...c0,today:dateOf(17,5),comeback:6,backDays:14,longest:26});ok("… and the next own run follows it",runM(cb)===6&&/first run back/.test(items(cb).find(x=>x.id==="easyRun").sr));
  const lim=day(23,5,{...c0,today:dateOf(23,5),longest:10,comeback:null});ok("no own run over 110% of the longest in 30 days",runM(lim)<=11,runM(lim)+" min");
  // pain entered today
  const T={week:17,dow:5},k="17-5",ri=bl[k].am.findIndex(x=>RUNIDS.includes(x.id)),pain={pmPain:{[k]:4}};
  ok("pain before the run removes it today",trendFor(H(pain),17,5,T)>0);
  ok("pain after the run is ticked waits until tomorrow",ri>=0&&trendFor(H({...pain,done:{[k+"-am-"+ri]:true}}),17,5,T)===0&&trendFor(H({...pain,done:{[k+"-am-"+ri]:true}}),17,6,T)>0);
  ok("a warning sign after the run is ticked keeps the run on record, and counts tomorrow",trendFor(H({...pain,done:{[k+"-am-"+ri]:true},flags:{[k+"-f2"]:true}}),17,5,T)===0&&trendFor(H({...pain,done:{[k+"-am-"+ri]:true},flags:{[k+"-f2"]:true}}),17,6,T)>0);
  const T2={week:30,dow:5};bl["30-5"]=JSON.parse(JSON.stringify(day(30,5)));const i3=bl["30-5"].am.findIndex(x=>x.id==="t300"),ir=bl["30-5"].am.findIndex(x=>x.id==="ttRun"),pn={pmPain:{"30-5":4}};
  ok("mock: pain after the 300 still takes the 1.5 mile out; after both, tomorrow",trendFor(H({...pn,done:{["30-5-am-"+i3]:true}}),30,5,T2)>0&&trendFor(H({...pn,done:{["30-5-am-"+i3]:true,["30-5-am-"+ir]:true}}),30,5,T2)===0);
  ok("a flag covers the same weekday a week later (his run is weekly)",trendFor(H(pain),18,5,T)>0&&trendFor(H(pain),18,6,T)===0&&trendFor(H({pmPain:{"10-5":4}}),11,5,T)===0);
  /* simulate: pain on the day of each own run, then build his next run days */
  {const bad=[];const all={};for(let w=11;w<=33;w++)for(let d=0;d<7;d++)all[w+"-"+d]=JSON.parse(JSON.stringify(day(w,d)));
  const runDays=Object.keys(all).filter(q=>runM(all[q])>0).map(q=>q.split("-").map(Number)).sort((x,y)=>x[0]-y[0]||x[1]-y[1]);
  runDays.filter(([w])=>w>=13).forEach(([w,d],ix)=>{const q=w+"-"+d,nx=runDays[runDays.findIndex(r=>r[0]===w&&r[1]===d)+1];if(!nx)return;
    const HH=H({built:all,pmPain:{[q]:6}}),t0=dateOf(nx[0],nx[1]),c={...c0,today:t0,trend:trendFor(HH,nx[0],nx[1],{week:nx[0],dow:nx[1]}),...runHistory9(HH,t0)};
    const p=day(nx[0],nx[1],c);if(hasAny(p,["quality","ttRun","t300","speedEnd"]))bad.push(q+"→"+nx.join("-")+" "+p.label);});
  ok("shin pain on any own-run day: his next run is off or easy, never fast",bad.length===0,bad.join(" | "));}
  ok("a flag ages out for a day more than a week later",trendFor(H(pain),19,1,T)===0);}
  // ticks follow the exercises
  {const A={am:[{id:"primer"},{id:"easyRun"}],pm:[{id:"suIso"},{id:"bench"},{id:"chin"}],_sub:null},on=k=>Object.keys(k).filter(x=>k[x]).sort().join();
  ok("same list → ticks untouched",moveTicks("x",A,JSON.parse(JSON.stringify(A)),{"x-am-0":true})===null);
  ok("a removed item: the others keep their ticks",on(moveTicks("x",A,{am:[],pm:[{id:"bench"},{id:"chin"}],_sub:null},{"x-am-1":true,"x-pm-1":true,"y-am-0":true}))==="x-pm-0,y-am-0");
  ok("an item that changes list keeps its tick",on(moveTicks("x",A,{am:[{id:"bench"}],pm:[{id:"suIso"}],_sub:null},{"x-pm-1":true}))==="x-am-0");
  ok("a run that turns into another kind of run stays ticked",on(moveTicks("x",A,{am:[{id:"primer"},{id:"quality"}],pm:A.pm,_sub:null},{"x-am-0":true,"x-am-1":true}))==="x-am-0,x-am-1");
  ok("a new exercise in an old slot is not ticked",on(moveTicks("x",A,{am:A.am,pm:[{id:"suIso"},{id:"ohp"},{id:"chin"}],_sub:null},{"x-pm-1":true}))==="");
  ok("only the primer ticked, then a swap: the ride is not ticked",on(moveTicks("x",A,{am:[{id:"z2"}],pm:A.pm,_sub:"bike"},{"x-am-0":true}))==="");
  {let lost=[];for(let w=11;w<=33;w++)for(let d=0;d<7;d++)for(const sub of ["bike","row","walk"]){const p={...day(w,d),_sub:null},q={...day(w,d,{...c0,sub}),_sub:sub};const L=[...p.am.map((x,i)=>["am",i,x.id]),...p.pm.map((x,i)=>["pm",i,x.id])].filter(x=>RUNIDS.includes(x[2]));if(!L.length)continue;const z=L[L.length-1],key="k-"+z[0]+"-"+z[1];
    const a=moveTicks("k",p,q,{[key]:true})||{[key]:true},b=moveTicks("k",q,p,a)||a;if(on(b)!==key)lost.push(w+"-"+d+sub);}
  ok("swap on, then off: the run's tick comes back, Weeks 11–33",lost.length===0,lost.slice(0,6).join(" "));}
  ok("a swapped run stays ticked as the ride",on(moveTicks("x",A,{am:[{id:"z2"}],pm:A.pm,_sub:"bike"},{"x-am-1":true}))==="x-am-0");
  ok("swapped back, the tick returns to the run, not the primer",on(moveTicks("x",{am:[{id:"z2"}],pm:A.pm,_sub:"bike"},A,{"x-am-0":true}))==="x-am-1");}
  // ── what the six reviewers found (21 Dec) ──
  {const c=(o)=>({...c0,...o});
  // the cap counts what PT has really run this week
  const L={};for(let w=14;w<=18;w++)L[w]={run:calOf(w).pt.length*30,per:30,days:calOf(w).pt.length};
  const P=(w,run,days)=>academyWeeks9({logged:{...L,...(w>19?Object.fromEntries([19,20,21,22,23,24,25,26,27,28].filter(x=>x<w&&calOf(x).pt.length).map(x=>[x,{run:calOf(x).pt.length*30,per:30,days:calOf(x).pt.length}])):{}),[w]:{run,per:run/days,days}},ownPre:OWN,nowW:w});
  const bad=[];[[17,85,2],[19,90,2],[22,100,2],[23,90,1],[27,110,2],[29,110,2],[19,45,1]].forEach(([w,r,n])=>{const x=P(w,r,n)[w];if(x.total>ceil9(w)&&x.own+x.easy>0)bad.push(w+": "+r+"+"+x.own+">"+ceil9(w));});
  ok("PT that ran long this week takes his own run out",bad.length===0,bad.join(" | "));
  ok("no 14 min trial with less than 14 min of room",P(27,98,2)[27].own===0,P(27,98,2)[27].own+"");
  ok("a log with no running minutes does not teach the app that PT has none",acadLoggedOf({"17-0":[{type:"Defensive tactics",run:0}],"17-2":[{type:"PT / calisthenics",run:null}]})[17]===undefined);
  const bh={};for(let w=17;w<=22;w++)for(let d=0;d<7;d++)bh[w+"-"+d]=JSON.parse(JSON.stringify(day(w,d,c({acadPlan:{},trend:1}))));
  ok("unlogged PT counts as 20 min in the longest run",runHistory9({built:bh,status:{},acad:{}},dateOf(22,5)).longest===20,JSON.stringify(runHistory9({built:bh,status:{},acad:{}},dateOf(22,5))));
  // sick before the mock, before a test, before the final
  const sk=(w,d,st)=>day(w,d,c({today:dateOf(w,d),status:st}));
  const m=sk(30,5,{"29-4":"sick","29-5":"sick"});ok("two sick days before the mock: one easy run, no mock",!m.mock&&/First Week Back/.test(m.label)&&items(m).filter(x=>RUNIDS.includes(x.id)).length===1&&!hasAny(m,["testday","t300","ttRun"]),m.label);
  const rh=sk(32,3,{"31-5":"sick","31-6":"sick"});ok("… and the rehearsal keeps one easy run",items(rh).filter(x=>RUNIDS.includes(x.id)).length===1&&runM(rh)<=9,runM(rh)+"");
  ok("a test day and the final carry no re-entry note",!sk(17,0,{"16-3":"sick","16-4":"sick"}).adjust&&!sk(33,4,{"32-5":"sick","32-6":"sick"}).adjust);
  const t1=sk(33,3,{"33-1":"sick","33-2":"sick"});ok("the day before the final never turns into a run",runM(t1)<=1,t1.label+" "+runM(t1));
  const more=[];for(let w=13;w<=33;w++)for(let d=0;d<6;d++){const a=runM(day(w,d)),st={},x=dayOf(new Date(+dateOf(w,d)-864e5*2+432e5)),y=dayOf(new Date(+dateOf(w,d)-864e5+432e5));st[x.w+"-"+x.d]="sick";st[y.w+"-"+y.d]="sick";const p=sk(w,d,st);if(runM(p)>a)more.push(w+"-"+d+" "+a+"→"+runM(p));
    if(/Hard/.test(p.label)&&!hasAny(p,["pz"]))more.push(w+"-"+d+" "+p.label);if(/later week/.test(JSON.stringify(p)))more.push(w+"-"+d+" later week");}
  ok("coming back from sick never adds running or keeps a hard-ride title",more.length===0,more.slice(0,6).join(" | "));
  // hard PT, second ride, three PT days
  const s2=day(19,5,c({mock15:775,acadHardWk:{19:2}}));ok("all PT hard: the second ride is easy too",!hasAny(s2,["pz"])&&!/Hard/.test(s2.label),s2.label);
  const e3={19:[0,2,3],23:[0,2,3]};ok("three PT days: one hard ride on Saturday, not two",[19,23].every(w=>items(day(w,5,c({mock15:790,last15:790,acadPT:e3}))).filter(x=>x.id==="pz").length<=1));
  // hard days never back to back, swaps included
  const hb=[];for(let w=13;w<=33;w++)for(let d=1;d<6;d++)if(hasAny(day(w,d-1),["pz"])&&(hasAny(day(w,d),["pz","quality"])||hasAny(day(w,d,c({sub:"bike"})),["pz"])))if(!(w===33&&d===1))hb.push(w+"-"+d);ok("no hard ride or fast run the day after a hard ride, swapped or not (the short T−4 and T−3 sharpeners aside)",hb.length===0,hb.join(" "));
  // ladder
  const ld=[];for(let r=1;r<=8;r++)for(let w=13;w<=33;w++){let prev=false;for(let d=0;d<7;d++){const p=day(w,d,c({rtr:r})),q=runM(p),a=runM(day(w,d));if(q>Math.max(a,4))ld.push(r+": "+w+"-"+d+" "+a+"→"+q);if(q&&prev)ld.push(r+": "+w+"-"+d+" back to back");prev=q>0;}}
  ok("the ladder never runs him longer than the plan, or on two days running",ld.length===0,ld.slice(0,6).join(" | "));
  ok("no ladder run the day before the mock or the final",runM(day(30,4,c({rtr:8})))===0&&runM(day(33,3,c({rtr:8})))===0);
  // shin flag: no impact left anywhere
  const im=[];[[22,5],[31,5]].forEach(([w,d])=>{for(const o of [{trend:1},{rtr:3}]){const x=items(day(w,d,c(o))).find(x=>x.id==="obRun");if(!x||!/no jumps/.test(x.sr))im.push(w+"-"+d);}});
  [0,1,2,3,4,5].forEach(d=>{const p=day(12,d,c({trend:1}));if(/jumping jacks ·|step-back burpees ·|relaxed strides|on the road/.test(p.label+JSON.stringify(items(p).map(x=>x.sr))))im.push("12-"+d);});
  ok("shin flag: obstacle practice at a walk, Week 12 without jacks, strides or the road run",im.length===0,im.join(" "));
  const w12=day(12,5,c({trend:1}));ok("shin flag: Sat 2 Jan is a ride",runM(w12)===0&&hasAny(w12,["z2"]));
  // back after a gap, last month
  const g=[[30,5],[32,3],[33,1],[33,2],[33,3]].filter(([w,d])=>{const p=day(w,d,c({today:dateOf(w,d),comeback:8,backDays:20,backShin:true}));return hasAny(p,["t300","ttRun","quality","speedEnd","strides"])||runM(p)>8;});ok("back after a shin gap: no fast running in the last month",g.length===0,JSON.stringify(g));
  const tb=day(27,5,c({today:dateOf(27,5),comeback:11,backDays:21}));ok("back after 14+ days: 17 Apr is easy and no longer than the last run",hasAny(tb,["easyRun"])&&runM(tb)===11,runM(tb)+"");
  const ts=day(27,5,c({today:dateOf(27,5),comeback:20,backDays:10,backShin:true}));ok("a shin gap drops the 17 Apr trial",!hasAny(ts,["ttRun"]));
  ok("Wed+Thu+Fri PT: no own run on Saturday",[23,27].every(w=>{const a={[w]:[2,3,4]};return runM(day(w,5,c({acadPT:a,acadPlan:academyWeeks9({ownPre:OWN,ctx:{acadPT:a}})})))===0;}));
  // the added max, sit-ups, back work
  ok("Mon 18 Jan has both 60-second maxes and no other sit-ups or push-ups",["suAmrap","puAmrap"].every(x=>ids(day(15,0)).includes(x))&&!hasAny(day(15,0),["suIso","suLadder","puIso","puClust"]),day(15,0).label);
  const mv=sk(15,3,{"15-0":"skipped"});ok("… missed, they move to Thursday",ids(mv).includes("suAmrap")&&!ids(mv).includes("puIso"));
  ok("a missed Mon 3 May does not put near-limit work before the mock",(()=>{const p=sk(30,2,{"30-0":"skipped"});return !hasAny(p,[...SU_IDS,...PU_IDS])&&!/1 short of failure|to failure/.test(JSON.stringify(items(p)));})());
  ok("no-class Fridays from Week 19 have a third back exercise",[19,22,23,24,25,27].every(w=>ids(day(w,4)).includes("chin")));
  // moved finals: exactly one mock, 18 to 24 days out
  const fin=[];for(let n=0;n<22;n++){const f=new Date(2027,4,24+n);if(f.getDay()%6===0||isoOf(f)>"2027-06-08"||n===4)continue;const iso=isoOf(f),cc=mk({T:[...TESTS.slice(0,2),{date:iso,label:"Academy FINAL assessment",d:parseISO(iso)}]});const mk1=[];for(let w=29;w<=35;w++)for(let d=0;d<7;d++){const p=day(w,d,cc);if(p.mock)mk1.push(daysBetween(dateOf(w,d),f));if(!p.rest&&!items(p).length&&!p.offMsg)fin.push(iso+" empty "+w+"-"+d);if(/· Core$/.test(p.label)&&!hasAny(p,CORE_IDS))fin.push(iso+" "+p.label);}if(mk1.length!==1||mk1[0]<16||mk1[0]>24)fin.push(iso+" mocks "+mk1);}
  ok("a moved final has exactly one mock, 16 to 24 days before",fin.length===0,fin.slice(0,6).join(" | "));
  // tests a week apart
  const T3=[{date:"2027-02-01",d:parseISO("2027-02-01"),label:"a"},{date:"2027-02-08",d:parseISO("2027-02-08"),label:"b"},TESTS[2]];ok("no sit-ups or push-ups the day after a test, even with another a week later",!hasAny(day(17,1,mk({T:T3})),[...SU_IDS,...PU_IDS]));
  ok("carbs add up with 4 or 5 PT days too",[4,5].every(n=>{const x=carbDays9(n);return Math.abs((n===5?6:n+1)*x.hi+x.sun+(5-n)*x.other)<=30;}));}
  // ── what the second round found (21 Dec) ──
  {const c=o=>({...c0,...o}), sk=(w,d,st,o)=>day(w,d,c({today:dateOf(w,d),status:st,...o})), txt=p=>JSON.stringify(items(p).map(x=>x.sr));
  const all={};for(let w=11;w<=33;w++)for(let d=0;d<7;d++)all[w+"-"+d]=JSON.parse(JSON.stringify(day(w,d)));
  const H=(o,swaps)=>{const b={...all};(swaps||[]).forEach(k=>{const [w,d]=k.split("-").map(Number);b[k]={...JSON.parse(JSON.stringify(day(w,d,c({sub:"bike"})))),_sub:"bike"};});return{built:b,status:{},subs:{},runAct:{},runLog:{},acad:{},done:{},flags:{},pmPain:{},pmShape:{},amPain:{},...o};};
  const on=(HH,w,d,o)=>day(w,d,c({today:dateOf(w,d),trend:trendFor(HH,w,d,{week:w,dow:d}),...runHistory9(HH,dateOf(w,d)),...o}));
  // first run back, however long the gap
  const h1=H({pmPain:{"14-1":6}},["15-5","17-5","19-5","22-5"]), b1=on(h1,23,5);
  ok("72 days after a STOP: easy, no longer than the last run, with the clearance text",/only if you have been cleared/.test(txt(b1))&&!hasAny(b1,["quality","speedEnd","ttRun"])&&runM(b1)<=20,txt(b1).slice(0,120));
  const h2=H({pmPain:{"29-2":6}},["29-4"]), j=on(h2,30,4), m=on({...h2,done:{}},30,5);
  ok("STOP on 28 Apr: the 7 May jog carries the text, and the mock has no 300 and no 1.5 mile",/cleared/.test(txt(j))&&!hasAny(m,["t300","ttRun"])&&hasAny(m,["suAmrap","puAmrap"]),m.label);
  const h3=H({pmPain:{"23-5":6},status:{"24-0":"skipped","24-1":"skipped","24-2":"skipped","24-3":"skipped","24-4":"skipped"}},["24-5"]), b3=on(h3,25,2,{status:h3.status});
  ok("missed days never wipe the clearance text",runM(b3)===0||/cleared/.test(txt(b3)),txt(b3).slice(0,140));
  const h4=H({pmPain:{"11-0":6}},["11-2","11-5","12-0","12-2"]), s2=on(h4,12,5);
  ok("STOP on 21 Dec: Sat 2 Jan is one easy run, no road rehearsal",!/26 min on the road/.test(txt(s2))&&!/Rehearsal/.test(s2.label)&&(runM(s2)===0||/cleared/.test(txt(s2))),s2.label);
  ok("a flag in the last week of Week 11: no run on Mon 28 or Wed 30 Dec",[0,2].every(d=>runM(day(12,d,c({trend:1})))===0&&/Easy Ride/.test(day(12,d,c({trend:1})).label)));
  // PT-day edits in the last weeks: at most three impact days in a row, no own run on a PT day
  const four=[];for(const pt of subsets)for(const w of [29,30,31,32,33]){const cc=c({acadPT:{[w]:pt}});cc.acadPlan=academyWeeks9({ownPre:OWN,ctx:cc});let row=0;for(let d=0;d<7;d++){const p=day(w,d,cc),r=runM(p)>0,P=ptOf9(w,cc).includes(d);if(r&&P)four.push(w+"-"+d+":"+pt.join("")+" on PT day");row=r||P?row+1:0;if(row>3&&r&&!(w===33&&d===3))four.push(w+"-"+d+":"+pt.join(""));}}
  ok("changed PT days, Weeks 29–33: never a fourth impact day (the 40 s of strides before the final aside), never a run on a PT day",four.length===0,four.slice(0,8).join(" | "));
  // growth from very short runs
  const g=[6,7,9,15,20].map(n=>runM(day(25,5,c({today:dateOf(25,5),longest:n,comeback:null}))));ok("own runs grow by at least a minute, at most 10% above ten minutes",g[0]===7&&g[1]===8&&g[2]===10&&g[3]<=16&&g[4]<=22,g.join());
  ok("no 1.5-mile trial when 12 min has not been run in 30 days",!hasAny(day(27,5,c({today:dateOf(27,5),longest:7,comeback:null})),["ttRun"])&&hasAny(day(27,5,c({today:dateOf(27,5),longest:20,comeback:null})),["ttRun"]));
  // missed PT adds nothing later
  const lg={};for(let w=14;w<=26;w++){const n=calOf(w).pt.length;if(n&&w!==22)lg[w]={run:n*15,per:15,days:n};}
  const p0=academyWeeks9({logged:lg,ownPre:OWN,nowW:27,ctx:{acadPT:{},status:{}}}), p1=academyWeeks9({logged:lg,ownPre:OWN,nowW:27,ctx:{acadPT:{},status:{"22-0":"sick","22-2":"sick"}}});ok("PT days marked sick count 0 minutes, so later running does not go up",[27,28,29].every(w=>p1[w].own<=p0[w].own));
  // counting days off
  const ms=(L,s,w,d)=>{const r=missStreakBefore(Object.fromEntries(L.map(k=>[k,s])),dateOf(w,d));return r?r.days:0;};
  ok("days off: Mon–Wed is 3, across a planned day off 6, around New Year 4",ms(["27-0","27-1","27-2"],"skipped",27,5)===3&&ms(["27-1","27-2","27-3"],"skipped",27,5)===3&&ms(["28-3","28-4","29-0","29-1"],"sick",29,4)===6&&ms(["12-2","12-3","12-5"],"sick",13,3)===4,[ms(["27-0","27-1","27-2"],"skipped",27,5),ms(["28-3","28-4","29-0","29-1"],"sick",29,4),ms(["12-2","12-3","12-5"],"sick",13,3)].join());
  const m4=sk(30,5,{"30-1":"skipped","30-2":"skipped","30-3":"skipped","30-4":"skipped"});ok("four skipped days before the mock: sit-ups, push-ups, one easy run, and the title says so",/Sit-Ups . Push-Ups/.test(m4.label)&&!hasAny(m4,["t300","ttRun"])&&!/after the 300|Event 3/.test(txt(m4))&&!!m4.adjust,m4.label);
  const t4=sk(27,5,{"27-1":"skipped","27-2":"skipped","27-3":"skipped","27-4":"skipped"});ok("… before the 17 Apr trial: Easy Run, and why",!/Trial/.test(t4.label)&&/no time trial/.test(txt(t4)),t4.label);
  // a comeback never lifts more than was written
  const vol=x=>{const q=/^([0-9]+) sets? × ([0-9]+)/.exec(x.sr||"");return q?q[1]*q[2]:null;}, more=[];
  for(let w=12;w<=33;w++)for(let d=0;d<6;d++)for(const n of [3,5,8,15])for(const s of ["skipped","sick"]){const st={};for(let i=1;i<=n;i++){const y=dayOf(new Date(+dateOf(w,d)-864e5*i+432e5));if(y.w>=12)st[y.w+"-"+y.d]=s;}
    const a=day(w,d),p=sk(w,d,st);items(p).forEach(x=>{if(!["squat","dl"].includes(x.id))return;const o=items(a).find(y=>y.id===x.id);if(o&&vol(x)>vol(o))more.push(w+"-"+d+" "+x.id+" "+vol(o)+"→"+vol(x));});
    if(p.adjust&&/no max efforts/.test(p.adjust.join())&&(/ALL.OUT/.test(txt(p))||p.retest||/maxes are first today/.test(p.adjust.join())))more.push(w+"-"+d+" max "+s+n);
    if(p.adjust&&/no jumps/.test(p.adjust.join())&&/40 jumping jacks/.test(txt(p)))more.push(w+"-"+d+" jacks");
    if(/after the 300/.test(txt(p))&&!hasAny(p,["t300","speedEnd"]))more.push(w+"-"+d+" 'after the 300'");}
  ok("back from days off: no extra sets, no max, no jacks, no mention of a missing 300",more.length===0,[...new Set(more)].slice(0,8).join(" | "));
  // swaps and the ladder
  const sw=[];for(const o of [{sub:"bike"},{sub:"row"},{rtr:5},{trend:1}])for(let w=12;w<=33;w++)for(let d=0;d<6;d++){const p=day(w,d,c(o));if(/after the 300/.test(txt(p))&&!hasAny(p,["t300","speedEnd"]))sw.push(w+"-"+d+JSON.stringify(o));if(/40 jumping jacks/.test(txt(p))&&w===12&&d===2)sw.push("jacks"+JSON.stringify(o));}
  ok("swap, ladder or flag: no mention of a missing 300, no jacks",sw.length===0,sw.slice(0,6).join(" "));
  ok("swapping the 20 May mile gives an easy ride",!/hard/i.test(items(day(32,3,c({sub:"bike"}))).filter(x=>["pz","z2","acid","recov"].includes(x.id)).map(x=>x.sr).join()));
  // PT-day edits in the ordinary weeks
  const pe=[];for(const pt of subsets)for(let w=13;w<=29;w++){if(w===16||w===21)continue;const cc=c({acadPT:{[w]:pt}});cc.acadPlan=academyWeeks9({ownPre:OWN,ctx:cc});const W=[0,1,2,3,4,5].map(d=>day(w,d,cc)),tag=w+":"+pt.join("");
    if((MAX_FRI.includes(w)||w===MAX_MON)&&pt.length<5&&!W.some(p=>hasAny(p,["suAmrap"])))pe.push(tag+" no max");
    if(pt.length<=2&&w>=14&&w!==17&&w!==22&&!W.some(p=>hasAny(p,["pz"])))pe.push(tag+" no hard ride");
    if(pt.length<=3&&w>=18&&w!==22&&W.filter(p=>hasAny(p,PU_IDS)).length<2)pe.push(tag+" one push-up day");
    W.forEach((p,d)=>{if(hasAny(p,["ttRun","quality"])&&hasAny(p,["pz"]))pe.push(tag+" fast run and hard ride "+d);});
    if(w===13&&(!/Exam/i.test(W[1].label)||items(W[1]).filter(x=>x.id!=="acadPT").length))pe.push(tag+" exam "+W[1].label);}
  ok("any PT days: maxes, a hard ride and two push-up days stay, the exam day stays empty, one hard effort a day",pe.length===0,pe.slice(0,8).join(" | "));
  // a final on another date
  const F4=iso=>mk({T:[...TESTS.slice(0,2),{date:iso,label:"Academy FINAL assessment",d:parseISO(iso)}]}), f4=F4("2027-06-04");
  const u4=day(23,4,{...f4,today:dateOf(23,4),status:{"23-1":"skipped"}});ok("a moved final leaves the missed-Upper-A rule on",ids(u4).includes("bench")&&!!u4.adjust);
  const mf=[];for(const iso of ["2027-05-25","2027-05-26","2027-05-27","2027-06-02","2027-06-03","2027-06-04"]){const cc=F4(iso),f=parseISO(iso);let su=null,bench=0;for(let n=24;n>=1;n--){const t=new Date(f);t.setDate(t.getDate()-n);const x=dayOf(t),p=day(x.w,x.d,cc);if(hasAny(p,SU_IDS))su=n;if(ids(p).includes("bench"))bench++;if(n>8&&ptOf9(x.w,cc).includes(x.d)&&hasAny(p,["pz","dl"]))mf.push(iso+" hard work on PT day T-"+n);}if(su>4||su<2)mf.push(iso+" last sit-ups T-"+su);if(bench<1)mf.push(iso+" no bench");}
  ok("a moved final: sit-up touch 2–4 days out, bench stays, nothing hard on a PT evening",mf.length===0,mf.join(" | "));
  const LL={};[28,29,30].forEach(w=>{LL[w]={run:calOf(w).pt.length*35,per:35,days:calOf(w).pt.length};});LL[31]={run:105,per:35,days:3};const cf={...f4,today:dateOf(31,5)};cf.acadPlan=academyWeeks9({logged:LL,ownPre:OWN,nowW:31,ctx:cf,peak:false});ok("a moved mock drops its runs when PT has used the ceiling",runM(day(31,5,cf))===0&&/PT has used/.test(day(31,5,cf).msg||""));
  // a finished day, swapped by mistake and back
  const A={...day(12,2),_sub:null},B2={...day(12,2,c({sub:"bike"})),_sub:"bike"},full={};A.am.forEach((x,i)=>full["k-am-"+i]=true);A.pm.forEach((x,i)=>full["k-pm-"+i]=true);const x1=moveTicks("k",A,B2,full)||full,x2=moveTicks("k",B2,A,x1)||x1;ok("a finished day swapped and back stays finished",Object.keys(full).every(k=>x2[k]));
  // first session of a lift after four weeks is two sets; neck adds reps before weight; core in Week 30
  ok("squat and deadlift come back at two sets on 13 Feb, 20 Mar and 27 Mar",[[18,5],[23,5],[24,5]].every(([w,d])=>/^2 sets/.test(items(day(w,d)).find(x=>x.id==="squat"||x.id==="dl").sr)));
  ok("neck raises: no plate on 12 Mar",/no plate yet/.test(items(day(22,4)).find(x=>x.id==="neckPlate").sr));ok("Week 30 keeps a core day",cnt(30,CORE_IDS)>=1);}
  // third review: the two weeks after a shin comeback, a moved final, Week 12, history
  {const at=(w,d,o)=>day(w,d,mk({today:dateOf(w,d),...o})), text=p=>items(p).map(x=>x.sr||"").join(" ~ "), FAST=["ttRun","quality","t300","speedEnd","strides"], skippedDays=(...k)=>Object.fromEntries(k.map(x=>[x,"skipped"]));
  const f1=[];for(let w=12;w<=33;w++)for(let d=0;d<6;d++){const p=at(w,d,{soft:true,longest:25});if(hasAny(p,FAST)||/relaxed strides|4 × 60 m|jumping jacks ·|full effort/i.test(text(p).replace(/not a full effort|no strides/g,"")))f1.push(w+"-"+d+" "+p.label);}
  ok("two weeks after a shin comeback: nothing fast on any day of Weeks 12–33",f1.length===0,f1.slice(0,8).join(" | "));
  const m1=at(30,5,{soft:true});ok("8 May mock inside those two weeks: sit-ups, push-ups and one easy run, with the reason",hasAny(m1,["suAmrap"])&&hasAny(m1,["puAmrap"])&&runM(m1)===13&&/two weeks after a shin comeback/.test(m1.msg));
  const t1=at(27,5,{soft:true,longest:25});ok("17 Apr inside those two weeks: easy run, no trial",hasAny(t1,["easyRun"])&&!/Trial/.test(t1.label),t1.label);
  const sk=at(26,5,{soft:true,longest:25,status:skippedDays("26-0","26-1","26-2","26-3","26-4")});ok("days off inside those two weeks do not bring strides back",runM(sk)>0&&!/strides/.test(text(sk)));
  const j2=at(12,5,{soft:true});ok("2 Jan after a December shin flag: 20 min easy, not the 26 min rehearsal",runM(j2)===20&&/shin flag/.test(text(j2)),j2.label);
  // a flag in Week 11 with an easy run after it
  const H={built:{},status:{},done:{},acad:{},pmPain:{"11-2":6},pmShape:{},amPain:{},flags:{},runAct:{},subs:{}};[[11,0,20],[11,2,13],[11,5,20]].forEach(([w,d,m])=>{H.built[w+"-"+d]={am:[{id:"easyRun",rm:m,sr:"x"}],pm:[]};});
  const h1=runHistory9(H,dateOf(12,5));ok("a flag on 23 Dec still counts on 2 Jan, though Week 11 showed a run on 26 Dec",h1.comeback===20&&h1.backStop&&h1.soft,JSON.stringify(h1));
  // a final on another date
  const F5=(iso,o)=>mk({T:[...TESTS.slice(0,2),{date:iso,label:"Academy FINAL assessment",d:parseISO(iso)}],...o}), on=(iso,w,d,o)=>day(w,d,F5(iso,{today:dateOf(w,d),...o}));
  ok("a moved final: he runs again after a comeback, easily",runM(on("2027-05-27",30,5,{soft:true}))===13&&runM(on("2027-05-27",32,5,{comeback:9,backDays:10,backShin:true,soft:true,longest:20}))===9&&!hasAny(on("2027-05-27",32,5,{soft:true}),FAST));
  const pt5=[];for(const iso of ["2027-05-25","2027-05-26","2027-05-27","2027-06-01","2027-06-02","2027-06-03","2027-06-04"]){const c5=F5(iso);let row=0;for(let w=30;w<=34;w++)for(let d=0;d<7;d++){const p=day(w,d,c5),r=runM(p)>0,pt=ptOf9(w,c5).includes(d);if(r&&pt)pt5.push(iso+" "+w+"-"+d+" run on PT day");row=r||pt?row+1:0;if(row>3)pt5.push(iso+" "+w+"-"+d+" four in a row");}}
  ok("a moved final: no own run on a PT day, never four impact days in a row",pt5.length===0,pt5.slice(0,5).join(" | "));
  ok("final on 27 May: light evenings alternate from the first one",[0,1,2].map(d=>/Upper B/.test(on("2027-05-27",30,d).label)?"B":"A").join("")==="BAB");
  // Weeks 30 and 32 with more PT than planned
  const room=(w,days,per,d)=>{const acadPT={[w]:days},c=mk({acadPT,today:dateOf(w,d)});c.acadPlan=academyWeeks9({logged:{[w]:{run:days.length*per,per,days:days.length}},ownPre:OWN,nowW:w,ctx:c,peak:true});return[c,c.acadPlan[w].acad];};
  const [c30,a30]=room(30,[0,1,2],30,4),w30=[0,1,2,3,4,5].reduce((a,d)=>a+runM(day(30,d,c30)),0);ok("Week 30 with three PT days stays under its ceiling",a30+w30<=ceil9(30),a30+"+"+w30);
  const [c32,a32]=room(32,[0,1,4],40,3);ok("20 May: no own run when PT has used the ceiling",a32>=ceil9(32)&&runM(day(32,3,c32))===0,a32+"");
  // words
  ok("a swapped run: the other lines name the ride",["2","5","0"].every(d=>!/(straight|go straight) (after|off|into) the run/.test(text(at(12,+d,{sub:"bike"})))));
  const b7=at(13,3,{comeback:10,backDays:9,backShin:true,soft:true,longest:20});ok("7 Jan keeps its skip rule on a first run back",/if the academy ran/.test(text(at(13,3,{soft:true,longest:20})))&&/if the academy ran/.test(text(at(13,3,{status:{"13-0":"sick","13-1":"sick"}}))),text(b7).slice(0,120));
  const pm9=mk({acadPT:{19:[0,2,4]},today:dateOf(20,4),status:{"19-4":"skipped"}});ok("no catch-up maxes when last Friday had none",!hasAny(day(20,4,pm9),["suAmrap"])&&hasAny(day(20,4,mk({today:dateOf(20,4),status:{"19-4":"skipped"}})),["suAmrap"]));
  // undoing a swap on a finished day with a shin flag
  const U={built:{"19-5":{am:[{id:"z2",sr:"r"}],pm:[],_sub:"bike"}},done:{"19-5-am-0":true},subs:{},pmPain:{"19-5":4},pmShape:{},amPain:{},flags:{},status:{},acad:{}},td={week:19,dow:5};
  ok("undoing a swap on a finished, flagged day gives the run back",trendFor(U,19,5,td)===0&&trendFor({...U,done:{}},19,5,td)>0);}
  // the last month
  {const lbl=(w,d,c)=>day(w,d,c).label;
  ok("mock PFT on Sat 8 May, final on Fri 28 May",day(30,5).mock&&/FINAL ASSESSMENT/.test(lbl(33,4)),lbl(30,5));
  const c4=mk({T:[...TESTS,{date:"2027-06-04",label:"PT check",d:parseISO("2027-06-04")}]});ok("a 4 June test does not move the last month",day(30,5,c4).mock&&/FINAL ASSESSMENT/.test(lbl(33,4,c4)));
  const fm=day(30,5,{...c0,trend:1});ok("shin flag: the May mock keeps only sit-ups and push-ups",runM(fm)===0&&hasAny(fm,["suAmrap"])&&hasAny(fm,["puAmrap"]));
  ok("Week 31 has no own running",[0,1,2,3,4,5].reduce((a,d)=>a+runM(day(31,d)),0)===0);
  let row=0,worst=0;for(let w=13;w<=33;w++)for(let d=0;d<7;d++){const r=runM(day(w,d))>0||ptOf9(w,c0).includes(d);row=r?row+1:0;worst=Math.max(worst,row);}ok("never more than three impact days in a row, PT included",worst<=3,"worst "+worst);
  const tT=mk({T:[{date:"2027-06-01",label:"Final",d:parseISO("2027-06-01")}]});ok("a final moved to Tue 1 June still gets its mock and test day",[...Array(35)].some((_,i)=>{const x=dayOf(new Date(2027,4,i));return day(x.w,x.d,tT).mock;})&&/FINAL ASSESSMENT/.test(lbl(34,1,tT)));
  // after the final: training goes on to graduation (his call, 21 Dec 2026)
  ok("graduation is marked on Wed 9 June and never called certain",/Graduation Day .Expected/.test(lbl(35,2))&&items(day(35,2)).length===0&&/not announced/.test(day(35,2).offMsg)&&isoOf(dateOf(35,2))===GRAD_DAY);
  const wkRun=(w,c)=>[0,1,2,3,4,5].reduce((a,d)=>a+runM(day(w,d,c)),0), cnt=(w,I,c)=>[0,1,2,3,4,5].filter(d=>hasAny(day(w,d,c),I)).length;
  ok("Weeks 34 and 35 run, lift, and train sit-ups and core twice",[34,35].every(w=>wkRun(w)===35&&cnt(w,SU_IDS)===2&&cnt(w,CORE_IDS)===2&&cnt(w,["bench"])===1&&cnt(w,["ohp"])===1&&cnt(w,["squat","dl"])===1));
  ok("the only empty days from 31 May are graduation and the state exam",[...Array(12)].map((_,i)=>[34+Math.floor(i/6),i%6]).filter(([w,d])=>!items(day(w,d)).length).map(x=>x.join("-")).join()==="35-2,35-3");
  const bad=[];for(let n=0;n<32;n++){const f=new Date(2027,4,10+n);if(f.getDay()%6===0||isoOf(f)>"2027-06-08")continue;const iso=isoOf(f),T=[...TESTS.slice(0,2),{date:iso,label:"Academy FINAL assessment",d:parseISO(iso)}];
    for(const acadPT of [{},{34:[2],35:[1]},{34:[0,1,2],35:[0,1]}]){const c=mk({T,acadPT});c.acadPlan=academyWeeks9({ownPre:OWN,ctx:c,peak:isGrad9(c)});let row=0;
      for(let w=30;w<=35;w++){let sum=0;for(let d=0;d<7;d++){const p=day(w,d,c),r=runM(p),pt=ptOf9(w,c).includes(d),dG=daysBetween(dateOf(w,d),f);sum+=r;row=r||pt?row+1:0;
          if(r&&pt&&w>=34)bad.push(iso+" "+w+"-"+d+" run on PT day");if(row>3&&dG<0)bad.push(iso+" "+w+"-"+d+" four in a row");
          if(dG===-1||dG===-2){if(r||hasAny(p,["squat","dl","bench","ohp"]))bad.push(iso+" "+w+"-"+d+" hard inside two days");}
          else if(dG<=-3&&d===5&&!items(p).length)bad.push(iso+" "+w+"-"+d+" empty Saturday");
          if(dG<0&&(p.mock||/^T/.test(p.label)))bad.push(iso+" "+w+"-"+d+" countdown after the final: "+p.label);}
        if(w>=34&&daysBetween(dateOf(w,0),f)<0&&sum!==c.acadPlan[w].own+c.acadPlan[w].easy)bad.push(iso+" W"+w+" plan "+(c.acadPlan[w].own+c.acadPlan[w].easy)+" built "+sum);}}}
  ok("any final date: training resumes on day three and its running matches the plan",bad.length===0,bad.length+": "+bad.slice(0,6).join(" | "));
  // second review, 21 Dec 2026
  {const FX=(iso,o)=>{const c=mk({T:[...TESTS.slice(0,2),{date:iso,label:"Academy FINAL assessment",d:parseISO(iso)}],...o});c.acadPlan=academyWeeks9({ownPre:OWN,ctx:c,peak:isGrad9(c)});return c;};
  const imp=c=>{let row=0,w4=0;for(let w=33;w<=35;w++)for(let d=0;d<7;d++){row=runM(day(w,d,c))>0||ptOf9(w,c).includes(d)?row+1:0;w4=Math.max(w4,row);}return w4;};
  const p34=mk({acadPT:{34:[3,4]}});p34.acadPlan=academyWeeks9({ownPre:OWN,ctx:p34});
  const p44=mk({acadPT:{34:[0,1,2,3]}});p44.acadPlan=academyWeeks9({ownPre:OWN,ctx:p44});
  ok("D1 PT moved in Week 34: never four impact days in a row, no hard ride on PT, none of his own with 4 PT days",imp(p34)<=3&&[0,1,2,3,4,5].every(d=>!(ptOf9(34,p34).includes(d)&&hasAny(day(34,d,p34),["pz"])))&&[0,1,2,3,4,5].every(d=>!hasAny(day(34,d,p44),["pz"])&&runM(day(34,d,p44))===0),"row "+imp(p34));
  const p35=mk({acadPT:{35:[0,1]}});p35.acadPlan=academyWeeks9({ownPre:OWN,ctx:p35});ok("D1 PT moved in Week 35: graduation and exam days stay empty",/Graduation/.test(day(35,2,p35).label)&&!items(day(35,3,p35)).length&&/state certification/.test(day(35,3,p35).offMsg||""));
  const H={built:{"33-1":{am:[],pm:[{id:"quality",rm:14,sr:"x"}]},"33-2":{am:[],pm:[{id:"easyRun",rm:12,sr:"x"}]},"33-3":{am:[],pm:[{id:"strides",rm:1,sr:"x"}]},"34-2":{am:[],pm:[{id:"easyRun",rm:15,sr:"x"}]}},status:{"34-2":"skipped"},done:{},acad:{},pmPain:{},pmShape:{},amPain:{},flags:{},runAct:{},subs:{}};
  const h2=runHistory9(H,dateOf(34,5));ok("D2 the 1-minute strides before the final are not his last run",h2.comeback==null||h2.comeback>=12,JSON.stringify(h2));
  const sk3=day(35,5,mk({today:dateOf(35,5),status:{"35-0":"sick","35-1":"sick","35-4":"sick"}}));ok("D3 sick around graduation: Saturday is a comeback, not goal pace",!hasAny(sk3,FAST)&&runM(sk3)<=15,runM(sk3)+" "+sk3.label);
  ok("D4 a missed Upper A after a moved final is made up on Friday",["2027-05-27","2027-05-21"].every(iso=>hasAny(day(35,4,FX(iso,{today:dateOf(35,4),status:{"35-0":"skipped"}})),["bench"])));
  ok("D5 graduation is shown whatever the final date",["2027-06-07","2027-06-08","2027-05-21"].every(iso=>/Graduation/.test(day(35,2,FX(iso)).label)));
  const e10=FX("2027-05-10");ok("D6 an early final: his own runs come back, and the plan matches the days",[31,32,33].every(w=>{const b=[0,1,2,3,4,5].reduce((a,d)=>a+runM(day(w,d,e10)),0);return b===e10.acadPlan[w].own+e10.acadPlan[w].easy;})&&[32,33].every(w=>runM(day(w,5,e10))>0),[31,32,33].map(w=>w+":"+e10.acadPlan[w].own).join(" "));
  ok("D7 nothing fast within four days after any final",["2027-06-01","2027-06-02","2027-06-08","2027-05-28"].every(iso=>{const f=parseISO(iso);for(let w=33;w<=35;w++)for(let d=0;d<7;d++){const n=daysBetween(f,dateOf(w,d));if(n>0&&n<=4&&hasAny(day(w,d,FX(iso)),FAST))return false;}return true;}));
  // third review, 21 Dec 2026
  const txt=p=>JSON.stringify(items(p));
  ok("R1 no strides written within four days after any final",["2027-06-01","2027-06-02","2027-06-04","2027-06-08","2027-05-28"].every(iso=>{const f=parseISO(iso),c=FX(iso);for(let w=33;w<=35;w++)for(let d=0;d<7;d++){const n=daysBetween(f,dateOf(w,d));if(n>0&&n<=4&&/strides|fast/.test(txt(day(w,d,c))))return false;}return true;}));
  const mis=[];for(let n=0;n<37;n++){const f=new Date(2027,4,3+n);if(f.getDay()%6===0)continue;const iso=isoOf(f);for(const acadPT of [{},{33:[1,3]},{34:[1,2]},{35:[0,1]}]){const c=FX(iso,{acadPT});
    for(let w=30;w<=35;w++){let b=0,any=false;for(let d=0;d<6;d++){if(daysBetween(dateOf(w,d),f)<=-3){any=true;b+=runM(day(w,d,c));}}const pl=c.acadPlan[w].own+c.acadPlan[w].easy;if(any&&b!==pl)mis.push(iso+" "+JSON.stringify(acadPT)+" W"+w+" plan "+pl+" built "+b);}}}
  ok("R2 after any final, the plan's own running equals what the days build",mis.length===0,mis.length+": "+mis.slice(0,4).join(" | "));
  const e17=FX("2027-05-17");ok("R3 a Monday final: Saturday has an easy run again, and squat comes back at 2 sets",runM(day(32,5,e17))>0&&!hasAny(day(32,5,e17),FAST)&&/^2 sets/.test((items(day(32,5,e17)).find(x=>x.id==="squat"||x.id==="dl")||{}).sr||""),day(32,5,e17).label);
  ok("R4 a missed Upper A after an early final is made up",hasAny(day(33,4,FX("2027-05-17",{today:dateOf(33,4),status:{"33-1":"skipped"}})),["bench"])||hasAny(day(33,4,FX("2027-05-17",{today:dateOf(33,4),status:{"33-0":"skipped"}})),["bench"]));
  ok("R5 Sat 29 May is not bridged as an empty day when it has training",!/Back after 4/.test(JSON.stringify(day(34,1,FX("2027-05-10",{today:dateOf(34,1),status:{"33-4":"sick","34-0":"sick"}})))));
  ok("R6 PT on graduation or exam day: the words say PT",(()=>{const c=mk({acadPT:{35:[2,3]}});return /Nothing after PT/.test(day(35,2,c).offMsg)&&/PT Only/.test(day(35,3,c).label);})());
  const c7=FX("2027-06-07",{acadPT:{35:[1]}});ok("R7 one PT day in a short last week still gets its core block placed",slots9(35,c7).some(t=>t.split(" ").includes("trunk"))&&!("undefined" in slots9(35,c7)));
  ok("a PT day right after a moved final says PT, not Day Off",(()=>{const c=FX("2027-05-26",{acadPT:{33:[3]}});return /PT Only/.test(day(33,3,c).label);})());}
  const m34=day(34,4,mk({today:dateOf(34,4),status:{"34-1":"skipped"}}));ok("a missed Upper A in Week 34 is made up on Friday, at full effort",hasAny(m34,["bench"])&&/1 short of failure/.test(JSON.stringify(items(m34))));}
  // food
  {let bad=[];for(let n=0;n<=3;n++){const c=carbDays9(n),t=(n+1)*c.hi+c.sun+(5-n)*c.other;if(Math.abs(t)>30)bad.push(n+":"+t);}ok("carbs by day add up to the daily number (within 30 g a week)",bad.length===0,bad.join(" "));}
  // jumping, run caps and lift log
  ok("the calendar matches the PT-day fixtures",[14,15,18,19,31].map(w=>calOf(w).pt.join("")).join()==="13,2,012,03,013");
  __result=out;
})();`;
const sandbox={console,Date,Math,JSON,Object,Array,String,Number,RegExp,isNaN,parseInt,parseFloat,__result:null};
vm.createContext(sandbox);vm.runInContext(src+harness,sandbox);
const r=sandbox.__result;console.log(r.join("\n"));console.log("\n"+r.filter(x=>x.startsWith("PASS")).length+" passed, "+r.filter(x=>!x.startsWith("PASS")).length+" failed");
