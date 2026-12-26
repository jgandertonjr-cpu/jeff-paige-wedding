/* Reproducible synthetic schedule tests. TZ=America/New_York node fuzz.cjs /path/to/extracted-engine.js */
"use strict";
const fs=require("node:fs"),vm=require("node:vm");
function run(){
  let seed=0x1eaf7027;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor((seed/0x100000000)*n);};
  const failures={},counts={},samples={},OWN=ownTotalsPre(null),items=p=>p.am.concat(p.pm);
  const check=(name,cond,key)=>{counts[name]=(counts[name]||0)+1;
    if(!cond){failures[name]=(failures[name]||0)+1;const L=samples[name]||=[];if(L.length<4)L.push(key);}};
  const dates=COURSE_TESTS.map(t=>parseISO(t.date)),old=dates.slice(0,2);
  const history=()=>({status:{},built:{},done:{},acad:{},subs:{},runAct:{},runLog:{},pmPain:{},pmShape:{},amPain:{},flags:{}});
  const make=(w,d,final,opt={})=>{
    const today=dateOf(w,d),testsD=final?[...old,final]:old;
    const dtf=(a,b)=>{const day=dateOf(a,b),target=testsD.find(x=>x>=day);if(!target)return null;const n=daysBetween(day,target);return n<=ACAD_TAPER_WINDOW?n:null;};
    const c={today,gradT:final||parseISO(GRAD9),testsD,dtf,acadPT:{},e1:{},trend:0,H:history(),shortDays:{},readiness:{},...opt};
    c.status=c.H.status;c.acadHardWk=hardWeeksOf(c.H.acad);
    Object.assign(c,runHistory9(c.H,today));
    c.acadPlan=academyWeeks9({logged:acadLoggedOf(c.H.acad),ownPre:OWN,ownDone:ownDoneOf(c.H,w),nowW:w,
      ctx:{acadPT:c.acadPT,status:c.status,gradT:c.gradT,testsD},peak:isGrad9(c)});
    return c;
  };
  const checkDay=(w,d,c,tag)=>{
    const day=dateOf(w,d),key=B(w,d),p=summaryDay9(w,d,c),A=items(p),ids=A.map(x=>x.id),some=L=>L.some(x=>ids.includes(x));
    const test=c.testsD.some(t=>+t===+day),pt=w>=13&&ptOf9(w,c).includes(d)&&!test;
    const run=A.filter(x=>RUNIDS.includes(x.id)),own=run.reduce((a,x)=>a+(x.rm||0),0)+(p.mock?A.find(x=>x.id==="testday")?.impactM||0:0);
    const ctx=tag+" "+isoOf(day)+" "+ids.join(",");
    check("exactly one event on each assessment date",test?!!p.assessment&&A.length===1&&some(["testday","assessmentHold"]):!p.assessment,ctx);
    check("scheduled PT survives, including a held day",ids.filter(x=>x==="acadPT").length===+pt,ctx);
    check("no missing library rows",A.every(x=>LIBS[x.id]),ctx);
    check("one occurrence per exercise",new Set(ids).size===ids.length,ctx);
    if(c.H.pmPain[key]>0||c.H.flags[key+"-f0"]){
      check("current shin warning vetoes discretionary impact and leg loading",!run.length&&!some(["squat","dl","splitSq","slRDL","calfSol","calfStr","carry","suitcase","bootWalk","pogo","obRun","slHop","primer","pz"]),ctx);
      if(test)check("test on warning day is explicitly held",some(["assessmentHold"]),ctx);
    }
    if(test)return p;
    const red=c.readiness[key]?.sore===9,hot=(c.H.acad[key]||[]).some(x=>x.rpe>=8);
    if(red||hot||c.status[key]==="sick"||key==="26-3"||key==="26-4")
      check("stop days leave no personal training",A.every(x=>["acadPT","tender"].includes(x.id)),ctx);
    if(c.H.subs[key])check("a requested substitution removes running",!run.length,ctx);
    if(c.conflict)check("contradictory run record cannot unlock impact",!run.length,ctx);
    if(c.shortDays[key])check("short mode <=30 minutes and no max or hard bike",!(p.minutes10>30)&&!some(["suAmrap","puAmrap","pz","ttRun","t300"]),ctx+" "+p.minutes10);
    if(w>=13&&d<5&&!calOf(w).off.includes(d))check("class evening <=45 minutes",!(p.minutes10>45),ctx+" "+p.minutes10);
    if(w===12)check("no pre-academy mock, test or max",!p.mock&&!some(["suAmrap","puAmrap","ttRun","t300"]),ctx);
    if(run.length){
      check("no extra run on a PT date",!pt,ctx);
      check("no personal running after a long gap without ladder",!!c.rtr||(c.lastDays!=null&&c.lastDays<14),ctx);
      check("single session tracks longest confirmed continuous run",!!c.rtr||own<=Math.floor(c.longest==null?12:c.longest*1.1),ctx+" "+own+"/"+c.longest);
      if(c.soft||c.rtr||c.lastDays>=7)check("comeback permits no speed",!some(["ttRun","t300","speedEnd","quality","strides"]),ctx);
      if(w>=13){
        const prev=Array.from({length:d},(_,j)=>runEvidence9(c.H,B(w,j)).reserve).reduce((a,b)=>a+b,0);
        check("impact fits remaining weekly room",own+prev+c.acadPlan[w].acad<=ceil9(w),ctx+" "+own+"+"+prev+"+"+c.acadPlan[w].acad);
      }
    }
    return p;
  };
  for(let delta=-28;delta<=11;delta++){
    const f=dateOf(33,4+delta),{w,d}=dayOf(f),H=history();
    if(delta%2)H.flags[B(w,d)+"-f0"]=true;
    checkDay(w,d,make(w,d,f,{H}),"moved");
  }
  checkDay(33,4,make(33,4,null),"removed");
  for(let i=0;i<384;i++){
    const w=12+(i%24),mask=(Math.floor(i/24)*3+i)%32,pt=[0,1,2,3,4].filter(d=>mask>>d&1);
    const f=i%3?dateOf(33,4):dateOf(33,4+rand(25)-14);
    const acadPT=w>=13&&i%4!==0?{[w]:pt}:{};
    const H=history(),shortDays={},readiness={},k0=B(w-1,5);
    if(i%7!==0){
      H.runAct[k0]=18+rand(18);H.built[k0]={am:[{id:"quality",rm:20,fastM:5}],pm:[]};
      H.runAct[B(w-1,2)]=16+rand(15);
    }
    if(i%11===0)H.status[k0]="skipped";
    if(i%9===0)H.pmPain[B(w-2,5)]=5;
    if(i%8===0)H.acad[B(w-1,4)]=[{type:"Formation run",run:120,rpe:9}];
    const opt={H,acadPT,shortDays,readiness,rtr:i%10===0?1+rand(8):null};
    for(let d=0;d<7;d++){
      const k=B(w,d);
      if(rand(6)===0)H.pmPain[k]=rand(6)+1;
      if(rand(16)===0)H.flags[k+"-f0"]=true;
      if(rand(5)===0)shortDays[k]=true;
      if(rand(16)===0)readiness[k]={sleep:4,sore:9};
      if(rand(12)===0)H.status[k]="sick";
      if(rand(10)===0)H.subs[k]=["row","bike","walk"][rand(3)];
      if(w>=13&&(ptOf9(w,{acadPT}).includes(d)||rand(10)===0)&&rand(5)!==0)
        H.acad[k]=[{type:["Formation run","Sprints / shuttles","Defensive tactics"][rand(3)],run:["",0,8,20,32,55][rand(6)],rpe:4+rand(7)}];
      const c=make(w,d,f,opt),p=checkDay(w,d,c,"case"+i);
      H.built[k]=p;
      if(rand(8)===0)H.status[k]="partial";
      if(rand(8)===0)H.status[k]="skipped";
      if(items(p).some(x=>RUNIDS.includes(x.id))&&rand(3))H.runAct[k]=rand(30);
    }
  }
  // Opportunity cases with recorded base and room for personal impact.
  // The controlled runs in the prior fortnight are synthetic, including
  // one measured quality day. Weak, missing and contradictory histories
  // are separately exercised in the stateful loop above.
  for(let i=0;i<36;i++){
    const f=i%3===0?dateOf(33,4):dateOf(33,4+rand(19)-8);
    for(let w=12;w<=35;w++){
      const d=w===12||w<=29?5:rand(6),k=B(w,d),H=history(),acadPT={};
      for(let j=Math.max(13,w-3);j<=Math.min(35,w+1);j++)acadPT[j]=i%4===3?[0,2]:[];
      for(const back of [3,6,9,12,15,18,21]){
        const {w:a,d:b}=dayOf(dateOf(w,d-back)),s=B(a,b);
        H.runAct[s]=22+rand(8);H.built[s]={am:[back===6?{id:"quality",rm:H.runAct[s],fastM:3}:{id:"easyRun",rm:H.runAct[s]}],pm:[]};H.done[s+"-am-0"]=true;
      }
      if(i%8===1)H.pmPain[k]=4;
      if(i%8===2){const {w:a,d:b}=dayOf(dateOf(w,d-3));H.status[B(a,b)]="skipped";}
      if(i%8===3)H.subs[k]="bike";
      if(i%8===4){const {w:a,d:b}=dayOf(dateOf(w,d-1));H.status[B(a,b)]="sick";}
      const opt={H,acadPT,shortDays:i%8===5?{[k]:true}:{},rtr:i%8===6?5:null};
      const c=make(w,d,f,opt);
      checkDay(w,d,c,"base"+i);
    }
  }
  // Full recovery, short sessions, swaps, ladder and missed training can collide.
  for(const f of [dateOf(33,4),dateOf(34,4)]){
    for(const variant of ["short_bike","short_row","short_walk","short_ladder","ladder","normal","illYesterday"]){
      for(let w=12;w<=35;w++)for(let d=0;d<6;d++){
        if(d!==5&&w<30&&w!==12&&w!==13&&w!==26&&w!==29)continue;
        const k=B(w,d),H=history(),acadPT={};
        for(let j=Math.max(13,w-3);j<=Math.min(35,w+1);j++)acadPT[j]=[];
        for(const back of [3,6,9,12,15,18,21]){
          const {w:a,d:b}=dayOf(dateOf(w,d-back)),s=B(a,b);
          H.runAct[s]=25;H.built[s]={am:[back===6?{id:"quality",rm:25,fastM:3}:{id:"easyRun",rm:25}],pm:[]};H.done[s+"-am-0"]=true;
        }
        if(variant==="illYesterday"){const {w:a,d:b}=dayOf(dateOf(w,d-1));H.status[B(a,b)]="sick";}
        const opt={H,acadPT,shortDays:variant.startsWith("short")?{[k]:true}:{},rtr:variant.endsWith("ladder")?8:null};
        if(/_(bike|row|walk)$/.test(variant))H.subs[k]=variant.split("_")[1];
        const c=make(w,d,f,opt),p=checkDay(w,d,c,variant),ids=items(p).map(x=>x.id);
        const ctx=variant+" "+isoOf(f)+" "+isoOf(dateOf(w,d))+" "+ids.join(",")+" "+p.minutes10;
        for(const x of items(p)){
          if(x.duration!=null)check("written warm-up included in clock",!/15 min of easy walking/.test(x.sr||"")||x.duration>=15,ctx);
        }
        if(variant==="illYesterday"&&k==="30-5"&&isoOf(f)===GRAD9)
          check("illness cannot add a practice day run to technique practice",!ids.some(id=>RUNIDS.includes(id)),ctx);
      }
    }
  }
  for(const [name,n] of Object.entries(counts))console.log((failures[name]?"FAIL ":"PASS ")+name+" ("+n+" cases)"+(failures[name]?" "+failures[name]+" failures: "+samples[name].join(" | "):""));
  console.log("\n"+(Object.keys(counts).length-Object.keys(failures).length)+" passed, "+Object.keys(failures).length+" failed");
  return !!Object.keys(failures).length;
}
if(vm.runInNewContext(fs.readFileSync(process.argv[2],"utf8")+"\n("+run.toString()+")()",{console,Date,Math,JSON,Object,Array,String,Number,RegExp,isNaN,parseInt,parseFloat}))process.exitCode=1;
