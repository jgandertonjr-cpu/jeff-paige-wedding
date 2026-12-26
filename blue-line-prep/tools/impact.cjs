// Exhaust the supported input range. No participant fixtures.
const fs=require("node:fs"),vm=require("node:vm");
function run(){
  const check=(label,ok)=>{if(!ok)throw Error(label);console.log("PASS "+label)};
  const range=Array.from({length:11},(_,i)=>i);
  check("no report stays unknown",shinVerdict(null,null,null,0)==null);
  check("warnings always stop progression",range.every(i=>shinVerdict(i,"settles",null,1)?.k==="stop"));
  check("high readings always stop progression",range.slice(5).every(i=>shinVerdict(i,"settles",null,0)?.k==="stop"));
  check("worsening readings stop progression",range.slice(1).every(i=>shinVerdict(i,"climbs",null,0)?.k==="stop"));
  check("missing test cannot supply pace",!runAnchor9([],todayMid())?.fresh);
  check("no session inferred from absent evidence",!runHistory9({},todayMid()).longest);
  console.log("6 passed, 0 failed");
}
vm.runInNewContext(fs.readFileSync(process.argv[2],"utf8")+"\n("+run.toString()+")()",{console});
