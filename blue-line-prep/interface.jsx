const Check=()=>(
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
);
const CheckSm=()=>(
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
);
const Chev=()=>(
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
);
const IcoToday=()=>(
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
);
const IcoPlan=()=>(
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/></svg>
);
const IcoFuel=()=><Ink name="food" size={22}/>;
const IcoRec=()=>(
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 2h8a2 2 0 0 1 2 2v17l-6-3-6 3V4a2 2 0 0 1 2-2z"/></svg>
);
const TAB_ICONS={today:IcoToday,plan:IcoPlan,fuel:IcoFuel,records:IcoRec};

const CV={"#22c55e":"var(--ok)","#4ade80":"var(--ok)","#f59e0b":"var(--caution)","#fbbf24":"var(--caution)",
  "#f43f5e":"var(--warn)","#fb7185":"var(--warn)","#22d3ee":"var(--tx)","#3b82f6":"var(--tx)",
  "#a855f7":"var(--test)","#f4640a":"var(--run)","#94a3b8":"var(--tx-3)","#606877":"var(--tx-3)"};
const cv=c=>CV[c]||c||"var(--tx)";
const isWarnC=c=>{const v=cv(c);return v==="var(--warn)"||v==="var(--caution)";};

const KIND_TEST=["puAmrap","suAmrap","t300","ttRun","check15","rehearse","testday"];
const KIND_BIKE=["z2","pz","acid","recov","rowErg"];
const KIND_LEGS=["calfSol","calfStr","splitSq","slRDL","tibRaise","solEnd","hipAbdL"];
const kindOf=id=>KIND_TEST.includes(id)?"test":(id in RUN_EX)?"run":KIND_BIKE.includes(id)?"bike":(id in STR_EX||id in PACE_EX||KIND_LEGS.includes(id))?"lift":null;
const KIND_WORD={run:"Run",bike:"Bike",lift:"Lift",test:"Test"};
const WORD_FOR={rowErg:"Row",walk:"Walk",bootWalk:"Walk",acadPT:"Academy",puClust:"Push-ups",puIso:"Push-ups",puPacing:"Push-ups",
  suLadder:"Sit-ups",suIso:"Sit-ups",suPacing:"Sit-ups",carry:"Carry",drag:"Carry",ptSim:"PT sim",ob:"Obstacle",obRun:"Obstacle",
  suitcase:"Carry",sidePlank:"Core",deadbug9:"Core",deadbug:"Core",kneeRaise:"Core",neckHold:"Neck",neckPlate:"Neck",
  circuit:"Circuit",complex:"Circuit",sprawl:"Circuit",getup:"Circuit",tender:"Check",slHop:"Check",heelTest:"Check"};
const kindWord=id=>WORD_FOR[id]||KIND_WORD[kindOf(id)]||"Prep";

const doseParts=sr=>{const p=String(sr||"").split(" · ");return{main:p[0],big:p[0].length<=30,rest:p.slice(1).join(" · ")};};

function Mark(){
 return <span className="blp"><svg aria-hidden="true" width="28" height="32" viewBox="0 0 32 36" fill="none">
   <path d="M16 2 29 7v10c0 8-6 13-13 17C9 30 3 25 3 17V7Z" stroke="#89d9ff" strokeWidth="2.1" strokeLinejoin="round"/>
   <path d="m8 14 8-4 8 4v4l-8-4-8 4Z" fill="white"/><path d="m8 21 8-4 8 4-2.4 3-5.6-3-5.6 3Z" fill="#57baff"/>
 </svg><span>BLUE <b>LINE</b> PREP</span></span>
}
function Lanes(){
 return <svg className="lanes" aria-hidden="true" viewBox="0 0 360 240" fill="none" preserveAspectRatio="xMaxYMid slice">
   <g transform="rotate(-25 255 140)">
    {Array.from({length:10},(_,i)=>{const r=45+i*14;
     return <path key={i} d={`M${260-r} 355 V155 A${r} ${r} 0 0 1 260 ${155-r} H520`}
       stroke={i===4?"#3393ff":"#8bd2ff"} strokeWidth={i===4?10:1.2} opacity={i===4?.82:.18+i*.023}/>
    })}
    <path d="M83 212H216M83 217H216M96 242h18m10 0h16m15 0h14m16 0h14M309 0v116m5-80v78" stroke="#bcddff" opacity=".55" strokeWidth="1.5"/>
   </g>
 </svg>
}
const glyphs={
 sun:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
 moon:"M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z",
 auto:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0v18M15 5v14M18 7v10",
 time:"M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 8v5l3 2M10 1h4",
 pain:"M2 12h5l3-8 4 16 3-8h5",
 short:"m3 7 5 5-5 5M21 7l-5 5 5 5M12 4v16",
 lock:"M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3",
 back:"m14.5 5-7 7 7 7",forth:"m9.5 5 7 7-7 7",
 log:"M13 5H5v15h15v-8m-11 0 9-9 3 3-9 9-4 1Z",
 test:"M5 22V3m0 1c6-5 9 4 16 0v10c-7 4-10-5-16 0",
 food:"M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-4 1-5 6-5 11h5",
};
const Ink=({name,size=19})=><svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round"><path d={glyphs[name]}/></svg>;
function Appearance(){
 const key="blp-appearance";
 const [mode,setMode]=useState(()=>{try{return ["light","dark"].includes(localStorage.getItem(key))?localStorage.getItem(key):"auto"}catch{return"auto"}});
 useEffect(()=>{document.documentElement.dataset.theme=mode},[mode]);
 const next=mode==="auto"?"dark":mode==="dark"?"light":"auto";
 return <button className="appearance" aria-label={`Appearance: ${mode}. Switch to ${next}`} onClick={()=>{
   setMode(next);try{localStorage.setItem(key,next)}catch{}
 }}><Ink name={mode==="dark"?"moon":mode==="light"?"sun":"auto"} size={16}/>{mode[0].toUpperCase()+mode.slice(1)}</button>
}
function ProgressDial({count,total}){
 if(!total)return null;
 return <div className="dial" role="progressbar" aria-label="Required exercises done" aria-valuenow={count} aria-valuemax={total} aria-valuemin="0">
  <svg viewBox="0 0 64 64" aria-hidden="true">
   <circle cx="32" cy="32" r="27" fill="none" stroke="var(--bar)" strokeWidth="5"/>
   <circle cx="32" cy="32" r="27" fill="none" stroke="var(--accent)" strokeWidth="5" pathLength="100" strokeDasharray={100*count/total+" 100"} strokeLinecap={count?"round":"butt"} transform="rotate(-90 32 32)"/>
  </svg>
  <span><b>{count}</b>/{total}</span>
 </div>
}

function CheckBox({checked,onToggle,name,disabled}){
  return(
    <button className="cbx" disabled={disabled} onClick={onToggle} aria-pressed={checked} aria-label={name?"Done · "+name:"Done"}>
      <div className={"cbx-b"+(checked?" on":"")}><Check/></div>
    </button>
  );
}

function ExItem({item,checked,onToggle,isOpen,onOpen,isNext,readOnly,loadView}){
  const ex=strengthHow10(item);
  if(!ex)return null;
  const d=doseParts(item.sr||ex.sr);
  const stop=loadView?.a&&!loadView.a.done&&loadView.a.wt==null;
  return(
    <div className={"ex"+(isOpen?" open":"")+(checked?" done":"")+(isNext?" is-next":"")}>
      <div className="ex-row">
        <CheckBox disabled={readOnly||item.id==="assessmentHold"} checked={checked} onToggle={onToggle} name={ex.n}/>
        <button className="ex-main" onClick={onOpen} aria-expanded={isOpen}>
          <span className={"kind k-"+(kindOf(item.id)||"none")}>{kindWord(item.id)}{item.opt?" · Optional":isNext?" · Up next":""}</span>
          <span className="ex-n">{ex.n}</span>
          {loadView?.a&&<span className="ex-load12">{loadView.a.text}{!loadView.a.done&&loadView.a.wt!=null?" · "+loadView.a.label:""}</span>}
          {loadView?.free&&<span className="ex-load12">Bodyweight · no added weight</span>}
          {stop?<span className="ex-x">{loadView.a.reason}</span>:<span className={"ex-d"+(d.big?"":" long")}>{d.main}</span>}
          {!stop&&d.rest&&<span className={"ex-x"+(isOpen?"":" clamp")}>{d.rest}</span>}
          <span className="chev" aria-hidden="true"><Chev/></span>
        </button>
      </div>
      {isOpen&&<div className="ex-c">
        {loadView?.a&&!isNext&&<LiftTool12 {...loadView}/>}
        {ex.c}
      </div>}
    </div>
  );
}

function Sec({label,color,badge,count}){
  return(
    <>
      <div className="sec">
        <span className="sec-t">{label}</span>
        {count&&<span className="sec-c">{count}</span>}
      </div>
      {badge&&<div className="sec-b"><span className="badge" style={isWarnC(color)?{"--c":"var(--warn)"}:null}>{badge}</span></div>}
    </>
  );
}

function Block({label,color,badge,count,rows,children}){
  return(
    <div>
      <Sec label={label} color={color} badge={badge} count={count}/>
      <div className={"card"+(rows?" rows":"")}>{children}</div>
    </div>
  );
}

function Note({color,children}){
  return <div className={"note"+(isWarnC(color)?" warn":"")}>{children}</div>;
}

function Gate({info}){
  return(
    <div className={"gate"+(isWarnC(info.c)?" warn":"")} style={{"--c":cv(info.c)}}>
      <div className="gate-h">{info.h}</div>
      <div>{info.m}</div>
    </div>
  );
}

function Fold({id,f,title,sum,def,children}){
  const open=f.s[id]??!!def;
  return(
    <section className={"fold"+(open?" open":"")}>
      <button className="fold-h" aria-expanded={open} onClick={()=>f.set(p=>({...p,[id]:!(p[id]??!!def)}))}>
        <span className="fold-tx">
          <span className="fold-t">{title}</span>
          {sum!=null&&sum!==""&&!open&&<span className="fold-s">{sum}</span>}
        </span>
        <span className="fold-ch"><Chev/></span>
      </button>
      {open&&<div className="fold-b">{children}</div>}
    </section>
  );
}

function PhCard({phase,weeksArr,current,tip}){
  const idx=weeksArr.indexOf(current);
  const pct=weeksArr.length?Math.max(4,Math.min(100,Math.round((idx+1)/weeksArr.length*100))):100;
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:10,marginBottom:10}}>
        <div style={{fontSize:20,fontWeight:700,lineHeight:1.15}}>{phase.toUpperCase()}</div>
        {weeksArr.length>0&&<div className="sublab" style={{whiteSpace:"nowrap"}}>WK {weeksArr[0]}–{weeksArr[weeksArr.length-1]}</div>}
      </div>
      {weeksArr.length>0&&idx>=0&&<div className="track-rail" style={{marginBottom:12}}><div className="track-fill" style={{width:`${pct}%`}}/></div>}
      <div className="body">{tip}</div>
    </div>
  );
}

const OWN_PRE=ownTotalsPre(null);

function Spark({pts}){
  if(!pts||pts.length<2)return null;
  const W=320,H=76,P=6;
  const t0=pts[0].t,t1=pts[pts.length-1].t||t0+1;
  const vals=pts.flatMap(p=>[p.bw,p.tr]);
  const lo=Math.min(...vals)-0.5,hi=Math.max(...vals)+0.5;
  const X=t=>P+(W-2*P)*(t1===t0?0.5:(t-t0)/(t1-t0));
  const Y=v=>P+(H-2*P)*(1-(v-lo)/(hi-lo));
  return(
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{display:"block"}} role="img" aria-label="bodyweight trend">
      {pts.map((p,i)=><circle key={i} cx={X(p.t)} cy={Y(p.bw)} r="2.4" fill="var(--line-2)"/>)}
      <polyline fill="none" stroke="var(--tx)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"
        points={pts.map(p=>`${X(p.t).toFixed(1)},${Y(p.tr).toFixed(1)}`).join(" ")}/>
    </svg>
  );
}

const ACAD_TYPES=["Formation run","PT / calisthenics","Drill (boots)","Defensive tactics","Obstacle / agility","Other","Sprints / shuttles","Continuous run","Assessment"];

function SchedulePanel({flush,entry=false}){
 const [msg,setMsg]=useState("");
 const picker=useRef(null);
 const handle=async file=>{
   if(!file)return;
   try{
     if(file.size>256000)throw Error();
     const value=JSON.parse(await file.text());
     if(!validSchedule(value)||boot.start&&boot.start!==value.start)throw Error();
     if(flush&&!flush()){setMsg("Save your current work first. The calendar was left unchanged.");return;}
     if(localStorage.getItem(STORE)!==lastRead){setMsg("Another tab changed your records. Reopen this page first.");return;}
     const text=JSON.stringify(value);
     localStorage.setItem(SCHEDULE_KEY,text);
     if(localStorage.getItem(SCHEDULE_KEY)!==text)throw Error();
     setMsg("Schedule saved on this device. Reopening…");
     window.location.reload();
   }catch(e){setMsg("Select the matching Blue Line Prep schedule JSON. Your workout records were left alone.");}
 };
 return <section className="privacyBox" aria-label="Private program setup">
   <div className="privacyTag"><Ink name="lock" size={15}/> Private setup</div>
   <div className="privacyTitle">{entry?"Load your private schedule":"Add the academy schedule"}</div>
   <p>{entry?"Open this page on the device you train with. ":"Your workouts and checks stay on this device. "}Choose Blue-Line-Prep-Schedule.json once to unlock the academy weeks. This adds your program settings without replacing progress.</p>
   <input hidden ref={picker} type="file" accept=".json,application/json" onChange={e=>{handle(e.target.files[0]);e.target.value=""}}/>
   <button className="btn wide" onClick={()=>picker.current.click()}>Load schedule</button>
   {msg&&<p role="status">{msg}</p>}
 </section>;
}
function Welcome(){
 const problem=boot.failure;
 return <main className="app setup">
   <header className="hero"><Lanes/><div className="brand"><Mark/><Appearance/></div>
     <div className="hero-main"><div className="date-line">Academy training</div>
     <h1>Blue Line Prep</h1></div></header>
   {problem?<section className="privacyBox"><h2>Progress protected</h2><p>The saved copy could not be read or backed up safely. Writes are paused. Keep your browser data and check available storage before reopening.</p><button className="btn wide" onClick={()=>{
      try{const raw=localStorage.getItem(STORE);if(!raw)return;const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([raw],{type:"application/json"}));a.download="blue-line-prep-recovery.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}catch{}
   }}>Save original copy</button></section>:<SchedulePanel entry/>}
   {!problem&&<p className="fine">Schedules and workout logs stay in this browser. If you’re switching devices, load your schedule first, then restore a backup in Records.</p>}
 </main>;
}

function coachRows11(...rows){
  return rows.map(([lead,text])=>(
    <div className="lrow" key={lead}><p className="lval"><strong>{lead}</strong> {text}</p></div>
  ));
}

function CoachGuide11(){
  const [s,set]=useState({});
  const f={s,set};
  return(<>
    <h2 className="grp">Academy training guide</h2>
    <Fold id="stop11" f={f} title="WHEN TO STOP" sum="Shin symptoms, illness or restrictions override every session and test">
      <p className="note warn"><strong>Shin pain during, later or on waking?</strong> Stop impact and loaded legs, including marches, obstacles and test warm-ups. Only log symptoms when they occur.</p>
      {coachRows11(
        ["Before exertion","tell staff when and where it started, how walking feels and any restrictions. Follow reporting rules. No exertion while restricted."],
        ["Get assessed","before impact if pain recurs. Seek prompt care for focal tenderness, swelling, limping, worsening pain or pain walking, resting or at night. Severe sudden pain or inability to bear weight needs urgent care."],
        ["Return with clearance.","Follow clinician and academy directions. Walk pain-free first, then walk-jog on separated days. Check the next morning. Build easy duration before speed. Stop if symptoms return."],
        ["Illness.","Rest with fever or systemic illness. Notify staff. Stop and seek care for chest pain, unusual breathlessness, dizziness or palpitations."]
      )}
    </Fold>
    <Fold id="choose11" f={f} title="FULL, SHORT OR REST" sum="Choose once before you start. Count class work first.">
      {coachRows11(
        ["Rest","after PT at 8/10 or harder, heavy sprints, PT plus tactics, late driving or two nights under seven hours. Skip if drowsy or under 15 minutes free."],
        ["Short","for ordinary fatigue, exams or 15–30 minutes free. After one short night, use easy cycling or seated upper work. No hard legs the day after hard training."],
        ["Full","only if recovered, walking normally and clear on recent load. Cap at 45 minutes including setup and cleanup. Choose one session before starting. Let missed work go."],
        ["Count once.","Separate PT and personal running. Include jogging, exclude walking. Record the longest unbroken stretch separately. Blank means unknown. Zero means none."],
        ["Extra impact","must fit the week and every seven-day window containing it, including future PT. Leave a clear day either side and 48 hours around hard legs, speed, jumps or hard mats. Hold if uncertain. Flag overload to staff."]
      )}
    </Fold>
    <Fold id="run11" f={f} title="EASY RUNNING AND PACE" sum="Build continuous time first. Replace part of a run to practice speed.">
      {coachRows11(
        ["Easy means full sentences.","If eligible and only duration is uncertain, jog 4 × 3 minutes at 3–4/10. Walk 5 minutes before, 1 between and 3 after. Log 12 running minutes, longest 3."],
        ["After two clean repeats","with normal mornings, move to 2 × 6 minutes, then 12, 15, 18 and 20 continuous. Repeat each step twice. Shorten after unplanned walking."],
        ["After 7–13 days away","restart shorter and easy. After 14 days, review why. If well and eligible, try 16 minutes including walks. Follow clearance rules after illness or injury."],
        ["Before speed","complete two separated 20-minute continuous easy runs in 14 days with two stable weeks and normal mornings. No holds, graded return, hard PT running that week or full test within seven days either side."],
        ["Replace part of one run per week at most.","Move for 3 minutes, run easy for 8–10 and walk 3–5 afterward. Include warm-up in proven running time. Stop for pain, strained form or fading splits."],
        ["Choose one.","If the 1.5-mile margin is thin, start with 2 × 60 seconds at 6/10. For missing 300 m practice, try 2 × 10 seconds of relaxed builds on track instead. Walk 2 minutes between efforts. No solo trials."],
        ["First lap.","Multiply recent comparable 1.5-mile seconds by 400/2414 for 400 m or divide by six for 440 yd. Six metric laps leave about 14 m. On a treadmill, go by effort."]
      )}
    </Fold>
    <Fold id="practice11" f={f} title="CALLED REPS AND STRENGTH" sum="Practice before pressing. Keep three good reps in reserve.">
      {coachRows11(
        ["15 minutes with a caller.","Warm up for 3 minutes. Spend 4 on sit-ups, 4 on push-ups and 4 on corrections and cleanup. Do 2 × 15 seconds each with 60–90 seconds rest. Skip movements covered in PT."],
        ["Missed rep?","The caller repeats the last valid number. Fix one thing and make the next rep clean. Stop on repeated errors. Without a holder, rehearse positions unjudged."],
        ["After two clean practices","with normal mornings, add one valid rep to one bout or extend to 30 seconds at the same rhythm."],
        ["Lift when rested.","Practice before pressing. Leave three clean reps in reserve. Keep a press and pull. Alternate squat and hinge across total-body sessions, 48 hours clear of hard legs and tests."],
        ["Add one rep","at the same effort. Reach the top of the range twice before the smallest load increase. Drop accessories first. Stop painful lifts."]
      )}
    </Fold>

    <h2 className="grp">Assessment day</h2>
    <Fold id="standards11" f={f} title="PASS LINES AND TRAINING TARGETS" sum="Provisional Pennsylvania example for men 18–29">
      <p className="body"><strong>Provisional PA example for men 18–29.</strong> Pass each event. The state lists 35 sit-ups, 300 m in 62.1 seconds, 26 push-ups and 1.5 miles in 13:16. Plan for the stricter 13:08 college pre-test time until staff confirm the class cutoff and age band.</p>
      {coachRows11(
        ["Example coaching goals","in test order. Reps are minimums and times are maximums."],
        ["Initial","40 sit-ups · 59 s · 34 push-ups · 12:40"],
        ["Midterm","42 sit-ups · 58 s · 36 push-ups · 12:35"],
        ["Final","44 sit-ups · 57 s · 38 push-ups · 12:30"],
        ["Comfort takes two days.","Meet the target twice under comparable judging, once in order after preceding events. Look for clean form, even pacing and normal next mornings. A capped result proves only the accepted count. Never combine days into a pass."]
      )}
    </Fold>
    <Fold id="card11" f={f} title="FOUR EVENTS IN ORDER" sum="Touch both ends · Run through · Stay straight · Let the pack go">
      <p className="body"><strong>Follow the examiner.</strong> All four within two hours, at least five minutes apart. Each rep event lasts up to one minute. Rest only at the top. Stop when directed.</p>
      {coachRows11(
        ["1 · Sit-ups.","Start down, feet flat and held, knees near 90°, fingers interlocked behind head. Hips down, neck neutral. Elbows to knees, blades to mat. Resting down ends it."],
        ["2 · 300 m.","Accelerate smoothly, relax on the bend and run through the line."],
        ["3 · Push-ups.","Start up, palms just wider than shoulders, fingers forward. Stay straight. Lower to the examiner’s marker or 90° elbows, then fully extend. Hands and toes stay planted."],
        ["4 · 1.5 miles.","Confirm laps and first split. No earphones or physical help. Let the pack go, hold steady and build late. If the first split is off, adjust gradually over the next straight."]
      )}
    </Fold>
    <Fold id="rehearse11" f={f} title="REHEARSE UNDER PRESSURE" sum="Reset after a missed rep or a rushed first lap">
      {coachRows11(
        ["30 seconds before sit-ups.","Exhale. Check feet, fingers and hips. “I can start nervous. Elbows, blades. Listen for the count.”"],
        ["30 seconds before running.","Relax your hands. Picture the first split. “Let them go. Settle, then hold.”"],
        ["During a hold","picture one correction and all four events for 90 seconds. Save full efforts for official assessments."],
        ["Partial rehearsal","replaces the skill session only when speed is eligible and both pace and builds have gone well. Use familiar distances. Allow 12 minutes for setup, mobility and 8 minutes of easy running."],
        ["Rest at least five minutes between events.","Practice 15–30 seconds of sit-ups, a controlled 60–100 m, 15–30 seconds of push-ups and 400–800 m at familiar effort. Walk 4 minutes out. Count warm-up and both runs once."]
      )}
    </Fold>
    <Fold id="finish11" f={f} title="OBSTACLES AND GRADUATION" sum="Ask for coached practice and confirm each result">
      {coachRows11(
        ["Staff supervision only.","Walk through belted vehicle exit, low obstacles and turns, 5 ft wall, 36 in barrier, 165 lb dummy drag and 25 lb carry. No solo attempts."],
        ["Track each station","as unseen, coached, clean twice or staff pass. Stop for pain, unsafe landings, dizziness or failing grip. A demanding course replaces speed and hard legs."],
        ["Missing or failed result?","Ask staff immediately about restrictions, remediation and retests. Keep all holds. No unofficial redo. Confirm the obstacle pass separately."],
        ["After confirmed passes","recover and keep scenario days light. If graduation moves later, repeat a light week when eligible. Day 1 easy, day 3 Short total body, day 5 easy or 18 minutes cycling. Otherwise rest outside class. End at confirmed graduation."]
      )}
    </Fold>
    <Fold id="review11" f={f} title="WEEKEND REVIEW" sum="What felt easier? Pair one observation with one next step.">
      {coachRows11(
        ["Count class first.","Look for two tolerated running days, one sustained easy stretch and two separated practices per rep event. After two weeks without easy, pace or speed practice, ask staff what’s coming."],
        ["Replace, never stack.","Trade an eligible ride or accessory for missing practice. Drop duplicates after three PT weeks with steady results. Keep a full personal rest day."],
        ["After each test","record all four results, rejected reps, caps, course, conditions, rests, first split and obstacle status. Check valid reps above minimum and seconds under cutoff."],
        ["What felt easier?","Name one fact, like fixing a missed rep without rushing. If worry persists despite progress, hold the load and rehearse one cue with a caller."]
      )}
    </Fold>
  </>);
}

function CoachFuel11(){
  const [s,set]=useState({});
  const f={s,set};
  return(<>
    <Fold id="pack11" f={f} title="PACK FOR CLASS AND TESTS" sum="Plan around permitted breaks and a short changeover">
      {coachRows11(
        ["Pack ahead.","Try oats, eggs and a banana for breakfast. Bring chicken or beans, rice, vegetables and fruit. Keep cold foods chilled."],
        ["Before PT","try pretzels and applesauce or a bagel at a permitted break. Rehearse before test day. If lunch looks unlikely, request a morning break in advance."],
        ["Tight changeover?","Have kit and shoes ready. Confirm travel, check-in and staff warm-up. Ask for preparation time if class overruns. Skip rushed sprints."],
        ["Drink to thirst","at permitted breaks if sweat needs are unknown. Consider a familiar carb and electrolyte drink for heat or prolonged hard work. Avoid water loading and new stimulants."],
        ["After training","try yogurt and cereal if dinner waits. Eat a regular meal with protein, starch and vegetables."]
      )}
    </Fold>
    <Fold id="recovery11" f={f} title="ENERGY AND SLEEP" sum="Use weekly trends, uniform fit and comparable lifts">
      {coachRows11(
        ["Start with maintenance.","Keep three meals and a planned snack through the first assessment and three representative PT weeks. Compare weekly energy, uniform fit and strength."],
        ["Only consider a reduction","during lighter training with good recovery and comfortable results. Keep protein and training carbs. Adjust one extra portion away from training. Review in two weeks."],
        ["Restore food","for hard PT, test week, illness, shin symptoms, poor sleep, unusual hunger, fatigue, rapid weight loss or falling performance. Discuss persistent concerns with a sports dietitian or clinician."],
        ["Work back from report time.","Allow for prep, travel and a buffer, then aim for 8½ hours in bed. If drowsy, skip driving and drills, tell staff and arrange a ride. If driving, pull over safely."]
      )}
    </Fold>
  </>);
}

function CoachDay11({w,d,ctx,plan,update,locked,paused}){
  const [s,set]=useState({}),f={s,set},key=B(w,d),m=ctx.H.coach11?.[key]||{},slot=plan.slot;
  const toggle=(id,label)=><label className="toggle11"><input type="checkbox" checked={!!m[id]} onChange={e=>update(id,e.target.checked)}/>{label}</label>;
  const select=(id,label,items)=><label>{label}<select className="inp" value={id==="speed"?m.speed||0:setting11(w,d,ctx,id)}
    onChange={e=>update(id,+e.target.value)}>{items.map((item,i)=><option value={i} key={i}>{item}</option>)}</select></label>;
  if(w===V11_FROM-1&&(paused||locked))return null;
  if(w===V11_FROM-1)return <div className="coach-call">
    {d===1?<><strong>{plan.manual10?"Easy spin · 18 minutes.":"Choose once before starting."}</strong> {plan.manual10?"Skip the boots.":"Choose Short if recovery is uncertain. Full needs fresh legs and familiar loads."} Skip if unwell. No make-up work.</>:
      plan.impact?<><strong>Keep it conversational.</strong> Run only if your last outing, walking and first steps were pain-free. If uncertain, choose a comfortable non-impact swap or rest. No test or extra miles.</>:
      <><strong>Protect recovery.</strong> No catch-up work or extra tests. Eat, sleep and get ready for class.</>}
  </div>;
  if(!slot||slot==="-"||plan.assessment||plan.cls==="pt"||paused||locked)return null;
  const run="EePQRGBHLO".includes(slot),reps="TtUuBCGQHL".includes(slot),pace="PHRQO".includes(slot);
  const slotName={U:"Upper",u:"Upper Short",C:"Optional called reps",T:"Total body",t:"Total Short",b:"Optional easy spin",E:"Easy",e:"Easy Short",P:"Easy or pace",B:"Easy or strength",H:"Recovery or one skill",L:"Recovery first",Q:"Easy, pace or strength",R:"Easy, pace or rehearsal",O:"Mental or partial order",G:"Called reps or Easy Short"};
  return <Fold id="day" f={f} title="ADJUST BEFORE STARTING" sum={slotName[slot]+" · choose one session"}>
    <div className="coach-fields">
      <div className="fine">Only train if well, permitted and rested. Choose once. If the day gets worse, stop. Stage choices carry forward from this date. Repeat a dose twice with normal next mornings before advancing one step.</div>
      {toggle("rest","No personal training today")}
      {"CbL".includes(slot)&&toggle("fresh",slot==="C"?"Study done, rested and missing rep work":"Fully recovered, alert and class was light")}
      {w>=34&&toggle("passed","Staff confirmed final and obstacle passes. Recovered and still in training.")}
      {w===35&&toggle("delayed","Graduation is delayed beyond this date")}
      {"UuTt".includes(slot)&&toggle("technique","Only 15 minutes available. Use called reps instead of lifting.")}
      {"Uu".includes(slot)&&!m.technique&&toggle("total","No lower lift in 7–10 days and legs recovered. Use Total Short instead.")}
      {"BQ".includes(slot)&&toggle("covered","Running already covered. Use strength if eligible.")}
      {run&&toggle("gap","Missing sustained running despite light class work. Check for an eligible run.")}
      {slot==="H"&&toggle("bike","Choose a comfortable easy bike instead of recovery lifting")}
      {run&&select("stage","Easy stage · verified continuous minutes needed to extend",EASY11)}
      {w===15&&d===0&&toggle("pair","Rehearse a push-up start before an eligible full easy run")}
      {pace&&<>
        <div className="fine">Optional speed replaces an easy run. Two separate easy 20s must be recorded in the last 14 days. No fast work near tests, during graded return or after hard PT. Pacing comes first.</div>
        {select("speed","Practice today · only use a stage you have earned",SPEED11)}
        {!!m.speed&&toggle("stable","Two stable weeks, normal next mornings, suitable track and no recent hard running")}
        {m.speed===11&&toggle("paired","Pace and sprint drills both tolerated, transitions practiced and study done")}
      </>}
      {reps&&<>
        {select("reps","Called rhythm · keep at least three clean reps left",["2 × 15 s","1 × 30 s","30 + 15 s","2 × 30 s","45 + 15 s"])}
        {toggle("skipSit","Class covered sit-ups")}
        {toggle("skipPush","Class covered push-ups")}
      </>}
    </div>
  </Fold>;
}

function CoachLog11({m,update,valid,past,assessment}){
  const [s,set]=useState({}),f={s,set};
  return <Fold id="record" f={f} title="ONE-MINUTE LOG" sum={m.note||m.longest?"Review this day":"Longest continuous run, called counts and first split"}>
    <div className="coach-fields">
      <label>Longest unbroken run today · minutes
        <input className="inp" inputMode="decimal" type="number" min="0" max="1440" step="any" value={m.longest??""}
          onChange={e=>update("longest",e.target.value)} placeholder="Walk breaks end a segment"/>
      </label>
      <div className="fine">Enter total minutes separately under Academy PT or your own running. Use the longest single segment from either. Walks and rests stay out.</div>
      {+m.longest>0&&!valid&&<div className="note warn">Confirm the total for that session first. This segment does not count toward progression yet.</div>}
      <label className="toggle11"><input type="checkbox" disabled={!past||!valid} checked={!!m.easy} onChange={e=>update("easy",e.target.checked)}/>That segment was conversational, with normal recovery through the next morning {past?"":"(confirm tomorrow)"}</label>
      <label className="toggle11"><input type="checkbox" checked={!!m.hard} onChange={e=>update("hard",e.target.checked)}/>Hard legs, fast work, obstacles, jumps, hard mats or loaded marching</label>
      <label>{assessment?"Course, conditions, capped counts and staff feedback":"Reps, confidence and next step"}
        <textarea className="inp" maxLength={700} rows={4} value={m.note||""} onChange={e=>update("note",e.target.value)}
          placeholder="Valid / rejected sits and pushes, first split, surface, fast reps, obstacles, boots, effort, energy. What felt easier?"/>
      </label>
      <div className="fine">Optional and saved on this device. Use Shins for symptoms and Records for scores. Check your easy segment again tomorrow.</div>
    </div>
  </Fold>;
}

function LoadReadout12({a,innerRef}){
  if(!a)return null;
  return <div className="load12" aria-live="polite" aria-atomic="true" ref={innerRef} tabIndex={-1}>
    <div className="load-head12"><span>{a.label}</span>{a.count>0&&a.wt!=null&&<span>Set {a.count+1} of {a.m.n}</span>}</div>
    <strong>{a.text}</strong>
    {a.wt!=null&&<div className="fine">{a.m.name}</div>}
    {a.target&&<div className="target12">{a.target}</div>}
    {a.setup&&<div className="plates12">{a.setup}</div>}
    <div className="fine">{a.reason}</div>
    {a.wt!=null&&a.count>0&&a.m.paired&&<div className="plates12">Finish the paired round and rest before repeating.</div>}
    {a.lastText&&<div className="prev12">Last · {a.lastText}</div>}
  </div>;
}

function SetForm12({m,a,save,feedback,manual=false}){
  const [wt,setWt]=useState(""),[reps,setReps]=useState(""),[left,setLeft]=useState(""),[error,setError]=useState("");
  const weightInput=useRef(null);
  const submit=()=>{
    const num=+wt,count=+reps,effort=+left;
    if(wt.trim()===""||num<(m.unloaded?0:.25)||!Number.isFinite(num)||num>(m.unit==="bar"?1200:200)||!Number.isInteger(num*4))
      return setError("Check the actual weight in pounds. Use quarter-pound steps or larger.");
    if(!Number.isInteger(count)||count<1||count>(m.carry?200:40))return setError(m.timed?"Enter seconds completed.":m.carry?"Enter metres completed per side.":"Enter the clean reps in this set.");
    if(left.trim()===""||!Number.isInteger(effort*2)||effort<0||effort>5)return setError("Enter a number from 0 to 5. Half steps are OK.");
    if(!save(m,num,count,effort))return setError("The day changed. Reopen Today before logging.");
    setWt("");setReps("");setLeft("");setError("");
    weightInput.current?.focus();
  };
  return <div className="setbox12" role="group" aria-label={m.name+" work set"}>
    {!manual&&<div className="fine">Logging <b>{m.name}</b>. For a substitute, select the matching exercise in Records.</div>}
    {!manual&&a?.count>0&&<div className="fine">{a.count} of {m.n} work sets logged. Keep the planned rest.</div>}
    <div className="quick10">
      <label className="lab">{units12[m.unit]}
        <input ref={weightInput} className="inp" aria-label={"Weight in pounds · "+units12[m.unit]} inputMode="decimal" type="number" min={m.unloaded?0:.25} step=".25" value={wt} onChange={e=>setWt(e.target.value)} placeholder={a?.wt!=null?String(a.wt):"lb"}/>
      </label>
      <label className="lab">{m.timed?(m.k==="carry"?"Seconds":"s per side"):m.carry?"m per side":m.side?"Reps / side":"Reps"}
        <input className="inp" aria-label={m.timed?(m.k==="carry"?"Seconds":"Seconds per side"):m.carry?"Metres per side":m.side?"Repetitions per side":"Repetitions"} inputMode="numeric" type="number" min="1" step="1" value={reps} onChange={e=>setReps(e.target.value)} placeholder={a?.wt!=null?String(a.reps):"—"}/>
      </label>
      <label className="lab">{m.carry?"Ease 0–5":"Reps left"}
        <input className="inp" inputMode="decimal" type="number" min="0" max="5" step=".5" value={left} onChange={e=>setLeft(e.target.value)} placeholder="0–5"/>
      </label>
      {a?.wt!=null&&<button className="btn-ghost sm" onClick={()=>setWt(String(a.wt))}>Use {a.text}</button>}
      {error&&<div role="alert" className="warn12">{error}</div>}
      <button className="btn" onClick={submit}>Save set</button>
    </div>
    <div className="fine">{m.carry?"Log one round at a time. Rate your grip and posture. 0 means failing, 3 means steady and 5 means very easy.":"Log work sets only. Enter clean reps left, up to 5. For two sides, log once using the weaker side."}</div>
    {feedback}
  </div>;
}
function LiftTool12({a,live,save,feedback}){
  const [open,setOpen]=useState(false),readout=useRef(null),wasLogging=useRef(false);
  useEffect(()=>{
    if(wasLogging.current&&a?.wt==null)readout.current?.focus();
    wasLogging.current=open&&a?.wt!=null;
  },[open,a?.wt]);
  if(!a)return null;
  return <>
    <LoadReadout12 a={a} innerRef={readout}/>
    {live&&!a.done&&a.wt!=null&&<>
      <button className="btn-ghost wide record-action" aria-expanded={open} onClick={()=>setOpen(!open)}><Ink name="log" size={16}/>{open?"Close set log":"Log set "+(a.count+1)+" of "+a.m.n}</button>
      {open&&<SetForm12 key={a.m.k} m={a.m} a={a} save={save} feedback={feedback}/>}
    </>}
    {a.wt==null&&feedback}
  </>;
}
function Equipment12({rack,apply}){
  const draft=x=>({bar:String(x.bar),pairs:x.pairs.join(", "),fixed:x.fixed.join(", "),adjustable:x.adjustable.join(", ")});
  const [inputs,setInputs]=useState(()=>draft(rack.gear)),[msg,setMsg]=useState("");
  const commit=()=>{
    const list=s=>s.trim()?s.trim().split(/[,\s]+/).map(Number):[];
    const gear={bar:Number(inputs.bar),pairs:list(inputs.pairs),fixed:list(inputs.fixed),adjustable:list(inputs.adjustable)};
    if(!validRack12(gear))return setMsg("Use positive pounds up to 150 in quarter-pound steps and include at least one dumbbell weight.");
    apply(gear);setMsg("Equipment applied. Check the save status before leaving.");
  };
  return <div className="coach-fields">
    <div className="fine">All weights in pounds. List each plate on one side of the bar, including duplicates. List each available dumbbell weight once per type. The default assumes 5 lb adjustable steps. Edit the list to match the dial.</div>
    {[["bar","Empty bar"],["pairs","Plates on one side"],["fixed","Fixed dumbbells"],["adjustable","Adjustable dumbbells · available settings"]].map(([k,label])=>
      <label key={k}>{label}<input className="inp" value={inputs[k]} onChange={e=>{const v=e.target.value;setInputs(s=>({...s,[k]:v}));setMsg("")}}/></label>)}
    <button className="btn" onClick={commit}>Apply equipment</button>
    {msg&&<div role="status" className="fine">{msg}</div>}
  </div>;
}
function WeekLoads12({week,today,planOf,guide,selectDay}){
  const groups=DAYS.map((day,d)=>{
    const p=planOf(week,d),date=dateOf(week,d);
    if(date<today||p.rest||p.assessment)return null;
    const list=[...p.am,...p.pm].map(item=>guide(item,week,d,p)).filter(Boolean);
    return list.length?{day,d,date,list}:null;
  }).filter(Boolean);
  if(!groups.length)return <div className="fine">No remaining eligible lifting session this week. Recovery and class work take priority. Use the week arrows to preview later sessions.</div>;
  return <>
    {groups.map(({day,d,date,list})=><div className="weightday12" key={d}>
      <button className="inline-link" onClick={()=>selectDay(d)}>{day} · {fmtDate(date)} <span aria-hidden="true">→</span></button>
      {list.map(a=><div className="weightrow12" key={a.m.k}>
        <div>{a.m.name}<small>{a.label}{a.wt!=null&&" · "+(a.count?"Set "+(a.count+1)+" of "+a.m.n+" · ":a.m.n+" × ")+a.reps+(a.m.carry?" "+a.unit:"")+(a.m.side?" per side":"")}</small></div>
        <strong>{a.text}</strong>
        {a.m.unit==="bar"&&a.setup&&<div className="plates12">{a.setup}</div>}
      </div>)}
    </div>)}
    <div className="fine">Open a date for plate setup and the reason for each weight. Future loads update from your log. First checks are light starting points to verify during warm-up. Use bodyweight for test reps, pull-ups and unweighted core work.</div>
  </>;
}

function App(){
  const t0=weekOfToday();
  const[week,setWeek]=useState(t0.week);
  const[dow,setDow]=useState(t0.dow);
  const[done,setDone]=useState({});
  const[pmPain,setPmPain]=useState({});
  const[pmShape,setPmShape]=useState({});
  const[amPain,setAmPain]=useState({});
  const[flags,setFlags]=useState({});
  const[shinRelease,setShinRelease]=useState(null);
  const[scores,setScores]=useState([]);
  const[weights,setWeights]=useState([]);

  const[screen,setScreen]=useState(null);
  const[scr,setScr]=useState({tenderL:"",tenderR:"",hopL:"",hopR:"",raiseL:"",raiseR:""});
  const[efforts,setEfforts]=useState([]);
  const[runLog,setRunLog]=useState({...SEED_RUNLOG});
  const[logRM,setLogRM]=useState("");
  const[logWeek,setLogWeek]=useState(Math.min(TOTAL_WEEKS,Math.max(1,t0.week)));

  const[body,setBody]=useState({bw:"",bf:"",ex:"",neat:"light"});

  const[tests,setTests]=useState([]);
  const[newTest,setNewTest]=useState("");
  const[newTestLbl,setNewTestLbl]=useState("");
  const[lifts,setLifts]=useState([]);
  const[liftK,setLiftK]=useState("squat");
  const[liftLimit,setLiftLimit]=useState(12);
  const[gear12,setGear12]=useState(null);
  const rack=useMemo(()=>rack12(gear12),[gear12]);
  const[liftSaved,setLiftSaved]=useState(null);
  const[acad,setAcad]=useState({});
  const[acadForm,setAcadForm]=useState({type:ACAD_TYPES[0],dur:"",run:"",rpe:"",dt:"",pu:"",jumps:"",shoes:"PT shoes"});
  const[acadAssume,setAcadAssume]=useState(ACAD_ASSUME_DEFAULT);

  const[ptDays,setPtDays]=useState(PT_DAYS_DEFAULT);
  const[ptTemplate,setPtTemplate]=useState("auto");

  const[acadPT,setAcadPT]=useState({});

  const[ready,setReady]=useState({});
  const[preferences,setShortDays]=useState({});
  const[coach11,setCoach11]=useState({});

  const[status,setStatus]=useState({});
  const[runAct,setRunAct]=useState({});

  const[built,setBuilt]=useState({});
  const[subs,setSubs]=useState({});
  const[rtr,setRtr]=useState(null);
  const[openItems,setOpenItems]=useState({});
  const[tab,setTab]=useState("today");

  const[shinOpen,setShinOpen]=useState(false);
  const[warnOpen,setWarnOpen]=useState(false);
  const[readyOpen,setReadyOpen]=useState(false);

  const[backupMsg,setBackupMsg]=useState("");

  const[folds,setFolds]=useState({});
  const[undo10,setUndo10]=useState(null);
  useEffect(()=>setLiftSaved(null),[week,dow,tab,liftK]);
  const F={s:folds,set:setFolds};
  const toShins10=()=>{setShinOpen(true);requestAnimationFrame(()=>{const el=document.getElementById("report-shins");el?.focus({preventScroll:true});el?.scrollIntoView({block:"start"});});};

  useEffect(()=>{setShinOpen(false);setWarnOpen(false);setReadyOpen(false);
    setAcadForm({type:ACAD_TYPES[0],dur:"",run:"",rpe:"",dt:"",pu:"",jumps:"",shoes:"PT shoes"});
  },[week,dow]);
  const[capped,setCapped]=useState({});
  const[logPU,setLogPU]=useState("");
  const[logSU,setLogSU]=useState("");
  const[logRun,setLogRun]=useState("");
  const[log300,setLog300]=useState("");
  const[logPUsp,setLogPUsp]=useState("");
  const[logSUsp,setLogSUsp]=useState("");
  const[logBW,setLogBW]=useState("");
  const[saveState,setSaveState]=useState("idle");
  const[loaded,setLoaded]=useState(false);

  const[loadErr,setLoadErr]=useState(false);
  const[migNote,setMigNote]=useState(null);
  const saveRef=useRef(null);

  useEffect(()=>{
    try{
      let d=null,from=null;
      const r6=storage.get(STORE);
      if((r6?.value??null)!==lastRead)throw Error("Changed log");
      if(r6?.value)d=JSON.parse(r6.value);
      else{
        const r5=storage.get(V5_STORE);
        if(r5?.value){d=migrateV5(JSON.parse(r5.value));from="v5";}
        else{const r4=storage.get(LEGACY_STORE);if(r4?.value){d=migrateV4(JSON.parse(r4.value));from="v4";}}
      }
      if(d){
        if(d.done)setDone(d.done);
        if(d.pmPain)setPmPain(d.pmPain);
        if(d.pmShape)setPmShape(d.pmShape);
        if(d.amPain)setAmPain(d.amPain);
        if(d.flags)setFlags(d.flags);
        setShinRelease(d.shinRelease||null);
        if(d.scores)setScores(d.scores);
        if(d.weights)setWeights(d.weights);
        if(d.screen)setScreen(d.screen);
        if(d.efforts)setEfforts(d.efforts);

        setRunLog({...SEED_RUNLOG,...(d.runLog||{})});
        if(d.body)setBody(b=>({...b,...d.body}));
        if(d.tests)setTests(d.tests);
        if(d.lifts)setLifts(d.lifts);
        if(validRack12(d.gear12))setGear12(d.gear12);
        if(d.acad)setAcad(d.acad);
        if(d.acadAssume!=null)setAcadAssume(d.acadAssume);
        if(d.subs)setSubs(d.subs);
        if(d.rtr!=null)setRtr(d.rtr);
        if(Array.isArray(d.ptDays))setPtDays(d.ptDays);
        if(d.ptTemplate)setPtTemplate(d.ptTemplate);
        if(d.acadPT&&typeof d.acadPT==="object"&&!Array.isArray(d.acadPT))setAcadPT(d.acadPT);
        if(d.ready)setReady(d.ready);
        if(d.coach11)setCoach11(d.coach11);
        if(d.shortDays&&typeof d.shortDays==='object')setShortDays(d.shortDays);
        if(d.status)setStatus(d.status);
        if(d.runAct)setRunAct(d.runAct);
        if(d.built&&typeof d.built==="object"&&!Array.isArray(d.built))setBuilt(d.built);
        if(from)setMigNote(from);
      }

      if(!Array.isArray(d?.tests))setTests([...COURSE_TESTS]);

    }catch(e){console.warn("blp: load failed — saving disabled this session",e);setLoadErr(true);}
    setLoaded(true);
  },[]);

  const snap=()=>({...boot.data,v:6,programStart:localISO(START),...(course?{privateSchedule:course}:{}),done,pmPain,pmShape,amPain,screen,subs,rtr,flags,shinRelease,scores,weights,efforts,runLog,body,tests,lifts,gear12,acad,acadAssume,ptDays,ptTemplate,acadPT,ready,shortDays:preferences,coach11,status,runAct,built});

  const snapRef=useRef(null);
  snapRef.current=snap;
  const dirtyRef=useRef(false);
  const writeNow=()=>{
    if(!dirtyRef.current)return;
    clearTimeout(saveRef.current);
    let ok=false;
    try{
      const value=JSON.stringify(snapRef.current());
      if(localStorage.getItem(STORE)===lastRead&&validLog(JSON.parse(value))){
        localStorage.setItem(STORE,value);
        ok=localStorage.getItem(STORE)===value;
        if(ok)lastRead=value;
      }
    }catch{ok=false;}
    if(ok){dirtyRef.current=false;setSaveState("saved");setTimeout(()=>setSaveState(s=>s==="saved"?"idle":s),1500);}
    else setSaveState("error");
  };
  const writeNowRef=useRef(null);
  writeNowRef.current=writeNow;
  useEffect(()=>{
    if(!loaded||loadErr)return;
    dirtyRef.current=true;
    setSaveState("saving");
    clearTimeout(saveRef.current);
    saveRef.current=setTimeout(()=>writeNowRef.current(),600);
    return()=>clearTimeout(saveRef.current);
  },[done,pmPain,pmShape,amPain,screen,subs,rtr,flags,shinRelease,scores,weights,efforts,runLog,body,tests,lifts,gear12,acad,acadAssume,ptDays,ptTemplate,acadPT,ready,preferences,coach11,status,runAct,built,loaded,loadErr]);

  useEffect(()=>{
    const flush=()=>{if(document.visibilityState==="hidden")writeNowRef.current();};
    const bye=()=>writeNowRef.current();
    document.addEventListener("visibilitychange",flush);
    window.addEventListener("pagehide",bye);
    return()=>{document.removeEventListener("visibilitychange",flush);window.removeEventListener("pagehide",bye);};
  },[]);

  const viewRef=useRef({week:t0.week,dow:t0.dow});
  viewRef.current={week,dow};
  const lastTodayRef=useRef(t0);
  const[,setDayTick]=useState(0);
  useEffect(()=>{
    const check=()=>{
      const prev=lastTodayRef.current,now=weekOfToday();
      if(now.week===prev.week&&now.dow===prev.dow)return;
      lastTodayRef.current=now;
      if(viewRef.current.week===prev.week&&viewRef.current.dow===prev.dow){setWeek(now.week);setDow(now.dow);}
      else setDayTick(n=>n+1);
    };
    const onVis=()=>{if(document.visibilityState==="visible")check();};
    document.addEventListener("visibilitychange",onVis);
    window.addEventListener("pageshow",check);
    window.addEventListener("focus",check);
    const iv=setInterval(check,60000);
    return()=>{document.removeEventListener("visibilitychange",onVis);window.removeEventListener("pageshow",check);window.removeEventListener("focus",check);clearInterval(iv);};
  },[]);

  const e1=useMemo(()=>{const o={};LIFTS.forEach(L=>{const v=e1Track(maxHistory12(lifts,L.k));if(v)o[L.k]=v;});return o;},[lifts]);

  const acadWeek=useMemo(()=>{
    const o={};
    Object.entries(acad).forEach(([k,arr])=>{
      const m=/^(-?\d+)-(\d)$/.exec(k);if(!m)return;const w=+m[1];
      o[w]=o[w]||{run:0,srpe:0,n:0,min:0,pu:0,jumps:0,days:0,hardDays:0};
      if((arr||[]).length){o[w].days++;if((arr||[]).some(x=>(+x.rpe||0)>=8))o[w].hardDays++;}
      (arr||[]).forEach(s=>{if(s.run!=null&&s.run!=="")o[w].runN=(o[w].runN||0)+1;o[w].run+=+s.run||0;o[w].min+=+s.dur||0;o[w].srpe+=(+s.dur||0)*(+s.rpe||0);o[w].n++;o[w].pu+=+s.pu||0;o[w].jumps+=+s.jumps||0;});
    });
    return o;
  },[acad]);

  const todayKey=isoOf(todayMid());
  const nowW=weekOfDate(todayMid());

  const H=useMemo(()=>({built,done,status,subs,runAct,runLog,acad,coach11,lifts,pmPain,pmShape,amPain,flags,shinRelease,scores}),
    [built,done,status,subs,runAct,runLog,acad,coach11,lifts,pmPain,pmShape,amPain,flags,shinRelease,scores]);

  const histKey=JSON.stringify([ownDoneOf(H,nowW),runHistory9(H,todayMid())]);
  const[ownDone,runHist]=useMemo(()=>JSON.parse(histKey),[histKey]);
  const acadLogged=useMemo(()=>acadLoggedOf(acad),[acad]);

  const testDates=useMemo(()=>tests.filter(t=>t&&t.date).map(t=>({...t,d:parseISO(t.date)})).sort((a,b)=>a.d-b.d),[tests]);
  const dtf=useMemo(()=>(w,d)=>{
    const day=dateOf(w,d);
    const nx=testDates.find(t=>t.d>=day);
    if(!nx)return null;
    const n=daysBetween(day,nx.d);
    const win=nx.d>=dateOf(ACADEMY_WK,0)?ACAD_TAPER_WINDOW:TAPER_WINDOW;
    return n<=win?n:null;
  },[testDates]);

  const gradT=useMemo(()=>{return gradOf(testDates);},[testDates]);
  const testsD=useMemo(()=>testDates.map(t=>t.d),[testDates]);
  const acadPlan=useMemo(()=>academyWeeks9({logged:acadLogged,ownPre:OWN_PRE,ownDone,nowW,ctx:{acadPT,status,gradT,testsD,H},peak:isGrad9({gradT})}),[acadLogged,ownDone,nowW,acadPT,status,gradT,testsD,H]);
  const nextTest=useMemo(()=>{const t=todayMid();const nx=testDates.find(x=>x.d>=t);return nx?{...nx,days:daysBetween(t,nx.d)}:null;},[testDates,todayKey]);
  const daysToTest=nextTest?nextTest.days:null;

  const measuredOwn=useMemo(()=>ownDoneOf(H,nowW+1),[H,nowW]);
  const runTot=w=>{const o=runValue9(runLog[w])??measuredOwn[w];const a=acadWeek[w]&&acadWeek[w].runN?acadWeek[w].run:null;return o==null&&a==null?null:(o||0)+(a||0);};
  const load=useMemo(()=>{
    const at=runTot;

    const trailing=w=>{const v=[];for(let i=w-1;i>=w-8&&v.length<4;i--){if(isDeload(i))continue;const x=at(i);if(x!=null)v.push(x);}return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;};
    const cur=at(week),prev=at(week-1),tmPrev=trailing(week-1),tmCur=trailing(week);

    const FLOOR=10;
    const planned=isTaperWk(week)||dtf(week,0)!=null||dtf(week,6)!=null||(isAcademy(week)&&(week>=nowW||ptOf9(week,{acadPT}).length<ptOf9(week-1,{acadPT}).length));

    const ap=isAcademy(week)?acadPlan[week]:null, wrote=ap?ptOf9(week,{acadPT}).length*ap.per+(ap.own||0)+(ap.easy||0):0;
    const spike=cur!=null&&tmCur!=null&&tmCur>=FLOOR&&cur>=1.3*tmCur&&cur>wrote;
    const collapsed=!planned&&cur!=null&&prev!=null&&prev>0&&tmPrev!=null&&tmPrev>=FLOOR&&cur<=0.5*prev&&prev>=1.3*tmPrev;

    const tmNext=trailing(week+1);
    return{cur,prev,trailing:tmCur,tmPrev,tmNext,spike,collapsed,
      reset:collapsed&&tmNext!=null?Math.round(tmNext):null};
  },[runLog,measuredOwn,acadWeek,week,dtf,acadPlan,acadPT,nowW]);

  const screenDone=!!screen;
  const puMax=useMemo(()=>{const r=[...scores].reverse().find(x=>x.pushups!=null&&!x.capped?.pushups);return r?r.pushups:PU_BASE;},[scores]);
  const suMax=useMemo(()=>{const r=[...scores].reverse().find(x=>x.situps!=null&&!x.capped?.situps);return r?r.situps:SU_BASE;},[scores]);


  const run15=useMemo(()=>{
    const nowW=weekOfDate(todayMid());
    const adj=x=>{const t=parseMMSS(x.run15);return t==null?null:(x.pushups!=null||x.situps!=null?t-8:t);};
    const fresh=scores.filter(x=>x.run15&&x.week!=null&&nowW-x.week<=8).map(adj).filter(x=>x!=null);
    let base;
    if(fresh.length)base=Math.min(...fresh);
    else{const r=[...scores].reverse().map(x=>parseMMSS(x.run15)).find(x=>x!=null);base=r||RUN15_ENTRY;}

    const t=todayMid();let run=0,best=0,endAgo=null;
    for(let i=1;i<=60;i++){const d=new Date(t);d.setDate(d.getDate()-i);const v=status[B(weekOfDate(d),(daysBetween(START,d)%7+7)%7)];
      if(isMiss(v)){if(!run&&endAgo==null)endAgo=i;run++;if(run>best)best=run;}else if(run){break;}}
    if(best>=7&&endAgo!=null&&endAgo<=28){
      const endW=weekOfDate(new Date(t.getTime()-endAgo*86400000));
      if(!scores.some(x=>x.run15&&x.week!=null&&x.week>=endW)){
        let pen=best>=21?0.06:best>=14?0.04:0.02;if(endAgo>14)pen/=2;
        base=Math.round(base*(1+pen));
      }
    }
    return base;},[scores,status]);

  const shinScan=(w0,d0)=>shinScanOf(H,w0,d0,false);
  const trendBoth=useMemo(()=>shinScan(week,dow),[week,dow,pmPain,amPain,pmShape,flags]);
  const trend=trendBoth.n, holds=trendBoth.h;

  const twice14=isV7(week)&&trendBoth.ep>=2;
  const nowScan=useMemo(()=>{const t=weekOfToday();return shinScan(t.week,t.dow);},[pmPain,amPain,pmShape,flags,todayKey]);
  const twiceNow=isV7(weekOfToday().week)&&nowScan.ep>=2;

  const tt1Slow=useMemo(()=>{const v=scores.filter(x=>x.week===5&&x.run15).map(x=>parseMMSS(x.run15)).filter(x=>x!=null);return v.length>0&&Math.min(...v)>785;},[scores]);

  const trendEff=trendOfScan(trendBoth,week);
  const nowTrend=trendOfScan(nowScan,weekOfToday().week);
  const ctxLite=useMemo(()=>({puMax,suMax,e1,acadPlan,acadPT,trend:trendEff,run15,gradT,testsD,tt1Slow}),[puMax,suMax,e1,acadPlan,acadPT,trendEff,run15,gradT,testsD,tt1Slow]);

  const programDays=useMemo(()=>{
    let n=0;
    for(let w=1;w<=week;w++)for(let d=0;d<7;d++){
      const t=trackKeys(w,d,null,ctxLite);
      if(t.all.length&&t.all.filter(k=>done[k]).length/t.all.length>=0.75)n++;
    }
    return n;
  },[done,week,ctxLite]);
  const recentTT=useMemo(()=>scores.some(x=>x.run15&&(week-x.week)<=2),[scores,week]);

  const acadHard=useMemo(()=>{const o={};Object.entries(acad).forEach(([k,arr])=>{const m=/^(-?\d+)-(\d)$/.exec(k);if(m&&(arr||[]).some(x=>(+x.rpe||0)>=8))o[+m[1]]=(o[+m[1]]||0)+1;});return o;},[acad]);

  const acadHardWk=useMemo(()=>hardWeeksOf(acad),[acad]);
  const acadHardAny=Object.values(acadHardWk).some(v=>v>0);
  const acadPu=useMemo(()=>Object.fromEntries(Object.entries(acadWeek).map(([w,v])=>[w,v.pu])),[acadWeek]);
  const acadJumps=useMemo(()=>Object.fromEntries(Object.entries(acadWeek).map(([w,v])=>[w,v.jumps])),[acadWeek]);
  const mock15=useMemo(()=>mock15Of(scores),[scores]), last15=useMemo(()=>last15Of(scores),[scores]);

  const runCaps=useMemo(()=>{
    const base={...ctxLite,trend:nowTrend,status:null,runCaps:null},planned={},caps={};
    const plan=w=>{if(planned[w])return planned[w];const o={};for(let d=0;d<7;d++){const p=buildDayRaw(w,d,null,base);const rm=[...p.am,...p.pm].reduce((a,x)=>a+(RUNIDS.includes(x.id)?(x.rm||0):0),0);if(rm)o[d]=rm;}return planned[w]=o;};
    const tot=o=>Object.values(o).reduce((a,b)=>a+b,0);

    const act=w=>{if(runLog[w]!=null&&runLog[w]!=="")return +runLog[w];let t=0;Object.entries(plan(w)).forEach(([d,m])=>{const k=B(w,+d),v=status[k];if(isMiss(v)||subs[k])return;if(v==="partial"){const a=runAct[k];t+=a!=null&&a!==""?+a:Math.round(m/2);return;}t+=m;});return t;};

    for(let w=NEW_FROM+1;w<V10_FROM&&w<=nowW+1;w++){
      if(isDeload(w))continue;
      const K=refWeeks(w);if(!K.length)continue;
      const Pw=tot(plan(w)),last=K[0],fA=act(last),fP=tot(plan(last))||1,f=fA/fP;
      const As=K.map(act),Ra=Math.max(...As),M=As.reduce((a,b)=>a+b,0)/As.length;
      const H=f>=0.9?Infinity:f>=0.75?fP:f>=0.5?Ra:0.9*Ra;

      let ceil=Math.floor(Math.min(Pw,Math.round(1.1*Ra),Ra+5,1.3*M,H));
      const shinCap=twiceNow&&(w===nowW||w===nowW+1)&&Math.floor(0.7*Ra)<ceil;
      if(shinCap)ceil=Math.floor(0.7*Ra);
      if(ceil>=Pw)continue;
      const o={...plan(w)};let over=Pw-ceil;
      const cut=(d,min)=>{if(over<=0||o[d]==null)return;const c=Math.min(over,o[d]-min);if(c>0){o[d]-=c;over-=c;}};
      cut(4,0);cut(2,8);cut(0,Math.ceil((o[0]||0)*0.75));cut(5,10);
      caps[w]={ceil,planned:fP,actual:fA,byDay:o,why:shinCap?"shin":null};
    }
    return caps;
  },[ctxLite,nowTrend,runLog,status,runAct,subs,twiceNow,todayKey]);
  const shortDays=useMemo(()=>effectiveShort11(H,preferences),[H,preferences]);
  const ctx=useMemo(()=>({...ctxLite,H,today:todayMid(),shortDays,readiness:ready,scores10:scores,screenDone,programDays,recentTT,sub:subs[B(week,dow)]||null,rtr,dtf,acadHard,acadHardWk,acadHardAny,acadPu,acadJumps,mock15,last15,...runHist,status,runCaps}),
    [ctxLite,H,todayKey,shortDays,ready,scores,screenDone,programDays,recentTT,subs,week,dow,rtr,dtf,acadHard,acadHardWk,acadHardAny,acadPu,acadJumps,mock15,last15,runHist,status,runCaps]);

  const tdy=weekOfToday();

  const closed=(w,d)=>{const k=B(w,d),f=built[k];if(!isV9(w)||w!==tdy.week||d!==tdy.dow||!f||(f._sub||null)!==(subs[k]||null))return null;
    if(w>=V10_FROM&&(load10(w,d,ctx).skip||testGap9(dateOf(w,d),ctx).until===0||!!f.assessment||(f.manual10||false)!==!!shortDays[k]||painOn(H,k)||shinHold9(H,todayMid())?.active||f.impactHold||status[k]==="sick"))return null;
    const L=[...f.am.map((x,i)=>[x,`${k}-am-${i}`]),...f.pm.map((x,i)=>[x,`${k}-pm-${i}`])].filter(([x])=>!x.opt),R=L.filter(([x])=>RUNIDS.includes(x.id)||x.id==="pz"),all=Q=>Q.length>0&&Q.every(([,q])=>done[q]);
    return all(R)||all(L)?f:null;};

  const liveDay=(w,d)=>{const old=built[B(w,d)];if(w<V10_FROM&&old&&(old._sub||null)===(subs[B(w,d)]||null))return old;const c=closed(w,d);if(c&&!coachDate11(w,d))return c;const k=B(w,d),f=built[k],p=buildDay(w,d,dtf(w,d),{...ctx,sub:subs[k]||null,trend:trendFor(H,w,d,tdy)});
    if(coachDate11(w,d)&&f&&w===tdy.week&&d===tdy.dow&&started11(H,k))return locked11(H,k,f,p);
    if(w>=V10_FROM&&f&&w===tdy.week&&d===tdy.dow&&(f._sub||null)===(subs[k]||null))return p.assessment?p:preserve10(k,f,p,done);
    if(!isV9(w)||w!==tdy.week||d!==tdy.dow||!f||(f._sub||null)!==(subs[k]||null)||runMinOf(p)>=runMinOf(f))return p;
    return ["am","pm"].every(s=>f[s].every((x,i)=>!RUNIDS.includes(x.id)||done[`${k}-${s}-${i}`]))?f:p;};
  const isPastDay=(w,d)=>dateOf(w,d)<todayMid();
  const planOf=(w,d)=>{const f=built[B(w,d)];return f&&isPastDay(w,d)?f:liveDay(w,d);};
  const keysOf=(w,d)=>{
    const p=planOf(w,d);
    if(p.pre)return{am:[],pm:[],all:[],pre:true};
    if(p.rest&&!p.am.length&&!p.pm.length)return{am:[],pm:[],all:[]};
    return dayKeys(B(w,d),p);
  };
  useEffect(()=>{
    if(!loaded||loadErr)return;
    const t=weekOfToday(),today=todayMid();
    let next=null,ticks=null;
    for(let w=1;w<=t.week;w++)for(let d=0;d<7;d++){
      const day=dateOf(w,d);
      if(day>today||!course&&w>=ACADEMY_WK)break;
      const k=B(w,d),isToday=day.getTime()===today.getTime(),sub=subs[k]||null,have=built[k];
      if(have&&(!isToday||coachDate11(w,d)&&started11(H,k)||w<V10_FROM&&(have._sub||null)===sub))continue;
      const p=liveDay(w,d);
      if(p.pre)continue;
      const rec=JSON.parse(JSON.stringify({...p,_sub:sub}));
      if(!have||JSON.stringify(have)!==JSON.stringify(rec)){if(!next)next={...built};next[k]=rec;if(have)ticks=moveTicks(k,have,rec,ticks||done)||ticks;}
    }
    if(next)setBuilt(next);
    if(ticks)setDone(ticks);
  },[loaded,loadErr,todayKey,ctx,dtf,subs,built,done,pmPain,pmShape,amPain,flags]);
  const plan=useMemo(()=>planOf(week,dow),[week,dow,dtf,ctx,built,subs,done,pmPain,pmShape,amPain,flags,todayKey]);
  const tracks=useMemo(()=>keysOf(week,dow),[week,dow,dtf,ctx,built,subs,done,pmPain,pmShape,amPain,flags,todayKey]);
  const b=B(week,dow);
  const coaching=coachDate11(week,dow),started=started11(H,b);
  const mark=(name,value)=>{
    if((name==="longest"||name==="extra")&&value!==""&&(runValue9(value)==null||/e/i.test(value))){
      window.alert("Use 0 to 1440 minutes, or leave the field blank. The previous value was kept.");return;
    }
    setCoach11(prev=>({...prev,[b]:{...prev[b],[name]:value,...(name==="longest"?{easy:false}:{})}}));
  };
  const ph=plan.ph||getPhase(week);

  const pmVal=pmPain[b]??null, amVal=amPain[b]??null, shapeVal=pmShape[b]??null;
  const iGate=impactGate(pmVal,shapeVal,amVal), mGate=morningGate(amVal);
  const rdy=readinessOf(ready[b],week);
  const rhrBase=useMemo(()=>{const v=Object.entries(ready).filter(([k])=>k!==b).slice(-7).map(([,r])=>parseFloat(r.rhr)).filter(x=>x>0);return v.length>=3?Math.round(v.reduce((a,x)=>a+x,0)/v.length):HR_REST;},[ready,b]);
  const flagsHit=RED_FLAGS.filter((_,i)=>flags[`${b}-f${i}`]).length;
  const calisHit=CALIS_FLAGS.filter((_,i)=>flags[`${b}-c${i}`]).length;

  const activeHold=runHist.hold&&runHist.hold.active?runHist.hold:null;
  const sVerdict=(pmVal>0||amVal>0||flagsHit||shapeVal==="climbs")?
    ((pmVal>=5||amVal>=5||flagsHit||shapeVal==="climbs")?{k:"stop",c:"var(--warn)",h:"STOP · GET ASSESSED",m:"Stop impact and leg loading. Tell academy staff and seek prompt sports-medicine assessment. Returning requires clinician clearance."}:
      {k:"backoff",c:"var(--warn)",h:"HOLD IMPACT",m:"Stop running and jumping. Seek assessment for persistent or recurring pain. Record a pain-free return in Shins when eligible."}):
    activeHold?null:shinVerdict(pmVal,shapeVal,amVal,flagsHit);
  const shin=(activeHold||flagsHit>0||trend>=3||twice14||rtr!=null||iGate.k==="stop"||mGate.k==="back"||(sVerdict&&sVerdict.k==="stop"))?"flare":(trend>0||holds>0||mGate.k==="hold")?"symptomatic":"clear";
  const effortsUsed=efforts.filter(e=>e.week>=1&&e.week<ACADEMY_WK).length;
  const realWk=weekOfDate(todayMid());
  const exAge=body.exAt?daysBetween(parseISO(body.exAt),todayMid()):null;
  const exStale=exAge==null||!(exAge>=0&&exAge<=14)||!(+body.ex>0);

  const sleepAge=body.sleepAt?daysBetween(parseISO(body.sleepAt),todayMid()):null;
  const sleepFresh=sleepAge!=null&&sleepAge>=0&&sleepAge<=14;

  const wt=useMemo(()=>weightTrend(weights,[START,dateOf(ACADEMY_WK+2,0)]),[weights]);

  const tStat=useMemo(()=>({
    am:{done:tracks.am.filter(k=>done[k]).length,total:tracks.am.length},
    pm:{done:tracks.pm.filter(k=>done[k]).length,total:tracks.pm.length},
  }),[tracks,done]);
  const totalItems=tracks.all.length;


  const streak=useMemo(()=>{
    let s=0,w=week,d=dow;
    for(let i=0;i<300;i++){
      const t=keysOf(w,d);
      if(t.pre)break;
      const c=t.all.filter(k=>done[k]).length;
      const pass=t.all.length===0||c/t.all.length>=0.75;
      if(pass)s++;else if(!(w===week&&d===dow))break;
      d--;if(d<0){d=6;w--;}
      if(w<1)break;
    }
    return s;
  },[week,dow,done,ctx,dtf,built,subs,pmPain,pmShape,amPain,flags,todayKey]);

  const weekDots=useMemo(()=>DAYS.map((_,d)=>{
    const t=keysOf(week,d);
    if(t.pre)return"pre";
    if(!t.all.length)return"rest";
    const ratio=t.all.filter(k=>done[k]).length/t.all.length;
    return ratio===1?"full":ratio>0?"part":"empty";
  }),[week,done,ctx,dtf,built,subs,pmPain,pmShape,amPain,flags,todayKey]);

  const toggle=k=>{
    if(dateOf(week,dow)>todayMid()){window.alert("Preview only. Log work on its date.");return;}
    setDone(p=>({...p,[k]:!p[k]}));
  };
  const flip=k=>setOpenItems(p=>({...p,[k]:!p[k]}));
  const nowStamp=()=>{const t=todayMid();return{date:t.toLocaleDateString(),iso:isoOf(t),week:weekOfDate(t)};};

  const addScore=()=>{
    const pu=parseInt(logPU)||null,su=parseInt(logSU)||null,run15=logRun.trim()||null,t300=log300.trim()||null;
    const puSp=logPUsp.trim()||null,suSp=logSUsp.trim()||null;
    if(!pu&&!su&&!run15&&!t300)return;
    if((run15&&(!/^\d{1,2}:[0-5]\d$/.test(run15)||!parseMMSS(run15)))||pu<0||su<0||(t300&&!(+t300>0))){window.alert("Use positive counts, 300 m in seconds and 1.5 miles as m:ss.");return;}
    const st=nowStamp();
    if(t300&&st.week<ACADEMY_WK){
      if(effortsUsed>=MAX_300_EFFORTS&&!window.confirm(`You have already spent both full-effort 300m tokens before the academy (${effortsUsed}/${MAX_300_EFFORTS}). Bone fatigue life falls exponentially with strain magnitude, which is why the cap exists. Log this anyway?`))return;
      setEfforts(p=>[...p,{...st,t300}]);
    }
    setScores(p=>[...p,{...st,pushups:pu,situps:su,run15,t300,puSp,suSp,
      capped:{situps:!!su&&!!capped.situps,pushups:!!pu&&!!capped.pushups}}]);
    setCapped({});
    setLogPU("");setLogSU("");setLogRun("");setLog300("");setLogPUsp("");setLogSUsp("");
  };
  const addWeight=()=>{
    const bw=parseFloat(logBW);
    if(!(bw>0))return;
    setWeights(p=>[...p,{...nowStamp(),bw}]);
    setBody(p=>({...p,bw:String(bw),bwAt:isoOf(todayMid())}));
    setLogBW("");
  };
  const addAcad=()=>{
    if(dateOf(week,dow)>todayMid())return;
    const f=acadForm;
    if(!f.dur&&!f.run)return;
    if([f.dur,f.run,f.rpe,f.dt,f.pu,f.jumps].some(x=>!Number.isFinite(+x)||+x>1440)){window.alert("Check the minutes and counts before saving.");return;}
    if([f.dur,f.run,f.rpe,f.dt,f.pu,f.jumps].some(x=>+x<0)||+f.rpe>10||(+f.dur>0&&+f.run>+f.dur)){window.alert("Check total and run minutes, and use 0–10 for effort.");return;}
    setAcad(p=>({...p,[b]:[...(p[b]||[]),{type:f.type,dur:+f.dur||0,run:f.run===""?null:+f.run||0,rpe:+f.rpe||0,dt:+f.dt||0,pu:+f.pu||0,jumps:+f.jumps||0,shoes:f.shoes}]}));
    setAcadForm(x=>({...x,dur:"",run:"",rpe:"",dt:"",pu:"",jumps:""}));
  };
  const delAcad=i=>setAcad(p=>({...p,[b]:(p[b]||[]).filter((_,j)=>j!==i)}));

  const exportData=async()=>{
    const txt=JSON.stringify(snap()), name=`blue-line-prep-backup-${isoOf(todayMid())}.json`;
    try{
      const file=new File([txt],name,{type:"application/json"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Blue Line Prep backup"});setBackupMsg("Backup shared. Keep a secure copy in private storage.");return;}
    }catch(e){if(e&&e.name==="AbortError")return;}
    try{
      const url=URL.createObjectURL(new Blob([txt],{type:"application/json"}));
      const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
      setBackupMsg(`Saved ${name} to your downloads.`);
    }catch{setBackupMsg("Could not save a file here — use Copy instead.");}
  };
  const copyData=async()=>{
    try{await navigator.clipboard.writeText(JSON.stringify(snap()));setBackupMsg("Copied. Keep the backup in a private, secure location.");}
    catch{setBackupMsg("Copy was blocked by the browser — use Export instead.");}
  };
  const importData=file=>{
    if(!file)return;
    const rd=new FileReader();
    rd.onload=()=>{
      let d=null;
      try{d=JSON.parse(String(rd.result||""));}catch{d=null;}
      if(!d||typeof d!=="object"||d.v!==6){window.alert("That file is not a Blue Line Prep backup.");return;}
      if(!validLog(d)||inferStart(d)&&inferStart(d)!==localISO(START)){window.alert("This backup is damaged or uses a different schedule.");return;}
      const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
      const badList=["scores","weights","efforts","tests","lifts","ptDays"].some(k=>d[k]!=null&&!Array.isArray(d[k]));
      const badMap=["done","pmPain","pmShape","amPain","flags","runLog","body","acad","ready","status","runAct","subs","built","acadPT","shortDays"].some(k=>d[k]!=null&&!isObj(d[k]));
      if(badList||badMap||["scores","weights","efforts","tests","lifts"].some(k=>(d[k]||[]).some(x=>!isObj(x)))||
         (d.tests||[]).some(t=>!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||isoOf(parseISO(t.date))!==t.date)||
         Object.values(d.built||{}).some(p=>!p||!["am","pm"].every(s=>Array.isArray(p[s])&&p[s].every(x=>x&&typeof x.id==="string")))||Object.values(d.acad||{}).some(L=>!Array.isArray(L)||L.some(x=>!isObj(x)))||Object.values(d.acadPT||{}).some(L=>!Array.isArray(L)||L.some(x=>!Number.isInteger(x)||x<0||x>4))){window.alert("That backup file is damaged, so nothing was changed.");return;}
      if(!window.confirm("Replace this device’s progress with this backup? Use Load schedule for a calendar instead."))return;
      writeNow();
      try{
        if(dirtyRef.current||localStorage.getItem(STORE)!==lastRead)throw Error();
        if(lastRead!==null)localStorage.setItem("blp-before-restore",lastRead);
      }catch{window.alert("Could not protect the current log. Import stopped.");return;}
      clearTimeout(saveRef.current);
      if(storage.set(STORE,JSON.stringify(d))){dirtyRef.current=false;writeNowRef.current=()=>{};window.location.reload();}
      else window.alert("The backup could not be written to this device.");
    };
    rd.readAsText(file);
  };
  const addTest=()=>{
    if(!newTest)return;
    if(tests.some(t=>t.date===newTest)){window.alert("That date is already on the assessment calendar.");return;}
    setTests(p=>[...p,{date:newTest,label:newTestLbl.trim()||"Fitness test"}]);
    setNewTest("");setNewTestLbl("");
  };
  const resetAll=()=>{
    if(!window.confirm("Wipe all progress? This can't be undone."))return;
    setDone({});setPmPain({});setPmShape({});setAmPain({});setFlags({});setScores([]);setWeights([]);setScreen(null);setSubs({});setRtr(null);setEfforts([]);
    setLifts([]);setGear12(null);setAcad({});setShortDays({});setTests([...COURSE_TESTS]);setRunLog({...SEED_RUNLOG});
    setCoach11({});setReady({});setStatus({});setRunAct({});setAcadPT({});setShinRelease(null);
    // Replace only after the full state has been serialized successfully.
  };

  if(!loaded)return(
    <div className="loading">
      <b>BLUE LINE PREP</b>
      <span>LOADING…</span>
    </div>
  );

  const dayDate=dateOf(week,dow);
  const screenWall=week<V10_FROM&&plan.impact&&plan.taper!=null&&!screenDone;
  const sBad=!!sVerdict&&(sVerdict.k==="backoff"||sVerdict.k==="stop");
  const blockedForImpact=plan.impact&&(iGate.k==="stop"||iGate.k==="swap"||flagsHit>0||screenWall||sBad);
  const runKeys=["am","pm"].flatMap(s=>plan[s].map((x,i)=>RUNIDS.includes(x.id)?`${b}-${s}-${i}`:null)).filter(Boolean), ranDay=runKeys.length>0&&runKeys.every(k=>done[k]);
  const acadDayBlocked=isAcademy(week)&&plan.cls==="pt"&&(iGate.k==="stop"||iGate.k==="swap"||flagsHit>0||mGate.k==="back"||trend>=3||sBad);
  const daysToAcademy=daysBetween(todayMid(),dateOf(ACADEMY_WK,0));
  const latest=k=>{const r=[...scores].reverse().find(x=>x[k]!=null&&x[k]!=="");return r?r[k]:null;};

  const KEYIDS=[...RUNIDS,...LIFT_IDS,"suAmrap","puAmrap","pz"];
  const unresolved=(()=>{const o=[],t=todayMid();for(let i=1;i<=9;i++){const d=new Date(t);d.setDate(d.getDate()-i);const w=weekOfDate(d),dd=(daysBetween(START,d)%7+7)%7;if(w<NEW_FROM||w>TOTAL_WEEKS)continue;const k=B(w,dd);if(status[k])continue;
    const p=planOf(w,dd);if(p.rest||p.pre)continue;const items=[...p.am,...p.pm];if(!items.some(x=>KEYIDS.includes(x.id)))continue;
    const tk=keysOf(w,dd);if(tk.all.some(x=>done[x]))continue;o.push({w,d:dd,k,date:d,label:p.label});}return o;})();
  const isPastOrToday=dayDate<=todayMid();

  const acd=isAcademy(week)&&!plan.rest, anyTime=acd&&plan.cls==="off"&&dow<5;
  const amName=acd&&plan.taper===0?"TEST":acd&&plan.cls==="pt"?"ACADEMY PT":plan.pm.length?"FIRST":"TODAY";
  const pmName=acd&&/before noon/.test(plan.msg||"")?(plan.am.length?"THEN":"BEFORE NOON"):acd&&dow<5&&!anyTime?"EVENING":plan.am.length?"THEN":"TODAY";

  const hard3=isAcademy(week)&&[0,1,2].every(i=>acadHardWk[week-i]===2);

  const DAYS_LONG=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  const doneCount=tracks.all.filter(k=>done[k]).length;

  const weekKinds=DAYS.map((_,d)=>{const p=planOf(week,d);if(p.pre)return[];const ks=[...p.am,...p.pm].map(x=>kindOf(x.id));return["test","run","bike","lift"].filter(k=>ks.includes(k));});

  const nextUp=(()=>{
    const L=["am","pm"].flatMap(s=>plan[s].map((item,i)=>({item,k:b+"-"+s+"-"+i})))
      .filter(x=>tracks.all.includes(x.k)&&LIBS[x.item.id]);
    const i=L.findIndex(x=>!done[x.k]);
    return i<0?null:{...L[i],n:i+1,of:L.length};
  })();
  const draftId=nextUp?nextUp.k+"-"+nextUp.item.id:null;
  const isNow=isoOf(dayDate)===todayKey;
  const dayClosed=["sick","skipped","done"].includes(status[b]);
  const paused=!!(plan.stop11||activeHold||blockedForImpact||acadDayBlocked||plan.impactHold||calisHit||screenWall||plan.am.concat(plan.pm).some(x=>x.id==="assessmentHold"));
  const dateView=tab==="today"||tab==="plan";
  const focusDate=dateView?dayDate:todayMid();
  const jumpToday=()=>{const t=weekOfToday();setWeek(t.week);setDow(t.dow);window.scrollTo(0,0)};
  const goTab=id=>{if(id==="today")jumpToday();setTab(id);window.scrollTo(0,0)};
  const pick=(w,d)=>{setWeek(w);setDow(d);window.scrollTo(0,0)};
  const headline=tab==="today"?(plan.rest?(plan.sun==="range"?"Range day":"Rest day"):plan.label||"Training"):tab==="plan"?"Training plan":tab==="fuel"?"Fuel & recovery":"Records";
  const info=plan.taper===0?"Test day":plan.taper!=null?"Taper · "+plan.taper+" days out":plan.rest?"Recovery":acd&&plan.cls==="pt"?"Academy PT":acd&&plan.cls==="class"?"Class day":ph.name;
  const preview=dayDate>todayMid();
  const lightLift12=(w,d,p)=>{
    const key=B(w,d),r=ready[key],last=dayOf(dateOf(w,d-1)),before=B(last.w,last.d);
    const hard=(acad[before]||[]).some(x=>+x.rpe>=8||+x.jumps>0||x.type==="Sprints / shuttles");
    const gap=testGap9(dateOf(w,d),ctx);
    return !!(p.short10||p.reentry||p.dl||p.taper!=null||rtr||readinessOf(r,w).k==="amber"||
      (+r?.sleep>0&&+r.sleep<7)||hard||coach11[before]?.hard||gap.until!=null&&gap.until<=7||gap.since!=null&&gap.since<=3);
  };
  const guide12=(item,w=week,d=dow,p=plan)=>{
    const key=B(w,d),day=isoOf(dateOf(w,d)),m=prescription12(item);
    if(!m||w<V10_FROM||day<todayKey)return null;
    const held=p.rest||p.stop11||p.impactHold||p.assessment||activeHold||p.cls==="pt"||painOn(H,key)||status[key]==="done"||
      isMiss(status[key])||readinessOf(ready[key],w).k==="red"||CALIS_FLAGS.some((_,i)=>flags[key+"-c"+i])||
      (w===week&&d===dow&&paused);
    const checked=["am","pm"].some(side=>p[side].some((x,i)=>x===item&&done[key+"-"+side+"-"+i]));
    return weightAdvice12(m,{lifts,rack,day,today:todayKey,status,light:lightLift12(w,d,p),hold:held,checked});
  };
  const feedback12=k=>liftSaved===k?<div role="status" className="hint10">{saveState==="saved"?"Set saved on this device.":saveState==="error"?"Not saved. Export a backup before closing.":saveState==="saving"?"Saving set…":""}</div>:null;
  const addSet12=(movement,wt,reps,left)=>{
    if(isoOf(todayMid())!==todayKey)return false;
    const w=tdy.week,d=tdy.dow,key=B(w,d),p=planOf(w,d);
    const item=[...p.am,...p.pm].find(x=>prescription12(x)?.k===movement.k);
    const m=prescription12(item),a=m&&guide12(item,w,d,p);
    const light=lightLift12(w,d,p)||!!m&&!a||!!a&&a.wt==null&&!a.done;
    const extra=m&&a?{day12:key,n12:m.n,top12:m.hi}:{manual12:true};
    const record={...nowStamp(),k:movement.k,wt,reps,rpe:10-left,unit12:movement.unit,light12:light,...extra};
    setLifts(old=>[...old,record]);
    setLiftSaved(movement.k);
    return true;
  };
  const view12=(item,key)=>{
    if(!coaching||!isNow&&!preview||paused||dayClosed)return null;
    const a=guide12(item);
    return {a,free:free12(item.id),live:isNow&&!done[key],save:addSet12,feedback:a&&feedback12(a.m.k)};
  };
  const logMove=move12(liftK);
  const todayPlan12=tab==="records"?planOf(tdy.week,tdy.dow):null;
  const logItem12=todayPlan12&&[...todayPlan12.am,...todayPlan12.pm].find(item=>prescription12(item)?.k===liftK);
  const logAdvice12=logItem12&&guide12(logItem12,tdy.week,tdy.dow,todayPlan12);
  // Only preview an actual scheduled movement. A Records entry never adds a workout.
  const upcoming12=(()=>{
    if(!todayPlan12||logAdvice12||logItem12||activeHold||todayPlan12.impactHold||todayPlan12.stop11||
      painOn(H,B(tdy.week,tdy.dow))||isMiss(status[B(tdy.week,tdy.dow)])||todayPlan12.assessment)return null;
    for(let i=1;i<=14;i++){
      const date=dateOf(tdy.week,tdy.dow+i),{w,d}=dayOf(date);
      if(w>TOTAL_WEEKS||!course&&w>=ACADEMY_WK)break;
      const p=planOf(w,d);
      if(p.rest||p.assessment)continue;
      const item=[...p.am,...p.pm].find(x=>prescription12(x)?.k===liftK);
      if(!item)continue;
      const a=guide12(item,w,d,p);
      if(a&&a.wt!=null)return {date,a};
    }
    return null;
  })();
  const tools=<>
    <div className="tools10">
      {week>=V10_FROM&&!(coaching&&started)&&(isNow||preview)&&!dayClosed&&!paused&&((personal10(plan).length>0&&!plan.short10&&(plan.minutes10>15||plan.label.includes("instead of bike")))||shortDays[b])&&
        <button className="btn-ghost" aria-pressed={!!shortDays[b]} onClick={()=>setShortDays(p=>({...p,[b]:!shortDays[b]}))}><Ink name="short"/>{shortDays[b]?(week===12&&dow===1?"Show Full":"Restore plan"):"Short"}</button>}
      {isPastOrToday&&<button className="btn-ghost alert10" onClick={toShins10}><Ink name="pain"/>Shin pain</button>}
    </div>
    {undo10&&undo10.b===b&&done[undo10.k]&&plan[undo10.s]?.[undo10.i]?.id===undo10.id&&
      <button className="btn-ghost undoUI" onClick={()=>{toggle(undo10.k);setUndo10(null);}}>Undo · {undo10.name}</button>}
  </>;
  return(
    <div className={"app view-"+tab}>
      <div className="mast">
        <header className="hero">
          <Lanes/>
          <div className="brand"><Mark/><Appearance/></div>
          <div className="hero-main">
            <div className="date-line">{dateView&&!isNow?(preview?"Preview":"History"): "Today"}<i/>{focusDate.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}</div>
            <h1 className={headline.length>29?"long-title":""}>{headline}</h1>
            {tab==="today"&&<div className="detail-line">
              {!plan.rest&&plan.minutes10>0&&<span><Ink name="time" size={16}/>~{plan.minutes10} min</span>}
              <span>{info}</span>
              {plan.impact&&<span>Impact</span>}{plan.dl&&<span>Light week</span>}
              {plan.retest&&<span>Retest</span>}{plan.mock&&<span>Mock test</span>}
            </div>}
          </div>
        </header>
        {dateView&&<div className="daybar">
          <div className="weekline">
            <button className="arr" onClick={()=>pick(week-1,dow)} disabled={week<=1} aria-label="previous week"><Ink name="back"/></button>
            <span className="weekname">Week {week} <span>of {TOTAL_WEEKS}</span></span>
            <button className="arr" onClick={()=>pick(week+1,dow)} disabled={week>=TOTAL_WEEKS} aria-label="next week"><Ink name="forth"/></button>
            {isNow?<span className="phase">{tab==="today"&&info===ph.name?("Phase "+ph.id):ph.name}</span>:<button className="jump" onClick={jumpToday}>Back to today</button>}
          </div>
          <div className="days" role="group" aria-label="Selected week">
            {DAYS.map((d,i)=>{const st=weekDots[i],date=dateOf(week,i),isCurrent=isoOf(date)===todayKey;return(
              <button key={d} className={"day "+st+(i===dow?" on":"")+(isCurrent?" now":"")} disabled={st==="pre"}
                onClick={()=>pick(week,i)} aria-current={isCurrent?"date":undefined} aria-pressed={i===dow}
                aria-label={DAYS_LONG[i]+", "+fmtDate(date)+(st==="full"?", done":st==="part"?", partly done":st==="rest"?", rest":"")}>
                <span className="day-t">{d}</span><b>{date.getDate()}</b>
                {st==="full"?<span className="day-m"><CheckSm/></span>:st==="part"?<span className="day-m partial"/>:<span className="pips">{weekKinds[i].map(k=><i key={k} className={"k-"+k}/>)}</span>}
              </button>);})}
          </div>
        </div>}
        <div className={"save"+(saveState==="error"||loadErr?" bad":"")} role={saveState==="error"||loadErr?"alert":"status"}>
          {loadErr?"Not saving. Keep the original copy on this device.":saveState==="error"?"NOT SAVED · Export a backup before closing the app":saveState==="saving"?"Saving…":saveState==="saved"?"Saved on this device":""}
        </div>
      <nav className="tabbar" aria-label="Sections">
        {[["today","Today"],["plan","Plan"],["fuel","Fuel"],["records","Records"]].map(([id,lbl])=>{
          const Ico=TAB_ICONS[id];
          return(
            <button key={id} className={"tab"+(tab===id?" on":"")} onClick={()=>goTab(id)} aria-current={tab===id?"page":undefined}>
              <Ico/>
              <span className="tab-l">{lbl.toUpperCase()}</span>
            </button>
          );
        })}
      </nav>
        {!course&&<SchedulePanel flush={()=>{writeNow();return !dirtyRef.current}}/>}
      </div>

      {tab==="today"&&(
        <div className="pane" key="today">
          {loadErr&&(
            <div>
              <Note color="var(--warn)"><strong className="k" style={{color:"var(--warn)"}}>Saved data could not be read.</strong> Nothing will be saved this session, so your stored data is not overwritten. Your data is still on this device.</Note>
            </div>
          )}

          {activeHold&&(
            <div role="alert">
              <Note color="var(--warn)">
                <strong className="k" style={{color:"var(--warn)"}}>Shin hold since {activeHold.at}.</strong>
                {" "}No running, jumps, loaded leg work or impact warm-up. Tell staff before PT or an assessment.
                {" "}{activeHold.clinical||coaching?"Seek sports-medicine assessment. A clinician must clear your return.":"Wait for pain-free walking and first steps. Get checked for persistent or recurring symptoms."}
                {" "}A scheduled test gives no clearance. Review Shins below.
              </Note>
            </div>
          )}
          {!activeHold&&screenWall&&(
            <Gate info={{c:"var(--warn)",h:"NO BASELINE CHECK ON RECORD",m:"Report symptoms to staff. A screening exercise cannot rule out a bone stress injury."}}/>
          )}
          {!activeHold&&!screenWall&&(blockedForImpact||acadDayBlocked)&&(
            <Note color="var(--warn)">Stop impact and report symptoms before continuing. Speak with academy staff before PT. A treadmill still counts as running.</Note>
          )}

          {!!calisHit&&<div role="alert" className="note warn"><strong>Stop push-ups and sit-ups.</strong> Review the warning signs before continuing. <button className="inline-link" onClick={()=>document.getElementById("calis-warnings")?.scrollIntoView()}>Show warning signs</button></div>}
          {plan.impactHold&&!activeHold&&!blockedForImpact&&!acadDayBlocked&&<div role="alert" className="note warn"><strong>Impact on hold.</strong> Review the adjusted session below.</div>}
          {migNote&&(
            <div>
              <Note color="var(--ok)">
                <strong className="k" style={{color:"var(--ok)"}}>Your {migNote} data was carried over.</strong> Pain history, flags, scores, bodyweights, the run log and the screen are all here, re-dated onto the new calendar. The old copy is kept untouched on this device.
              </Note>
            </div>
          )}

          {plan.adjust&&plan.adjust.length>0&&(
            <div>
              <Note color="var(--tx)">
                <strong className="k" style={{color:"var(--tx)"}}>Today is adjusted.</strong>
                {plan.adjust.map((a,i)=><span key={i} style={{display:"block",marginTop:6}}>• {a}</span>)}
              </Note>
            </div>
          )}

          {plan.msg&&(
            <div>
              <Note color="var(--tx)"><span style={{color:"var(--tx)"}}>{plan.msg}</span></Note>
            </div>
          )}

          {hard3&&(
            <div>
              <Note color="var(--caution)">
                <strong className="k" style={{color:"var(--caution)"}}>Three weeks running with every PT at 8/10 or harder.</strong> Cut lifting now, using the bad-week order on the Plan tab.
              </Note>
            </div>
          )}

          {t0.pre&&week===1&&(
            <div>
              <Note>
                <strong className="k">This is a preview of the first session.</strong> Start on the scheduled Monday. Record only the work completed.
              </Note>
            </div>
          )}

          {plan.taper!=null&&!plan.coach&&(
            <div>
              <Note>
                <strong className="k" style={{color:"var(--test)"}}>Taper active — the written day is suspended.</strong> Nothing you add now produces adaptation; it produces fatigue. <strong style={{color:"var(--tx)"}}>The taper is not the last chance to get fitter. It is the only chance to arrive un-tired.</strong>{isAcademy(week)?<> Inside the academy the taper only cuts <em>your</em> work — the academy's PT still happens and still counts.</>:<> Volume comes down; <strong style={{color:"var(--tx)"}}>frequency and intensity do not.</strong></>}<br/><br/>
                <strong style={{color:"var(--tx)"}}>Nothing new.</strong> No movement, shoe, supplement or caffeine protocol you have not already used. <strong style={{color:"var(--tx)"}}>Maintenance calories</strong> until the test is done.
              </Note>
            </div>
          )}

          {isNew(week)&&week<V10_FROM&&!plan.rest&&dow===0&&(
            <div>
              <Note color="var(--ok)">
                <strong className="k" style={{color:"var(--ok)"}}>Steps: build to 8,000+ a day, rest days included — 1,000–2,000 more a week than last week, not in one jump.</strong> From about 4,000 that is roughly 5k, 6k, 7k, then 8k. The academy's long days on your feet in boots will be new load at the academy. Bone needs that built gradually too — the boot walks build the boot part; the step floor builds the time on feet.
              </Note>
            </div>
          )}

          {!paused&&!dayClosed&&plan.mock&&[...plan.am,...plan.pm].some(x=>x.id==="t300")&&(
            <div>
              <Note color="var(--test)">
                <strong className="k" style={{color:"var(--test)"}}>Mock PFT — full test order, full effort.</strong> Sit-ups → 300 m → push-ups → 1.5 mile, ≥5 min between, inside two hours. Log every number and the 15-second splits on the Records tab. It is the last full read before the final on {fmtDate(gradT)}, and every dose after it rescales from these numbers. If your shins have flagged anything in the last week, the two runs come out and the sit-ups and push-ups stay.
              </Note>
            </div>
          )}

          {coaching&&(isNow||preview)&&<CoachDay11 key={"adjust"+b} w={week} d={dow} ctx={ctx} plan={plan} update={mark} locked={started} paused={paused}/>}
          {plan.assessment&&plan.coach&&!paused&&<div className="coach-call"><strong>Follow the caller.</strong> Touch both ends on sit-ups. Let the pack go on lap one. Check the test card under Plan and record the staff result in Records.</div>}
          {plan.coach&&preview&&(plan.cls==="pt"||plan.assessment)&&<Fold id={"extra"+b} f={F} title="ADDITIONAL RUNNING" sum="Reserve a known increase before class">
            <label className="lab">Minutes beyond the current academy estimate
              <input className="inp" inputMode="decimal" type="number" min="0" max="1440" value={coach11[b]?.extra??""} onChange={e=>mark("extra",e.target.value)}/>
            </label><div className="fine">Only add known extra running. Actual minutes replace the estimate when logged.</div>
          </Fold>}
          {!!plan.why10?.length&&!(week===12&&dow===1&&plan.manual10&&plan.label==="Easy spin")&&<div className="why"><strong>Why today changed</strong>{plan.why10.join(" ")}</div>}
          {dayClosed&&<div className="status-day"><strong>Marked {status[b]}</strong>{week>=NEW_FROM&&!plan.rest&&<button className="inline-link" onClick={()=>document.getElementById("day-status")?.scrollIntoView()}>Review status</button>}</div>}
          {plan.rest?(
            <>
              {tools}
              <div className="rest">
                <div className="rest-h">{plan.sun==="range"?"RANGE DAY":plan.sun?plan.sun.toUpperCase():"REST DAY"}</div>
                <div className="rest-b">
                  {plan.sun?"Hours on your feet in boots count as load. No training of your own today.":"Full recovery."} Sleep is the highest-value thing you can track — short sleep carries roughly 34% higher injury odds, and no wearable metric detects bone stress.<br/><br/>
                  {isV7(week)?"Walk if you feel like it. Nothing else is asked of you today.":"Walk if you feel like it. Still do the daily prehab battery — about 15–20 minutes, and the strongest MTSS prevention evidence there is."}
                </div>
              </div>
              {plan.am.length>0&&(
                <div>
                  <Block rows count={`${tStat.am.done}/${tStat.am.total}`} label={plan.taper!=null?"Last Touch Before The Test":isV7(week)?"Weekly Shin Check · One Minute":"Weekly Objective Screen"} color="var(--ok)" badge={plan.taper!=null?`T−${plan.taper}`:"SUNDAY"}>
                    {plan.am.map((item,i)=>{const k=`${b}-am-${i}`;return<ExItem loadView={view12(item,k)} readOnly={preview||(!done[k]&&(isNow&&(paused||dayClosed)||status[b]==="sick"||status[b]==="skipped"))} key={k} item={item} checked={!!done[k]} onToggle={()=>toggle(k)} isOpen={!!openItems[k]} onOpen={()=>flip(k)} isNext={!!nextUp&&!paused&&!dayClosed&&isNow&&nextUp.k===k}/>;})}
                  </Block>
                  <div style={{marginTop:10}}>
                    <Note color="var(--ok)">
                      {isV7(week)?<>You no longer rate your shins every day, so this one-minute check is the weekly safety net: it catches tenderness that builds quietly. Anything you find goes in the <strong style={{color:"var(--tx)"}}>Shins</strong> card below.</>:<>The daily gates are things you <em>feel</em>. These two are things you <strong style={{color:"var(--tx)"}}>measure</strong> — and they catch the drift a pain score misses. Tenderness lengthening while your daily ratings sit at zero is exactly the pattern worth finding early.</>}
                    </Note>
                  </div>
                </div>
              )}
            </>
          ):(
            <>
              {nextUp&&!plan.recorded11&&!dayClosed&&!paused?(()=>{
                const ex=strengthHow10(nextUp.item),d=doseParts(nextUp.item.sr||ex.sr),kd=kindOf(nextUp.item.id),hk="how:"+nextUp.k,op=!!openItems[hk];
                const v=view12(nextUp.item,nextUp.k),stop=v?.a&&!v.a.done&&v.a.wt==null;
                return(
                  <section className="next" aria-label={preview?"Session preview":isNow?"Next exercise":"Review exercise"}>
                    <ProgressDial count={doneCount} total={totalItems}/>
                    <div className="next-k"><span>{preview?"Preview":!isNow?"Unmarked":"Up next"}</span><i/><span className={"kind k-"+(kd||"none")}>{kindWord(nextUp.item.id)}</span></div>
                    <h2 className="next-n" aria-live="polite">{ex.n}</h2>
                    {!stop&&<div className={"next-d"+(d.big?"":" long")}>{d.main}</div>}
                    {!stop&&d.rest&&<div className="next-x">{d.rest}</div>}
                    {v?.a?<LiftTool12 key={draftId} {...v}/>:v?.free?<div className="ex-load12">Bodyweight · no added weight</div>:null}
                    {stop&&<div className="fine">Leave skipped work unchecked. Use the list below for remaining exercises.</div>}
                    {op&&<div className="next-c">{ex.c}</div>}
                    <div className={"next-b"+(preview?" preview":"")}>
                      {!preview&&!stop&&<button className="btn" onClick={()=>{const [,,s,i]=nextUp.k.split("-");setUndo10({k:nextUp.k,b,s,i,name:ex.n,id:nextUp.item.id});toggle(nextUp.k);}}><Check/> DONE</button>}
                      <button className="btn-ghost" onClick={()=>flip(hk)} aria-expanded={op}>{op?"Hide":"How to"}</button>
                    </div>
                  </section>);
              })():totalItems>0&&doneCount===totalItems&&!paused&&!dayClosed&&(
                <div className="alldone"><Check/><span><b>All {totalItems} done.</b> Untick anything below to change it.</span></div>
              )}

              {tools}
              {preview&&<div className="hint10">Preview · Short and swap choices save to this day. Log completed work on its date.</div>}

              {isV9(week)&&!plan.am.length&&!plan.pm.length&&(
                <Block label={plan.label} color="var(--tx)"><div className="pad body">{plan.offMsg||"Nothing today. This is part of the plan."}</div></Block>
              )}
              {(!isV9(week)||plan.am.length>0)&&(
              <Block rows count={tStat.am.total?`${tStat.am.done}/${tStat.am.total}`:null} label={isV9(week)?(amName==="ACADEMY PT"?amName:plan.pm.length?"First block":"Full session"):`${isV7(week)?"FIRST":"AM"} · ${plan.label}`} badge={plan.dl?(isV7(week)?"LIGHT RUN WEEK":"DELOAD"):plan.strain==="high"?"HIGH STRAIN":null}>
                {plan.am.length>0
                  ?plan.am.map((item,i)=>{const k=`${b}-am-${i}`;return<ExItem loadView={view12(item,k)} readOnly={preview||(!done[k]&&(isNow&&(paused||dayClosed)||status[b]==="sick"||status[b]==="skipped"))} key={k} item={item} checked={!!done[k]} onToggle={()=>toggle(k)} isOpen={!!openItems[k]} onOpen={()=>flip(k)} isNext={!!nextUp&&!paused&&!dayClosed&&isNow&&nextUp.k===k}/>;})
                  :<div className="pad body">Nothing in this block today.</div>}
              </Block>)}

              <div>
                {isV9(week)&&!plan.pm.length?(plan.am.length>0&&plan.offMsg?(
                  <Block label={plan.cls==="off"?"AFTER THAT":"EVENING"} color="var(--tx)"><div className="pad body">{plan.offMsg}</div></Block>
                ):null):plan.pmOff?(
                  <Block label={isV7(week)?"THEN · Nothing Else":"PM · Single-Session Day"} color="var(--tx)">
                    <div className="pad body">
                      {isV7(week)?"That is the whole day. No lifting today.":"No second session today. This is deliberate — single-session days are what keep a two-a-day structure from becoming the same moderate day repeated seven times."}
                    </div>
                  </Block>
                ):(
                  <Block rows count={tStat.pm.total?`${tStat.pm.done}/${tStat.pm.total}`:null} label={isV9(week)?(pmName==="THEN"?"Then · Lifting + core":pmName==="EVENING"?"Evening session":pmName==="BEFORE NOON"?"Before noon":"Full session"):isV7(week)?"THEN · Lifting":"PM · Second Session"} color="var(--tx)" badge={isV9(week)?(anyTime?"NO CLASS · ANY TIME":pmName==="THEN"?"SAME SESSION, OR 6+ H LATER":null):isV7(week)?"SAME SESSION, OR 6+ H LATER":"≥4–5 H AFTER AM"}>
                    {plan.pm.map((item,i)=>{const k=`${b}-pm-${i}`;return<ExItem loadView={view12(item,k)} readOnly={preview||(!done[k]&&(isNow&&(paused||dayClosed)||status[b]==="sick"||status[b]==="skipped"))} key={k} item={item} checked={!!done[k]} onToggle={()=>toggle(k)} isOpen={!!openItems[k]} onOpen={()=>flip(k)} isNext={!!nextUp&&!paused&&!dayClosed&&isNow&&nextUp.k===k}/>;})}
                  </Block>
                )}
              </div>

              {(()=>{
                if(activeHold||dayClosed||coaching&&started||(!isNow&&!preview))return null;
                const rd=buildDay(week,dow,dtf(week,dow),{...ctx,sub:null,trend:trendFor(H,week,dow,tdy)});
                const isRunDay=[...rd.am,...rd.pm].some(x=>RUNIDS.includes(x.id));
                const cur=subs[b]||null;
                if(!isRunDay&&!cur)return null;
                return(
                  <div>
                    <Block label="Swap The Run" color="var(--tx)" badge={cur?"SUBSTITUTED":null}>
                      <div className="pad">
                        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(60px,1fr))",gap:6}}>
                          {[{k:null,n:"Run"},...SUB_OPTS.filter(o=>o.k!=="walk"||!(blockedForImpact||trend>0||holds>0||(mGate.k!=="go"&&mGate.k!=="unrated")))].map(o=>{
                            const on=cur===o.k;
                            return <button key={String(o.k)} onClick={()=>{
                              if(cur!==o.k&&["am","pm"].some(s=>plan[s].some((x,i)=>done[b+"-"+s+"-"+i]&&(RUNIDS.includes(x.id)||RIDEIDS.includes(x.id)||x.id==="primer")))){
                                window.alert("A related item is already checked. Correct that check first if it was a mistake. Do not replace work you completed.");return;
                              }
                              setSubs(x=>({...x,[b]:o.k}));
                            }}
                              aria-pressed={!!on} className={"opt"+(on?" on":"")}>{o.n}</button>;
                          })}
                        </div>
                        <div className="fine" style={{marginTop:12}}>
                          {week>=V10_FROM?"Choose an easy substitute only when pain free. It never adds hard intervals or earns running minutes. Report pain in Shins.":"A substitute does not count as a run. Stop if symptoms start."}
                        </div>
                      </div>
                    </Block>
                  </div>
                );
              })()}

              {isPastOrToday&&isAcademy(week)&&(
                <div>
                  <Block label="Academy PT · Quick Log" color="var(--tx-2)" badge={(acad[b]||[]).length?`${(acad[b]||[]).length} LOGGED`:null}>
                    <div className="pad">
                      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:10}}>
                        {ACAD_TYPES.map(t=>{const on=acadForm.type===t;return(
                          <button key={t} onClick={()=>setAcadForm(x=>({...x,type:t}))}
                            aria-pressed={!!on} className={"opt"+(on?" on":"")}>{t}</button>);})}
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                        <div><label className="lab" htmlFor="blp-field-1">DT / mat min</label><input id="blp-field-1" className="inp" type="number" inputMode="numeric" value={acadForm.dt} onChange={e=>setAcadForm(x=>({...x,dt:e.target.value}))} placeholder="0"/></div>
                        <div><label className="lab" htmlFor="blp-field-2">Push-ups</label><input id="blp-field-2" className="inp" type="number" inputMode="numeric" value={acadForm.pu} onChange={e=>setAcadForm(x=>({...x,pu:e.target.value}))} placeholder="est."/></div>
                        <div><label className="lab" htmlFor="blp-field-3">Jumps</label><input id="blp-field-3" className="inp" type="number" inputMode="numeric" value={acadForm.jumps} onChange={e=>setAcadForm(x=>({...x,jumps:e.target.value}))} placeholder="jacks, burpees"/></div>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,margin:"8px 0"}}>
                        {["PT shoes","Boots","Other"].map(t=>{const on=acadForm.shoes===t;return(
                          <button key={t} onClick={()=>setAcadForm(x=>({...x,shoes:t}))} aria-pressed={!!on} className={"opt"+(on?" on":"")}>{t}</button>);})}
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                        <div><label className="lab" htmlFor="blp-field-4">Session min</label><input id="blp-field-4" className="inp" type="number" inputMode="numeric" value={acadForm.dur} onChange={e=>setAcadForm(x=>({...x,dur:e.target.value}))} placeholder="min"/></div>
                        <div><label className="lab" htmlFor="blp-field-5">Running min</label><input id="blp-field-5" className="inp" type="number" inputMode="numeric" value={acadForm.run} onChange={e=>setAcadForm(x=>({...x,run:e.target.value}))} placeholder="est."/></div>
                        <div><label className="lab" htmlFor="blp-field-6">How hard 1–10</label><input id="blp-field-6" className="inp" type="number" inputMode="numeric" value={acadForm.rpe} onChange={e=>setAcadForm(x=>({...x,rpe:e.target.value}))} placeholder="—"/></div>
                      </div>
                      <button className="btn wide" style={{marginTop:10}} onClick={addAcad}>LOG SESSION</button>
                      {(acad[b]||[]).length>0&&(
                        <div style={{marginTop:12}}>
                          {(acad[b]||[]).map((s,i)=>(
                            <div key={i} className="lrow" style={{alignItems:"center",justifyContent:"space-between"}}>
                              <span className="lval"><strong style={{color:"var(--tx)"}}>{s.type}</strong> · {s.dur} min · {s.run==null?"running not logged":`${s.run} min running`} · RPE {s.rpe||"–"}{s.dt?` · DT ${s.dt} min`:""}{s.pu?` · ${s.pu} push-ups`:""}{s.jumps?` · ${s.jumps} jumps`:""}{s.shoes?` · ${s.shoes}`:""}</span>
                              <button className="btn-ghost sm" onClick={()=>delAcad(i)} aria-label="delete">✕</button>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="fine" style={{marginTop:10}}>
                        Record actual running minutes once, including warm-up and sprints. Enter 0 for no running. A blank keeps the planning reserve. Use Formation run for a continuous run, Sprints / shuttles for fast intervals and Assessment for a test. This week so far · <strong style={{color:"var(--tx-2)"}}>{acadWeek[week]&&acadWeek[week].runN?`${acadWeek[week].run} min logged`:"no running minutes entered"}</strong>.
                        {(acad[b]||[]).length>0&&(()=>{const L=acad[b]||[],r=Math.max(...L.map(x=>+x.rpe||0)),mat=L.some(x=>(+x.dt||0)>0||x.type==="Defensive tactics");
                          const[c,t]=r>=9?["var(--warn)","9/10 or harder: rest tonight."]
                            :r>=8?["var(--caution)",plan.cls==="pt"?"8/10 or harder on a PT evening: do nothing more tonight.":"8/10 or harder today. No additional workout."]
                            :mat?["var(--caution)","Mat work counts. Finish here and recover."]
                            :["var(--ok)","Class work logged. No catch-up work."];
                          return<><br/><strong style={{color:c}}>{t}</strong></>;})()}
                        {(()=>{

                          const longest=runHistory9(H,dateOf(week,dow)).longest||0;
                          const big=(acad[b]||[]).find(x=>longest>0&&+x.run>1.1*longest);
                          return big?<><br/><strong style={{color:"var(--warn)"}}>This session exceeded the recent duration guide.</strong> Confirm the minutes, skip extra impact and tell the staff if you need a slower group. Stop and report any pain.</>:null;
                        })()}
                      </div>
                    </div>
                  </Block>
                </div>
              )}

              {isPastOrToday&&week>=NEW_FROM&&(
                <div id="day-status">
                  <Block label="How Did This Day Go?" color="var(--tx-3)" badge={status[b]?status[b].toUpperCase():null}>
                    <div className="pad">
                      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6}}>
                        {[["done","Done"],["partial","Partial"],["skipped","Skipped"],["sick","Sick"]].map(([v,n])=>{const on=status[b]===v;return(
                          <button key={v} onClick={()=>setStatus(p=>{const x={...p};if(x[b]===v)delete x[b];else x[b]=v;return x;})}
                            aria-pressed={!!on} className={"opt"+(on?" on":"")}>{n}</button>);})}
                      </div>
                      {!plan.assessment&&(
                        <div style={{marginTop:10}}>
                          <label className="lab" htmlFor={"actual-"+b}>Your own running minutes · {fmtDate(dayDate)}</label>
                          <input id={"actual-"+b} className="inp" type="number" inputMode="decimal" min="0" max="1440" value={runAct[b]??""} onChange={e=>setRunAct(p=>({...p,[b]:e.target.value}))} placeholder="Blank = unknown, 0 = none"/>
                          <div className="fine" style={{marginTop:5}}>Include your warm-up. Log academy PT separately. A run tick confirms exposure only. {runEvidence9(H,b).conflict&&<strong style={{color:"var(--warn)"}}>Minutes, ticks or status disagree. Correct the conflicting entry before adding impact.</strong>}</div>
                        </div>
                      )}
                      <div className="fine" style={{marginTop:10}}>
                        {status[b]==="sick"
                          ?<>Sick days never count as a deload. Come back only when you are ready to resume under staff and medical guidance; chest pain, palpitations or unusual breathlessness need a doctor first. Use a gradual return after clearance.</>
                          :status[b]==="skipped"
                            ?<>{week===12?"Missed work drops. Do not double up. Next week's running is set from what you actually ran.":isAcademy(week)?"Missed work drops. Keep the next session in its own slot. No extra sets or make-up runs.":"Past plan. No extra work today."}</>
                            :<>Mark missed sessions here. Unmarked days remain unknown. No catch-up runs.</>}
                      </div>
                    </div>
                  </Block>
                </div>
              )}
            </>
          )}

          {coaching&&isPastOrToday&&<CoachLog11 key={"notes"+b} m={coach11[b]||{}} update={mark} valid={recordedLongest11(H,b)} past={!isNow} assessment={plan.assessment}/>}
          {unresolved.length>0&&week<V10_FROM&&(
            <div>
              <Note color="var(--tx)">
                <strong className="k" style={{color:"var(--tx)"}}>Did these happen?</strong> Unmarked days are unknown. Add a status only if you remember.
                {unresolved.map(u=>(
                  <div key={u.k} style={{display:"flex",alignItems:"center",gap:6,marginTop:8,flexWrap:"wrap"}}>
                    <span style={{flex:"1 1 140px",fontSize:12.5}}><strong style={{color:"var(--tx)"}}>{DAYS[u.d]} {fmtDate(u.date)}</strong> · {u.label}</span>
                    {[["done","Done"],["skipped","Skipped"],["sick","Sick"]].map(([v,n])=>(
                      <button key={v} className="btn-ghost sm" onClick={()=>setStatus(p=>({...p,[u.k]:v}))}>{n}</button>))}
                  </div>
                ))}
              </Note>
            </div>
          )}

          {!coaching&&daysToTest!=null&&daysToTest>=(isV9(week)?8:0)&&daysToTest<=21&&plan.taper==null&&(
            <div>
              <Note>
                <strong className="k" style={{color:"var(--test)"}}>{nextTest.label} in {daysToTest} days ({fmtDate(nextTest.d)}).</strong> {week>=30&&+nextTest.d===+gradT?<>The last month is written day by day, so follow each day. No max effort of any event inside 10 days.</>:<>The taper fires {nextTest.d>=dateOf(ACADEMY_WK,0)?`${ACAD_TAPER_WINDOW}`:`${TAPER_WINDOW}`} days out on its own. Until then, train as written — and no max effort of any event inside 10 days.</>}
              </Note>
            </div>
          )}

          {(()=>{
            if(!isPastOrToday)return null;
            const correction=()=>window.confirm("Correct a mistaken report? Keep true symptoms on record and use the recovery control after symptoms settle.");
            const has=pmVal!=null||amVal!=null||flagsHit>0;
            const open=shinOpen||has||rtr!=null||!!activeHold;
            const isTodayView=isoOf(dayDate)===todayKey;
            const release=()=>{
              if(!activeHold||activeHold.elapsed<activeHold.minDays||!isTodayView)return;
              if(!window.confirm((activeHold.clinical||coaching?"A clinician has cleared my graded return after this episode. ":"")+"I have no pain or focal tenderness, including walking and at first steps. I understand the app cannot clear me for PT or testing."))return;
              setShinRelease({date:todayKey,episode:activeHold.episode,clinical:coaching||activeHold.clinical,confirmed:true});
              setRtr(1);
            };
            const painRow=(val,set,amber)=>(
              <div className="pain">
                {Array.from({length:11},(_,n)=>{
                  const on=val===n;
                  return<button key={n} onClick={()=>{if(n>=val||!val||correction())set(n);}} aria-pressed={!!on} className={"opt"+(on?(n===0?" on":n<=amber?" on soft":" on hard"):"")}>{n}</button>;
                })}
              </div>);
            const clearToday=()=>{
              if(has&&!window.confirm("Remove this mistaken entry? Keep real symptoms on record and use the return control after recovery."))return;
              setPmPain(p=>{const x={...p};delete x[b];return x;});setPmShape(p=>{const x={...p};delete x[b];return x;});
              setAmPain(p=>{const x={...p};delete x[b];return x;});
              setFlags(p=>{const x={...p};RED_FLAGS.forEach((_,i)=>{delete x[`${b}-f${i}`];});return x;});
              setShinOpen(false);
            };
            return(
              <div>
                <div id="report-shins" tabIndex={-1}/>
                <Block label="Shins" color={activeHold||sBad?"var(--warn)":null} badge={activeHold?(activeHold.clinical?"STOP":"HOLD"):sVerdict&&sVerdict.k!=="ask"?(sVerdict.k==="carry"?"OK":sVerdict.k==="backoff"?"BACK OFF":"STOP"):rtr?`RETURN · STAGE ${rtr}/8`:null}>
                  <div className="pad">
                    {!open?(
                      <>
                        <button className="btn-ghost wide" onClick={()=>setShinOpen(true)}>SHINS HURT? REPORT IT</button>
                        <div className="fine" style={{marginTop:10}}>Nothing to enter on a normal day. Open this only if a shin hurt during or after a run, or at first steps this morning. The plan backs off from what you enter, the same day.</div>
                      </>
                    ):(
                      <>
                        {activeHold&&<div style={{marginBottom:14}}>
                          <Gate info={{c:"var(--warn)",h:activeHold.clinical?"STOP · CLINICAL CLEARANCE REQUIRED":"IMPACT ON HOLD",m:"Reported "+activeHold.at+". Stop impact and leg loading. Tell staff. Sudden severe pain needs emergency care. No automatic clearance. "+(activeHold.elapsed<activeHold.minDays?"The minimum pause has "+(activeHold.minDays-activeHold.elapsed)+" days remaining.":"Use the button on today’s date only after recovery.")}}/>
                          {isTodayView&&activeHold.elapsed>=activeHold.minDays&&<button className="btn wide" style={{marginTop:10}} onClick={release}>{activeHold.clinical||coaching?"RECORD CLINICIAN CLEARANCE":"CONFIRM PAIN-FREE RECOVERY"}</button>}
                        </div>}
                        <div className="sublab" style={{marginBottom:7}}>DURING OR AFTER IMPACT · {fmtDate(dayDate)} (0–10)</div>
                        {painRow(pmVal,n=>setPmPain(p=>({...p,[b]:n})),3)}
                        {pmVal!=null&&pmVal>0&&pmVal<5&&(
                          <div style={{marginTop:12}}>
                            <div className="sublab" style={{marginBottom:7}}>WHAT DID IT DO OVER THE FIRST TEN MINUTES?</div>
                            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6}}>
                              {[["settles","Faded",""],["plateau","Stayed"," soft"],["climbs","Got worse"," hard"]].map(([k,lbl,c])=>{
                                const on=shapeVal===k;
                                return <button key={k} onClick={()=>{if(on||shapeVal!=="climbs"||correction())setPmShape(x=>({...x,[b]:k}));}}
                                  aria-pressed={!!on} className={"opt"+(on?" on"+c:"")}>{lbl}</button>;
                              })}
                            </div>
                          </div>
                        )}
                        <div className="sublab" style={{margin:"14px 0 7px"}}>FIRST STEPS OUT OF BED THIS MORNING (0–10)</div>
                        {painRow(amVal,n=>setAmPain(p=>({...p,[b]:n})),2)}
                        {sVerdict&&<div style={{marginTop:12}}><Gate info={sVerdict}/></div>}
                        {sBad&&<div className="fine" style={{marginTop:8}}>Stop now and report symptoms. Completed items remain recorded. The hold takes priority over planned sessions.</div>}

                        <div className="sublab" style={{margin:"16px 0 4px"}}>WARNING SIGNS — ANY ONE MEANS STOP</div>
                        {RED_FLAGS.map((f,i)=>{
                          const k=`${b}-f${i}`,on=!!flags[k];
                          return(
                            <button key={i} className="flag" onClick={()=>{if(!on||correction())setFlags(p=>({...p,[k]:!p[k]}));}}>
                              <span className={"flag-b"+(on?" on":"")}>{on&&<CheckSm/>}</span>
                              <span className={"flag-t"+(on?" on":"")}>{f}</span>
                            </button>
                          );
                        })}
                        <div className="fine" style={{marginTop:12}}>Get assessed promptly for focal pain, a limp, pain at rest or at night, swelling, or symptoms that get worse. Severe sudden pain or new weakness or numbness needs urgent medical attention. Do not test pain by hopping.</div>
                        {!activeHold&&<>
                          <div className="sublab" style={{margin:"16px 0 8px"}}>GRADED RETURN{rtr?` · STAGE ${rtr}/8`:""}</div>
                          {rtr?<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:10}}>
                            <button className="btn-ghost" onClick={()=>setRtr(Math.max(1,rtr-1))}>− Stage</button>
                            <button className="btn-ghost" onClick={()=>{if(window.confirm("I completed this stage pain free, including the next morning. Any clinician restrictions allow me to progress."))setRtr(Math.min(8,rtr+1));}}>+ Stage</button>
                            <button className="btn-ghost" onClick={()=>{if(window.confirm("I can return to the ordinary plan within my clinician’s limits. This does not clear me for a test."))setRtr(null);}}>Exit ladder</button>
                          </div>:<button className="btn wide" onClick={()=>setRtr(1)}>START WALKING STAGE</button>}
                          <div className="fine" style={{marginTop:10}}>After injury, use the clinician’s plan first. Start with pain-free walking. Then walk-jog on alternate days, increasing duration before speed. Advance a single stage only after a pain-free session and next morning. Stop and report recurrence. Complete the final stage twice before exiting.</div>
                        </>}
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:14}}>
                          <button className="btn-ghost" onClick={clearToday} disabled={!has}>Correct entry</button>
                          <button className="btn-ghost" onClick={()=>setShinOpen(false)} disabled={!!(has||rtr||activeHold)}>Close</button>
                        </div>
                      </>
                    )}
                  </div>
                </Block>
              </div>
            );
          })()}

          {isPastOrToday&&<>
          <div id="calis-warnings">
            <Block label="Other Warning Signs · Push-Ups &amp; Sit-Ups" color={calisHit?"var(--warn)":null} badge={calisHit?`${calisHit} HIT`:null}>
              <div className="pad">
                {!(warnOpen||calisHit>0)?(
                  <button className="btn-ghost wide" onClick={()=>setWarnOpen(true)}>Show the five stop signs</button>
                ):(
                  <>
                    <div className="fine" style={{marginBottom:10}}>Any single item stops push-ups and sit-ups on its own.</div>
                    {CALIS_FLAGS.map((f,i)=>{
                      const k=`${b}-c${i}`,on=!!flags[k];
                      return(
                        <button key={i} className="flag" aria-pressed={!!on} onClick={()=>setFlags(p=>({...p,[k]:!p[k]}))}>
                          <span className={"flag-b"+(on?" on":"")}>{on&&<CheckSm/>}</span>
                          <span className={"flag-t"+(on?" on":"")}>{f}</span>
                        </button>
                      );
                    })}
                    {calisHit>0&&<div style={{marginTop:12}}><Gate info={{c:"var(--warn)",h:"STOP — SEEN IN PERSON",m:"Item 1 is an emergency department visit today, not a phone call: ask for a creatine kinase level. In the academy, tell the staff the same day — high-rep PT is exactly the setting rhabdomyolysis happens in. The rest need an in-person assessment before another rep of either movement."}}/></div>}
                    <div className="fine" style={{marginTop:12}}>Also worth knowing: elbow stiffness lasting more than 15 minutes in the morning is the earliest sign of tendon trouble. If it shows up, or an elbow or shoulder reaches 3/10, {isV9(week)?"drop triceps extensions first, then Friday's push-up sets, then incline press. Keep bench and rows.":"drop Wednesday's push-up volume sets first. Keep Friday's max and the rows."}</div>
                    {calisHit===0&&<button className="btn-ghost wide" style={{marginTop:10}} onClick={()=>setWarnOpen(false)}>Close</button>}
                  </>
                )}
              </div>
            </Block>
          </div>

          <div>
            <Block label="Sleep &amp; Recovery · Optional" color="var(--tx-3)" badge={rdy.k!=="unrated"?rdy.k.toUpperCase():null}>
              <div className="pad">
                {!(readyOpen||rdy.k!=="unrated")?(
                  <button className="btn-ghost wide" onClick={()=>setReadyOpen(true)}>Log sleep, resting heart rate or soreness</button>
                ):(
                  <>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                      <div><label className="lab" htmlFor="blp-field-7">Sleep (h)</label><input id="blp-field-7" className="inp" type="number" inputMode="decimal" value={(ready[b]||{}).sleep||""} onChange={e=>setReady(p=>({...p,[b]:{...(p[b]||{}),sleep:e.target.value,base:rhrBase}}))} placeholder="h"/></div>
                      <div><label className="lab" htmlFor="blp-field-8">Resting HR</label><input id="blp-field-8" className="inp" type="number" inputMode="numeric" value={(ready[b]||{}).rhr||""} onChange={e=>setReady(p=>({...p,[b]:{...(p[b]||{}),rhr:e.target.value,base:rhrBase}}))} placeholder="bpm"/></div>
                      <div><label className="lab" htmlFor="blp-field-9">Soreness 0–10</label><input id="blp-field-9" className="inp" type="number" inputMode="numeric" value={(ready[b]||{}).sore??""} onChange={e=>setReady(p=>({...p,[b]:{...(p[b]||{}),sore:e.target.value,base:rhrBase}}))} placeholder="—"/></div>
                    </div>
                    {rdy.k!=="unrated"&&<div style={{marginTop:12}}><Gate info={rdy}/></div>}
                    <div className="fine" style={{marginTop:12}}>Optional only. One night under seven hours means Short without extra impact. Two in a row means rest. If drowsy, avoid driving and tell staff.</div>
                  </>
                )}
              </div>
            </Block>
          </div>
          </>}
          {streak>0&&isNow&&<div className="week-summary">{streak}-day streak · {ph.name}</div>}
        </div>
      )}

      { }
      {tab==="plan"&&(
        <div className="pane" key="plan">
          {nextTest&&<section className="assessment10">
            <div className="eyebrow"><Ink name="test" size={16}/>Next assessment<span>{daysToTest===0?"Today":daysToTest===1?"Tomorrow":daysToTest+" days"}</span></div>
            <h2>{nextTest.label} · {fmtDate(nextTest.d)}</h2>
            <div className="events">{["Sit-ups","300 m","Push-ups","1.5 mile"].map((label,i)=><div key={label}><small>{label}</small><b>{["35","62.1 s","26","13:16"][i]}</b></div>)}</div>
            <p className="fine">State example for men 18–29. The college pre-test lists 13:08. Confirm the in-class cutoff and age band with staff. A date never clears symptoms.</p>
            {activeHold&&<p className="note warn" role="alert">Shin hold active. Tell staff before participating.</p>}
          </section>}
          {week>=V10_FROM&&<Fold id="weekweights12" f={F} def title="WORKING WEIGHTS" sum="This week · weights and plate setup">
            <WeekLoads12 week={week} today={todayMid()} planOf={planOf} guide={guide12} selectDay={d=>{pick(week,d);setTab("today")}}/>
          </Fold>}
          <Fold id="whyweights12" f={F} title="HOW WEIGHTS ADJUST" sum="Use your working sets and reps left">
            {coachRows11(
              ["Start with a warm-up.","Each exercise uses only matching records. First checks are deliberately light. Vary the warm-up to find a load that leaves the listed good reps. No extra maximum tests."],
              ["Record every work set.","Use actual pounds and clean reps. Leave about three reps at the start. If the set is too hard, reduce the next weight. A limit set ends that exercise. Stop for pain or altered form."],
              ["Progress in small steps.","Add a clean rep within the range. When every prescribed set reaches the top at the same load on two separate full days, take the smallest available increase up to 10%. Hold if the jump is larger."],
              ["Recovery wins.","Short days, hard PT and nearby assessments can hold or reduce the load. Older logs are discounted after four weeks and rechecked after four months. A standalone record is useful even on a skipped day, but never earns a load increase. Future weights assume no new logs."],
              ["Set up your equipment.","Barbell totals include the bar. Dumbbells show per hand, per knee or a single weight. Change available weights in Records. Use the matching entry if you substitute."],
              ["Evidence and judgment.","ACSM’s 2026 review supports progressive resistance without requiring failure. Reps left are approximate. The two-session rule, discounts and starting checks are coaching choices for this program."]
            )}
            <div className="links12"><a href="https://pubmed.ncbi.nlm.nih.gov/41843416/" target="_blank" rel="noopener noreferrer">ACSM review</a><a href="https://pubmed.ncbi.nlm.nih.gov/38563729/" target="_blank" rel="noopener noreferrer">Reps in reserve review</a><a href="https://pubmed.ncbi.nlm.nih.gov/36199287/" target="_blank" rel="noopener noreferrer">Reps and load progression</a></div>
          </Fold>
          <h2 className="grp">This week</h2>
          <Fold id="f6" f={F} def sum={(()=>{const w=weekSummary(week,{...ctx,planOf});return `${w.total} min planned · ${w.bike} min bike + rower`;})()} title={<>THIS WEEK'S RUNNING BUDGET</>}>
            {(()=>{
              const ws=weekSummary(week,{...ctx,planOf}),ap=acadPlan[week],cap=week>=13?ceil9(week):week===12?50:WEEK_MIN_CAP;
              const actual=ownDoneOf(H,week+1)[week],over=ws.total>=cap;
              return (<>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
                  {[["YOUR PLAN",ws.own],["ACADEMY",ws.acad],["CEILING",cap]].map(([k,v])=><div key={k} className={"stat k-run"+(over?" warn":"")}><div className="stat-l">{k}</div><div className="stat-v">{v} min</div></div>)}
                </div>
                <div className="fine" style={{marginTop:12}}>
                  Personal running logged · {actual==null?"unknown":actual+" min recorded"}. {ap&&<>Academy logged · {ap.acadLogged==null?"unknown":ap.acadLogged+" min"}.
                  {" "}The plan reserves {ap.per} min per unknown PT and {ASSESS_M9} min per assessment including warm-up. A test replaces its PT slot. Enter 0 if a session had no running.</>}
                </div>
                {over&&<Gate info={{c:"var(--warn)",h:"NO EXTRA IMPACT",m:"The weekly plan reaches the ceiling. Tell staff about the load and report symptoms. Recovery comes first."}}/>}
                <div className="fine" style={{marginTop:8}}>
                  A tick records exposure only. Use the one-minute log to verify continuous easy segments. Future opportunities are conditional and rechecked against actuals.
                  {plan.window11&&<><br/>Tightest window for {fmtDate(dayDate)} ends {fmtDate(dateOf(week,dow+plan.window11.end))}. {plan.window11.school} min of academy work, {plan.window11.limit} min ceiling. {plan.window11.left<0?-plan.window11.left+" min over":plan.window11.left+" min left before a proposed run"}.</>}
                </div>
                <div style={{marginTop:10,display:"flex",gap:7,flexWrap:"wrap"}}>
                  {[["Own run days",ws.runDays],["Lifting",ws.strength],["Push-up days",ws.pu],["Sit-up days",ws.su],["Core",ws.core],["Bike + rower",ws.bike+" min"]].map(([k,v])=><div key={k} className="chipw">{k} <strong style={{color:"var(--tx)"}}>{v}</strong></div>)}
                </div>
              </>);
            })()}
            <div className="fine" style={{marginTop:12}}>Every seven-day window includes academy work. Leave a clear day either side of optional impact. Check a real break of two weeks or more before resuming. Missing logs alone do not establish a layoff. Never make up missed miles.</div>
          </Fold>
          <Fold id="f7" f={F} sum={load.collapsed?"CHECK RECENT DROP":load.spike?"SPIKE WARNING":`${load.cur==null?"—":load.cur+" min"} this week · ${load.prev==null?"—":load.prev+" min"} last week`} title={<>LOGGED RUNNING</>}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
              {[["THIS WEEK",load.cur],["LAST WEEK",load.prev],["4-WK MEAN",load.trailing==null?null:Math.round(load.trailing)]].map(([l,v])=>(
                <div key={l} className="stat">
                  <div className="stat-l">{l}</div>
                  <div className="stat-v">{v==null?"—":v+" min"}</div>
                </div>
              ))}
            </div>
            {load.collapsed&&<div style={{marginTop:12}}><Gate info={{c:"var(--warn)",h:"CHECK RECENT DROP",m:"A high week was followed by a drop of at least half. Check for missing entries, illness or pain. Hold progression, report symptoms and use a graded return after a break."}}/></div>}
            {!load.collapsed&&load.spike&&<div style={{marginTop:12}}><Gate info={{c:"var(--caution)",h:"SPIKE WARNING",m:"Recorded running is at least 30% above the recent mean. Verify entries, skip extra impact and tell staff if the load is too much. Report any symptoms."}}/></div>}
            <div className="fine" style={{marginTop:12}}>
              Logged minutes may be incomplete. A weekly personal total replaces individual entries. Academy minutes are added once. These comparisons flag changes for review, without diagnosing an injury. Never make up missing minutes.
            </div>
          </Fold>
          <h2 className="grp">Calendar</h2>
          <Fold id="f2" f={F} sum={testDates.length?`${testDates.length} entered`:"None entered"} title={<>FITNESS TEST DATES</>}>
            <div className="fine" style={{marginBottom:10}}>Fitness assessments only. Do not add exams or the obstacle course. Use “final” in the name of the last assessment. Moving it moves the recovery days. The taper fires {ACAD_TAPER_WINDOW} days before each one inside the academy ({TAPER_WINDOW} before anything earlier), cutting only your own work.</div>
            {testDates.length>0&&(
              <div style={{marginBottom:12}}>
                {testDates.map((t,i)=>{const n=daysBetween(todayMid(),t.d);return(
                  <div key={t.date+i} className="lrow" style={{alignItems:"center",justifyContent:"space-between"}}>
                    <span className="lval"><strong style={{color:n<0?"var(--tx-3)":"var(--tx)"}}>{fmtDate(t.d)}</strong> · {t.label} <span style={{color:n<0?"var(--tx-3)":"var(--test)",fontWeight:n>=0&&n<=7?600:400}}>· {n<0?"done — log the result in Records":n===0?"TODAY":`in ${n} days`}</span></span>
                    <button className="btn-ghost sm" onClick={()=>setTests(p=>p.filter(x=>!(x.date===t.date&&x.label===t.label)))} aria-label="remove">✕</button>
                  </div>);})}
              </div>
            )}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <div><label className="lab" htmlFor="blp-field-10">Date</label><input id="blp-field-10" className="inp" type="date" aria-label="Assessment date" value={newTest} onChange={e=>setNewTest(e.target.value)}/></div>
              <div><label className="lab" htmlFor="blp-field-11">Label</label><input id="blp-field-11" className="inp text" type="text" aria-label="Assessment name" value={newTestLbl} onChange={e=>setNewTestLbl(e.target.value)} placeholder="e.g. Week 6 PT test"/></div>
            </div>
            <button className="btn wide" style={{marginTop:10}} onClick={addTest}>ADD TEST DATE</button>
          </Fold>
          <Fold id="phase" f={F} title="CURRENT PHASE" sum={`${ph.id} · ${ph.name} · ${wkLabel(week)}`}>
            <PhCard phase={ph.name}
              weeksArr={Array.from({length:ph.w[1]-ph.w[0]+1},(_,i)=>ph.w[0]+i)} current={week} tip={ph.id==="C"?"Log PT after dismissal. The next assessment card follows your entered dates. Count easy, fast and warm-up minutes once. Prioritize valid test reps, then the written lift. Keep the rest of the evening free after hard class work.":ph.owns}/>
          </Fold>
          <Fold id="f4" f={F} title={<>PHASE MAP</>}>
            {PHASES.map(p=>(
              <div key={p.id} className="lrow" style={{alignItems:"flex-start"}}>
                <span className="lkey" style={{minWidth:58}}>{`WK ${p.w[0]}–${p.w[1]}`}</span>
                <span className="lval">
                  <strong style={{color:week>=p.w[0]&&week<=p.w[1]?"var(--tx)":"var(--tx-2)"}}>{p.id} · {p.name}</strong>
                  <span className="lsub">{fmtDate(dateOf(p.w[0],0))} – {fmtDate(dateOf(p.w[1],6))}</span>
                </span>
              </div>
            ))}
            <div className="fine" style={{marginTop:12}}>No test or taper in Week 12. Check your local plan before each rehearsal. No catch-up tests.</div>
          </Fold>
          {(()=>{

            const w=isAcademy(week)?week:ACADEMY_WK+1, L=[...ptOf9(w,{acadPT})].sort(), ed=ptEdited(w,{acadPT}), past=w<nowW, last=ACADEMY_WK+16;
            const set=(ws,days)=>setAcadPT(p=>{const o={...p};ws.forEach(x=>{if(days==null)delete o[x];else o[x]=days;});return o;});
            const later=Array.from({length:Math.max(0,last-w+1)},(_,i)=>w+i);
            const anyEd=Object.keys(acadPT).some(x=>+x>=Math.max(nowW,ACADEMY_WK)&&ptEdited(+x,{acadPT}));
            return(
          <Fold id="f5" f={F} sum={`Week ${w}: ${L.map(i=>DAYS[i]).join(" + ")||"no PT"}${ed?" · changed by you":""}`} title={<>ACADEMY PT DAYS</>}>
            <div className="fine" style={{marginBottom:10}}>PT days come from your local calendar. If a week changes, tap the new days for that week. This changes <strong style={{color:"var(--tx-2)"}}>Week {w} only</strong> ({fmtDate(dateOf(w,0))} – {fmtDate(dateOf(w,6))}); use the arrows at the top for another week.</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:6}}>
              {DAYS.slice(0,5).map((d,i)=>{const on=L.includes(i);return(
                <button key={d} disabled={past} aria-pressed={on} onClick={()=>{const n=on?L.filter(x=>x!==i):[...L,i].sort();set([w],n.join()===[...calOf(w).pt].sort().join()?null:n);}}
                  aria-pressed={!!on} className={"opt"+(on?" on":"")}>{d}</button>);})}
            </div>
            {past?<div className="fine" style={{marginTop:10}}>This week is finished, so its days are fixed.</div>:(
              <div style={{display:"grid",gap:8,marginTop:10}}>
                {ed&&<button className="btn-ghost wide" onClick={()=>set([w],null)}>Week {w}: back to the calendar</button>}
                {w<=last&&later.length>1&&<button className="btn-ghost wide" onClick={()=>{if(window.confirm(`Use ${L.map(i=>DAYS[i]).join(" + ")||"no PT days"} for every week from Week ${w} to Week ${last}?`))set(later,L);}}>Same PT days every week from here</button>}
                {anyEd&&<button className="btn-ghost wide" onClick={()=>set(Object.keys(acadPT).filter(x=>+x>=nowW),null)}>All weeks: back to the calendar</button>}
              </div>
            )}
            <div className="fine" style={{marginTop:10}}>
              Follow each date above. Each upper day stands on its own. High PT, late classes, exams and consecutive days reduce extra work. A missed day stays missed. Confirm assessments with staff. Recovery moves with the dates.
            </div>
          </Fold>);
          })()}
          <CoachGuide11/>
        </div>
      )}

      { }
      {tab==="fuel"&&(
        <div className="pane" key="fuel">
          <div className="fuel-focus"><div className="eyebrow"><Ink name="food"/>Today’s priority</div><strong>Fuel for maintenance.</strong> Protect meals, practice and sleep. Pack carbs, protein and water for permitted breaks. Keep portions steady through the first assessment and three fully logged PT weeks.</div>
          <CoachFuel11/>
          <Fold id="f14" f={F} sum={[body.bw&&`${body.bw} lb`,body.bf&&`${body.bf}%`,body.ex&&`${body.ex} kcal/day`].filter(Boolean).join(" · ")} title={<>BODY STATS</>}>
            <div className="fine" style={{marginBottom:12}}>Numbers are estimates. A weigh-in updates bodyweight only. Use consistent conditions. Body composition and burn estimates are optional.</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <div><label className="lab" htmlFor="blp-field-12">Bodyweight</label><input id="blp-field-12" className="inp" value={body.bw} onChange={e=>setBody(p=>({...p,bw:e.target.value,bwAt:isoOf(todayMid())}))} type="number" inputMode="decimal" placeholder="lbs"/></div>
              <div><label className="lab" htmlFor="blp-field-13">Body fat</label><input id="blp-field-13" className="inp" value={body.bf} onChange={e=>setBody(p=>({...p,bf:e.target.value,bfAt:isoOf(todayMid())}))} type="number" inputMode="decimal" placeholder="%"/></div>
            </div>
            <div style={{marginTop:10}}>
              <label className="lab" htmlFor="blp-field-14">Training burn — kcal/day averaged over the week</label>
              <div style={{display:"flex",gap:8}}>
                <input id="blp-field-14" className="inp" style={{flex:1}} value={body.ex} onChange={e=>setBody(p=>({...p,ex:e.target.value,exAt:isoOf(todayMid())}))} type="number" inputMode="decimal" placeholder="kcal"/>
                <button className="btn-ghost" style={{flexShrink:0}} onClick={()=>setBody(p=>({...p,exAt:isoOf(todayMid())}))}>Still right</button>
              </div>
              <div className="fine" style={{marginTop:8}}>Use a recent weekly estimate only if available. Training burn is uncertain. Leave it blank and use your food and weight trend if you have no estimate. {exStale?"No current estimate confirmed.":""}</div>
            </div>
            <div style={{marginTop:10}}>
              <label className="lab" htmlFor="blp-field-15">Sleep — average hours a night, last 7 days</label>
              <input id="blp-field-15" className="inp" value={body.sleep||""} onChange={e=>setBody(p=>({...p,sleep:e.target.value,sleepAt:isoOf(todayMid())}))} type="number" inputMode="decimal" placeholder="h"/>
              <div className="fine" style={{marginTop:8}}>Under 7 hours, stay at maintenance. Aim for 7–9 hours. Recheck every couple of weeks{body.sleep&&!sleepFresh?<strong style={{color:"var(--caution)"}}> — your entry is over 14 days old and may no longer reflect your routine</strong>:""}.</div>
            </div>
            <div style={{marginTop:12}}>
              <label className="lab">Daily movement outside training</label>
              <div style={{display:"grid",gap:6}}>
                {NEAT.map(o=>{
                  const on=body.neat===o.k;
                  return(
                    <button key={o.k} onClick={()=>setBody(p=>({...p,neat:o.k}))}
                      className={"opt left"+(on?" on":"")}>{o.n}</button>
                  );
                })}
              </div>
              <div className="fine" style={{marginTop:8}}>Select the level that reflects ordinary life outside training. Keep it conservative.</div>
            </div>
          </Fold>

          <div style={{marginBottom:12}}>
            <Note color={shin==="clear"?"var(--ok)":shin==="symptomatic"?"var(--caution)":"var(--warn)"}>
              <strong className="k" style={{color:shin==="clear"?"var(--ok)":shin==="symptomatic"?"var(--caution)":"var(--warn)"}}>Shin reports · {shin==="clear"?"no current alert":"hold deficit"}</strong>
              {shin==="clear"?" No report does not establish symptom-free training.":" Stay at maintenance. Review symptoms before adding load."}
            </Note>
          </div>

          <Fold id="f18" f={F} def sum={wt&&wt.pts.length>=2?`${wt.trend.toFixed(1)} lb trend`:null} title={<>BODYWEIGHT TREND</>}>
            {wt&&wt.pts.length>=2?(
              <>
                <div style={{display:"flex",alignItems:"baseline",gap:12,marginBottom:8}}>
                  <span className="big">{wt.trend.toFixed(1)}</span>
                  <span className="fine">lb trend{wt.pctWk!=null&&<> · <strong style={{color:"var(--tx)"}}>{wt.pctWk>=0?"+":""}{wt.pctWk.toFixed(2)}%/wk</strong> ({wt.lbWk>=0?"+":""}{wt.lbWk.toFixed(1)} lb/wk, last 21 days)</>}</span>
                </div>
                <Spark pts={wt.pts}/>
                <div className="fine" style={{marginTop:8}}>Check comparable weeks, energy, uniform fit and lifting performance together. If recovery or performance drops, restore food and review load before any deficit.</div>
              </>
            ):<div className="fine">If useful, log two to four morning weights per week in Records. Compare several weeks before changing portions.</div>}
          </Fold>

          <Note>
            <strong className="k">Protect recovery.</strong> Hold at maintenance during high load, assessment weeks, poor sleep or any shin warning. Review the trend before changing intake.
          </Note>
        </div>
      )}

      { }
      {tab==="records"&&(
        <div className="pane" key="records">
          <section className="records-lead">
            <div className="eyebrow">Last recorded<button className="inline-link" onClick={()=>{setFolds(p=>({...p,f30:true}));requestAnimationFrame(()=>document.getElementById("data-heading")?.scrollIntoView())}}>Backup</button></div>
            <div className="scores">{["situps","t300","pushups","run15"].map((key,i)=>{
              const x=[...scores].reverse().find(z=>z[key]!=null&&z[key]!=="");
              const dated=x?.iso&&validIso(x.iso), t=dated?parseISO(x.iso):null;
              return <div key={key}><span>{["Sit-ups","300 m","Push-ups","1.5 mile"][i]}</span><b>{x?x[key]+(i===1?" s":""):"—"}</b>
                <small>{!x?"No result":dated?fmtDate(t)+(daysBetween(t,todayMid())>56?" · Historical":""):"Undated"}{x?.capped?.[key]?" · capped":""}</small></div>;
            })}</div>
          </section>
          {(()=>{
            const x=[...scores].reverse().find(s=>s.situps>0&&s.pushups>0&&s.t300>0&&parseMMSS(s.run15)>0&&validIso(s.iso)&&s.iso<=todayKey);
            if(!x)return <div className="coach-call">The latest marks may come from different days. Log all four results together to see one assessment’s margins.</div>;
            const delta=(n,unit)=>n===0?"at line":Math.abs(Math.round(n*10)/10)+" "+unit+(n>0?" inside":" short");
            const time=parseMMSS(x.run15);
            return <Fold id="margin11" f={F} title="LAST COMPLETE SCORECARD" sum={fmtDate(parseISO(x.iso))+" · one recorded set"}>
              <p className="fine">Compared with the provisional state row for men 18–29. Only staff can confirm a pass. A capped count is a lower bound.</p>
              {coachRows11(["Sit-ups",delta(x.situps-35,"reps")+(x.capped?.situps?" · capped":"")],["300 m",delta(62.1-x.t300,"s")],["Push-ups",delta(x.pushups-26,"reps")+(x.capped?.pushups?" · capped":"")],["1.5 miles",delta(796-time,"s")+" at 13:16. "+delta(788-time,"s")+" against the 13:08 pre-test."])}
            </Fold>;
          })()}
          <h2 className="grp">Log · {fmtDate(todayMid())}</h2>
          <Fold id="f22" f={F} def title="LIFT LOG · WORK SETS" sum={lifts.length?lifts.length+" sets on this device":"No sets yet"}>
            <div className="coach-fields">
              <label>Exercise
                <select className="inp" value={liftK} onChange={e=>setLiftK(e.target.value)}>
                  {MOVES12.map(m=><option key={m.k} value={m.k}>{m.name}</option>)}
                </select>
              </label>
            </div>
            {logAdvice12&&<LoadReadout12 a={logAdvice12}/>}
            {upcoming12&&<LoadReadout12 a={{...upcoming12.a,label:"Preview · "+fmtDate(upcoming12.date)}}/>}
            {!logAdvice12&&<p className="fine">Log only work already performed today. {upcoming12?"The preview is for the scheduled day.":"The next matching workout will use these sets."} Barbell totals include the bar.</p>}
            <SetForm12 manual key={liftK+todayKey} m={logMove} a={logAdvice12} save={addSet12} feedback={feedback12(liftK)}/>
            {lifts.length>0&&<>
              <h3 className="sublab" style={{marginTop:18}}>Recent sets</h3>
              {lifts.map((x,idx)=>({x,idx})).slice(-liftLimit).reverse().map(({x,idx})=>{
                const m=move12(x.k),legacy=m?.unit!=="bar"&&!x.unit12;
                const load=m&&!legacy?loadText12(m,x.wt):String(x.wt)+" lb · previous format";
                return <div key={idx} className="lrow">
                  <div className="lval"><strong>{m?.name||"Other lift"}</strong> · {load} × {String(x.reps)}{m?.carry?(m.timed?" s":" m"):""}
                    <div className="fine">{String(x.date||x.iso||"Undated")}{x.rpe!=null?" · "+left12(x)+(m?.carry?" ease":" left"):""}{x.light12?" · reduced day":x.manual12?" · standalone":""}</div>
                  </div>
                  <button className="btn-ghost sm" onClick={()=>{if(window.confirm("Remove this mistaken set? Suggested loads will update.")){setLiftSaved(null);setLifts(p=>p.filter((_,k)=>k!==idx))}}} aria-label={"Delete set "+(idx+1)}>✕</button>
                </div>;
              })}
              {liftLimit<lifts.length&&<button className="btn-ghost wide" onClick={()=>setLiftLimit(n=>n+12)}>Show older sets</button>}
            </>}
          </Fold>
          <Fold id="rack12" f={F} title="EQUIPMENT" sum={rack.gear.bar+" lb bar · "+rack.bar.at(-1)+" lb total · dumbbells to "+rack.db.at(-1)+" lb"}>
            <Equipment12 rack={rack} apply={setGear12}/>
          </Fold>
          <Fold id="est12" f={F} title="ESTIMATED MAXES · e1RM" sum="Historical references in pounds">
            <div className="fine">These are estimates from previous lifts. Current work sets use the most recent matching sessions and recovery. An old calf entry without units is kept separately.</div>
            <div style={{marginTop:14,display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:8}}>
              {LIFTS.map(L=>{
                const hist=maxHistory12(lifts,L.k);
                const first=hist.length?e1Of(hist[0]):null,cur=L.k==="sol"?e1Track(hist):e1[L.k];
                return <div key={L.k} className="stat">
                  <div className="stat-l">{L.k==="sol"?"LEGACY SOLEUS":L.n.toUpperCase()}</div>
                  <div className="stat-v">{cur?Math.round(cur):"—"}</div>
                  {cur&&first&&hist.length>1&&<div className="stat-d">{cur>=first?"+":""}{Math.round(cur-first)} lb</div>}
                </div>;
              })}
            </div>
          </Fold>
          <Fold id="f21" f={F} sum={`Push-ups ${latest("pushups")??"—"} · sit-ups ${latest("situps")??"—"}${latest("run15")?` · 1.5 mile ${latest("run15")}`:""}`} title={<>LOG A TEST</>}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
              {[[logPU,setLogPU,"Push-ups (1-min)","reps","number"],[logSU,setLogSU,"Sit-ups (1-min)","reps","number"]].map(([val,setter,label,ph2,type])=>(
                <div key={label}>
                  <span className="lab">{label}</span>
                  <input aria-label={label} className="inp" value={val} onChange={e=>setter(e.target.value)} type={type} inputMode="numeric" placeholder={ph2}/>
                </div>
              ))}
              {[[logPUsp,setLogPUsp,"Push-up splits","15/30/45/60"],[logSUsp,setLogSUsp,"Sit-up splits","15/30/45/60"],
                [logRun,setLogRun,"1.5-Mile Run","MM:SS"],[log300,setLog300,"300m Run","SS.s"]].map(([val,setter,label,ph2])=>(
                <div key={label}>
                  <span className="lab">{label}</span>
                  <input aria-label={label} className="inp" value={val} onChange={e=>setter(e.target.value)} type="text" placeholder={ph2}/>
                </div>
              ))}
            </div>
            <div className="coach-fields">
              <div className="fine">Record the caller’s accepted count. If stopped at the required number, mark it capped. It stays on record without setting a new maximum.</div>
              {[["situps","Sit-ups capped"],["pushups","Push-ups capped"]].map(([key,name])=><label key={key} className="toggle11"><input type="checkbox" checked={!!capped[key]} onChange={e=>setCapped(old=>({...old,[key]:e.target.checked}))}/>{name}</label>)}
            </div>
            <button className="btn wide" onClick={addScore}>SAVE SCORE</button>
          </Fold>
          <Fold id="f26" f={F} sum={weights.length?`${weights[weights.length-1].bw} lb`:"Nothing logged"} title={<>LOG BODYWEIGHT</>}>
            <div className="fine" style={{marginBottom:12}}>Weigh 2–4× a week, same time of day. The Fuel tab turns these into a trend — the daily number is noise around it.</div>
            <div style={{display:"flex",gap:10}}>
              <input className="inp" style={{flex:1}} aria-label="Bodyweight" value={logBW} onChange={e=>setLogBW(e.target.value)} type="number" inputMode="decimal" placeholder="lbs"/>
              <button className="btn" style={{padding:"0 26px",flexShrink:0}} onClick={addWeight}>LOG</button>
            </div>
            {wt&&wt.pts.length>=2&&(()=>{const diff=wt.trend-wt.first.tr,down=diff<0;return(
              <div style={{marginTop:14,display:"flex",alignItems:"baseline",gap:9}}>
                <span className="big" style={{color:down?"var(--tx)":"var(--warn)"}}>{down?"−":"+"}{Math.abs(diff).toFixed(1)}</span>
                <span className="fine">lb of TREND since {fmtDate(parseISO(wt.first.iso))} · est. {down?"−":"+"}{Math.abs(Math.round(diff*1.2))}s / mile</span>
              </div>
            );})()}
            {weights.length>0&&<div style={{marginTop:14,display:"flex",gap:7,flexWrap:"wrap"}}>{[...weights].slice(-8).reverse().map((w,i)=><div key={i} className="chipw"><span style={{fontWeight:800,color:"var(--tx)"}}>{w.bw}</span> · {w.iso?fmtDate(parseISO(w.iso)):`Wk ${w.week}`}</div>)}</div>}
          </Fold>
          <Fold id="f24" f={F} sum={runLog[logWeek]!=null?`${runLog[logWeek]} min logged`:"Not logged"} title={<>LOG WEEK {logWeek} RUNNING MINUTES</>}>
            <div className="week-edit"><button aria-label="Previous running week" className="arr" disabled={logWeek<=1} onClick={()=>{setLogWeek(w=>w-1);setLogRM("")}}><Ink name="back"/></button>Week of {fmtDate(dateOf(logWeek,0))}<button aria-label="Next running week" className="arr" disabled={logWeek>=Math.min(TOTAL_WEEKS,realWk)} onClick={()=>{setLogWeek(w=>w+1);setLogRM("")}}><Ink name="forth"/></button></div>
            <div className="fine" style={{marginBottom:12}}>Actual minutes of {isAcademy(logWeek)?"YOUR OWN running (academy PT is added from the quick log)":"running"} this week — what you did, not what was written. This drives the collapse detector. Prescribed: <strong style={{color:"var(--tx-2)"}}>{weekSummary(logWeek,{...ctx,planOf}).own} min</strong>.</div>
            <div style={{display:"flex",gap:10}}>
              <input className="inp" style={{flex:1}} aria-label="Actual weekly running minutes" value={logRM} onChange={e=>setLogRM(e.target.value)} type="number" inputMode="decimal" placeholder={runLog[logWeek]!=null?String(runLog[logWeek]):"min"}/>
              <button className="btn" style={{padding:"0 26px",flexShrink:0}} onClick={()=>{const v=parseFloat(logRM);if(!Number.isFinite(v)||v<0||logWeek>realWk){window.alert("Enter minutes for a started week, including zero when appropriate.");return;}setRunLog(p=>({...p,[logWeek]:v}));setLogRM("");}}>LOG</button>
            </div>
            {Object.keys(runLog).length>0&&<div style={{marginTop:14,display:"flex",gap:7,flexWrap:"wrap"}}>{Object.entries(runLog).sort((a,b)=>b[0]-a[0]).slice(0,8).map(([w,v])=><div key={w} className="chipw">{runWkLabel(Number(w))} · <span style={{fontWeight:800,color:"var(--tx)"}}>{v}</span> min</div>)}</div>}
          </Fold>
          <h2 className="grp">History</h2>
          {scores.length>0&&(
            <Fold id="f28" f={F} sum={`${scores.length} logged`} title={<>SCORE HISTORY</>}>
              {[...scores].reverse().map((e,i)=>(
                <div key={i} style={{padding:"11px 0",borderBottom:i<scores.length-1?"1px solid var(--line)":"none"}}>
                  <div className="sublab" style={{marginBottom:8}}>{e.week!=null&&e.week>=1?`WK ${e.week} · `:""}{e.date}{e.capped?.pushups?" · PU capped":""}{e.capped?.situps?" · SU capped":""}</div>
                  <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                    {e.pushups!=null&&<div style={{display:"flex",alignItems:"baseline",gap:4}}><span className="sublab" style={{color:"var(--test)"}}>PU</span><span className="num" style={{fontSize:24,lineHeight:1,color:e.pushups>=GOAL.pu?"var(--ok)":e.pushups>=PASS.pu?"var(--tx)":"var(--warn)"}}>{e.pushups}</span>{e.pushups>=GOAL.pu&&<span className="sublab">goal ✓</span>}{e.pushups<PASS.pu&&<span className="sublab" style={{color:"var(--warn)"}}>below</span>}</div>}
                    {e.situps!=null&&<div style={{display:"flex",alignItems:"baseline",gap:4}}><span className="sublab" style={{color:"var(--test)"}}>SU</span><span className="num" style={{fontSize:24,lineHeight:1,color:e.situps>=GOAL.su?"var(--ok)":e.situps>=PASS.su?"var(--tx)":"var(--warn)"}}>{e.situps}</span>{e.situps>=GOAL.su&&<span className="sublab">goal ✓</span>}{e.situps<PASS.su&&<span className="sublab" style={{color:"var(--warn)"}}>below</span>}</div>}
                    {e.run15&&<div style={{display:"flex",alignItems:"baseline",gap:4}}><span className="sublab" style={{color:"var(--test)"}}>1.5MI</span><span className="num" style={{fontSize:24,lineHeight:1,color:"var(--tx)"}}>{e.run15}</span></div>}
                    {e.t300&&<div style={{display:"flex",alignItems:"baseline",gap:4}}><span className="sublab" style={{color:"var(--test)"}}>300M</span><span className="num" style={{fontSize:24,lineHeight:1,color:"var(--tx)"}}>{e.t300}</span></div>}
                  </div>
                </div>
              ))}
            </Fold>
          )}
          <Fold id="f27" f={F} sum="43+ · 48+ · 12:00 · 55.0" title={<>GOAL BUFFERS</>}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
              {[["PU","43+","var(--tx-2)"],["SU","48+","var(--test)"],["1.5mi","12:00","var(--run)"],["300m","55.0","var(--run)"]].map(([label,t,c])=>(
                <div key={label} className="stat k-test">
                  <div className="stat-l">{label}</div>
                  <div className="stat-v">{t}</div>
                </div>
              ))}
            </div>
            <div className="fine" style={{marginTop:12}}>These stretch goals are optional. See Plan for provisional pass lines and staged practice targets. Use staff results from a single assessment to judge a pass.</div>
          </Fold>
          {Object.keys(pmPain).length+Object.keys(amPain).length>0&&(
            <Fold id="f29" f={F} title={<>SHIN LOG (last 12)</>}>
              {[...new Set([...Object.keys(pmPain),...Object.keys(amPain)])]
                .map(k=>{const m=/^(-?\d+)-(\d)$/.exec(k);return m?{k,w:+m[1],d:+m[2]}:null;}).filter(Boolean)
                .sort((a,b)=>(b.w*7+b.d)-(a.w*7+a.d)).slice(0,12).map(({k,w,d})=>{
                const v=pmPain[k], am=amPain[k];
                return(
                  <div key={k} className="lrow" style={{justifyContent:"space-between",alignItems:"center"}}>
                    <span className="lval">{fmtDate(dateOf(w,d))} · {DAYS[d]||"?"}</span>
                    <span style={{display:"flex",gap:14,alignItems:"baseline"}}>
                      <span className="sublab">DAY <span className="num" style={{fontSize:18,color:v==null?"var(--tx-3)":v===0?"var(--ok)":v<=3?"var(--caution)":"var(--warn)"}}>{v==null?"–":v}</span></span>
                      <span className="sublab">AM <span className="num" style={{fontSize:18,color:am==null?"var(--tx-3)":am===0?"var(--ok)":am<=2?"var(--caution)":"var(--warn)"}}>{am==null?"–":am}</span></span>
                    </span>
                  </div>
                );
              })}
            </Fold>
          )}
          {Object.keys(acadWeek).length>0&&(
            <Fold id="f25" f={F} sum={`${Object.keys(acadWeek).length} week${Object.keys(acadWeek).length===1?"":"s"}`} title={<>ACADEMY PT · BY WEEK</>}>
              {Object.entries(acadWeek).sort((a,b)=>b[0]-a[0]).slice(0,8).map(([w,v])=>(
                <div key={w} className="lrow" style={{justifyContent:"space-between"}}>
                  <span className="lval"><strong style={{color:"var(--tx)"}}>Wk {w}</strong> · {fmtDate(dateOf(+w,0))}</span>
                  <span className="lval">{v.n} sessions · <strong style={{color:"var(--tx)"}}>{v.run}</strong> min running · load {v.srpe}</span>
                </div>
              ))}
            </Fold>
          )}
          <Fold id="f23" f={F} sum={`${Math.max(0,MAX_300_EFFORTS-effortsUsed)} of ${MAX_300_EFFORTS} available`} title={<>300 M EFFORTS · BEFORE THE ACADEMY</>}>
            <div style={{display:"flex",gap:8,marginBottom:10}}>
              {Array.from({length:MAX_300_EFFORTS},(_,i)=>(
                <div key={i} className={"stat"+(i<effortsUsed?" warn":"")} style={{flex:1}}>
                  <div className="stat-v">
                    {i<effortsUsed?"SPENT":"AVAILABLE"}
                  </div>
                  <div className="stat-d">Spare</div>
                </div>
              ))}
            </div>
            <div className="fine">At most two full-effort 300 m runs before day one. None is planned during the arrival weeks, and none is needed. The entry time is historical. Record the next staff-timed effort. Academy tests do not count against these.</div>
          </Fold>
          <h2 className="grp">Baseline</h2>
          <Fold id="f20" f={F} sum={screen?`Recorded ${screen.date}`:"Not recorded"} title={<>BASELINE SCREEN {screenDone&&<span style={{color:"var(--ok)",fontSize:12}}>✓ RECORDED</span>}</>}>
            <div className="fine" style={{marginBottom:12}}>
              Do this once, write the numbers down, and keep the photo.
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
              {[["tenderL","Tenderness L (cm)"],["tenderR","Tenderness R (cm)"],
                ["hopL","10 hops L (0–10)"],["hopR","10 hops R (0–10)"],
                ["raiseL","Heel raises L"],["raiseR","Heel raises R"]].map(([k,lbl])=>(
                <div key={k}>
                  <span className="lab">{lbl}</span>
                  <input aria-label={lbl} className="inp" value={scr[k]} onChange={e=>setScr(v=>({...v,[k]:e.target.value}))} type="number" inputMode="decimal" placeholder="—"/>
                </div>
              ))}
            </div>
            <div className="fine" style={{marginBottom:12}}>
              <strong style={{color:"var(--tx-2)"}}>Tenderness:</strong> palpate the distal two-thirds of the posteromedial border, mark the ends of any tender segment in pen, measure it, photograph it with a ruler in frame. <strong style={{color:"var(--tx-2)"}}>A documented 0 is a valid baseline.</strong> Diffuse over 5&nbsp;cm that warms up is the MTSS pattern; a focal spot under 5&nbsp;cm is a red flag.<br/><br/>
              <strong style={{color:"var(--tx-2)"}}>Heel raises:</strong> single-leg to failure, straight knee. Symmetry within 10% matters more than the raw number.
            </div>
            <button className="btn wide" onClick={()=>{
              const anyVal=Object.values(scr).some(v=>v!=="");
              if(!anyVal){window.alert("Enter at least one number — including a zero, which is a real result.");return;}
              setScreen({date:new Date().toLocaleDateString(),...scr});
            }}>{screenDone?"UPDATE SCREEN":"SAVE SCREEN"}</button>
            {screen&&(
              <div style={{marginTop:14}}>
                <div className="fine" style={{marginBottom:8}}>Recorded {screen.date} — compare every re-measure against this:</div>
                <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                  {[["Tender L",screen.tenderL,"cm"],["Tender R",screen.tenderR,"cm"],["Hop L",screen.hopL,"/10"],["Hop R",screen.hopR,"/10"],["Raise L",screen.raiseL,""],["Raise R",screen.raiseR,""]]
                    .filter(([,v])=>v!=null&&v!=="").map(([l,v,u])=>(
                    <div key={l} className="chipw">{l} <span style={{fontWeight:800,color:"var(--tx)"}}>{v}{u}</span></div>
                  ))}
                </div>
              </div>
            )}
          </Fold>
          <h2 id="data-heading" className="grp">Your data</h2>
          <Fold id="f30" f={F} title={<>BACK UP YOUR DATA</>}>
            <div className="fine" style={{marginBottom:12}}>Backups include your private schedule, coaching notes and history. Keep downloads and clipboard copies private. Automatic saves stay in this browser. Clearing browser data or losing the phone can erase your local copy. Keep a recent backup.</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <button className="btn" onClick={exportData}>EXPORT BACKUP</button>
              <button className="btn-ghost" onClick={copyData}>Copy to clipboard</button>
            </div>
            {backupMsg&&<div className="fine" style={{marginTop:10,color:"var(--ok)"}}>{backupMsg}</div>}
            <div style={{marginTop:14}}>
              <label className="lab" htmlFor="blp-field-19">Restore from a backup file</label>
              <input id="blp-field-19" className="inp file" type="file" accept="application/json,.json" onChange={e=>{importData(e.target.files&&e.target.files[0]);e.target.value="";}}/>
              <div className="fine" style={{marginTop:8}}>Restoring replaces everything on this device with the file. It asks before it does.</div>
            </div>
          </Fold>
          <div style={{textAlign:"center",padding:"10px 0 4px"}}>
            <button className="btn-ghost" onClick={resetAll} style={{color:"var(--warn)"}}>Reset all progress</button>
            <p className="fine" style={{marginTop:12}}>Progress saves to this device automatically.</p>
          </div>
        </div>
      )}


    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(boot.failure||(!course&&(!boot.start||weekOfToday().week>=ACADEMY_WK))?<Welcome/>:<App/>);
