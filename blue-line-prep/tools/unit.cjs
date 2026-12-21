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
  {let low=[],over=[];for(let sm=30;sm<=48;sm++)for(let w=12;w<=29;w++){if(w===16||w===21)continue;const x=su9(w,sm,MAX_FRI.includes(w));if(x.reps>suCeil9(w))over.push(w+":"+sm+"="+x.reps);if(!x.c&&x.n<2)low.push(w);}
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
  ok("a warning sign counts today either way",trendFor(H({...pain,done:{[k+"-am-"+ri]:true},flags:{[k+"-f2"]:true}}),17,5,T)>0);
  ok("a flag ages out for a day more than a week later",trendFor(H(pain),19,1,T)===0);}
  // ticks follow the exercises
  {const A={am:[{id:"primer"},{id:"easyRun"}],pm:[{id:"suIso"},{id:"bench"},{id:"chin"}],_sub:null},on=k=>Object.keys(k).filter(x=>k[x]).sort().join();
  ok("same list → ticks untouched",moveTicks("x",A,JSON.parse(JSON.stringify(A)),{"x-am-0":true})===null);
  ok("a removed item: the others keep their ticks",on(moveTicks("x",A,{am:[],pm:[{id:"bench"},{id:"chin"}],_sub:null},{"x-am-1":true,"x-pm-1":true,"y-am-0":true}))==="x-pm-0,y-am-0");
  ok("an item that changes list keeps its tick",on(moveTicks("x",A,{am:[{id:"bench"}],pm:[{id:"suIso"}],_sub:null},{"x-pm-1":true}))==="x-am-0");
  ok("a new exercise in an old slot is not ticked",on(moveTicks("x",A,{am:[{id:"primer"},{id:"quality"}],pm:A.pm,_sub:null},{"x-am-0":true,"x-am-1":true}))==="x-am-0");
  ok("a swapped run stays ticked as the ride",on(moveTicks("x",A,{am:[{id:"z2"}],pm:A.pm,_sub:"bike"},{"x-am-1":true}))==="x-am-0");
  ok("swapped back, the tick returns to the run, not the primer",on(moveTicks("x",{am:[{id:"z2"}],pm:A.pm,_sub:"bike"},A,{"x-am-0":true}))==="x-am-1");}
  // the last month
  {const lbl=(w,d,c)=>day(w,d,c).label;
  ok("mock PFT on Sat 8 May, final on Fri 28 May",day(30,5).mock&&/FINAL ASSESSMENT/.test(lbl(33,4)),lbl(30,5));
  const c4=mk({T:[...TESTS,{date:"2027-06-04",label:"PT check",d:parseISO("2027-06-04")}]});ok("a 4 June test does not move the last month",day(30,5,c4).mock&&/FINAL ASSESSMENT/.test(lbl(33,4,c4)));
  const fm=day(30,5,{...c0,trend:1});ok("shin flag: the May mock keeps only sit-ups and push-ups",runM(fm)===0&&hasAny(fm,["suAmrap"])&&hasAny(fm,["puAmrap"]));
  ok("Week 31 has no own running",[0,1,2,3,4,5].reduce((a,d)=>a+runM(day(31,d)),0)===0);
  let row=0,worst=0;for(let w=13;w<=33;w++)for(let d=0;d<7;d++){const r=runM(day(w,d))>0||ptOf9(w,c0).includes(d);row=r?row+1:0;worst=Math.max(worst,row);}ok("never more than three impact days in a row, PT included",worst<=3,"worst "+worst);
  const tT=mk({T:[{date:"2027-06-01",label:"Final",d:parseISO("2027-06-01")}]});ok("a final moved to Tue 1 June still gets its mock and test day",[...Array(35)].some((_,i)=>{const x=dayOf(new Date(2027,4,i));return day(x.w,x.d,tT).mock;})&&/FINAL ASSESSMENT/.test(lbl(34,1,tT)));
  ok("the program ends on 8 June",/Program Complete/.test(lbl(35,1))&&items(day(35,2)).length===0);}
  // food
  {let bad=[];for(let n=0;n<=3;n++){const c=carbDays9(n),t=(n+1)*c.hi+c.sun+(5-n)*c.other;if(Math.abs(t)>30)bad.push(n+":"+t);}ok("carbs by day add up to the daily number (within 30 g a week)",bad.length===0,bad.join(" "));}
  // jumping, run caps and lift log
  ok("the calendar matches the PT-day fixtures",[14,15,18,19,31].map(w=>calOf(w).pt.join("")).join()==="13,2,012,03,013");
  __result=out;
})();`;
const sandbox={console,Date,Math,JSON,Object,Array,String,Number,RegExp,isNaN,parseInt,parseFloat,__result:null};
vm.createContext(sandbox);vm.runInContext(src+harness,sandbox);
const r=sandbox.__result;console.log(r.join("\n"));console.log("\n"+r.filter(x=>x.startsWith("PASS")).length+" passed, "+r.filter(x=>!x.startsWith("PASS")).length+" failed");
