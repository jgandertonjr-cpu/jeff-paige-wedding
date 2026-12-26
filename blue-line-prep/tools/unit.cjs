// Validate the public data contract without recording any actual inputs.
const fs=require('node:fs'),vm=require('node:vm');
function run(){
  let n=0;
  const check=(title,ok)=>{if(!ok)throw Error(title);console.log("PASS "+title);n++};
  check("recognize schedule", validSchedule(course));
  check("distinguish imports", !validLog(course)&&!validSchedule({v:6}));
  check("reject incomplete schedule", !validSchedule({...course,weeks:{}}));
  check("reject unknown format", !validSchedule({...course,format:null}));
  check("reject invalid event date", !validSchedule({...course,start:'invalid'}));
  check("infer start only with agreement",inferStart({tests:course.assessments})===course.start&&inferStart({tests:course.assessments.slice(0,1)})===null);
  check("duplicate anchors do not establish a start",inferStart({tests:[course.assessments[0],course.assessments[0]]})===null);
  check("respect saved start",inferStart({programStart:course.start})===course.start);
  check("check saved session shape", !validLog({v:6,built:{x:{am:[null],pm:[]}}}));
  check("accept extensions", validLog({v:6,future:true}));
  check("reject unsupported version", !validLog({v:null}));
  check("reject invalid maps",!validLog({v:6,done:[]}));
  check("reject missing item id",!validLog({v:6,built:{x:{am:[{}],pm:[]}}}));
  check("new format survives serialization",validLog(JSON.parse(JSON.stringify({v:6,privateSchedule:course}))));
  check("day mapping across all weeks",Array.from({length:TOTAL_WEEKS*7},(_,i)=>{const w=1+Math.floor(i/7),d=i%7,t=dayOf(dateOf(w,d));return t.w===w&&t.d===d}).every(Boolean));
  console.log(n+" passed, 0 failed");
}
vm.runInNewContext(fs.readFileSync(process.argv[2],"utf8")+"\n("+run.toString()+")()",{console});
