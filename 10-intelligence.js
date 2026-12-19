"use strict";


// Add compact project/goal linkage selectors to Quick Add task records.
function v13HandleAction(t){
 const id=t.dataset.id,now=new Date().toISOString();
 if(t.id==="v13ProjectAdd"){const f=document.getElementById("v13ProjectForm");if(f){f.hidden=false;document.getElementById("v13ProjectTitle")?.focus()}return true}
 if(t.dataset.v13==="closeProjectForm"){const f=document.getElementById("v13ProjectForm");if(f)f.hidden=true;return true}
 if(t.dataset.v13==="saveProject"){const title=document.getElementById("v13ProjectTitle")?.value.trim();if(!title){alert("Enter a project name.");return true}state.projects.push({id:cryptoId(),title,category:document.getElementById("v13ProjectCategory").value.trim(),dueDate:document.getElementById("v13ProjectDue").value,priority:document.getElementById("v13ProjectPriority").value,description:document.getElementById("v13ProjectDescription").value.trim(),milestones:[],status:"active",createdAt:now,updatedAt:now});save();render();return true}
 if(t.dataset.v13==="projectMilestoneAdd"){const p=state.projects.find(x=>x.id===id);if(!p)return true;const title=prompt("Milestone name");if(title===null||!title.trim())return true;p.milestones=Array.isArray(p.milestones)?p.milestones:[];p.milestones.push({id:cryptoId(),title:title.trim().slice(0,140),done:false,createdAt:now});p.updatedAt=now;save();render();return true}
 if(t.dataset.v13==="projectMilestoneToggle"){const p=state.projects.find(x=>x.id===id),m=p?.milestones?.find(x=>x.id===t.dataset.mid);if(m){m.done=!m.done;m.updatedAt=now;p.updatedAt=now;save();render()}return true}
 if(t.dataset.v13==="projectComplete"){const p=state.projects.find(x=>x.id===id);if(p){p.status=p.status==="completed"?"active":"completed";p.updatedAt=now;save();render()}return true}
 if(t.dataset.v13==="projectArchive"){const p=state.projects.find(x=>x.id===id);if(p&&confirm(`Archive “${p.title}”? Linked tasks and records will remain intact.`)){p.status="archived";p.updatedAt=now;save();render()}return true}
 if(t.dataset.v13==="projectQuickTask"){openQuickAdd();setTimeout(()=>{const x=document.getElementById("quickAddProject");if(x)x.value=id;},0);return true}
 if(t.id==="v13GoalAdd"){const f=document.getElementById("v13GoalForm");if(f){f.hidden=false;document.getElementById("v13GoalTitle")?.focus()}return true}
 if(t.dataset.v13==="closeGoalForm"){const f=document.getElementById("v13GoalForm");if(f)f.hidden=true;return true}
 if(t.dataset.v13==="saveGoal"){const title=document.getElementById("v13GoalTitle")?.value.trim(),target=Number(document.getElementById("v13GoalTarget")?.value);if(!title||!Number.isFinite(target)||target<=0){alert("Enter a goal title and a positive target value.");return true}state.goals.push({id:cryptoId(),title,category:document.getElementById("v13GoalCategory").value.trim(),targetDate:document.getElementById("v13GoalDate").value,targetValue:target,currentValue:0,unit:document.getElementById("v13GoalUnit").value.trim(),projectId:document.getElementById("v13GoalProject").value,description:document.getElementById("v13GoalDescription").value.trim(),status:"active",createdAt:now,updatedAt:now});save();render();return true}
 if(t.dataset.v13==="goalIncrement"){const g=state.goals.find(x=>x.id===id);if(g){const v=prompt(`Add progress for ${g.title} (${g.unit||"units"})`,"1");if(v===null)return true;const n=Number(v);if(!Number.isFinite(n)||n<=0){alert("Enter a positive number.");return true}g.currentValue=Math.max(0,Number(g.currentValue||0)+n);g.updatedAt=now;save();render()}return true}
 if(t.dataset.v13==="goalComplete"){const g=state.goals.find(x=>x.id===id);if(g){g.status=g.status==="completed"?"active":"completed";g.updatedAt=now;save();render()}return true}
 if(t.dataset.v13==="goalArchive"){const g=state.goals.find(x=>x.id===id);if(g&&confirm(`Archive “${g.title}”?`)){g.status="archived";save();render()}return true}
 if(t.id==="v13HabitAdd"){const f=document.getElementById("v13HabitForm");if(f){f.hidden=false;document.getElementById("v13HabitTitle")?.focus()}return true}
 if(t.dataset.v13==="closeHabitForm"){const f=document.getElementById("v13HabitForm");if(f)f.hidden=true;return true}
 if(t.dataset.v13==="saveHabit"){const title=document.getElementById("v13HabitTitle")?.value.trim();if(!title){alert("Enter a habit name.");return true}const target=Math.max(1,Math.min(7,Number(document.getElementById("v13HabitTarget").value)||5));state.habits.push({id:cryptoId(),title,category:document.getElementById("v13HabitCategory").value,frequency:document.getElementById("v13HabitFrequency").value,weeklyTarget:target,description:document.getElementById("v13HabitDescription").value.trim(),status:"active",createdAt:now});save();render();return true}
 if(t.dataset.v13==="habitToggle"){const h=state.habits.find(x=>x.id===id);if(!h)return true;const existing=state.habitLogs.find(x=>x.habitId===id&&x.date===today()&&x.done);if(existing)state.habitLogs=state.habitLogs.filter(x=>x.id!==existing.id);else state.habitLogs.push({id:cryptoId(),habitId:id,date:today(),done:true,createdAt:now});save();render();return true}
 if(t.dataset.v13==="habitArchive"){const h=state.habits.find(x=>x.id===id);if(h&&confirm(`Archive “${h.title}”? Past habit logs will be retained.`)){h.status="archived";save();render()}return true}
 if(t.dataset.v13==="journalCommand"){journalCommand(t.dataset.command,t.dataset.value||"");return true}
 if(t.dataset.v13==="journalEdit"){editJournalEntry(id);return true}
 if(t.dataset.v13==="saveJournal"){const editor=document.getElementById("v14JournalEditor"),html=editor?sanitizeRichHtml(editor.innerHTML):"",content=richHtmlPlainText(html),date=document.getElementById("v13JournalDate")?.value,title=document.getElementById("v13JournalTitle")?.value.trim(),form=document.getElementById("v14JournalForm"),editing=form?.dataset.editId;if(!content||!isISODate(date)){alert("Enter journal text and a valid date.");return true}if(content.length>30000){alert("Journal entries are limited to 30,000 characters.");return true}const fields={date,title:title||`Journal · ${fmt(date)}`,mood:document.getElementById("v13JournalMood").value,tags:document.getElementById("v13JournalTags").value.trim(),content,contentHtml:html,updatedAt:now};if(editing){const entry=state.journalEntries.find(x=>x.id===editing);if(entry)Object.assign(entry,fields);else state.journalEntries.push({id:cryptoId(),...fields,createdAt:now});}else state.journalEntries.push({id:cryptoId(),...fields,createdAt:now});save();render();return true}
 if(t.dataset.v13==="journalDelete"){if(confirm("Delete this journal entry? A new recovery point is created before destructive changes.")){writeRecoverySnapshot(state,"Before journal entry deletion").then(ok=>{if(!ok){alert("Recovery snapshot failed; deletion cancelled.");return}state.journalEntries=state.journalEntries.filter(x=>x.id!==id);save();render()})}return true}
 if(t.dataset.v13==="focusStart"){if(state.activeFocus){alert("A focus session is already active.");return true}const title=document.getElementById("v13FocusTitle")?.value.trim()||"Focus session",choice=document.getElementById("v13FocusDuration")?.value||"25",duration=choice==="custom"?60:Number(choice);state.activeFocus={id:cryptoId(),title,startedAt:now,targetMinutes:duration};save();render();return true}
 if(t.dataset.v13==="focusFinish"){const a=state.activeFocus;if(!a)return true;const end=Date.now(),start=new Date(a.startedAt).getTime(),minutes=Math.max(1,Math.round((end-start)/60000));state.focusSessions.push({id:a.id,title:a.title,startedAt:a.startedAt,endedAt:new Date(end).toISOString(),date:String(a.startedAt||today()).slice(0,10),durationMinutes:minutes,targetMinutes:a.targetMinutes||null});state.activeFocus=null;save();render();return true}
 if(t.dataset.v13==="focusCancel"){if(state.activeFocus&&confirm("Cancel this focus session without recording it?")){state.activeFocus=null;save();render()}return true}
 if(t.dataset.v13==="saveWorkout"){const activity=document.getElementById("v13WorkoutActivity")?.value.trim(),date=document.getElementById("v13WorkoutDate")?.value,duration=Number(document.getElementById("v13WorkoutDuration")?.value);if(!activity||!isISODate(date)||!Number.isFinite(duration)||duration<1||duration>1440){alert("Enter an activity, valid date and duration from 1 to 1440 minutes.");return true}state.healthLogs.push({id:cryptoId(),type:"workout",title:activity,activity,date,durationMinutes:duration,effort:document.getElementById("v13WorkoutEffort").value,notes:document.getElementById("v13WorkoutNotes").value.trim(),createdAt:now});save();render();return true}
 if(t.dataset.v13==="saveWellness"){const type=document.getElementById("v13WellnessType").value,date=document.getElementById("v13WellnessDate").value,amount=Number(document.getElementById("v13WellnessAmount").value),unit=document.getElementById("v13WellnessUnit").value;if(!isISODate(date)||!Number.isFinite(amount)||amount<=0){alert("Enter a valid date and positive amount.");return true}if(type==="sleep"&&amount>24){alert("Sleep duration cannot exceed 24 hours.");return true}if(type==="water"&&amount>20000){alert("Water value exceeds the input limit.");return true}state.healthLogs.push({id:cryptoId(),type,title:type==="sleep"?"Sleep duration":"Water intake",date,...(type==="sleep"?{hours:amount}:{amount}),unit:type==="sleep"?"hours":"ml",notes:document.getElementById("v13WellnessNotes").value.trim(),createdAt:now});save();render();return true}
 if(t.dataset.v13==="healthDelete"){if(!confirm("Delete this health log?"))return true;writeRecoverySnapshot(state,"Before health log deletion").then(ok=>{if(!ok){alert("Recovery snapshot failed; deletion cancelled.");return}state.healthLogs=state.healthLogs.filter(x=>x.id!==id);save();render()});return true}
 if(t.dataset.v13==="ruleAdd"){const trigger=document.getElementById("v13RuleTrigger")?.value,name=document.getElementById("v13RuleName")?.value.trim();if(!name){alert("Give this rule a name.");return true}if(state.automationRules.length>=100){alert("The local rule limit is 100.");return true}state.automationRules.push({id:cryptoId(),name,trigger,enabled:true,createdAt:now});save();render();return true}
 if(t.dataset.v13==="ruleToggle"){const r=state.automationRules.find(x=>x.id===id);if(r){r.enabled=r.enabled===false;save();render()}return true}
 if(t.dataset.v13==="ruleDelete"){if(confirm("Delete this local rule?")){state.automationRules=state.automationRules.filter(x=>x.id!==id);save();render()}return true}
 if(t.dataset.v13==="ruleEvaluate"){const findings=evaluateV13Rules();alert(findings.length?findings.map(x=>`${x.name}: ${x.message}`).join("\n\n"):"No custom rule conditions are currently triggered.");return true}
 if(t.id==="v14JournalCancel"){resetJournalEditor();return true}
 if(t.dataset.v14==="stopwatchStart"){const sw=state.settings.focusStopwatch||(state.settings.focusStopwatch={elapsedMs:0,running:false,startedAt:null});if(!sw.running){sw.startedAt=Date.now();sw.running=true;save();render()}return true}
 if(t.dataset.v14==="stopwatchPause"){const sw=state.settings.focusStopwatch;if(sw?.running){sw.elapsedMs=Math.max(0,Number(sw.elapsedMs||0)+Date.now()-Number(sw.startedAt||Date.now()));sw.running=false;sw.startedAt=null;save();render()}return true}
 if(t.dataset.v14==="stopwatchReset"){const sw=state.settings.focusStopwatch||(state.settings.focusStopwatch={});sw.elapsedMs=0;sw.running=false;sw.startedAt=null;save();render();return true}
 if(t.dataset.v14==="graph"){handleKnowledgeGraphAction(t.dataset.action);return true}
 if(t.dataset.v14==="ai"){handleForgeAIAction(t.dataset.action);return true}
 return false;
}
document.addEventListener("click",e=>{const t=e.target.closest("[data-v13]")||e.target.closest("button");if(!t)return;if(v13HandleAction(t))e.preventDefault();});
document.addEventListener("input",e=>{if(e.target.matches?.(".level-slider")){const lv=Math.max(0,Math.min(5,Number(e.target.value)||0)),colors=["#9b9b9b","#d94b4b","#e58a38","#e5bf43","#63a36a","#2f8a62"];window.FORGE_STYLE_BRIDGE?.setProperties(e.target,{"--level-fill":`${lv*20}%`,"--level-color":colors[lv]});const b=e.target.closest("label")?.querySelector("b");if(b)b.textContent=["Not rated","Worst","Weak","Average","Good","Excellent"][lv];}if(e.target.id==="v14JournalEditor")updateJournalWordCount();if(e.target.id==="kgFilter"){const q=e.target.value.toLowerCase();document.querySelectorAll("#kgNodeList .kg-list-item").forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q));}if(e.target.id==="v13WellnessType"){const ml=e.target.value==="water",field=document.getElementById("v13WellnessAmount"),unit=document.getElementById("v13WellnessUnit");if(field)field.value=ml?250:7;if(unit)unit.value=ml?"ml":"hours"}});
document.addEventListener("focusin",e=>{if(e.target.closest?.("#v14JournalForm")&&(/v14JournalEditor|v14-editor-toolbar/.test(e.target.id||"")||e.target.closest?.(".v14-editor-toolbar")))document.body.classList.add("forge-editor-focus");});
document.addEventListener("focusout",e=>{if(e.target.id==="v14JournalEditor"||e.target.closest?.(".v14-editor-toolbar")){setTimeout(()=>{if(!document.querySelector("#v14JournalEditor:focus, .v14-editor-toolbar :focus"))document.body.classList.remove("forge-editor-focus");},0);}});
document.addEventListener("pointerdown",e=>{if(!e.target.closest?.(".v14-editor-toolbar"))return;const editor=document.getElementById("v14JournalEditor"),sel=window.getSelection();if(editor&&sel?.rangeCount&&editor.contains(sel.anchorNode)&&editor.contains(sel.focusNode))journalSavedRange=sel.getRangeAt(0).cloneRange()});
document.addEventListener("mousedown",e=>{const b=e.target.closest?.("button[data-journal-command]");if(b)e.preventDefault()});
document.addEventListener("click",e=>{const b=e.target.closest?.("button[data-journal-command]");if(!b)return;e.preventDefault();journalCommand(b.dataset.journalCommand,b.dataset.value||"")});
document.addEventListener("change",e=>{if(e.target.matches?.("[data-journal-color]"))journalCommand(e.target.dataset.journalColor,e.target.value);else if(e.target.matches?.("select[data-journal-command]"))journalCommand(e.target.dataset.journalCommand,e.target.value)});
document.addEventListener("keydown",e=>{if(e.target.id==="v14JournalEditor"&&(e.ctrlKey||e.metaKey)){const k=e.key.toLowerCase(),cmd={b:"bold",i:"italic",u:"underline"}[k];if(cmd){e.preventDefault();journalCommand(cmd)}}const node=e.target?.closest?.("#knowledgeGraphCanvas [data-kg-node]");if(node&&["Enter"," "].includes(e.key)){e.preventDefault();selectKnowledgeGraphNode(node.dataset.kgNode);node.focus()}else if(node&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();const item=state.knowledgeNodes.find(x=>x.id===node.dataset.kgNode);if(item){const step=e.shiftKey?30:12;item.x=Number(item.x||0)+(e.key==="ArrowLeft"?-step:e.key==="ArrowRight"?step:0);item.y=Number(item.y||0)+(e.key==="ArrowUp"?-step:e.key==="ArrowDown"?step:0);save();render();}}});
if(!window.__forgeV13FocusTicker)window.__forgeV13FocusTicker=setInterval(()=>{
 const now=Date.now(),a=state?.activeFocus,focusEl=document.getElementById("v13FocusElapsed");
 if(a&&focusEl){const sec=Math.max(0,Math.floor((now-new Date(a.startedAt).getTime())/1000));focusEl.textContent=forgeStopwatchText(sec*1000);}
 const sw=state?.settings?.focusStopwatch,stopwatchEl=document.getElementById("v14StopwatchElapsed");
 if(sw&&stopwatchEl){const elapsed=Math.max(0,Number(sw.elapsedMs||0)+(sw.running&&sw.startedAt?now-Number(sw.startedAt):0));stopwatchEl.textContent=forgeStopwatchText(elapsed);}
 const homeClock=document.getElementById("v14HomeClock"),homeDate=document.getElementById("v14HomeDate");
 if(homeClock||homeDate){const parts=forgeClockParts(new Date(now));if(homeClock)homeClock.textContent=parts.time;if(homeDate)homeDate.textContent=parts.date;}
},1000);
document.addEventListener("click",e=>{const t=e.target.closest("button");if(t?.id==="globalSearchFocus"){document.getElementById("globalSearch")?.focus();window.scrollTo({top:0,behavior:"smooth"})}});

/* ================= FORGE v14 · Intelligence, canvas, rich writing, audit ================= */
function renderForgeIntelligence(){
 ensureV13Collections();const messages=state.aiMessages||[],scopes=state.settings.aiContextScopes||[],url=state.settings.openAIProxyUrl||"";
 const contextOptions=[["academic","Academic progress & weak chapters"],["tasks","Tasks & priorities"],["projects","Projects & milestones"],["goals","Goals & progress"],["knowledge","Knowledge Vault & graph"],["calendar","Upcoming calendar events"],["habits","Habits & consistency"],["wellbeing","Wellbeing logs (optional)"],["journal","Journal entries (optional)"]];
 return `${v13Header("SYSTEM / OPENAI CONNECTION","FORGE Intelligence.","Your personal AI assistant, connected through a managed secure backend. It can reason over only the local context you explicitly choose to share.")}
 <section class="v13-form-panel"><div class="v13-panel-head"><div><h3>Secure connection</h3><p>OpenAI API via a Cloudflare Worker. Your OpenAI API key never belongs in this browser.</p></div><span class="v13-chip">SERVER-SECRET MODEL KEY</span></div><div class="v13-form-grid"><label class="v13-span">Managed Worker URL<input id="forgeAIEndpoint" type="url" value="${esc(url)}" placeholder="https://your-forge-ai.your-account.workers.dev"><small>Paste the deployed Worker base URL. Do not add /api/chat; FORGE adds the route automatically.</small></label><label class="v13-span">FORGE access token<input id="forgeAIToken" type="password" autocomplete="off" placeholder="Paste the access token you created for the Worker"><small>Kept in session storage for this browser session only. It is not included in FORGE backups or exported data.</small></label></div><div class="v13-actions"><button type="button" class="primary" data-v14="ai" data-action="saveConnection">Save connection</button><button type="button" data-v14="ai" data-action="testConnection">Test connection</button><span id="forgeAIConnectionStatus" class="muted" role="status">${url?"Endpoint saved · session token required":"Not connected yet"}</span></div></section>
 <section class="v13-panel"><div class="v13-panel-head"><div><h3>Choose what FORGE may share</h3><p>Nothing is sent by default unless you explicitly select it here. Only the selected summaries are attached to your next message.</p></div><span class="v13-chip">YOUR CONTROL</span></div><div class="v14-context-grid">${contextOptions.map(([k,label])=>`<label class="v14-context-option"><input type="checkbox" data-ai-context="${k}" ${scopes.includes(k)?"checked":""}><span>${label}</span></label>`).join("")}</div><p class="muted">Health / wellbeing and journal information are off by default. You can deselect any category at any time.</p></section>
 <section class="v13-panel"><div class="v13-panel-head"><div><h3>Assistant</h3><p>Model: backend-selected OpenAI model · Responses API · stateless request storage disabled on the API call.</p></div><button type="button" data-v14="ai" data-action="clearChat">Clear conversation</button></div><div id="forgeAIChat" class="v14-ai-chat" aria-live="polite">${messages.length?messages.map(m=>`<article class="v14-ai-message ${m.role==="assistant"?"assistant":"user"}"><small>${m.role==="assistant"?"FORGE INTELLIGENCE":"YOU"}</small><div>${m.role==="assistant"?v13MarkdownToHtml(m.content):esc(m.content).replace(/\n/g,"<br>")}</div></article>`).join(""):"<div class=\"v13-empty\"><b>Ask your personal assistant</b><p>For example: “Review my active projects and suggest the next three actions” or “Explain which chapters need more attention.”</p></div>"}</div><div class="v14-ai-composer"><label class="v14-sr-label" for="forgeAIMessage">Your message</label><textarea id="forgeAIMessage" rows="3" maxlength="6000" placeholder="Ask FORGE Intelligence…"></textarea><div class="v14-ai-composer-footer"><small>Responses may be wrong. Verify important academic, financial, medical or safety information.</small><button type="button" class="primary" data-v14="ai" data-action="send">Send message ↗</button></div></div><div id="forgeAIStatus" class="muted" role="status"></div></section>
 <section class="v13-panel"><h3>Privacy, retention & cost</h3><p class="muted">Your selected context is transmitted to your Worker and then to the OpenAI API to answer. This build sets <code>store:false</code>, which disables Responses API application-state storage for the response. OpenAI may still retain limited abuse-monitoring logs under its standard controls; consult the current data controls and enable eligible organisational controls separately if needed. API use is billed separately from a ChatGPT subscription. Set usage limits and spend alerts in your OpenAI project.</p><p class="muted">FORGE never sends the whole database automatically, and the assistant cannot directly modify your records in this release. It can recommend changes for you to apply manually.</p><a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noopener noreferrer">OpenAI API data controls ↗</a> · <a href="https://developers.openai.com/api/docs/guides/production-best-practices" target="_blank" rel="noopener noreferrer">Production security guidance ↗</a></section>`;
}
function forgeAIEndpointPolicy(raw){
 const value=String(raw||"").trim();if(!value)throw new Error("Enter your deployed Worker URL.");
 let url;try{url=new URL(value);}catch(e){throw new Error("Enter a valid absolute Worker URL.");}
 if(url.username||url.password||url.search||url.hash)throw new Error("The Worker URL cannot contain credentials, a query or a fragment.");
 const local=(url.protocol==="http:"&&(url.hostname==="localhost"||url.hostname==="127.0.0.1"));
 const sameOrigin=url.origin===location.origin;
 const configured=(window.FORGE_CONFIG?.trustedAIOrigins||[]).includes(url.origin);
 if(!(local||sameOrigin||configured))throw new Error("This origin is not trusted. Add its exact HTTPS origin to config/forge-config.js and to connect-src in both index.html and the hosting CSP headers.");
 if(url.protocol!=="https:"&&!local&& !sameOrigin)throw new Error("Use HTTPS for remote Worker endpoints.");
 url.pathname=url.pathname.replace(/\/+$/g,"");
 return url;
}
function saveForgeAIConnection(){
 const endpoint=document.getElementById("forgeAIEndpoint")?.value.trim().replace(/\/+$/g,"");
 const token=document.getElementById("forgeAIToken")?.value.trim();
 let url;try{url=forgeAIEndpointPolicy(endpoint);}catch(e){alert(e.message);return false;}
 if(token)sessionStorage.setItem("forge_ai_access_token",token);
 state.settings.openAIProxyUrl=url.href.replace(/\/$/,"");save();
 const status=document.getElementById("forgeAIConnectionStatus");
 if(status)status.textContent="Trusted endpoint saved · token "+(sessionStorage.getItem("forge_ai_access_token")?"available for this session":"not entered");
 return true;
}
function getForgeAIToken(){return document.getElementById("forgeAIToken")?.value.trim()||sessionStorage.getItem("forge_ai_access_token")||"";}
async function forgeAIFetch(path,body){
 const raw=state.settings.openAIProxyUrl||document.getElementById("forgeAIEndpoint")?.value.trim();
 const endpoint=forgeAIEndpointPolicy(raw);
 const token=getForgeAIToken();if(!token)throw new Error("Enter the FORGE access token from your Worker deployment.");
 const route=String(path||"").replace(/^\/+/,"");
 if(!["api/health","api/chat"].includes(route))throw new Error("The requested Worker route is not permitted.");
 const target=new URL(route,endpoint.href.replace(/\/$/,"")+"/");
 if(target.origin!==endpoint.origin)throw new Error("The Worker request origin changed unexpectedly.");
 const response=await fetch(target.href,{method:"POST",mode:"cors",credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify(body||{})});
 const data=await response.json().catch(()=>({error:"The Worker returned an invalid response."}));
 if(!response.ok)throw new Error(data.error||`Connection failed (${response.status}).`);return data;
}

function buildForgeAIContext(){const scopes=state.settings.aiContextScopes||[],out={};if(scopes.includes("academic")){const all=ORDER.flatMap(k=>SUBJECTS[k].ch.map((name,i)=>({subject:SUBJECTS[k].n,chapter:name,record:chapter(k+i),id:k+i}))),weak=weakChapterRows().slice(0,15);out.academic={completion:totalStats(),subjects:ORDER.map(k=>({subject:SUBJECTS[k].n,...subjectStats(k)})),weakChapters:weak.map(x=>({subject:SUBJECTS[x.k].n,chapter:x.name,readiness:x.read.value,evidence:x.r.evidence,flags:x.r.flags})),chapterCount:all.length};}
 if(scopes.includes("tasks"))out.tasks=(state.tasks||[]).filter(x=>!x.done).slice(0,30).map(x=>({title:x.title,date:x.date,priority:x.priority,notes:x.notes}));
 if(scopes.includes("projects"))out.projects=(state.projects||[]).filter(x=>x.status!=="archived").slice(0,20).map(x=>({title:x.title,status:x.status,dueDate:x.dueDate,priority:x.priority,description:x.description,milestones:(x.milestones||[]).map(m=>({title:m.title,done:m.done}))}));
 if(scopes.includes("goals"))out.goals=(state.goals||[]).filter(x=>x.status!=="archived").slice(0,20).map(x=>({title:x.title,currentValue:x.currentValue,targetValue:x.targetValue,unit:x.unit,targetDate:x.targetDate,status:x.status}));
 if(scopes.includes("knowledge"))out.knowledge={vault:(state.vaultEntries||[]).slice(-12).map(x=>({title:x.title,type:x.type,tags:x.tags,content:String(x.content||richHtmlPlainText(x.contentHtml||"")).slice(0,700)})),graphNodes:(state.knowledgeNodes||[]).slice(0,40).map(x=>({title:x.title,kind:x.kind,description:x.description})),graphLinks:(state.knowledgeEdges||[]).slice(0,60).map(x=>({from:(state.knowledgeNodes||[]).find(n=>n.id===x.from)?.title,to:(state.knowledgeNodes||[]).find(n=>n.id===x.to)?.title,relation:x.label}))};
 if(scopes.includes("calendar"))out.upcomingEvents=(state.calendar?.events||[]).filter(x=>x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,20).map(x=>({date:x.date,title:x.title,type:x.type}));
 if(scopes.includes("habits"))out.habits=(state.habits||[]).filter(x=>x.status!=="archived").map(h=>({title:h.title,frequency:h.frequency,weeklyTarget:h.weeklyTarget,completionsLast7Days:(state.habitLogs||[]).filter(l=>l.habitId===h.id&&l.done&&l.date>=addDays(today(),-6)).length}));
 if(scopes.includes("wellbeing"))out.wellbeing=(state.healthLogs||[]).filter(x=>x.date>=addDays(today(),-7)).slice(-30).map(x=>({type:x.type,date:x.date,title:x.title,amount:x.amount,hours:x.hours,unit:x.unit,durationMinutes:x.durationMinutes}));
 if(scopes.includes("journal"))out.journal=(state.journalEntries||[]).slice(-5).map(x=>({date:x.date,title:x.title,mood:x.mood,content:String(x.content||richHtmlPlainText(x.contentHtml||"")).slice(0,500)}));
 let text=JSON.stringify(out);if(text.length>18000)text=text.slice(0,18000)+" [context trimmed to 18,000 characters]";return text==="{}"?"":text;}
async function testForgeAIConnection(){const status=document.getElementById("forgeAIConnectionStatus");if(status)status.textContent="Testing secure connection…";try{saveForgeAIConnection();const result=await forgeAIFetch("/api/health",{});if(status)status.textContent=`Connected · ${result.model||"OpenAI model configured"}`;}catch(e){if(status)status.textContent="Connection failed · "+e.message;}}
async function sendForgeAIMessage(){
 const input=document.getElementById("forgeAIMessage"),message=input?.value.trim();if(!message)return;
 if(message.length>6000){alert("Message is limited to 6,000 characters.");return;}
 if(!state.settings.openAIProxyUrl){alert("Configure and save your Worker URL first.");return;}
 if(!getForgeAIToken()){alert("Enter your FORGE access token first.");return;}
 state.aiMessages=Array.isArray(state.aiMessages)?state.aiMessages:[];
 state.aiMessages.push({role:"user",content:message,at:new Date().toISOString()});state.aiMessages=state.aiMessages.slice(-24);save();render();
 const initialStatus=document.getElementById("forgeAIStatus");if(initialStatus)initialStatus.textContent="FORGE is thinking…";
 try{
  const result=await forgeAIFetch("/api/chat",{messages:state.aiMessages.slice(-16).map(m=>({role:m.role,content:m.content})),context:buildForgeAIContext()});
  const answer=String(result.output_text||"").trim();if(!answer)throw new Error("The model returned no text. Try again with a shorter request.");
  state.aiMessages.push({role:"assistant",content:answer,at:new Date().toISOString()});state.aiMessages=state.aiMessages.slice(-24);save();render();
  const status=document.getElementById("forgeAIStatus");if(status)status.textContent=`Reply received · ${result.model||"OpenAI"}`;
  document.getElementById("forgeAIMessage")?.focus();
 }catch(error){
  const messageText=String(error?.message||"Unknown connection error");
  state.aiMessages.push({role:"assistant",content:"I couldn't complete that request: "+messageText,at:new Date().toISOString(),error:true});state.aiMessages=state.aiMessages.slice(-24);save();render();
  const status=document.getElementById("forgeAIStatus");if(status)status.textContent="Request failed · check connection settings or Worker logs.";
 }
}

function handleForgeAIAction(action){if(action==="saveConnection"){saveForgeAIConnection();return}if(action==="testConnection"){testForgeAIConnection();return}if(action==="send"){sendForgeAIMessage();return}if(action==="clearChat"){if(confirm("Clear the saved local FORGE AI conversation?")){state.aiMessages=[];save();render()}return}}
function handleKnowledgeGraphAction(action){const n=state.knowledgeNodes.find(x=>x.id===knowledgeGraphSelected);if(action==="fit"){fitKnowledgeGraph();return}if(action==="zoomIn"){knowledgeGraphView.scale=Math.min(2.2,knowledgeGraphView.scale*1.2);applyKnowledgeGraphView();return}if(action==="zoomOut"){knowledgeGraphView.scale=Math.max(.25,knowledgeGraphView.scale/1.2);applyKnowledgeGraphView();return}if(action==="connect"){knowledgeGraphConnectMode=!knowledgeGraphConnectMode;knowledgeGraphConnectStart=null;render();return}if(action==="edit"&&n){const title=prompt("Node title",n.title);if(title===null)return;if(!title.trim()){alert("A node title cannot be empty.");return}const desc=prompt("Node description",n.description||"");if(desc===null)return;n.title=title.trim().slice(0,140);n.description=desc.trim().slice(0,3000);save();render();return}if(action==="delete"&&n){if(!confirm(`Delete “${n.title}” and its graph connections?`))return;state.knowledgeNodes=state.knowledgeNodes.filter(x=>x.id!==n.id);state.knowledgeEdges=state.knowledgeEdges.filter(x=>x.from!==n.id&&x.to!==n.id);knowledgeGraphSelected=null;save();render();return}if(action==="resetLayout"){state.knowledgeNodes.forEach((x,i)=>{delete x.x;delete x.y});save();render();return}}
function applyKnowledgeGraphView(){const g=document.getElementById("kgViewport");if(g)g.setAttribute("transform",kgViewTransform());}
function fitKnowledgeGraph(){const svg=document.getElementById("knowledgeGraphCanvas");if(!svg||!state.knowledgeNodes.length)return;const map=kgNodePositions(),xs=[...map.values()].map(p=>p.x),ys=[...map.values()].map(p=>p.y),pad=105,minX=Math.min(...xs)-45,minY=Math.min(...ys)-45,maxX=Math.max(...xs)+245,maxY=Math.max(...ys)+135;const scale=Math.max(.2,Math.min(1.6,(1600-pad*2)/(maxX-minX),(1000-pad*2)/(maxY-minY)));knowledgeGraphView={scale,x:(1600-(minX+maxX)*scale)/2,y:(1000-(minY+maxY)*scale)/2};applyKnowledgeGraphView();}
function selectKnowledgeGraphNode(id){knowledgeGraphSelected=id;kgRefreshStatus();}
function kgPointerPoint(e){const svg=document.getElementById("knowledgeGraphCanvas");if(!svg)return {x:0,y:0};const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse());}
function kgNodeClick(id){if(!knowledgeGraphConnectMode){selectKnowledgeGraphNode(id);return}if(!knowledgeGraphConnectStart){knowledgeGraphConnectStart=id;knowledgeGraphSelected=id;kgRefreshStatus();const el=document.getElementById("kgGraphStatus");if(el)el.textContent="First node selected. Now choose the node to connect to.";return}if(knowledgeGraphConnectStart===id){const el=document.getElementById("kgGraphStatus");if(el)el.textContent="Choose a different node.";return}const from=knowledgeGraphConnectStart,to=id,label=document.getElementById("kgCanvasRelation")?.value||"related to";if(!state.knowledgeEdges.some(x=>x.from===from&&x.to===to&&x.label===label)){state.knowledgeEdges.push({id:cryptoId(),from,to,label,createdAt:new Date().toISOString()});save()}knowledgeGraphConnectMode=false;knowledgeGraphConnectStart=null;knowledgeGraphSelected=id;render();}
document.addEventListener("pointerdown",e=>{const svg=e.target.closest?.("#knowledgeGraphCanvas");if(!svg)return;const g=e.target.closest("[data-kg-node]");const pt=kgPointerPoint(e);if(g){knowledgeGraphDrag={type:"node",id:g.dataset.kgNode,startX:pt.x,startY:pt.y,moved:false,original:kgNodePositions().get(g.dataset.kgNode)};}else{knowledgeGraphDrag={type:"pan",startX:pt.x,startY:pt.y,baseX:knowledgeGraphView.x,baseY:knowledgeGraphView.y,moved:false};}svg.setPointerCapture?.(e.pointerId);});
document.addEventListener("pointermove",e=>{if(!knowledgeGraphDrag)return;const d=knowledgeGraphDrag,svg=document.getElementById("knowledgeGraphCanvas");if(!svg)return;if(d.type==="pan"){const pt=kgPointerPoint(e);knowledgeGraphView.x=d.baseX+(pt.x-d.startX);knowledgeGraphView.y=d.baseY+(pt.y-d.startY);applyKnowledgeGraphView();if(Math.abs(pt.x-d.startX)+Math.abs(pt.y-d.startY)>3)d.moved=true;}else{const pt=kgPointerPoint(e),n=state.knowledgeNodes.find(x=>x.id===d.id);if(!n)return;const dx=(pt.x-d.startX)/knowledgeGraphView.scale,dy=(pt.y-d.startY)/knowledgeGraphView.scale;if(Math.abs(dx)+Math.abs(dy)>3)d.moved=true;if(d.moved){n.x=d.original.x+dx;n.y=d.original.y+dy;const g=svg.querySelector(`[data-kg-node="${CSS.escape(d.id)}"]`);if(g)g.setAttribute("transform",`translate(${n.x} ${n.y})`);kgUpdateEdges();}}});
document.addEventListener("pointerup",e=>{if(!knowledgeGraphDrag)return;const d=knowledgeGraphDrag;knowledgeGraphDrag=null;if(d.type==="node"){if(d.moved){save();selectKnowledgeGraphNode(d.id)}else kgNodeClick(d.id)};});
document.addEventListener("dblclick",e=>{const g=e.target.closest?.("#knowledgeGraphCanvas [data-kg-node]");if(g){knowledgeGraphSelected=g.dataset.kgNode;handleKnowledgeGraphAction("edit");}});
document.addEventListener("wheel",e=>{if(!e.target.closest?.("#knowledgeGraphCanvas"))return;e.preventDefault();const svg=document.getElementById("knowledgeGraphCanvas"),p=kgPointerPoint(e),worldX=(p.x-knowledgeGraphView.x)/knowledgeGraphView.scale,worldY=(p.y-knowledgeGraphView.y)/knowledgeGraphView.scale;const next=Math.max(.25,Math.min(2.2,knowledgeGraphView.scale*(e.deltaY<0?1.12:.89)));knowledgeGraphView.scale=next;knowledgeGraphView.x=p.x-worldX*next;knowledgeGraphView.y=p.y-worldY*next;applyKnowledgeGraphView();},{passive:false});
async function runForgeScreenAudit(){
 const original=tab,results=[],routes=Object.keys(window.__FORGE_VIEW_REGISTRY||{});
 const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 const hasName=el=>{
  if(el.getAttribute("aria-label")?.trim()||el.title?.trim())return true;
  const labelledBy=el.getAttribute("aria-labelledby");
  if(labelledBy&&labelledBy.split(/\s+/).every(id=>document.getElementById(id)))return true;
  if(["INPUT","SELECT","TEXTAREA"].includes(el.tagName))return !!el.labels?.length;
  return !!(el.innerText?.trim()||el.textContent?.trim());
 };
 try{
  for(const route of routes){
   const row={route,errors:[],warnings:[],counts:{controls:0,images:0,headings:0}};
   try{
    tab=route;render();await waitFrame();
    const app=document.getElementById("app");
    if(!app||!app.children.length)row.errors.push("empty route render");
    if(app){
     const pendingStyles=app.querySelectorAll("[data-forge-style]").length;
     if(pendingStyles)row.errors.push(`${pendingStyles} dynamic style values were not applied by the CSP-safe stylesheet bridge`);
     const ids=[...document.querySelectorAll("[id]")].map(el=>el.id).filter(Boolean),dupes=[...new Set(ids.filter((id,i)=>ids.indexOf(id)!==i))];
     if(dupes.length)row.errors.push("duplicate IDs: "+dupes.join(", "));
     const controls=[...app.querySelectorAll("button,a[href],input,select,textarea,[role=button],[role=checkbox],[role=switch],[role=slider]")].filter(el=>!el.disabled&&!el.hidden);
     row.counts.controls=controls.length;
     const unlabeled=controls.filter(el=>!hasName(el));if(unlabeled.length)row.errors.push(`${unlabeled.length} controls have no accessible name`);
     const images=[...app.querySelectorAll("img")];row.counts.images=images.length;
     const missingAlt=images.filter(el=>!el.hasAttribute("alt"));if(missingAlt.length)row.errors.push(`${missingAlt.length} images missing alt text`);
     const headingEls=[...app.querySelectorAll("h1,h2,h3,h4,h5,h6")];row.counts.headings=headingEls.length;
     let previous=0,jumps=0;for(const h of headingEls){const level=Number(h.tagName.slice(1));if(previous&&level>previous+1)jumps++;previous=level;}
     if(jumps)row.warnings.push(`${jumps} heading-level skips`);
     const invalidAria=[...app.querySelectorAll("[aria-labelledby]")].filter(el=>el.getAttribute("aria-labelledby").split(/\s+/).some(id=>!document.getElementById(id)));
     if(invalidAria.length)row.errors.push(`${invalidAria.length} broken aria-labelledby references`);
     const badLinks=[...app.querySelectorAll('a[target="_blank"]')].filter(el=>!/(^|\s)noopener(\s|$)/.test(el.rel));
     if(badLinks.length)row.warnings.push(`${badLinks.length} new-tab links should set rel=noopener`);
    }
    const docOverflow=document.documentElement.scrollWidth>window.innerWidth+1||document.body.scrollWidth>window.innerWidth+1;
    if(docOverflow)row.errors.push(`document horizontal overflow (${document.documentElement.scrollWidth}px > ${window.innerWidth}px)`);
    row.ok=row.errors.length===0;
   }catch(error){row.errors.push(String(error?.message||error));row.ok=false;}
   results.push(row);
  }
 }finally{tab=original;render();await waitFrame();}
 const box=document.getElementById("forgeAuditResults");
 if(box){
  const pass=results.filter(row=>row.ok).length,fail=results.length-pass;
  box.innerHTML=`<p><b>${pass}/${results.length} routes passed the semantic audit at ${innerWidth}×${innerHeight}.</b> ${fail?"Failures require correction.":"No route-level failures were detected."} This audit does not replace axe-core or manual assistive-technology testing.</p>`+
   results.map(row=>`<div class="v14-audit-row"><b>${esc(row.route)}</b><span class="${row.ok?"test-pass":"test-fail"}">${row.ok?"PASS":"FAIL"}</span><small>${esc(row.errors.join(" · ")||"No blocking semantic issues")}${row.warnings.length?" · Warnings: "+esc(row.warnings.join("; ")):""} · ${row.counts.controls} controls · ${row.counts.images} images · ${row.counts.headings} headings</small></div>`).join("");
 }
 return results;
}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="forgeRunScreenAudit"){runForgeScreenAudit();return}if(b.id==="kgFit"){handleKnowledgeGraphAction("fit");return}if(b.id==="kgZoomIn"){handleKnowledgeGraphAction("zoomIn");return}if(b.id==="kgZoomOut"){handleKnowledgeGraphAction("zoomOut");return}if(b.id==="kgConnect"){handleKnowledgeGraphAction("connect");return}if(b.id==="kgEditSelected"){handleKnowledgeGraphAction("edit");return}if(b.id==="kgDeleteSelected"){handleKnowledgeGraphAction("delete");return}if(b.dataset.kgSelect){selectKnowledgeGraphNode(b.dataset.kgSelect);const n=state.knowledgeNodes.find(x=>x.id===b.dataset.kgSelect);if(n){const svg=document.getElementById("knowledgeGraphCanvas"),p=kgNodePositions().get(n.id);if(svg){knowledgeGraphView.x=800-(p.x+100)*knowledgeGraphView.scale;knowledgeGraphView.y=500-(p.y+42)*knowledgeGraphView.scale;applyKnowledgeGraphView()}}return}});
document.addEventListener("change",e=>{if(e.target.dataset.aiContext){const k=e.target.dataset.aiContext,scopes=new Set(state.settings.aiContextScopes||[]);e.target.checked?scopes.add(k):scopes.delete(k);state.settings.aiContextScopes=[...scopes];save();}});
document.addEventListener("keydown",e=>{if(e.target.id==="forgeAIMessage"&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendForgeAIMessage();}});
/* ================= End FORGE v14 additions ================= */

/* ================= End FORGE v13 Personal OS ================= */

async function init(){try{await load();if(plannerDate<"2026-11-19")plannerDate="2026-11-19";render();updateSaveBadge();if(!state.settings.setupCompleted)showSetupWizard()}catch(err){$("#app").innerHTML=`<div class="alert warning"><b>Data was not modified.</b><p>${esc(err.message)}</p><p>Export or recover a known-good backup before attempting a migration.</p></div>`;storageMode="Load blocked · data preserved";updateSaveBadge();}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&state)save();else if(document.visibilityState==="visible"&&state)maybeCreateDailyBackup()});
if(!window.__forgeDailyBackupTimer)window.__forgeDailyBackupTimer=setInterval(()=>{if(state)maybeCreateDailyBackup()},60000);
window.addEventListener("beforeunload",e=>{if(saveRevision>committedSaveRevision){e.preventDefault();e.returnValue=""}});
window.addEventListener("pagehide",()=>{if(state&&(!storageMode.includes("IndexedDB"))){try{const snap=JSON.stringify(state);if(new Blob([snap]).size<=3_500_000){localStorage.setItem(KEY,snap);localStorage.setItem(KEY+"_savedAt",String(Date.now()));localStorage.setItem(KEY+"_saveRevision",String(saveRevision))}}catch(e){}}});
init();
