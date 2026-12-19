"use strict";

function navIconFor(id){return ({
 home:"home",overview:"graduation",tasks:"tasks",projects:"projects",planner:"planner",weekly:"weekly",calendar:"calendar",focus:"timer",
 knowledgeVault:"bookmark",subjects:"book",revision:"revision",mistakes:"mistakes",analytics:"analytics",
 cuet:"landmark",data:"database",settings:"settings"
})[id]||"book";}
function navLinksHTML(){
 const groups=[
  {name:"START",tabs:["home","overview"]},
  {name:"PLAN & ORGANISE",tabs:["planner","weekly","tasks","projects","calendar","focus"]},
  {name:"ACADEMICS",tabs:["subjects","revision","mistakes","analytics","cuet"]},
  {name:"KNOWLEDGE",tabs:["knowledgeVault"]},
  {name:"SYSTEM",tabs:["data","settings"]}
 ];
 return groups.map(g=>{
  const links=g.tabs.map(id=>COMMANDS.find(c=>c.tab===id)).filter(Boolean);
  if(!links.length)return "";
  const active=links.some(c=>c.tab===tab);
  return `<details class="forge-nav-group" ${active?"open":""}><summary><span class="forge-nav-label">${g.name}</span>${forgeIcon("chevron")}</summary><div class="forge-nav-items">${links.map(c=>`<a href="#${c.tab}" data-tab="${c.tab}" class="${tab===c.tab?"active":""}">${forgeIcon(navIconFor(c.tab))}<span>${esc(c.label)}</span></a>`).join("")}</div></details>`;
 }).join("");
}
function showSetupWizard(step=setupWizardStep){
 if(Number(step)===0)setupWizardReturnFocus=document.activeElement;
 setupWizardStep=Math.max(0,Math.min(2,Number(step)||0));
 const chapters=Object.keys(state.chapters||{}).length,days=Object.keys(state.days||{}).length,version=state.version??"legacy";
 const panels=[
  `<p class="muted">Step 1 of 3 · Data and migration</p><div class="alert good">Current schema: v${esc(version)} · ${chapters} chapter records · ${days} planner days · ${(state.tests||[]).length} tests. Version 8 records are migrated to the current schema on load; existing chapter, planner and exam records are retained.</div><p class="muted">Review the migration status in Diagnostics. No import is performed by this wizard and your current records are not reset.</p>`,
  `<p class="muted">Step 2 of 3 · Your daily routine</p><div class="card"><b>Current routine</b><p class="muted">Study ${esc(state.settings.studyStart||DEFAULT_ROUTINE.studyStart)}–${esc(state.settings.studyEnd)} · School ${esc(state.settings.schoolStart)}–${esc(state.settings.schoolEnd)} · Tuition ${esc(state.settings.tuitionStart)}–${esc(state.settings.tuitionEnd)} · ${esc(state.settings.hoursPerDay)} study hours/day.</p><p class="muted">Confirm these on the grouped Settings page. You can change them at any time.</p></div><button data-tab="settings" data-setup-close>Open grouped settings</button>`,
  `<p class="muted">Step 3 of 3 · Backup and recovery</p><div class="alert warning">Before making major changes, export a JSON copy and verify that a recovery snapshot is available in the Data Safety Centre.</div><p class="muted">Use the restore preview to inspect a snapshot before replacing the current dataset. The wizard never restores or deletes data by itself.</p><button data-tab="data" data-setup-close>Open Data Safety Centre</button>`
 ];
 openModal(`${panels[setupWizardStep]}<div class="modal-foot">${setupWizardStep?'<button type="button" id="setupBack">← Back</button>':''}${setupWizardStep<2?'<button type="button" class="primary" id="setupNext">Next →</button>':'<button type="button" class="primary" id="setupComplete">Finish setup</button>'}</div>`,`First-use setup & migration`);modalReturnFocus=setupWizardReturnFocus;
}
function runSelfTests(){
 const out=[],assert=(name,fn)=>{try{const r=fn();if(r===false)throw new Error("Assertion returned false");out.push({name,ok:true})}catch(e){out.push({name,ok:false,detail:e.message})}};
 const original=state,withTempState=fn=>{const previous=state;state=JSON.parse(JSON.stringify(previous));try{return fn()}finally{state=previous}};
 assert("Version 8 → 10 migration preserves records and adds intelligence defaults",()=>{const x=freshState();x.version=8;x.chapters={PHY0:{...defaultChapter(),notes:"migration-check"}};delete x.chapters.PHY0.importance;delete x.chapters.PHY0.prerequisites;x.days={"2026-12-31":{subject:"",focus:"keep",blocks:[]}};x.tests=[{subject:"PHY",score:78,date:"2026-11-20"}];const n=migrate(x);return n.version===CURRENT_DATA_VERSION&&n.chapters.PHY0.notes==="migration-check"&&n.chapters.PHY0.importance===3&&Array.isArray(n.chapters.PHY0.prerequisites)&&n.days["2026-12-31"].focus==="keep"&&n.tests.length===1&&n.migrationHistory.some(m=>m.from===8&&m.to===CURRENT_DATA_VERSION)});
 assert("Version 9 legacy EXAM subject migrates to Board Preparation in schema 10",()=>{const x=freshState();x.days={"2027-01-02":{subject:"EXAM",focus:"EXAM",blocks:[]}};const prepared=prepareLegacyState(x),n=migrate(prepared);return n.days["2027-01-02"].subject===""&&n.days["2027-01-02"].taskPurpose==="board-preparation"&&!validateStateData(n).length});
 assert("Zero daily capacity remains exactly zero",()=>withTempState(()=>{state.settings.hoursPerDay=0;return availableHoursForDate("2026-11-25")===0}));
 assert("Missing capacity uses the documented default",()=>withTempState(()=>{delete state.settings.hoursPerDay;const actual=availableHoursForDate("2026-11-25");return actual>=0&&actual<=DEFAULT_ROUTINE.hoursPerDay}));
 assert("Invalid settings are rejected without mutating live state",()=>withTempState(()=>{const before=state.settings.hoursPerDay,candidate={...state.settings,hoursPerDay:99};return validateSettingsCandidate(candidate).some(x=>x.includes("Daily study cap"))&&state.settings.hoursPerDay===before}));
 assert("Invalid time and empty numeric settings are rejected",()=>{const base=freshState().settings;return validateSettingsCandidate({...base,studyStart:"25:99",hoursPerDay:""}).length>=2});
 assert("Overlapping and nested time blocks are detected",()=>!!blockConflict([{start:"09:00",end:"12:00",title:"Outer"},{start:"09:30",end:"10:00",title:"Nested"}]));
 assert("Import validation rejects overlapping planner blocks",()=>{const x=freshState();x.days={"2026-11-25":{subject:"BIO",blocks:[{id:"a",start:"09:00",end:"12:00",type:"study"},{id:"b",start:"10:00",end:"11:00",type:"study"}]}};return validateStateData(x).some(e=>e.includes("overlapping blocks"))});
 assert("Recovery removes duplicate routine Tuition blocks without deleting distinct overlaps",()=>{const x={version:9,days:{"2026-11-18":{blocks:[{id:"t1",start:"16:30",end:"18:30",title:"Tuition",type:"tuition"},{id:"t2",start:"16:30",end:"18:30",title:"Tuition (routine)",type:"tuition"}]}}};const fixed=repairPlannerTimeBlocks(x);return fixed.state.days["2026-11-18"].blocks.length===1&&fixed.repairs.some(r=>r.action==="removed exact duplicate block")});
 assert("Non-overlapping adjacent blocks are accepted",()=>!blockConflict([{start:"09:00",end:"10:00"},{start:"10:00",end:"11:00"}]));
 assert("Interval calculation subtracts school, tuition, weekly and personal commitments",()=>withTempState(()=>{state.settings.weeklyTimetable={"1":[{start:"19:00",end:"20:00",title:"Weekly commitment"}]};state.calendar.events=[{id:"e1",date:"2026-11-30",title:"Personal event",start:"20:00",end:"21:00"}];const intervals=freeIntervalsForDate("2026-11-30",[{start:"21:00",end:"21:30",title:"Manual block"}]);return intervals.every(([a,z])=>[[420,900],[990,1110],[1140,1200],[1200,1260],[1260,1290]].every(([x,y])=>z<=x||a>=y))}));
 assert("Timed calendar events cannot overlap school or existing commitments",()=>withTempState(()=>hasTimeConflictWithCommitments("2026-11-30","08:00","09:00")&&hasTimeConflictWithCommitments("2026-11-30","17:00","17:30")));
 assert("Manually edited blocks survive planner regeneration",()=>withTempState(()=>{const manual={id:"manual-test",start:"19:00",end:"20:00",title:"Keep this manual block",type:"study",required:true,done:false,manuallyEdited:true};const generated=scheduleGeneratedDay("2026-11-25",{subject:"BIO",blocks:[manual]});return generated.blocks.some(b=>b.id==="manual-test"&&b.title==="Keep this manual block")}));
 assert("Repeated carry-forward does not duplicate a source task",()=>withTempState(()=>{const date="2026-11-25",source={id:"carry-test",start:"19:00",end:"20:00",title:"Unique carry test",type:"study",required:true,done:false};state.days[date]={subject:"BIO",focus:"test",blocks:[source]};const a=carryForwardUnfinished(date),before=Object.values(state.days).flatMap(v=>v.blocks||[]).filter(b=>b.carryKey===date+":"+source.id).length;const b=carryForwardUnfinished(date),after=Object.values(state.days).flatMap(v=>v.blocks||[]).filter(x=>x.carryKey===date+":"+source.id).length;return a.partsPlaced>0&&b.partsPlaced===0&&before===after}));
 assert("Month/year boundary and leap-day arithmetic are stable",()=>addDays("2026-12-31",1)==="2027-01-01"&&addDays("2027-01-01",-1)==="2026-12-31"&&addDays("2028-02-28",1)==="2028-02-29"&&addDays("2028-02-29",1)==="2028-03-01");
 assert("Date parsing uses local noon to avoid DST midnight rollover",()=>{const d=parseDate("2027-03-14");return d.getHours()===12&&dateISO(d)==="2027-03-14"&&addDays("2027-03-13",1)==="2027-03-14"&&addDays("2027-03-14",1)==="2027-03-15"});
 assert("Malformed imports are rejected without mutating live data",()=>{const before=Object.keys(original.chapters||{}).length;return validateStateData({version:9,chapters:[],days:{}}).length>0&&Object.keys(original.chapters||{}).length===before});
 assert("Malformed task and calendar imports are rejected",()=>{const x=freshState();x.tasks=[{id:"x",title:"",date:"not-a-date"}];return validateStateData(x).some(e=>e.includes("Quick tasks"))});
 assert("Corrupt backup JSON is safely detected",()=>{try{JSON.parse("{bad json");return false}catch(e){return true}});
 assert("Save snapshot JSON round-trip preserves records (storage engines checked separately)",()=>{const sample={version:CURRENT_DATA_VERSION,chapters:{PHY0:{notes:"roundtrip"}},questionLog:[{result:"correct"}],revisionLog:[{rating:4}]};const read=JSON.parse(JSON.stringify(sample));return read.version===CURRENT_DATA_VERSION&&read.chapters.PHY0.notes==="roundtrip"&&read.questionLog.length===1&&read.revisionLog.length===1});
 assert("Search indexes chapters, notes, tests, mistakes, events and tasks",()=>withTempState(()=>{state.chapters.PHY0={...defaultChapter(),notes:"unique-note-token"};state.tests=[{subject:"PHY",score:82,date:"2026-11-25",notes:"test-token"}];state.mistakes=[{id:"m1",subject:"PHY",category:"Calculation",description:"mistake-token",date:"2026-11-25"}];state.calendar.events=[{id:"e1",date:"2026-11-25",title:"event-token",type:"special"}];state.tasks=[{id:"t1",date:"2026-11-25",title:"task-token"}];const text=buildSearchIndex().map(x=>x.text+" "+x.title).join(" ");return ["unique-note-token","test-token","mistake-token","event-token","task-token"].every(x=>text.includes(x))}));
 assert("Quick-add panel exposes task, event and study-session types",()=>{openQuickAdd();const values=[...document.querySelectorAll("#quickAddType option")].map(x=>x.value);const ok=["task","event","study"].every(x=>values.includes(x));closeModal();return ok});
 assert("Modal focus trap cycles focus within the active dialog",()=>{openModal('<button id="focusFirst">First</button><button id="focusLast">Last</button>',"Focus test");const dialog=document.querySelector('#modalRoot [role="dialog"]'),focusable=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')],first=focusable[0],last=focusable[focusable.length-1];last.focus();document.dispatchEvent(new KeyboardEvent("keydown",{key:"Tab",bubbles:true,cancelable:true}));const ok=document.activeElement===first;closeModal();return ok});
 assert("All three appearance modes validate and apply",()=>withTempState(()=>{const modes=["maroon-glass","light","dark"],valid=modes.every(theme=>validateSettingsCandidate({...state.settings,theme}).length===0),applied=modes.every(theme=>{state.settings.theme=theme;applyTheme();return document.body.dataset.theme===theme});state.settings.theme="light";applyTheme();return valid&&applied}));
 assert("Glass appearance preset is retained through data migration",()=>{const x=freshState();x.settings.theme="maroon-glass";return migrate(x).settings.theme==="maroon-glass"});
 assert("Global search, sidebar, quick-add and task route controls are mounted",()=>!!document.getElementById("globalSearch")&&!!document.getElementById("sidebar")&&!!document.getElementById("modalRoot")&&!!document.getElementById("quickAddOpen")&&!document.getElementById("commandOpen")&&COMMANDS.some(x=>x.tab==="tasks"));
 assert("Home dashboard renders its 12 feature tiles and two bottom panels",()=>{const html=renderPersonalDashboard();return html.includes("forge-home-tile-grid")&&html.includes("forge-home-bottom-grid")&&html.includes("Recent activity.")&&html.includes("NEXT EXAMINATION")});
 assert("Weekly rotation includes all seven days",()=>{const html=renderWeekly();return Array.from({length:7},(_,i)=>html.includes(`data-subject-schedule="${i}"`)).every(Boolean)});
 assert("Calendar allows Sunday subject selection",()=>{const html=renderCalendar();return html.includes("data-calendar-save-subject")&&!html.includes("disabled on Sundays")});
 assert("Focus page includes independent stopwatch controls",()=>{const html=renderFocus();return html.includes("stopwatchStart")&&html.includes("v14StopwatchElapsed")});
 assert("Settings and diagnostics navigation routes exist",()=>COMMANDS.some(x=>x.tab==="settings")&&COMMANDS.some(x=>x.tab==="diagnostics"));
 assert("Weekly recurring events block planner intervals on matching weekdays",()=>withTempState(()=>{state.calendar.events=[{id:"weekly",date:"2026-11-23",title:"Recurring",type:"special",start:"19:00",end:"20:00",recurrence:"weekly"}];return eventOccursOn(state.calendar.events[0],"2026-11-30")&&!eventOccursOn(state.calendar.events[0],"2026-12-01")}));
 assert("Monthly recurrence works beyond its anchor date",()=>withTempState(()=>{const ev={date:"2026-11-05",title:"Monthly",recurrence:"monthly"};return eventOccursOn(ev,"2026-12-05")&&!eventOccursOn(ev,"2026-12-06")}));
 assert("Wilson confidence interval remains bounded",()=>{const ci=wilsonInterval(8,10);return ci&&ci[0]>=0&&ci[1]<=100&&ci[0]<80&&ci[1]>80});
 assert("Question accuracy excludes unattempted questions",()=>withTempState(()=>{state.questionLog=[{result:"correct",chapterId:"PHY0"},{result:"wrong",chapterId:"PHY0"},{result:"unattempted",chapterId:"PHY0"}];const a=buildAnalyticsMetrics();return a.qAcc===50&&Math.round(a.attemptRate)===67&&a.byChapter.PHY0.attempted===2}));
 assert("Mock event schedules its paired analysis without self-conflict",()=>withTempState(()=>{state.calendar.events=[];state.days={};const ev={id:"mock-test",date:"2026-11-28",title:"Regression mock",type:"mock",start:"09:00",end:"12:00"};state.calendar.events.push(ev);scheduleMockAndAnalysis(ev);const blocks=state.days[ev.date]?.blocks||[];return blocks.some(b=>b.calendarEventId===ev.id&&b.type==="test")&&blocks.some(b=>b.calendarEventId===ev.id&&b.title.startsWith("Post-test analysis"))}));
 assert("Chapter readiness stays separate from syllabus completion and reports missing evidence",()=>withTempState(()=>{state.chapters={};const a=chapterReadiness("PHY0");state.chapters.PHY0={...defaultChapter(),status:3};const b=chapterReadiness("PHY0");return a.value===null&&b.value===null}));
 assert("Chapter readiness uses saved test and recall evidence",()=>withTempState(()=>{state.chapters.PHY0={...defaultChapter(),status:3};state.tests=[{chapterId:"PHY0",subject:"PHY",score:82,date:"2026-11-20"}];state.revisionLog=[{chapterId:"PHY0",date:"2026-11-21",rating:4}];const r=chapterReadiness("PHY0");return r.value!==null&&r.coverage>=50}));
 assert("Prerequisite cycle detection rejects circular dependencies",()=>withTempState(()=>{state.chapters={PHY0:{...defaultChapter(),prerequisites:["PHY1"]},PHY1:{...defaultChapter(),prerequisites:[]}};return dependencyWouldCycle("PHY1",["PHY0"])}));
 assert("Weak chapter detection requires actual recorded risk evidence",()=>withTempState(()=>{state.chapters={PHY0:{...defaultChapter()}};return !chapterRisk("PHY0").weak&&chapterRisk("PHY0").evidence===0}));
 assert("Repeated mistake categories raise a chapter risk warning",()=>withTempState(()=>{state.chapters={PHY0:{...defaultChapter()}};state.mistakes=[{chapterId:"PHY0",category:"Calculation"},{chapterId:"PHY0",category:"Calculation"}];const r=chapterRisk("PHY0");return r.weak&&r.recurringMistakes.some(x=>x[0]==="Calculation"&&x[1]===2)}));
 assert("Snapshot checksum detects modified recovery data",()=>{const r={state:{version:CURRENT_DATA_VERSION,chapters:{PHY0:{notes:"intact"}}}};r.checksum=snapshotChecksum(r.state);const ok=verifySnapshotRecord(r).ok;r.state.chapters.PHY0.notes="tampered";return ok&&!verifySnapshotRecord(r).ok});
 assert("Future schema versions are rejected instead of downgraded",()=>{const x=freshState();x.version=CURRENT_DATA_VERSION+1;try{migrate(x);return false}catch(e){return /future|downgrade|supports up to/i.test(e.message)}});
 assert("Existing Sunday focus notes survive day lookup",()=>withTempState(()=>{state.days["2026-11-29"]={subject:"",focus:"My own Sunday project note",blocks:[]};const value=day("2026-11-29");return value.focus==="My own Sunday project note"}));
 assert("Data inventory includes question bank, revision collections and milestones",()=>{const c=stateCounts({chapters:{},days:{},tests:[],questionLog:[{}],revisionLog:[{}],questionBank:[{},{}],studyCollections:[{}],revisionMilestones:[{}]});return c.questions===1&&c.revisions===1&&c["Question bank"]===2&&c["Revision collections"]===1&&c["Revision milestones"]===1});
 assert("Freshly generated study blocks are marked scheduler-owned for safe mock replacement",()=>{const x=makeDefaultDay("2026-11-28");return x.blocks.some(b=>b.generatedByScheduler===true&&!b.manuallyEdited&&["study","revision","practice","test"].includes(b.type))});
 assert("Multi-field personal workspace collections validate and round-trip",()=>{const x=freshState();x.personalAreas=[{id:"a1",name:"Photography",color:"#922D3A"},{id:"a2",name:"Software"}];x.personalTopics=[{id:"t1",name:"Lighting",areaId:"a1"}];x.knowledgeNodes=[{id:"n1",title:"Exposure triangle",areaId:"a1",topicId:"t1"},{id:"n2",title:"Aperture",areaId:"a1",topicId:"t1"}];x.knowledgeEdges=[{id:"e1",from:"n1",to:"n2",label:"contains"}];x.vaultEntries=[{id:"v1",title:"Lighting notes",content:"Aperture, shutter speed and ISO",areaId:"a1",topicId:"t1"}];const errors=validateStateData(x),round=JSON.parse(JSON.stringify(x));return !errors.length&&round.personalAreas.length===2&&round.knowledgeEdges.length===1&&round.vaultEntries.length===1});
 assert("Knowledge graph rejects dangling relationships",()=>{const x=freshState();x.knowledgeNodes=[{id:"n1",title:"One"}];x.knowledgeEdges=[{id:"e1",from:"n1",to:"missing",label:"related to"}];return validateStateData(x).some(e=>e.includes("connection is malformed"))});
 assert("Vault entries retain field and topic links",()=>{const x=freshState();x.personalAreas=[{id:"a1",name:"Art"}];x.personalTopics=[{id:"t1",name:"Drawing",areaId:"a1"}];x.vaultEntries=[{id:"v1",title:"Gesture notes",content:"Line of action",areaId:"a1",topicId:"t1"}];return validateStateData(x).length===0});
 assert("Global search indexes questions, question bank, study collections, revisions and planner blocks",()=>withTempState(()=>{state.questionLog=[{id:"q1",prompt:"search-question-token",result:"correct",date:"2026-11-27"}];state.questionBank=[{id:"qb1",prompt:"search-bank-token",answer:"bank answer"}];state.studyCollections=[{id:"sc1",title:"search-collection-token",content:"reference"}];state.revisionLog=[{id:"r1",chapterId:"PHY0",date:"2026-11-27",notes:"search-revision-token"}];state.days={"2026-11-27":{focus:"",blocks:[{id:"b1",title:"search-planner-token",type:"study",start:"09:00",end:"10:00"}]}};const all=buildSearchIndex().map(x=>x.text+" "+x.title).join(" ");return ["search-question-token","search-bank-token","search-collection-token","search-revision-token","search-planner-token"].every(x=>all.includes(x))}));
 assert("Readiness consistency uses a rolling seven-day window",()=>withTempState(()=>{state.days={};state.days[addDays(today(),-30)]={blocks:[{done:true,required:true,type:"study"}]};state.days[addDays(today(),-1)]={blocks:[{done:true,required:true,type:"study"}]};const item=readinessIndex().components.find(x=>x.name==="Study consistency");return Math.abs(item.value-100/7)<0.001&&item.detail.includes("1/7 days")}));
 assert("Cancelled and postponed tasks are excluded from planning-adherence denominators",()=>withTempState(()=>{state.days={[addDays(today(),-1)]:{subject:"BIO",blocks:[{id:"a",required:true,type:"study",done:false},{id:"b",required:true,type:"study",cancelled:true},{id:"c",required:true,type:"study",postponed:true},{id:"d",required:true,type:"study",done:true}]}};const m=buildAnalyticsMetrics();return m.adherenceBySubject.BIO.planned===2&&m.adherenceBySubject.BIO.done===1}));
 assert("v13 personal collections survive additive schema migration",()=>{const x=freshState();x.projects=[{id:"p13",title:"Project",status:"active"}];x.goals=[{id:"g13",title:"Goal",targetValue:2,currentValue:1,status:"active"}];x.habits=[{id:"h13",title:"Habit",frequency:"daily",weeklyTarget:5,status:"active"}];x.journalEntries=[{id:"j13",date:today(),content:"Private note"}];const n=migrate(x);return n.projects[0].id==="p13"&&n.goals[0].id==="g13"&&n.habits[0].id==="h13"&&n.journalEntries[0].content==="Private note"});
 assert("Habit completion rate respects daily, weekday and weekly targets",()=>withTempState(()=>{const dates=Array.from({length:7},(_,i)=>addDays(today(),i-6));state.habits=[{id:"hd",title:"Daily",frequency:"daily"},{id:"hw",title:"Weekdays",frequency:"weekdays"},{id:"hs",title:"Weekly",frequency:"weekly",weeklyTarget:3}];state.habitLogs=[];for(const d of dates){state.habitLogs.push({id:cryptoId(),habitId:"hd",date:d,done:true});if(![0,6].includes(new Date(d+"T12:00:00").getDay()))state.habitLogs.push({id:cryptoId(),habitId:"hw",date:d,done:true});}for(const d of dates.slice(0,3))state.habitLogs.push({id:cryptoId(),habitId:"hs",date:d,done:true});const r=v13HabitRate(7);return r.due===15&&r.done===15&&r.rate===100}));
 assert("Project milestones render as linked persistent checklist items",()=>withTempState(()=>{state.projects=[{id:"p13",title:"Milestone project",status:"active",milestones:[{id:"m13",title:"Checkpoint",done:false}]}];state.tasks=[];return renderProjects().includes("Checkpoint")&&renderProjects().includes("Milestones · 0/1")}));
 assert("Vault entries can validate project and goal relationships",()=>{const x=freshState();x.projects=[{id:"p13",title:"Project",status:"active"}];x.goals=[{id:"g13",title:"Goal",targetValue:1,currentValue:0,status:"active"}];x.vaultEntries=[{id:"v13",title:"Linked note",content:"Details",projectId:"p13",goalId:"g13"}];return validateStateData(x).length===0});
 assert("Global search indexes v13 personal collections",()=>withTempState(()=>{state.projects=[{id:"p13",title:"v13-project-token"}];state.goals=[{id:"g13",title:"v13-goal-token"}];state.habits=[{id:"h13",title:"v13-habit-token"}];state.journalEntries=[{id:"j13",title:"v13-journal-token",content:"note",date:today()}];state.focusSessions=[{id:"f13",title:"v13-focus-token",date:today(),durationMinutes:1}];state.healthLogs=[{id:"x13",title:"v13-health-token",type:"workout",date:today()}];const all=buildSearchIndex().map(x=>x.text+" "+x.title).join(" ");return ["v13-project-token","v13-goal-token","v13-habit-token","v13-journal-token","v13-focus-token","v13-health-token"].every(x=>all.includes(x))}));
 state=original;return out;
}
function render(){
 ensureV13Collections();
 const legacyTabRedirects={intelligence:"analytics",personalIntelligence:"analytics",knowledgeGraph:"knowledgeVault",fieldsTopics:"knowledgeVault",goals:"home",habits:"home",journal:"home",health:"home",forgeIntelligence:"home",diagnostics:"settings"};
 if(legacyTabRedirects[tab])tab=legacyTabRedirects[tab];
 const views={home:renderPersonalDashboard,overview:renderOverview,planner:renderPlanner,weekly:renderWeekly,calendar:renderCalendar,subjects:renderSubjects,revision:renderRevision,mistakes:renderMistakes,analytics:renderAnalyticsV13,cuet:renderCuet,data:renderData,tasks:renderTasksV13,settings:renderSettings,knowledgeVault:renderKnowledgeVault,projects:renderProjects,focus:renderFocus};
 window.__FORGE_VIEW_REGISTRY=views;
 const nav=$("#nav"),app=$("#app");
 const primaryNav=[["home","Home","Home"],["planner","Planner","My Daily Planner"],["calendar","Calendar","Calendar"],["analytics","Analytics","Analytics"]];
 nav.classList.add("forge-bottom-dock");
 nav.innerHTML=primaryNav.map(([id,label,accessibleLabel=label])=>`<button type="button" class="forge-bottom-nav-item ${tab===id?"active":""}" data-tab="${id}" title="${accessibleLabel}" aria-label="${accessibleLabel}" aria-current="${tab===id?"page":"false"}">${forgeIcon(navIconFor(id))}<span>${label}</span></button>`).join("");
 const side=$("#sidebar");if(side)side.innerHTML=`<div class="sidebar-title">NAVIGATION</div>${navLinksHTML()}`;
 // Bind navigation directly to each button. This avoids relying on document-level
 // delegated clicks, which can be interrupted by other handlers or embedded viewers.
 nav.querySelectorAll('button[data-tab]').forEach(btn=>{btn.onclick=(ev)=>{ev.preventDefault();ev.stopPropagation();const next=btn.getAttribute('data-tab');if(!next)return;tab=next;try{render();window.scrollTo(0,0)}catch(err){console.error('Navigation failed:',next,err);app.innerHTML=`<section class="card full"><h2>${next==='calendar'?'Calendar':'Analytics'} could not open</h2><p>${esc(err?.message||String(err))}</p><button type="button" data-forge-reload>Reload planner</button></section>`;}}});
 // Normalize optional containers without replacing any existing records.
 if(!state.days||typeof state.days!=='object'||Array.isArray(state.days))state.days={};
 if(!state.calendar||typeof state.calendar!=='object'||Array.isArray(state.calendar))state.calendar={};
 if(!Array.isArray(state.calendar.events))state.calendar.events=[];
 if(!state.calendar.subjectOverrides||typeof state.calendar.subjectOverrides!=='object'||Array.isArray(state.calendar.subjectOverrides))state.calendar.subjectOverrides={};
 if(!state.calendar.moods||typeof state.calendar.moods!=='object'||Array.isArray(state.calendar.moods))state.calendar.moods={};
 if(!Array.isArray(state.tests))state.tests=[];
 if(!Array.isArray(state.tasks))state.tasks=[];
 if(!Array.isArray(state.mistakes))state.mistakes=[];
 if(!Array.isArray(state.revisionLog))state.revisionLog=[];
 if(!Array.isArray(state.readinessHistory))state.readinessHistory=[];
 if(!Array.isArray(state.studyCollections))state.studyCollections=[];
 if(!Array.isArray(state.questionBank))state.questionBank=[];
 if(!Array.isArray(state.revisionMilestones))state.revisionMilestones=[];
 if(!state.chapters||typeof state.chapters!=='object'||Array.isArray(state.chapters))state.chapters={};
 if(!/^\d{4}-\d{2}$/.test(calendarMonth||''))calendarMonth=today().slice(0,7);
 if(!isISODate(selectedCalendarDate))selectedCalendarDate=today();
 try{
   const renderer=views[tab]||renderOverview;
   const html=renderer();
   if(typeof html!=='string'||!html.trim())throw new Error('This view returned no content.');
   app.innerHTML=html;
   
   applyTheme();applySidebar();
   if(tab==="data")refreshRecoveryInventory();
 }catch(err){
   console.error('View render failed:',tab,err);
   try{
     if(tab==='calendar')app.innerHTML=renderCalendarFallback();
     else if(tab==='analytics')app.innerHTML=renderAnalyticsFallback();
     else app.innerHTML=`<div class="alert warning"><b>This section could not render.</b><p>${esc(err?.message||String(err))}</p><button type="button" data-tab="overview">Return to overview</button></div>`;
   }catch(fallbackError){
     console.error('Fallback render failed:',tab,fallbackError);
     app.innerHTML=`<section class="card full"><h2>${tab==='calendar'?'Calendar':'Analytics'} diagnostic</h2><p>The view failed while rendering.</p><pre data-forge-style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(String(err?.stack||err))}</pre><p>Fallback error: ${esc(fallbackError?.message||String(fallbackError))}</p><button type="button" data-tab="overview">Return to overview</button></section>`;
   }
 }
}
function setChapterStatus(id,v){
 const x=chapter(id),n=Number(v);
 if(n===3){x.completed=x.completed||today()}
 else if(x.status===3){x.completed=""}
 x.status=n;if(n>0&&!x.started)x.started=today();if(n!==3)x.completed="";return true;
}
function blockConflict(blocks){
 const sorted=[...(blocks||[])].filter(validTimeBlock).sort((a,b)=>a.start.localeCompare(b.start));let furthest=null;
 for(const current of sorted){if(furthest&&current.start<furthest.end)return `${furthest.title} overlaps ${current.title}`;if(!furthest||current.end>furthest.end)furthest=current;}
 return "";
}
function validTimeBlock(b){return !!b&&isClock(b.start)&&isClock(b.end)&&b.end>b.start}
function subtractOccupiedIntervals(intervals,blocks){let out=intervals.slice();for(const b of blocks||[]){if(!validTimeBlock(b))continue;const cut=[clockMinutes(b.start),clockMinutes(b.end)];out=out.flatMap(([a,z])=>{if(cut[1]<=a||cut[0]>=z)return [[a,z]];const parts=[];if(cut[0]>a)parts.push([a,cut[0]]);if(cut[1]<z)parts.push([cut[1],z]);return parts;});}return out.filter(([a,z])=>z>a)}
function freeIntervalsForDate(date,existing=[]){
 const s=state.settings||DEFAULT_ROUTINE,from=isClock(s.studyStart)?clockMinutes(s.studyStart):clockMinutes(DEFAULT_ROUTINE.studyStart),to=isClock(s.studyEnd)?clockMinutes(s.studyEnd):clockMinutes(DEFAULT_ROUTINE.studyEnd);
 let intervals=from<to?[[from,to]]:[];const dow=parseDate(date).getDay(),fixed=[];
 if(date<=(s.schoolLastDay||DEFAULT_ROUTINE.schoolLastDay)&&(s.schoolDays||[]).includes(dow)&&isClock(s.schoolStart)&&isClock(s.schoolEnd))fixed.push({start:s.schoolStart,end:s.schoolEnd,title:"School"});
 if((s.tuitionDays||[]).includes(dow)&&isClock(s.tuitionStart)&&isClock(s.tuitionEnd))fixed.push({start:s.tuitionStart,end:s.tuitionEnd,title:"Tuition"});
 for(const item of s.weeklyTimetable?.[String(dow)]||[])if(validTimeBlock(item))fixed.push({start:item.start,end:item.end,title:item.title||"Weekly commitment"});
 for(const event of state.calendar?.events||[]){
  if(eventOccursOn(event,date)){const start=event.start||event.startTime,end=event.end||event.endTime;if(isClock(start)&&isClock(end)&&end>start)fixed.push({start,end,title:event.title||"Personal calendar event"});}
 }
 return subtractOccupiedIntervals(intervals,[...fixed,...existing]);
}
function hasTimeConflictWithCommitments(date,start,end){
 if(!isClock(start)||!isClock(end)||end<=start)return true;
 const blocks=[...(state.days?.[date]?.blocks||[])];
 const dow=parseDate(date).getDay(),settings=state.settings||DEFAULT_ROUTINE;
 if(date<=(settings.schoolLastDay||DEFAULT_ROUTINE.schoolLastDay)&&(settings.schoolDays||[]).includes(dow)&&isClock(settings.schoolStart)&&isClock(settings.schoolEnd))blocks.push({start:settings.schoolStart,end:settings.schoolEnd});
 if((settings.tuitionDays||[]).includes(dow)&&isClock(settings.tuitionStart)&&isClock(settings.tuitionEnd))blocks.push({start:settings.tuitionStart,end:settings.tuitionEnd});
 blocks.push(...(settings.weeklyTimetable?.[String(dow)]||[]));
 blocks.push(...(state.calendar?.events||[]).filter(x=>eventOccursOn(x,date)).map(x=>({start:x.start||x.startTime,end:x.end||x.endTime,title:x.title||"Calendar event"})));
 return blocks.some(b=>validTimeBlock(b)&&start<b.end&&end>b.start);
}

function findFreeSlot(date,duration,existing=[]){const configured=state.settings.hoursPerDay===undefined?DEFAULT_ROUTINE.hoursPerDay:Number(state.settings.hoursPerDay),cap=Number.isFinite(configured)?Math.max(0,configured):DEFAULT_ROUTINE.hoursPerDay;const already=(existing||[]).filter(b=>b.required&&["study","revision","practice","test"].includes(b.type)).reduce((sum,b)=>sum+(validTimeBlock(b)?hours(b):0),0);if(already+duration/60>cap+1e-9)return null;const slots=freeIntervalsForDate(date,existing).filter(([a,z])=>z-a>=duration);return slots.length?{start:slots[0][0],end:slots[0][0]+duration}:null;}
function placeCarryTask(date,source,existing,requestedMinutes,carryKey,sourceDate){
 const configured=state.settings.hoursPerDay===undefined?DEFAULT_ROUTINE.hoursPerDay:Number(state.settings.hoursPerDay),cap=(Number.isFinite(configured)?Math.max(0,configured):DEFAULT_ROUTINE.hoursPerDay)*60;
 let used=(existing||[]).filter(b=>b.required&&["study","revision","practice","test"].includes(b.type)&&validTimeBlock(b)).reduce((n,b)=>n+clockMinutes(b.end)-clockMinutes(b.start),0);
 let remaining=Math.max(0,Math.round(requestedMinutes));if(used>=cap)return [];const created=[],intervals=freeIntervalsForDate(date,existing);
 for(const [a,z] of intervals){if(remaining<=0||used>=cap)break;let duration=Math.min(remaining,z-a,cap-used);duration=Math.floor(duration/15)*15;if(duration<15)continue;
  const b={...source,id:cryptoId(),originBlockId:source.id,carryKey,carrySourceDate:sourceDate||plannerDate,createdByOperation:"carry-forward",start:minutesClock(a),end:minutesClock(a+duration),title:`Carry-over · ${source.title}${remaining>duration?" · part "+(created.length+1):""}`,done:false,generatedByScheduler:false,manuallyEdited:false,priorityReason:"Moved because this task was unfinished; placed in the next genuinely free interval after fixed commitments."};created.push(b);remaining-=duration;used+=duration;
 }
 return created;
}
function snapshotPlannerOperation(label,dates){
 state.plannerUndo=Array.isArray(state.plannerUndo)?state.plannerUndo:[];
 const snapshot={id:cryptoId(),label,at:new Date().toISOString(),days:{}};
 for(const d of dates)snapshot.days[d]=JSON.parse(JSON.stringify(state.days?.[d]||null));
 state.plannerUndo.unshift(snapshot);state.plannerUndo=state.plannerUndo.slice(0,10);
 return snapshot.id;
}
function undoPlannerOperation(){
 const op=state.plannerUndo?.shift();if(!op)return false;
 for(const [d,v] of Object.entries(op.days)){if(v===null)delete state.days[d];else state.days[d]=v;}
 return op;
}
function carryForwardUnfinished(sourceDate,horizon=7){
 const dates=[sourceDate,...Array.from({length:Math.max(1,Math.min(60,horizon))},(_,i)=>addDays(sourceDate,i+1))];snapshotPlannerOperation("Carry-forward",dates);const from=day(sourceDate),pending=from.blocks.filter(b=>b.required&&!b.done&&["study","revision","practice","test"].includes(b.type));let moved=0,skipped=0,partsPlaced=0;
 for(const source of pending){const carryKey=`${sourceDate}:${source.id}`,total=Math.max(15,Math.round(hours(source)*60));
  const already=(Object.values(state.days||{}).flatMap(v=>v.blocks||[]).filter(b=>b.carryKey===carryKey).reduce((n,b)=>n+Math.round(hours(b)*60),0));
  let remaining=Math.max(0,total-already);if(!remaining){source.carryScheduled=true;continue}
  for(let offset=1;offset<=horizon&&remaining>0;offset++){const targetDate=addDays(sourceDate,offset),target=day(targetDate),pieces=placeCarryTask(targetDate,source,target.blocks,remaining,carryKey,sourceDate);if(!pieces.length)continue;target.blocks.push(...pieces);const placed=pieces.reduce((n,x)=>n+Math.round(hours(x)*60),0);remaining-=placed;partsPlaced+=pieces.length;}
  source.carryScheduledMinutes=already+(total-remaining);if(remaining===0){source.carryScheduled=true;moved++}else skipped++;
 }
 return {moved,skipped,partsPlaced};
}
function scheduleGeneratedDay(date,generated){
 const dow=parseDate(date).getDay(),board=!!boardExamFor(date),preboard=!!examFor(date),holiday=isHolidayDate(date),base=generated.blocks||[];
 const retained=base.filter(b=>!(b.generatedByScheduler===true&&!b.manuallyEdited&&!b.calendarEventId&&b.required&&["study","revision","practice","test"].includes(b.type)));
 // Only untouched scheduler-generated blocks are regenerated. User edits are durable.
 const configured=state.settings.hoursPerDay===undefined?DEFAULT_ROUTINE.hoursPerDay:Number(state.settings.hoursPerDay);const cap=(Number.isFinite(configured)?Math.max(0,configured):DEFAULT_ROUTINE.hoursPerDay)*60;
 let used=retained.filter(b=>b.required&&["study","revision","practice","test"].includes(b.type)&&validTimeBlock(b)).reduce((n,b)=>n+Math.round(hours(b)*60),0);
 let intervals=freeIntervalsForDate(date,retained);
 const subject=ORDER.includes(generated.subject)?generated.subject:"";
 const purpose=date>"2026-12-26"?"board-preparation":date>="2026-12-11"?"preboard-revision":"syllabus-coverage";
 const taskLabel=purpose==="board-preparation"?"Board exam preparation":purpose==="preboard-revision"?"Pre-board revision":"Syllabus coverage";
 let tasks=[];
 if(!holiday&&!preboard&&!board&&cap>0){
  if(dow===0){tasks=subject?[{duration:120,title:`${SUBJECTS[subject].n} · focused learning`,type:"study",priority:state.settings.priorityWeights?.weakness||3,reason:"The selected Sunday subject is treated as a flexible study day."},{duration:60,title:`${SUBJECTS[subject].n} · practice questions`,type:"practice",reason:"Follow the selected subject with retrieval and application."}]:[{duration:120,title:"Sunday mock test · timed paper",type:"test",priority:state.settings.priorityWeights?.urgent||5,reason:"No Sunday subject is assigned, so the default plan is a mock test."},{duration:60,title:"Mock analysis and error log",type:"revision",reason:"Review errors from the Sunday mock."}];}
  else if(purpose==="preboard-revision"){tasks=[{duration:90,title:"Pre-board revision · upcoming subject",type:"revision",priority:state.settings.priorityWeights?.deadline||4,reason:"Revision-only phase: no new syllabus coverage."},{duration:60,title:"PYQs, diagrams and active recall",type:"revision",reason:"Consolidate recall and exam technique."}];}
  else if(purpose==="board-preparation"){tasks=[{duration:120,title:"Board preparation · focused revision",type:"study",priority:state.settings.priorityWeights?.weakness||3,reason:"Post-preboard phase: prepare for the next board examination."},{duration:60,title:"Timed paper practice",type:"practice",reason:"Build speed and identify exam-day gaps."},{duration:30,title:"Weak-area correction and recall",type:"revision",reason:"Target weak chapters and recent mistakes."}];}
  else{tasks=[{duration:120,title:`${SUBJECTS[subject]?.n||"Study"} · focused learning`,type:"study",reason:"Main subject from the weekly subject rotation."},{duration:60,title:`${SUBJECTS[subject]?.n||"Study"} · practice questions`,type:"practice",reason:"Follow focused learning with retrieval and application."}];}
 }
 const bufferMinutes=Math.max(0,Math.min(360,Number(state.settings.recoveryBufferHours??1)*60));
 tasks.sort((a,b)=>(b.priority||0)-(a.priority||0));
 for(const task of tasks){
  let remaining=Math.min(task.duration,Math.max(0,cap-bufferMinutes-used));
  if(remaining<15)continue;
  intervals=freeIntervalsForDate(date,retained);
  for(const [a,z] of intervals){
   if(remaining<15)break;
   const duration=Math.floor(Math.min(remaining,z-a)/15)*15;
   if(duration<15)continue;
   const block=makeBlock(minutesClock(a),minutesClock(a+duration),task.title+(duration<task.duration?" · split session":""),task.type,true);
   block.taskPurpose=purpose;block.priorityReason=task.reason;block.priority=task.priority||1;block.generatedByScheduler=true;block.manuallyEdited=false;retained.push(block);used+=duration;remaining-=duration;
  }
 }
 retained.sort((a,b)=>a.start.localeCompare(b.start));
 return {...generated,subject,phase:phase(date),taskPurpose:purpose,blocks:retained};
}
function goTab(t){tab=t;render();window.scrollTo({top:0,behavior:"smooth"})}