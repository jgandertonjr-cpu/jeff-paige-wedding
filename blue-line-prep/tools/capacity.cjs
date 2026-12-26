const fs=require("fs"),vm=require("vm");
const e=fs.readFileSync(process.argv[2],"utf8");
const T={console,Date,Math};vm.createContext(T);
vm.runInContext(e+String.raw`
const P=ownTotalsPre(null),issue={},stats={n:0,mx:0,overs:0,holds:0},base={puMax:27,suMax:36,run15:800,e1:{},trend:0,screenDone:true,programDays:60,today:dateOf(12,0)};
const fail=(k,w,d,p,z)=>{issue[k]??=[];if(issue[k].length<5)issue[k].push([w,d,p.label,z]);};
for(const mask of Array.from({length:32},(_,i)=>i))for(const mode of ["normal","short","warning"]){
 const pt=[0,1,2,3,4].filter(d=>mask>>d&1),ctx={...base,gradT:parseISO(GRAD_T_DEFAULT),acadPT:{}};
 for(let w=13;w<=35;w++)ctx.acadPT[w]=pt;
 ctx.acadPlan=academyWeeks9({ownPre:P,ctx});ctx.trend=mode==="warning"?1:0;
 for(let w=12;w<=35;w++)for(let d=0;d<7;d++){
   const c={...ctx,shortDays:mode==="short"?{[B(w,d)]:true}:{}},until=testGap9(dateOf(w,d),c).until;
   const p=buildDay(w,d,until!=null&&until<=7?until:null,c),L=[...p.am,...p.pm],ids=L.map(x=>x.id),q=load10(w,d,c);
   stats.n++;
   if(ids.some((id,i)=>!strengthHow10(L[i])))fail("library",w,d,p,ids);
   if(mode==="warning"){
      stats.holds++;
      if(ids.some(id=>[...LOWER10,"obRun","ob","neckPlate"].includes(id)))fail("hold",w,d,p,ids);
   }
   if(new Set(ids.filter(id=>UPPER10.includes(id))).size!==ids.filter(id=>UPPER10.includes(id)).length)fail("duplicate",w,d,p,ids);
   if(q.adjacent10&&ids.some(id=>UPPER10.includes(id)))fail("adjacent",w,d,p,ids);
   for(const x of L){
      if(UPPER10.includes(x.id)&&(!x.dose10||!x.duration))fail("untimed",w,d,p,x.id);
      if(x.dose10&&x.duration&&Math.abs((x.dose10.setup+x.dose10.n*x.dose10.work+Math.max(0,x.dose10.n-1)*x.dose10.rest)/60-x.duration)>1e-6)fail("arithmetic",w,d,p,x.id);
      if(x.dose10&&x.dose10.rir<2)fail("effort",w,d,p,x.id);
      if(mode==="short"&&/Amrap/.test(x.id))fail("maxShort",w,d,p,x.id);
   }
   if(p.minutes10>(q.short10?30:q.budget10)){stats.overs++;fail("over",w,d,p,[mode,p.minutes10,q.budget10,ids]);}
 }
}
if(stats.n!==16128||stats.holds!==5376||Object.keys(issue).length)throw Error(JSON.stringify({stats,issue}));
console.log("PASS 16,128 date, PT and recovery combinations including 5,376 warning days");
console.log("1 passed, 0 failed");
`,T);
