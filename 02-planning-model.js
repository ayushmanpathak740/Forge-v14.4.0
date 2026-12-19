"use strict";

function verifySnapshotRecord(record){if(!record?.state)return {ok:false,status:"Missing state"};if(!record.checksum)return {ok:true,status:"Legacy snapshot · no checksum"};return snapshotChecksum(record.state)===record.checksum?{ok:true,status:"Checksum verified"}:{ok:false,status:"Checksum mismatch · possible corruption"}}
async function writeRecoverySnapshot(snapshot,label="Recovery snapshot"){
 const stamp=Date.now(),id=`recovery:${stamp}:${cryptoId()}`,copy=JSON.parse(JSON.stringify(snapshot));
 const record={id,label,savedAt:stamp,version:copy?.version??null,checksum:snapshotChecksum(copy),state:copy};
 // Do not store another full copy when the newest recovery snapshot already contains identical state.
 try{const existing=await readRecoverySnapshots();const mustKeep=/pre-migration|before|pre-reset|pre-import|rollback/i.test(label);if(!mustKeep&&existing[0]?.checksum===record.checksum)return true}catch(e){}
 let dbSaved=false,localSaved=false;
 try{
  const db=await openSaveDB();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(DB_STORE,"readwrite"),store=tx.objectStore(DB_STORE);
   store.put(record,id);if(/pre-migration/i.test(label))store.put(record,"pre-migration");
   const keysReq=store.getAllKeys();keysReq.onsuccess=()=>{const keys=(keysReq.result||[]).filter(k=>String(k).startsWith("recovery:"));keys.sort((a,b)=>Number(String(b).split(":")[1]||0)-Number(String(a).split(":")[1]||0));for(const stale of keys.slice(8))store.delete(stale)};
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });db.close();dbSaved=true;
 }catch(e){dbSaved=false}
 if(dbSaved){
  try{localStorage.setItem(KEY+"_recovery_meta",JSON.stringify({id,label,savedAt:stamp,version:record.version,checksum:record.checksum,source:"IndexedDB"}));localStorage.setItem(KEY+"_recovery_history",JSON.stringify([{id,label,savedAt:stamp,version:record.version,checksum:record.checksum},...JSON.parse(localStorage.getItem(KEY+"_recovery_history")||"[]")].slice(0,40)))}catch(e){}
  return true;
 }
 // Last-resort localStorage fallback: retain one bounded snapshot, never a collection of duplicate full copies.
 try{
  const encoded=JSON.stringify(record);
  if(new Blob([encoded]).size<=1_300_000){
   localStorage.setItem(KEY+"_recovery",encoded);
   const prefix=KEY+"_recovery_record_";for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i)||"";if(k.startsWith(prefix))localStorage.removeItem(k)}
   localStorage.setItem(KEY+"_recovery_history",JSON.stringify([{id,label,savedAt:stamp,version:record.version,checksum:record.checksum,source:"localStorage fallback"}]));localSaved=!!localStorage.getItem(KEY+"_recovery");
  }
 }catch(e){}
 return localSaved;
}
async function readRecoverySnapshots(){
 const records=[];let db;
 try{db=await openSaveDB();const all=await new Promise((resolve,reject)=>{const tx=db.transaction(DB_STORE,"readonly"),store=tx.objectStore(DB_STORE),keysReq=store.getAllKeys(),valuesReq=store.getAll();tx.oncomplete=()=>resolve((valuesReq.result||[]).map((v,i)=>({...v,id:v.id||String(keysReq.result?.[i]||`snapshot-${i}`),source:"IndexedDB"})).filter(v=>String(v.id).startsWith("recovery:")||String(v.id)==="pre-migration"));tx.onerror=()=>reject(tx.error)});records.push(...all)}catch(e){}finally{try{db?.close()}catch(e){}}
 try{
  const prefix=KEY+"_recovery_record_";for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||"";if(!k.startsWith(prefix))continue;try{const item=JSON.parse(localStorage.getItem(k)||"null");if(item?.state&&item?.id)records.push({...item,source:"localStorage archive"})}catch(e){}}
  const local=JSON.parse(localStorage.getItem(KEY+"_recovery")||"null");if(local?.state&&local?.id)records.push({...local,source:"localStorage latest fallback"});
 }catch(e){}
 const unique=[...new Map(records.filter(x=>x?.id&&x.state).map(x=>[x.id,x])).values()];return unique.sort((a,b)=>(b.savedAt||0)-(a.savedAt||0));
}
async function readIndexedDB(){
 try{const db=await openSaveDB();const record=await new Promise((resolve,reject)=>{const tx=db.transaction(DB_STORE,"readonly"),r=tx.objectStore(DB_STORE).get("main");r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)});db.close();return record}
 catch(e){return null}
}
function updateSaveBadge(){
 const el=document.getElementById("saveStatus");
 if(el){el.textContent=storageMode==="checking"?"CHECKING DEVICE STORAGE…":storageMode.startsWith("Saved")?`${storageMode.toUpperCase()} · ${lastSavedAt?new Date(lastSavedAt).toLocaleTimeString():""}`:storageMode.toUpperCase();el.dataset.saveState=storageMode.startsWith("Saved")?"saved":storageMode.startsWith("Unsaved")||storageMode==="saving"?"unsaved":storageMode.startsWith("Save failed")?"error":"checking";el.setAttribute("aria-label",el.textContent)}
}
let saveRevision=0,committedSaveRevision=0,saveInFlight=false;
function save(showError=false){
 if(!state)return false;
 const revision=++saveRevision,snapshot=JSON.stringify(state),stamp=Date.now();pendingSnapshot=snapshot;
 clearTimeout(saveTimer);storageMode="Unsaved changes · saving";updateSaveBadge();
 saveTimer=setTimeout(()=>{
  saveQueue=saveQueue.then(async()=>{
   if(revision<saveRevision)return;
   saveInFlight=true;let idbOK=false,localOK=false;
   try{idbOK=await writeIndexedDB(JSON.parse(snapshot))}catch(e){idbOK=false}
   // Keep the full localStorage copy only as a fallback when IndexedDB is unavailable.
   // When IndexedDB works, it is the primary store and the older localStorage copy is retained as a rollback fallback.
   if(!idbOK){
    try{
     const bytes=new Blob([snapshot]).size;
     if(bytes<=3_500_000){localStorage.setItem(KEY,snapshot);localStorage.setItem(KEY+"_savedAt",String(stamp));localStorage.setItem(KEY+"_saveRevision",String(revision));localOK=localStorage.getItem(KEY)===snapshot}
    }catch(e){}
   }else{
    try{localStorage.setItem(KEY+"_idbLastSavedAt",String(stamp));localStorage.setItem(KEY+"_saveRevision",String(revision))}catch(e){}
   }
   saveInFlight=false;
   if(revision>=committedSaveRevision){
    committedSaveRevision=revision;
    if(revision<saveRevision||pendingSnapshot!==snapshot)storageMode="Unsaved changes · newer save queued";
    else if(idbOK){lastSavedAt=stamp;storageMode="Saved · IndexedDB primary"}
    else if(localOK){lastSavedAt=stamp;storageMode="Saved · localStorage fallback"}
    else storageMode="Save failed · create an external backup";
    updateSaveBadge();
   }
   if(revision<saveRevision||pendingSnapshot!==snapshot)save(false);
   if(!idbOK&&!localOK&&showError)alert("Save failed. IndexedDB and the local fallback are unavailable or full. Export an encrypted backup before closing FORGE.");
  }).catch(err=>{saveInFlight=false;storageMode="Save failed · external backup required";updateSaveBadge();if(showError)alert("Save failed: "+err.message)});
 },160);
 return true;
}
async function maybeCreateDailyBackup(){
 const key=KEY+"_dailyBackupDate";let last="";try{last=localStorage.getItem(key)||""}catch(e){}
 if(last===today())return false;
 const ok=await writeRecoverySnapshot(state,`Automatic daily backup · ${today()}`);if(ok){try{localStorage.setItem(key,today())}catch(e){};return true}return false;
}
function canonicalBoardExams(list){
 const source=Array.isArray(list)?list:[];
 return source.map(entry=>{
  const item=entry&&typeof entry==="object"?entry:{};
  const key=String(item.key??"");
  const known=BOARD_EXAMS.find(x=>x.key===key);
  if(known)return {date:known.date,key:known.key,name:known.name,code:known.code};
  const clean=value=>String(value??"").replace(/[<>&"'`]/g,"");
  return {date:String(item.date??""),key,name:clean(item.name),code:clean(item.code)};
 });
}
function migrate(raw){
 if(raw&&Number.isFinite(Number(raw.version))&&Number(raw.version)>CURRENT_DATA_VERSION)throw new Error(`Cannot downgrade schema v${raw.version}. Update FORGE before opening this backup.`);
 raw=prepareLegacyState(raw);
 const errors=validateStateData(raw);
 if(errors.length)throw new Error("Data validation failed: "+errors.join(" "));
 const n=freshState();
 if(raw&&raw.version>=3){
  for(const [key,value] of Object.entries(raw)){if(key==="__proto__"||key==="constructor"||key==="prototype")continue;n[key]=value;}
  n.version=CURRENT_DATA_VERSION;
  n.settings={...DEFAULT_ROUTINE,avgChapterHours:5,...raw.settings};
  n.settings.dashboardWidgets=Array.isArray(raw.settings?.dashboardWidgets)?raw.settings.dashboardWidgets.filter(x=>["progress","nextExam","today","studyHours","quickTasks","recentTests","revisionDue"].includes(x)):DEFAULT_ROUTINE.dashboardWidgets.slice();
  n.settings.theme=["light","dark","maroon-glass"].includes(raw.settings?.theme)?raw.settings.theme:DEFAULT_ROUTINE.theme;
  n.settings.studyStart=isClock(raw.settings?.studyStart)?raw.settings.studyStart:DEFAULT_ROUTINE.studyStart;
  n.tasks=Array.isArray(raw.tasks)?raw.tasks:[];
  n.settings.subjectSchedule={...defaultSubjectSchedule(),...(raw.settings?.subjectSchedule||{})};
  n.chapters=raw.chapters||{};
  n.days=raw.days||{};
  // Existing generated post-preboard plans used the nearest board subject as a default.
  // Convert only unmistakable untouched templates; preserve custom/manual daily plans.
  for(const [date,v] of Object.entries(n.days)){
   if(!v||typeof v!=="object")continue;
   const isBoardDay=(raw.exams?.boards||BOARD_EXAMS).some(x=>x.date===date);
   if(v.subject==="EXAM"||(date>"2026-12-26"&&!isBoardDay&&v.subject&&!ORDER.includes(v.subject))){
    const oldKey=ORDER.includes(v.subject)?v.subject:"";v.subject="";v.phase="Board preparation";v.taskPurpose="board-preparation";
    if(!v.focus||/\bEXAM\b/i.test(v.focus)||oldKey&&v.focus===defaultFocus(oldKey))v.focus="Board exam preparation · no regular school after pre-boards";
    for(const b of v.blocks||[])if(b&&typeof b.title==="string")b.title=b.title.replace(/^(Physics|Chemistry|Biology|Biotechnology|English) · (focused learning|practice questions|PYQs \/ diagrams|recall and self-test)$/i,(m,sub,task)=>`Board exam preparation · ${{"focused learning":"focused revision","practice questions":"timed paper practice","PYQs / diagrams":"weak areas and error correction","recall and self-test":"recall and mock analysis"}[task.toLowerCase()]||"focused revision"}`);
   }
  }
  n.tests=Array.isArray(raw.tests)?raw.tests:[];
  n.tasks=Array.isArray(raw.tasks)?raw.tasks:[];
  n.questionLog=Array.isArray(raw.questionLog)?raw.questionLog:[];
  n.cuet={items:{},mocks:[],...(raw.cuet||{})};
  n.admission={priority:"CUET",...(raw.admission||{})};
  n.calendar={events:[],subjectOverrides:{},moods:{},...(raw.calendar||{})};n.calendar.moods={...(raw.calendar?.moods||{})};
  // Preserve user-authored day notes, subject overrides and event labels, including Sundays and holidays. Defaults apply only when a day is first created.

  n.exams={preboards:EXAMS,boards:BOARD_EXAMS,...(raw.exams||{})};
  n.exams.boards=canonicalBoardExams(n.exams.boards);

  n.mistakes=Array.isArray(raw.mistakes)?raw.mistakes:[];
  n.revisionLog=Array.isArray(raw.revisionLog)?raw.revisionLog:[];
  n.readinessHistory=Array.isArray(raw.readinessHistory)?raw.readinessHistory:[];
  n.studyCollections=Array.isArray(raw.studyCollections)?raw.studyCollections:[];
  n.questionBank=Array.isArray(raw.questionBank)?raw.questionBank:[];
  n.revisionMilestones=Array.isArray(raw.revisionMilestones)?raw.revisionMilestones:[];
  // v13 personal domains are additive. Existing v11/v12 records are retained unchanged.
  for(const key of ["projects","goals","habits","habitLogs","journalEntries","focusSessions","healthLogs","automationRules"])n[key]=Array.isArray(raw[key])?raw[key]:[];
  n.activeFocus=raw.activeFocus&&typeof raw.activeFocus==="object"?raw.activeFocus:null;
  for(const [id,x] of Object.entries(n.chapters))n.chapters[id]={...defaultChapter(),...(x||{}),prerequisites:Array.isArray(x?.prerequisites)?x.prerequisites:[]};
  n.migrationHistory=[...(raw.migrationHistory||[]),...(raw.version<CURRENT_DATA_VERSION?[{from:raw.version,to:CURRENT_DATA_VERSION,at:new Date().toISOString(),note:"Added integrated Personal Edition collections for projects, goals, habits, journal, focus sessions, health logs and automation metadata; prior academic and knowledge records retained."}]:[])];
  return n;
 }
 // Preserve the legacy cc12 shape, including its chapter identifiers and records.
 if(raw&&raw.ch){
  for(const [id,x] of Object.entries(raw.ch)){const checks=(x.c||[0,0,0,0,0]).map(Boolean);n.chapters[id]={...defaultChapter(),status:Number(x.st)||0,checks,confidence:Number(x.conf)||0,level:Number(x.level)||0,pyq:Number(x.pyq)||0,score:x.score??"",started:x.start||"",completed:x.end||"",revision:x.rev||"",notes:x.notes||"",hours:Number(x.hours)||5,difficulty:Number(x.difficulty)||3}}
  for(const [d,v] of Object.entries(raw.days||{})){
   const oldBlocks=v.b||[];
   n.days[d]={subject:v.subj||"",focus:v.focus||"",blocks:oldBlocks.map(b=>({id:b.id||cryptoId(),start:b.s||"19:00",end:b.e||"20:00",title:b.t||"Study",type:/school/i.test(b.t||"")?"school":/tuition/i.test(b.t||"")?"tuition":/exam/i.test(b.t||"")?"exam":"study",required:!!b.st,done:!!b.x}))}
  }
  n.tests=raw.tests||[];
  n.cuet={items:{},mocks:raw.cuet?.mocks||[],examDate:raw.cuet?.exam||""};
  if(raw.cuet)for(let i=0;i<CUET_TASKS.length;i++){const x=raw.cuet["i"+i];if(x)n.cuet.items[i]={done:!!x.d,date:x.date||"",notes:x.n||"",source:""}}
  n.legacyPlanVersion=raw.planVersion||0;
  n.studyCollections=[];n.questionBank=[];n.revisionMilestones=[];
  n.migrationHistory=[{from:"cc12",to:CURRENT_DATA_VERSION,at:new Date().toISOString()}];
 }
 return n;
}
async function load(){
 let raw=null,localStamp=0;
 try{raw=JSON.parse(localStorage.getItem(KEY)||"null");localStamp=Number(localStorage.getItem(KEY+"_savedAt")||0)}catch(e){}
 const dbRecord=await Promise.race([readIndexedDB(),new Promise(resolve=>setTimeout(()=>resolve(null),1200))]);
 if(dbRecord?.state&&Number(dbRecord.savedAt||0)>localStamp){raw=dbRecord.state;storageMode="IndexedDB primary · recovered latest save";try{localStorage.setItem(KEY+"_idbLastSavedAt",String(dbRecord.savedAt))}catch(e){}}
 if(!raw){try{raw=JSON.parse(localStorage.getItem(LEGACY_KEY)||"null")}catch(e){}}
 if(!raw)raw=USER_BACKUP_SEED;
 const originalRaw=JSON.parse(JSON.stringify(raw));
 raw=prepareLegacyState(raw);
 const repaired=repairPlannerTimeBlocks(raw);raw=repaired.state;
 if(repaired.repairs.length){
  const recoveryOK=await writeRecoverySnapshot(originalRaw);
  if(!recoveryOK)throw new Error("Planner recovery detected invalid time blocks, but could not create a protected backup. Existing data has been left untouched.");
 }
 const validation=validateStateData(raw);
 if(validation.length){
  const validationSnapshotOK=await writeRecoverySnapshot(originalRaw,"Validation failure · preserved original data");
  throw new Error("Saved data was not changed because validation failed after safe time-block recovery: "+validation.join(" ")+(validationSnapshotOK?" A separate recovery copy was retained.":" A recovery copy could not be created; do not clear browser data."));
 }
 // A migration snapshot is required only when the schema actually changes. IndexedDB holds the full copy;
 // localStorage is kept for small metadata and emergency compatibility only.
 const needsMigration=!Number.isFinite(Number(originalRaw.version))||Number(originalRaw.version)<CURRENT_DATA_VERSION||!!(originalRaw.ch&&!originalRaw.chapters);
 const preMigrationOK=needsMigration?await writeRecoverySnapshot(originalRaw,`Pre-migration backup · schema ${originalRaw.version??"legacy"}`):true;
 if(needsMigration&&!preMigrationOK)throw new Error("A timestamped pre-migration recovery snapshot could not be created. Existing data has been left untouched.");
 state=migrate(raw);
 if(repaired.repairs.length)state.migrationHistory.push({type:"planner-time-repair",at:new Date().toISOString(),count:repaired.repairs.length,items:repaired.repairs});
 const postErrors=validateStateData(state);
 if(postErrors.length)throw new Error("Migrated data failed validation: "+postErrors.join(" "));
 await maybeCreateDailyBackup();
 save();
}
function progressBar(p){const n=Math.max(0,Math.min(100,Number(p)||0));return `<div class="progress" role="progressbar" aria-valuenow="${Math.round(n)}" aria-valuemin="0" aria-valuemax="100"><span data-forge-style="width:${n}%"></span></div>`}
function cardMetric(label,value,detail){return `<article class="card"><div class="kicker">${label}</div><div class="metric">${value}</div><div class="muted">${detail}</div></article>`}
function feasibilityReport(){
 const all=ORDER.flatMap(k=>SUBJECTS[k].ch.map((n,i)=>({k,n,x:chapter(k+i)})));
 const avg=Math.max(.5,Number(state.settings.avgChapterHours??5));
 const workload=all.reduce((sum,a)=>{const base=Number(a.x.hours)>0?Number(a.x.hours):avg;const remaining=a.x.status===3?0:base*(a.x.status===0?1:a.x.status===1?.65:.35)*(a.x.difficulty||3)/3*(a.x.level===1?1.35:a.x.level===2?1.2:a.x.level===4?.85:a.x.level===5?.7:1);return sum+remaining;},0);
 const recent=Object.entries(state.days).filter(([d,v])=>d<=today()&&daysLeft(d)>=-6&&(v.blocks||[]).some(b=>b.done&&b.required&&["study","revision","practice","test"].includes(b.type)));
 const doneHours=recent.reduce((sum,[,v])=>sum+(v.blocks||[]).filter(b=>b.done&&b.required&&["study","revision","practice","test"].includes(b.type)).reduce((a,b)=>a+hours(b),0),0);
 const active=recent.filter(([,v])=>(v.blocks||[]).some(b=>b.done&&b.required&&["study","revision","practice","test"].includes(b.type))).length;
 const observed=active?doneHours/active:null;
 const capacityBetween=(from,to)=>{let capacity=0,days=0;for(let d=from;d<=to;d=addDays(d,1)){let planned=availableHoursForDate(d);if(observed!==null)planned=Math.min(planned,Math.max(0,observed*1.1));capacity+=planned;days++;}return {capacity,days};};
 const coverage=capacityBetween(today(),"2026-12-02");
 const consolidation=capacityBetween("2026-12-03","2026-12-10");
 const syllabusFeasible=workload<=coverage.capacity;
 const remainingAfterCoverage=Math.max(0,workload-coverage.capacity);
 return {workload,capacity:coverage.capacity,days:coverage.days,dailyNeed:coverage.days?workload/coverage.days:Infinity,observed,feasible:syllabusFeasible,active,doneHours,revisionOnlyDays:0,coverage,consolidation,syllabusFeasible,remainingAfterCoverage,consolidationFeasible:remainingAfterCoverage<=consolidation.capacity};
}

function dailyMotivation(){
 const lines=[
  ["Discipline is choosing what you want most over what you want now.","One focused session is a vote for the result you are working towards."],
  ["You do not need a perfect day. You need a completed next step.","Start with the chapter that feels hardest; make it smaller and begin."],
  ["Consistency compounds quietly.","A little honest progress today makes tomorrow easier."],
  ["Your progress is measured by what you understand, not by how long you sit.","Use active recall, solve questions, and correct your mistakes."],
  ["The syllabus is a map, not a verdict.","Every chapter you complete reduces uncertainty."],
  ["Do the work in front of you.","One chapter, one paper, one correction at a time."]
 ];
 const dayNumber=Math.floor((parseDate(today())-parseDate("2026-01-01"))/86400000);
 return lines[((dayNumber%lines.length)+lines.length)%lines.length];
}

function renderHome(){
 ensurePersonalWorkspace();
 const d=today(),areas=state.personalAreas||[],nodes=state.knowledgeNodes||[],vault=state.vaultEntries||[];
 const openTasks=(state.tasks||[]).filter(x=>!x.done).sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999")).slice(0,4);
 const upcoming=(state.calendar?.events||[]).filter(x=>x.date>=d).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 const recent=vault.slice().sort((a,b)=>String(b.updatedAt||b.createdAt||"").localeCompare(String(a.updatedAt||a.createdAt||""))).slice(0,3);
 const greeting=(()=>{const h=new Date().getHours();return h<12?"Good morning":h<18?"Good afternoon":"Good evening"})();
 const lastBackup=state.settings.lastEncryptedBackupAt?new Date(state.settings.lastEncryptedBackupAt).getTime():0;
 const needsBackup=!lastBackup||Date.now()-lastBackup>7*86400000;
 const stats=[{label:"Open tasks",value:openTasks.length,tab:"tasks"},{label:"Fields",value:areas.length,tab:"fieldsTopics"},{label:"Knowledge items",value:vault.length,tab:"knowledgeVault"},{label:"Connected ideas",value:nodes.length,tab:"knowledgeGraph"}];
 return `${needsBackup?`<button class="home-backup-reminder" data-tab="data"><span><b>${lastBackup?"External backup is due":"Protect your data"}</b><small>${lastBackup?"Your last encrypted backup is over 7 days old.":"Create an encrypted backup outside browser storage."}</small></span><strong>Open Data Safety →</strong></button>`:""}<section class="home-intro"><div><div class="eyebrow">PERSONAL WORKSPACE · ${fmt(d)}</div><h2>${greeting}.</h2><p>Your day, projects and knowledge — in one organised place.</p></div><div class="home-intro-actions"><button class="primary" id="dashboardQuickAdd">＋ Quick add</button><button data-tab="fieldsTopics">Explore fields</button></div></section>
 <section class="home-stat-row" aria-label="Workspace summary">${stats.map(x=>`<button class="home-stat" data-tab="${x.tab}"><span>${x.label}</span><b>${x.value}</b><small>Open →</small></button>`).join("")}</section>
 <section class="home-content-grid"><article class="home-surface"><div class="home-surface-head"><div><div class="eyebrow">YOUR AREAS</div><h3>Pick up where you left off</h3></div><button data-tab="fieldsTopics">All fields</button></div>${areas.length?`<div class="home-area-list">${areas.slice(0,5).map(a=>`<button data-tab="fieldsTopics" class="home-area-item"><i data-forge-style="--area-color:${/^#[0-9a-f]{6}$/i.test(a.color||"")?a.color:"#641824"}"></i><span>${esc(a.name)}</span><span class="arrow">↗</span></button>`).join("")}</div>`:`<div class="home-empty">Create a field for an interest, skill or personal project.<button data-tab="fieldsTopics">＋ Create your first field</button></div>`}</article>
 <article class="home-surface"><div class="home-surface-head"><div><div class="eyebrow">WHAT'S NEXT</div><h3>Tasks & upcoming</h3></div><button data-tab="calendar">Calendar</button></div>${openTasks.length?openTasks.map(t=>`<div class="home-list-row"><i class="task-dot"></i><span>${esc(t.title)}</span><small>${t.date?fmt(t.date):"No date"}</small></div>`).join(""):`<div class="home-empty">No open tasks. Your space is clear.</div>`}${upcoming.length?`<div class="home-subhead">UPCOMING EVENTS</div>${upcoming.map(e=>`<div class="home-list-row"><i class="event-dot"></i><span>${esc(e.title||e.name||"Event")}</span><small>${fmt(e.date)}</small></div>`).join("")}`:""}</article></section>
 <section class="home-recent"><div class="home-surface-head"><div><div class="eyebrow">RECENT KNOWLEDGE</div><h3>Saved for later</h3></div><button data-tab="knowledgeVault">Open vault</button></div>${recent.length?`<div class="home-recent-grid">${recent.map(v=>`<button class="home-note" data-tab="knowledgeVault"><span>${esc(v.type||"NOTE")}</span><b>${esc(v.title||"Untitled")}</b><small>${esc((v.content||"").slice(0,100))}</small></button>`).join("")}</div>`:`<div class="home-empty">Your saved notes and references will appear here.</div>`}</section>`;
}
function renderOverview(){
 const t=totalStats(),d=today(),exam=Object.keys(preboardExams()).filter(x=>x>=d).sort()[0],todayPlan=day(d),remaining=t.not+t.progress;
 const livePlan=feasibilityReport();
 const notStartedHours=livePlan.workload;
 const capacityDays=livePlan.days;
 const available=livePlan.capacity;
 const pct=notStartedHours?Math.min(100,Math.round(available/notStartedHours*100)):100;
 const feasible=livePlan.feasible;
 let projected=d,work=notStartedHours,guard=0;
 while(work>0.01&&guard++<500){let wd=parseDate(projected).getDay();let daily=Math.max(0,(Number(state.settings.hoursPerDay)||0)-(state.settings.schoolDays.includes(wd)?2:0)-(state.settings.tuitionDays.includes(wd)?2:0));if(livePlan.observed!==null)daily=Math.min(daily,Math.max(0,livePlan.observed*1.1));work-=daily;if(work>0.01)projected=addDays(projected,1)}
 const dailyNeed=livePlan.dailyNeed;
 const backlog=ORDER.map(k=>({k,n:SUBJECTS[k].ch.filter((_,i)=>chapter(k+i).status===0).length})).sort((a,b)=>b.n-a.n);

 const due=ORDER.flatMap(k=>SUBJECTS[k].ch.map((n,i)=>({k,n,x:chapter(k+i)}))).filter(a=>a.x.revision&&a.x.revision<=d&&a.x.status!==3);
 const low=ORDER.flatMap(k=>SUBJECTS[k].ch.map((n,i)=>({k,n,x:chapter(k+i)}))).filter(a=>(a.x.confidence>0&&a.x.confidence<=2)||(a.x.score!==""&&Number(a.x.score)<50));
 const todaySubject=exam?SUBJECTS[EXAMS[d]]?.n:(todayPlan.subject?SUBJECTS[todayPlan.subject]?.n:(d>"2026-12-26"?"Board exam preparation":"Recovery / buffer"));
 return `<div class="section-head"><div><div class="kicker">01 / Academic overview</div><h2>Today's position.</h2></div><span class="tag">${fmt(d)}</span></div>
 <div class="motivation-card"><span class="kicker">Daily motivation</span><h3>${esc(dailyMotivation()[0])}</h3><p>${esc(dailyMotivation()[1])}</p><span class="motivation-mark">✦</span></div>
 <div class="alert ${livePlan.feasible?"success":"warning"}"><b>${livePlan.feasible?"Coverage looks feasible on current estimates":"Coverage risk · adjust the plan"}</b><div>${livePlan.workload.toFixed(1)} estimated hours remain against ${livePlan.capacity.toFixed(1)} adaptive hours through 10 Dec. Required average: ${livePlan.dailyNeed.toFixed(1)} h/day.${livePlan.observed!==null?` Recent recorded pace: ${livePlan.observed.toFixed(1)} h/day across ${livePlan.active} active days; future capacity is calibrated to this pace.`:" No completed study blocks in the last seven days yet; capacity uses your routine settings."} This warning recalculates whenever chapter status, estimated hours, difficulty, level, routine or completed planner blocks change. Dec 11–26 is revision only.</div></div>
 <div class="grid">${cardMetric("Syllabus fully completed",t.pct+"%",`${t.done} fully complete · ${t.progress} in progress · ${t.not} not started`)}${cardMetric("3 December milestone",Math.max(0,daysLeft(MILESTONE))+" days",`${remaining} components still not fully completed`)}${cardMetric("Next pre-board",exam?Math.max(0,daysLeft(exam))+" days":"Complete",exam?`${EXAM_LABEL[EXAMS[exam]]} · ${fmt(exam)}`:"All listed pre-boards have passed")}${(()=>{const next=(state.exams?.boards||BOARD_EXAMS).find(x=>x.date>=d);return cardMetric("Next board exam",next?Math.max(0,daysLeft(next.date))+" days":"All listed papers passed",next?`${esc(next.name)} · ${fmt(next.date)}`:"CBSE 2027 timetable")})()}</div>
 <div class="grid" data-forge-style="margin-top:12px"><section class="card wide"><div class="kicker">Today's mission · subject-first planner</div><div class="metric" data-forge-style="font:700 32px var(--serif)">${esc(todaySubject)}</div><p>${esc(todayPlan.focus)}</p><div class="muted">${exam?"EXAM DAY · ordinary study schedule is replaced by exam and recovery blocks":phase(d)}</div><div class="actions"><button class="primary" data-tab="planner">Open today's planner</button><button data-tab="subjects">Update chapter progress</button></div></section>
 <section class="card"><div class="kicker">Study-time feasibility</div><div class="metric">${available.toFixed(1)} h</div><div class="muted">Estimated adaptive hours through 10 Dec (before revision-only period)</div><div class="rule"></div><div class="metric">${notStartedHours.toFixed(1)} h</div><div class="muted">Estimated difficulty-adjusted hours remaining across unfinished chapters</div><div class="tag">${feasible?"Within estimated capacity":"Capacity shortfall · "+(notStartedHours-available).toFixed(1)+" h"}</div><div class="rule"></div><div class="muted">Projected completion: <b>${fmt(projected)}</b></div><div class="muted">Required average: ${Number.isFinite(dailyNeed)?dailyNeed.toFixed(1)+" h/day":"No days remaining"} · available days: ${capacityDays}</div></section></div>
 <div class="alert ${feasible?"good":"warning"}"><b>${feasible?"Estimated capacity is sufficient, not a guarantee.":"Feasibility warning: the 2 December coverage target is not currently feasible."}</b><br>${t.not+t.progress} unfinished components have approximately ${notStartedHours.toFixed(1)} difficulty-adjusted hours remaining. Estimated capacity through 2 Dec is ${available.toFixed(1)} hours (${pct}% of estimated demand). Projected completion at the current routine is ${fmt(projected)}. Recent study pace is used to calibrate the available-hour estimate when completed planner blocks exist. Never treat a scheduled task as completed.</div>
 <div class="grid"><section class="card half"><h3>Largest not-started backlogs</h3>${backlog.map(a=>`<p class="muted">${SUBJECTS[a.k].n} · ${a.n} not started</p>`).join("")}</section><section class="card half"><h3>Milestone recovery strategy</h3><p class="muted">1. Prioritise not-started high-weightage/core chapters and chapters needed for later topics.</p><p class="muted">2. Use your editable hour estimates to identify work that fits available time; split oversized tasks into learning and practice blocks.</p><p class="muted">3. Keep a short daily recall/PYQ slot and protect the pre-board sequence. Carry unfinished work forward explicitly rather than auto-completing it.</p></section></div>
 <div class="section-head"><h2>Subject ledger.</h2><span class="kicker">68 tracked components</span></div><div class="grid">${ORDER.map(k=>{const s=subjectStats(k);return `<article class="card subject-card" data-forge-style="--accent:${subjectColor(k)}" data-subject="${k}"><div class="subject-chip"><i class="subject-dot"></i>${esc(SUBJECTS[k].n)}</div><div class="metric">${s.pct}%</div>${progressBar(s.pct)}<div class="muted">${s.done}/${s.n} complete · ${s.progress} in progress · ${s.not} not started</div></article>`}).join("")}</div>
 <div class="section-head"><h2>Attention required.</h2></div><div class="grid"><section class="card half"><h3>Revision due / overdue</h3>${due.length?due.slice(0,8).map(a=>`<p class="muted">${SUBJECTS[a.k].n} · ${esc(a.n)} · ${fmt(a.x.revision)}</p>`).join(""):`<div class="empty">No revision deadlines overdue.</div>`}</section><section class="card half"><h3>Weak confidence / scores</h3>${low.length?low.slice(0,8).map(a=>`<p class="muted">${SUBJECTS[a.k].n} · ${esc(a.n)} · ${a.x.score!==""?a.x.score+"%": "confidence "+a.x.confidence+"/5"}</p>`).join(""):`<div class="empty">No low-confidence or sub-50% records flagged yet.</div>`}</section></div>
 <div class="section-head"><h2>Examination calendar.</h2><span class="kicker">8:45 AM—12:00 PM</span></div><div class="card full table-wrap"><table><thead><tr><th>Date</th><th>Examination</th><th>Countdown</th><th>Schedule</th></tr></thead><tbody>${Object.entries(preboardExams()).map(([date,k])=>`<tr><td>${fmt(date)}</td><td>${EXAM_LABEL[k]}</td><td>${Math.max(0,daysLeft(date))} days</td><td>${date<d?"Completed / past":date===d?"Exam day":"Upcoming"}</td></tr>`).join("")}</tbody></table></div>
 <div class="section-head"><h2>CBSE Class XII · Board examinations 2027.</h2><span class="kicker">Official · 10:30 AM–1:30 PM</span></div><div class="card full table-wrap"><table><thead><tr><th>Date</th><th>Subject</th><th>Code</th><th>Countdown</th></tr></thead><tbody>${(state.exams?.boards||BOARD_EXAMS).map(x=>`<tr><td>${fmt(x.date)}</td><td>${esc(x.name)}</td><td>${esc(x.code)}</td><td>${x.date<d?"Past":Math.max(0,daysLeft(x.date))+" days"}</td></tr>`).join("")}</tbody></table><p class="muted small">Source: CBSE Class X/XII Date Sheet 2027, dated 6 November 2026. <a href="https://www.cbse.gov.in/cbsenew/documents/Datesheet_ClassX%20_XII_2027_Main_06112026.pdf" target="_blank" rel="noopener">Official PDF</a>.</p></div>`;
}
function renderSubjects(){
 const k=subject,s=subjectStats(k),names=SUBJECTS[k].ch;
 let ids=names.map((n,i)=>i);
 if(chapterFilter==="not")ids=ids.filter(i=>chapter(k+i).status===0);
 if(chapterFilter==="progress")ids=ids.filter(i=>chapter(k+i).status===1||chapter(k+i).status===2);
 if(chapterFilter==="done")ids=ids.filter(i=>chapter(k+i).status===3);
 if(sortMode==="weak")ids.sort((a,b)=>(chapter(k+a).status===0?0:1)-(chapter(k+b).status===0?0:1)||(chapter(k+a).confidence||6)-(chapter(k+b).confidence||6));
 if(sortMode==="score")ids.sort((a,b)=>(chapter(k+a).status===0?0:1)-(chapter(k+b).status===0?0:1)||(chapter(k+a).score===""?101:Number(chapter(k+a).score))-(chapter(k+b).score===""?101:Number(chapter(k+b).score)));
 if(sortMode==="revision")ids.sort((a,b)=>(chapter(k+a).status===0?0:1)-(chapter(k+b).status===0?0:1)||(chapter(k+a).revision||"9999").localeCompare(chapter(k+b).revision||"9999"));
 ids.sort((a,b)=>(chapter(k+a).status===0?0:1)-(chapter(k+b).status===0?0:1) || (sortMode==="default"?a-b:sortMode==="weak"?(chapter(k+a).level||0)-(chapter(k+b).level||0):sortMode==="score"?(Number(chapter(k+a).score)||101)-(Number(chapter(k+b).score)||101):(chapter(k+a).revision||"9999").localeCompare(chapter(k+b).revision||"9999")));
 return `<div class="section-head"><div><div class="kicker">02 / Subject archive</div><h2>Subject management.</h2></div><span class="tag">${s.done}/${s.n} complete</span></div>
 <div class="actions">${ORDER.map(x=>`<button class="${x===k?"primary":""}" data-subject="${x}">${SUBJECTS[x].n}</button>`).join("")}</div>
 <div class="card full" data-forge-style="margin-top:12px;--accent:${subjectColor(k)}"><div class="subject-chip"><i class="subject-dot"></i>${SUBJECTS[k].n}</div><div class="metric">${s.pct}%</div>${progressBar(s.pct)}<div class="muted">${s.done} fully completed · ${s.progress} in progress · ${s.not} not started</div></div>
 <div class="planner-top" data-forge-style="margin:14px 0"><label>Filter<select id="chapterFilter"><option value="all">All statuses</option><option value="not">Not started</option><option value="progress">In progress</option><option value="done">Fully completed</option></select></label><label>Sort<select id="chapterSort"><option value="default">Status / original order</option><option value="weak">Lowest confidence</option><option value="score">Lowest test score</option><option value="revision">Revision due date</option></select></label></div>
 ${ids.map(i=>{const id=k+i,x=chapter(id),nm=names[i],complete=x.status===3;return `<details class="chapter" data-chapter="${id}"><summary><span class="chapter-name">${i+1}. ${esc(nm)}</span><span class="chapter-tools"><span class="status ${complete?"done":x.status?"work":""}">${STATUS[x.status]}</span><button type="button" class="quick-complete" data-quick-complete="${id}">${complete?"Undo ✓":"Mark complete"}</button></span></summary>
 <div class="fields"><label>Status<select data-chapter-field="${id}" data-field="status">${STATUS.map((v,j)=>`<option value="${j}" ${x.status===j?"selected":""}>${v}</option>`).join("")}</select></label>
 <label>Date started<input type="date" value="${x.started}" data-chapter-field="${id}" data-field="started"></label><label>Date completed<input type="date" value="${x.completed}" data-chapter-field="${id}" data-field="completed"></label>
 <label>Confidence (1–5)<select data-chapter-field="${id}" data-field="confidence"><option value="0">Not rated</option>${[1,2,3,4,5].map(v=>`<option value="${v}" ${x.confidence===v?"selected":""}>${v}</option>`).join("")}</select></label>
 <label data-forge-style="grid-column:1/-1">Chapter level · <b>${["Not rated","Worst","Weak","Average","Good","Excellent"][x.level||0]}</b><input class="level-slider" aria-label="Chapter level" type="range" min="0" max="5" step="1" value="${x.level||0}" data-forge-style="--level-color:${["#9b9b9b","#d94b4b","#e58a38","#e5bf43","#63a36a","#2f8a62"][x.level||0]};--level-fill:${(Number(x.level)||0)*20}%" data-chapter-field="${id}" data-field="level" list="levelTicks"><span class="muted small">0 Not rated · 1 Worst · 2 Weak · 3 Average · 4 Good · 5 Excellent</span></label>
 <label>PYQ practice<select data-chapter-field="${id}" data-field="pyq"><option value="0" ${x.pyq===0?"selected":""}>Not started</option><option value="1" ${x.pyq===1?"selected":""}>In progress</option><option value="2" ${x.pyq===2?"selected":""}>Done</option></select></label>
 <label>Test score (%)<input type="number" min="0" max="100" value="${esc(x.score)}" placeholder="Not entered" data-chapter-field="${id}" data-field="score"></label>
 <label>Revision due<input type="date" value="${x.revision}" data-chapter-field="${id}" data-field="revision"></label>
 <label>Estimated hours<input type="number" min="0.5" max="80" step="0.5" value="${x.hours}" data-chapter-field="${id}" data-field="hours"></label>
 <label>Difficulty (1 easy—5 hard)<input type="number" min="1" max="5" value="${x.difficulty}" data-chapter-field="${id}" data-field="difficulty"></label>
 <label>Importance (1–5)<select data-chapter-field="${id}" data-field="importance">${[1,2,3,4,5].map(v=>`<option value="${v}" ${Number(x.importance||3)===v?"selected":""}>${v} · ${["","Low","Moderate","High","Very high","Critical"][v]}</option>`).join("")}</select></label>
 <label>Board-exam weightage (%)<input type="number" min="0" max="100" step="0.5" placeholder="Not specified" value="${esc(x.boardWeightage??"")}" data-chapter-field="${id}" data-field="boardWeightage"></label>
 <label data-forge-style="grid-column:1/-1">Prerequisite chapter IDs (comma-separated)<input type="text" value="${esc((x.prerequisites||[]).join(", "))}" placeholder="e.g. PHY0, PHY1" data-chapter-field="${id}" data-field="prerequisites"><span class="muted small">Use chapter IDs from the catalogue. Leave empty if there are no prerequisites.</span></label>
 <label data-forge-style="grid-column:1/-1">Personal notes<textarea rows="2" data-chapter-field="${id}" data-field="notes">${esc(x.notes)}</textarea></label></div>
 <div class="chapter-readiness-panel"><b>Chapter exam readiness</b><span class="tag">${chapterReadiness(id).value===null?"Insufficient evidence":chapterReadiness(id).value+" / 100"}</span><p class="muted small">Independent of completion status · ${esc(chapterReadiness(id).detail)}</p>${chapterRisk(id).flags.length?`<div class="alert warning">${chapterRisk(id).flags.map(esc).join(" · ")}</div>`:""}<div class="muted small">Prerequisite chain: ${(x.prerequisites||[]).map(dep=>esc(SUBJECTS[dep.slice(0,3)]?.ch[Number(dep.slice(3))]||dep)).join(" → ")||"No dependencies recorded"}</div>${(state.tests||[]).filter(t=>t.chapterId===id).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,5).map(t=>`<div class="test-row"><span>${fmt(t.date)} · ${esc(t.title||"Chapter test")}</span><b>${Number(t.score).toFixed(1)}%</b></div>`).join("")||`<p class="muted small">No chapter-specific tests recorded. Select this chapter when logging a test in Analytics.</p>`}</div>
 <div class="checklist">${CHECKS.map((c,j)=>`<label><input type="checkbox" data-check="${id}" data-index="${j}" ${x.checks[j]?"checked":""}>${c}</label>`).join("")}</div>
 <div class="actions" data-forge-style="padding:0 12px 12px"><span class="muted small">Completion is manual and no checklist items are required; checklist items remain a separate study record.</span></div></details>`}).join("")}`;
}
function renderPlanner(){
 const d=plannerDate,v=day(d),ex=examFor(d),k=ex||v.subject,blocks=v.blocks;
 const study=blocks.filter(b=>b.required&&["study","revision","practice","test"].includes(b.type)),recentDays=Object.entries(state.days).filter(([dt])=>dt<=today()&&daysLeft(dt)<=0&&daysLeft(dt)>=-6),recentHours=recentDays.reduce((sum,[,dv])=>sum+(dv.blocks||[]).filter(b=>b.done&&b.required&&["study","revision","practice","test"].includes(b.type)).reduce((a,b)=>a+hours(b),0),0),activeDays=recentDays.filter(([,dv])=>(dv.blocks||[]).some(b=>b.done&&b.required&&["study","revision","practice","test"].includes(b.type))).length,actualAvg=activeDays?recentHours/activeDays:0,adaptiveTarget=actualAvg?Math.max(2,Math.min(10,Math.round(actualAvg*1.1*2)/2)):null,planned=study.reduce((a,b)=>a+hours(b),0),done=study.filter(b=>b.done).reduce((a,b)=>a+hours(b),0);
 return `<div class="section-head"><div><div class="kicker">03 / Daily operations</div><h2>Daily planner.</h2></div><span class="tag">${phase(d)}</span></div>
 <div class="planner-datebar"><button data-day="-1">← Previous</button><input aria-label="Planner date" type="date" id="plannerDate" value="${d}" min="2026-01-01" max="2030-12-31"><button data-today>Today</button><button data-day="1">Next →</button></div>
 <section class="focus-box"><div class="subject-chip">${ex||boardExamFor(d)?"EXAM DAY · FIXED SCHEDULE":d>=PREBOARD_REVISION_START&&d<=PREBOARD_REVISION_END?"REVISION ONLY":d>"2026-12-26"?"BOARD EXAM PREPARATION":"PRIMARY SUBJECT"}</div><h3>${esc(k?SUBJECTS[k].n:(d>"2026-12-26"?"Board exam preparation":"Recovery / buffer day"))}</h3><label data-forge-style="color:#f0c9b9">Daily objective<input id="dailyFocus" value="${esc(v.focus)}" data-forge-style="margin-top:4px;background:#fffaf1;color:var(--ink)"></label><div class="muted" data-forge-style="color:#ead8cb;margin-top:8px">${ex?`${EXAM_LABEL[ex]} · 8:45 AM–12:00 PM pre-board.`:boardExamFor(d)?`${boardExamFor(d).name} · CBSE board paper 10:30 AM–1:30 PM.`:d>=PREBOARD_REVISION_START&&d<=PREBOARD_REVISION_END?"REVISION ONLY · no new chapters scheduled.":d>"2026-12-26"?"BOARD EXAM PREPARATION · regular school has ended.":"Primary planner identity is the subject, never a chapter title."}</div></section>
 <div class="card full board-calendar"><h3>CBSE Class XII · Board timetable 2027</h3><p class="muted small">Official CBSE dates · all five listed papers 10:30 AM–1:30 PM (IST).</p><div class="board-list">${(state.exams?.boards||BOARD_EXAMS).map(x=>`<div><b>${fmt(x.date)}</b><span>${esc(x.name)}</span><small>${esc(x.code)} · ${x.date<today()?"Past":Math.max(0,daysLeft(x.date))+" days left"}</small></div>`).join("")}</div><a href="https://www.cbse.gov.in/cbsenew/documents/Datesheet_ClassX%20_XII_2027_Main_06112026.pdf" target="_blank" rel="noopener">Official CBSE date sheet ↗</a></div>
 <div class="grid">${cardMetric("Study planned",planned.toFixed(1)+" h","Study, revision, practice and mock-test blocks")}${cardMetric("Study completed",done.toFixed(1)+" h",`${planned?Math.round(done/planned*100):0}% of planned study time`)}${cardMetric("Pending study",Math.max(0,planned-done).toFixed(1)+" h","Tick blocks as you complete them")}</div>
 <div class="revision-panel"><b>11–26 December · REVISION ONLY</b><div class="muted">No new chapter coverage in this period. Pre-board days include the exam block plus revision and recovery.</div><div class="small">Pre-boards: ${Object.entries(preboardExams()).map(([dt,sub])=>`${fmt(dt)} · ${EXAM_LABEL[sub]}`).join("  |  ")}</div></div>
 <div class="adaptive-note"><b>Adaptive study target</b><div class="muted">${actualAvg?`Your last 7 days show ${actualAvg.toFixed(1)} completed study hours per active day (${recentHours.toFixed(1)} h total). Suggested next target: ${adaptiveTarget} h/day.`:"No completed study-hour history yet. Tick completed study blocks to let the planner learn your realistic pace."}</div>${adaptiveTarget?`<div class="actions"><button class="primary" data-apply-adaptive="${adaptiveTarget}">Apply ${adaptiveTarget} h/day target</button></div>`:""}</div><div class="section-head"><h2>Daily timeline.</h2><span class="kicker">Tick done · edit only when needed</span></div><div class="card full"><div class="timeline">${blocks.map((b,i)=>`<div class="block ${b.done?"done":""}" data-block="${b.id}" draggable="true" aria-grabbed="false" title="Drag onto another time block to move this block"><span class="time">${b.start}—${b.end}</span><input class="desc" aria-label="Time block title, ${esc(b.start)} to ${esc(b.end)}" data-block-field="${b.id}" data-field="title" value="${esc(b.title)}"><label class="inline"><input type="checkbox" data-block-done="${b.id}" ${b.done?"checked":""}> Done</label><button data-delete-block="${b.id}" aria-label="Delete block">×</button><details class="block-edit" data-forge-style="grid-column:2/-1"><summary>Edit block</summary><div class="block-edit-fields"><input aria-label="Start time" type="time" data-block-field="${b.id}" data-field="start" value="${b.start}"><input aria-label="End time" type="time" data-block-field="${b.id}" data-field="end" value="${b.end}"><select aria-label="Block type" data-block-field="${b.id}" data-field="type">${["study","revision","practice","test","school","tuition","break","exam","sleep"].map(t=>`<option ${b.type===t?"selected":""}>${t}</option>`).join("")}</select><label class="inline"><input type="checkbox" data-block-field="${b.id}" data-field="required" ${b.required?"checked":""}> Count as study</label></div></details>${b.priorityReason?`<div class="muted small" data-forge-style="grid-column:2/-1">Why this task: ${esc(b.priorityReason)}</div>`:""}<details class="block-edit outcome-edit" data-forge-style="grid-column:2/-1"><summary>Track outcome · duration · missed reason</summary><div class="block-edit-fields"><label>Estimated minutes<input type="number" min="0" max="600" step="5" data-block-field="${b.id}" data-field="estimatedMinutes" value="${Number(b.estimatedMinutes||Math.round(hours(b)*60))}"></label><label>Actual minutes<input type="number" min="0" max="600" step="5" data-block-field="${b.id}" data-field="actualMinutes" value="${b.actualMinutes??""}" placeholder="Enter after task"></label><label>Missed / delayed reason<select data-block-field="${b.id}" data-field="missedReason"><option value="">Not recorded</option>${["Illness","Unexpected commitment","Low energy","Task took longer","Distraction","Equipment / access issue","Other"].map(x=>`<option ${b.missedReason===x?"selected":""}>${x}</option>`).join("")}</select></label><label>Cancellation reason<select data-block-field="${b.id}" data-field="cancellationReason"><option value="">Not cancelled</option>${["No longer needed","Replaced by another task","Exam / schedule change","Other"].map(x=>`<option ${b.cancellationReason===x?"selected":""}>${x}</option>`).join("")}</select></label><button type="button" aria-label="Postpone planner block" data-postpone-block="${b.id}" ${b.done||b.cancelled?"disabled":""}>Postpone</button><button type="button" class="danger" aria-label="Cancel planner block" data-cancel-block="${b.id}" ${b.done||b.cancelled?"disabled":""}>Cancel task</button></div></details></div>`).join("")}</div>
 <div class="actions"><button class="primary" data-add-block>+ Add block</button><button data-carry>Carry unfinished blocks</button><button data-undo-planner>Undo scheduling</button><button data-reset-day>Reset day</button></div><p class="muted small">Fixed school, tuition, exam and sleep blocks are editable. The app checks time overlaps and warns before saving conflicting blocks.</p></div>`;
}
let syllabusPieExpanded=false;
function semi3dPieSvg(stats,label){
 const parts=[{label:"Completed",value:stats.done,color:"#781d2b"},{label:"In progress",value:stats.progress,color:"#c58a55"},{label:"Not started",value:stats.not,color:"#e5d9c9"}].filter(x=>x.value>0);
 let angle=-90;
 const paths=parts.map(x=>{
  const sweep=x.value/Math.max(1,stats.n)*360,start=angle;angle+=sweep;
  const rad=a=>a*Math.PI/180,pt=a=>[100+82*Math.cos(rad(a)),96+82*Math.sin(rad(a))],a=pt(start),b=pt(angle),large=sweep>180?1:0;
  const path=sweep>=359.9?`M 100 14 A 82 82 0 1 1 99.99 14 Z`:`M 100 96 L ${a[0].toFixed(2)} ${a[1].toFixed(2)} A 82 82 0 ${large} 1 ${b[0].toFixed(2)} ${b[1].toFixed(2)} Z`;
  return `<path d="${path}" fill="${x.color}" stroke="#fffaf1" stroke-width="1.4"><title>${x.label}: ${x.value} chapters</title></path>`;
 }).join("");
 return `<svg class="semi3d-pie" viewBox="0 0 200 210" role="img" aria-label="${esc(label)}: ${stats.done} completed, ${stats.progress} in progress, ${stats.not} not started"><defs><filter id="pieDepth"><feComponentTransfer><feFuncR type="linear" slope=".62"/><feFuncG type="linear" slope=".62"/><feFuncB type="linear" slope=".62"/></feComponentTransfer></filter></defs><g transform="translate(0 11)" filter="url(#pieDepth)">${paths}</g>${paths}<circle cx="100" cy="96" r="43" fill="#fffaf1" stroke="#e8ddcf"/><text x="100" y="94" text-anchor="middle" font-size="23" font-weight="800" fill="#641824">${stats.pct}%</text><text x="100" y="111" text-anchor="middle" font-size="8" letter-spacing="1" fill="#786c64">COMPLETE</text><ellipse cx="100" cy="188" rx="48" ry="5" fill="#4a111b" opacity=".12"/></svg>`;
}
function pieLegend(stats){
 return `<div class="pie-legend">${[{label:"Completed",value:stats.done,color:"#781d2b"},{label:"In progress",value:stats.progress,color:"#c58a55"},{label:"Not started",value:stats.not,color:"#e5d9c9"}].map(x=>`<div><i data-forge-style="background:${x.color}"></i><span>${x.label}</span><b>${x.value} · ${Math.round(x.value/Math.max(1,stats.n)*100)}%</b></div>`).join("")}<small>${stats.n} chapters · only chapters marked Fully Completed count as completed.</small></div>`;
}
function syllabusPie(){
 const t=totalStats();
 const detail=syllabusPieExpanded?`<div class="subject-pie-grid">${ORDER.map(k=>{const v=subjectStats(k);return `<article class="subject-pie-card"><div><b>${esc(SUBJECTS[k].n)}</b><span>${v.done}/${v.n} completed · ${v.pct}%</span></div>${semi3dPieSvg(v,SUBJECTS[k].n+" syllabus progress")}<div class="subject-pie-counts"><span>Done ${v.done}</span><span>In progress ${v.progress}</span><span>Not started ${v.not}</span></div></article>`}).join("")}</div>`:"";
 return `<div class="syllabus-pie-wrap"><button class="pie-main-button" type="button" data-pie-toggle aria-expanded="${syllabusPieExpanded}">${semi3dPieSvg(t,"Overall syllabus completion")}</button>${pieLegend(t)}</div><div class="actions"><button data-pie-toggle>${syllabusPieExpanded?"Hide":"View"} subject-wise pie charts</button></div>${detail}`;
}
function academicAIInsights(){
 const all=ORDER.flatMap(k=>SUBJECTS[k].ch.map((n,i)=>({k,n,id:k+i,x:chapter(k+i)})));
 const due=all.filter(a=>a.x.revision&&a.x.revision<=today()&&a.x.status!==3).sort((a,b)=>a.x.revision.localeCompare(b.x.revision));
 const weak=all.filter(a=>a.x.status!==3&&(a.x.level===1||a.x.level===2||(a.x.confidence>0&&a.x.confidence<=2)||(a.x.score!==""&&Number(a.x.score)<50))).sort((a,b)=>{const risk=x=>(x.x.level===1?5:x.x.level===2?4:0)+(x.x.confidence>0?Math.max(0,3-x.x.confidence):0)+(x.x.score!==""?Math.max(0,(50-Number(x.x.score))/10):0);return risk(b)-risk(a)});
 const current=plannedSubject(today()),currentStats=ORDER.includes(current)?subjectStats(current):null,stats=totalStats();
 const actions=[];
 if(due.length)actions.push({kind:"Revision due",text:`Revise ${due[0].n} (${SUBJECTS[due[0].k].n})`,detail:`Due ${fmt(due[0].x.revision)} · overdue revisions are prioritised first`,tab:"revision"});
 if(weak.length)actions.push({kind:"Weak chapter",text:`Strengthen ${weak[0].n}`,detail:`${SUBJECTS[weak[0].k].n} · level ${weak[0].x.level||"not rated"}${weak[0].x.score!==""?` · latest score ${weak[0].x.score}%`:""}`,tab:"subjects",subject:weak[0].k});
 actions.push({kind:"Today's focus",text:ORDER.includes(current)?`Focus on ${SUBJECTS[current].n}`:"Board exam preparation",detail:ORDER.includes(current)?`${currentStats.done}/${currentStats.n} chapters complete in this subject · ${defaultFocus(current)}`:"Post-preboard phase · use the upcoming board paper, weak areas and timed practice to guide the day.",tab:"planner"});
 if(stats.pct<100)actions.push({kind:"Coverage",text:`${stats.not+stats.progress} chapters still need completion`,detail:`Overall syllabus is ${stats.pct}% complete. Mark chapter completion only after your own checklist and self-test.`,tab:"subjects"});
 return {actions:actions.slice(0,4),weakCount:weak.length,dueCount:due.length};
}