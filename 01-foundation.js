"use strict";
// FORGE v14.4.0 · AST-bounded foundation module. Shared classic-script scope preserves existing interfaces.

"use strict";
const SUBJECTS={PHY:{n:'Physics',col:'#7a1f2b',ch:['Electric Charges and Fields','Electrostatic Potential and Capacitance','Current Electricity','Moving Charges and Magnetism','Magnetism and Matter','Electromagnetic Induction','Alternating Current','Electromagnetic Waves','Ray Optics and Optical Instruments','Wave Optics','Dual Nature of Radiation and Matter','Atoms','Nuclei','Semiconductor Electronics']},
CHE:{n:'Chemistry',col:'#b5651d',ch:['Solutions','Electrochemistry','Chemical Kinetics','d- and f-Block Elements','Coordination Compounds','Haloalkanes and Haloarenes','Alcohols, Phenols and Ethers','Aldehydes, Ketones and Carboxylic Acids','Amines','Biomolecules']},
BIO:{n:'Biology',col:'#4d6b3a',ch:['Sexual Reproduction in Flowering Plants','Human Reproduction','Reproductive Health','Principles of Inheritance and Variation','Molecular Basis of Inheritance','Evolution','Human Health and Disease','Microbes in Human Welfare','Biotechnology: Principles and Processes','Biotechnology and its Applications','Organisms and Populations','Ecosystem','Biodiversity and its Conservation']},
BIT:{n:'Biotechnology',col:'#8e3b6e',ch:['U5: Recombinant DNA Technology','U5: Protein Structure and Engineering','U5: Genomics, Proteomics and Bioinformatics','U6: Microbial Cell Culture and its Applications','U6: Plant Cell Culture and Applications','U6: Animal Cell Culture and Applications']},
ENG:{n:'English',col:'#c08a2b',ch:['Prose: The Last Lesson','Prose: Lost Spring','Prose: Deep Water','Prose: The Rattrap','Prose: Indigo','Prose: Poets and Pancakes','Prose: The Interview','Prose: Going Places','Poetry: My Mother at Sixty-Six','Poetry: Keeping Quiet','Poetry: A Thing of Beauty','Poetry: A Roadside Stand','Poetry: Aunt Jennifer’s Tigers','Vistas: The Third Level','Vistas: The Tiger King','Vistas: Journey to the End of the Earth','Vistas: The Enemy','Vistas: On the Face of It','Vistas: Memories of Childhood','Writing: Reading Comprehension','Writing: Notice','Writing: Invitations and Replies','Writing: Letters','Writing: Article','Writing: Report']}};
const ORDER=["PHY","CHE","BIO","BIT","ENG"];
const STATUS=["Not Started","Studying","Studied — Practice Pending","Fully Completed"];
const CHECKS=["Textbook theory completed","Definitions and concepts understood","Formulae, reactions, diagrams or derivations covered (where applicable)","Written questions and numericals practised","Self-test attempted without notes"];
const EXAMS={"2026-12-11":"ENG","2026-12-14":"PHY","2026-12-16":"CHE","2026-12-18":"BIT","2026-12-23":"BIO"};
const EXAM_LABEL={"ENG":"English Core","PHY":"Physics","CHE":"Chemistry","BIT":"Biotechnology","BIO":"Biology"};
const MILESTONE="2026-12-03", COVERAGE_END="2026-12-02";
const BOARD_EXAMS=[
 {date:"2027-02-16",key:"PHY",name:"Physics",code:"042"},
 {date:"2027-02-19",key:"BIT",name:"Biotechnology",code:"045"},
 {date:"2027-02-27",key:"CHE",name:"Chemistry",code:"043"},
 {date:"2027-03-05",key:"ENG",name:"English Core",code:"301"},
 {date:"2027-03-25",key:"BIO",name:"Biology",code:"044"}
];
const PREBOARD_REVISION_START="2026-12-11", PREBOARD_REVISION_END="2026-12-26";
// Bihar Government public/gazetted holiday markers for the 2026–27 planning window.
// Source: Bihar Gazette notification 19063, 15 Oct 2026. Optional/restricted holidays are excluded.
const BIHAR_HOLIDAYS={
 "2026-12-25":"Christmas · Gazetted",
 "2027-01-15":"Guru Gobind Singh Jayanti · Bihar Govt",
 "2027-01-24":"Shab-e-Barat · Bihar Govt",
 "2027-01-26":"Republic Day · Public holiday",
 "2027-02-11":"Basant Panchami · Bihar Govt",
 "2027-02-20":"Sant Ravidas Jayanti · Bihar Govt",
 "2027-03-06":"Mahashivratri · Bihar Govt",
 "2027-03-10":"Eid-ul-Fitr · Public holiday (moon sighting may shift)",
 "2027-03-22":"Bihar Day · Public holiday",
 "2027-03-23":"Holi · Public holiday",
 "2027-03-24":"Holi · Public holiday",
 "2027-03-26":"Good Friday · Public holiday",
 "2027-04-14":"Ambedkar Jayanti / Samrat Ashok Ashtami · Bihar Govt",
 "2027-04-15":"Ram Navami · Public holiday",
 "2027-04-19":"Mahavir Jayanti · Public holiday",
 "2027-04-23":"Veer Kunwar Singh Jayanti · Bihar Govt",
 "2027-05-01":"May Day · Public holiday",
 "2027-05-14":"Janaki Navami · Bihar Govt",
 "2027-05-17":"Eid-ul-Azha · Public holiday (moon sighting may shift)",
 "2027-05-20":"Buddha Purnima · Public holiday",
 "2027-06-16":"Muharram · Public holiday (moon sighting may shift)",
 "2027-06-18":"Kabir Jayanti · Bihar Govt",
 "2027-07-25":"Chehallum · Bihar Govt (moon sighting may shift)",
 "2027-08-15":"Independence Day / Hazrat Muhammad Sahib Birthday · Public holiday",
 "2027-08-25":"Shri Krishna Janmashtami · Public holiday",
 "2027-10-06":"Durga Puja Saptami · Bihar Govt",
 "2027-10-02":"Mahatma Gandhi Jayanti · Public holiday",
 "2027-10-07":"Durga Puja Ashtami · Public holiday",
 "2027-10-08":"Durga Puja Navami · Public holiday",
 "2027-10-09":"Durga Puja Dashami · Public holiday",
 "2027-10-29":"Diwali · Public holiday",
 "2027-10-31":"Chitragupt Puja / Bhai Dooj · Bihar Govt",
 "2027-11-04":"Chhath Puja · Public holiday",
 "2027-11-05":"Chhath Puja · Public holiday",
 "2027-12-25":"Christmas · Public holiday"
};
const PRACTICAL_WINDOW_START="2027-01-01";
const NEET_TASKS=[
 "Download the official NEET-UG 2027 information bulletin",
 "Verify eligibility, qualifying subjects and minimum marks from the bulletin",
 "Confirm the prescribed Physics, Chemistry and Biology syllabus",
 "Track the official application opening and closing dates",
 "Complete the application and verify uploaded documents",
 "Track the correction window and city-intimation notice",
 "Download the admit card when released",
 "Enter the official NEET-UG examination date",
 "Complete full-syllabus mock tests and review mistakes",
 "Track result, counselling and state-quota notices"
];

const CUET_TASKS=[
"Download the official CUET-UG 2027 information bulletin",
"Check BHU B.Sc. (Hons.) Agriculture eligibility",
"Confirm required domain subject combination from official sources",
"Check whether the General Aptitude Test is required",
"Enter official registration opening and closing dates",
"Complete and verify the application",
"Track the application correction window",
"Download the admit card",
"Enter the official CUET-UG examination dates",
"Map the applicable domain syllabi to NCERT",
"Track BHU counselling and admission notices"
];
/* PROJECT_IP_METADATA — isolated intellectual-property metadata.
   Populate only with details explicitly supplied by the owner or present in the original project.
   Client-side metadata is inspectable and is not a confidentiality mechanism. */
const PROJECT_IP_METADATA=Object.freeze({
 projectName:"FORGE · Personal Knowledge & Life OS",
 intellectualPropertyNotice:"NOT_PROVIDED",
 patentTitle:"NOT_PROVIDED",
 patentApplicationOrRegistrationNumber:"NOT_PROVIDED",
 inventorAttribution:"NOT_PROVIDED",
 ownershipAttribution:"NOT_PROVIDED",
 filingJurisdiction:"NOT_PROVIDED",
 filingDate:"NOT_PROVIDED",
 confidentialityClassification:"NOT_PROVIDED",
 additionalLegalNotices:"NOT_PROVIDED"
});
const DEFAULT_ROUTINE={schoolDays:[1,2,4],schoolStart:"07:00",schoolEnd:"15:00",tuitionDays:[0,1,2,3,4,5,6],tuitionStart:"16:30",tuitionEnd:"18:30",studyStart:"07:00",sleep:"23:00",studyEnd:"22:15",schoolLastDay:"2026-12-26",hoursPerDay:5,avgChapterHours:5,carryForwardDays:7,recoveryBufferHours:1,priorityWeights:{urgent:5,deadline:4,weakness:3,importance:2,overdue:3},theme:"maroon-glass",sidebarCollapsed:false,dashboardWidgets:["progress","nextExam","today","studyHours","quickTasks"],setupCompleted:false};
const LEGACY_KEY="cc12", KEY="academicCommandCenter2026", BACKUP_KEY="academicCommandCenterBackup", DB_NAME="AcademicCommandCenterDB", DB_STORE="records";
const USER_BACKUP_SEED={"ch":{"PHY0":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY1":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY2":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY3":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY4":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY5":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY6":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY7":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY8":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY9":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY10":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY11":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY12":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"PHY13":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE0":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE1":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE2":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE3":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE4":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE5":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE6":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE7":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE8":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"CHE9":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO0":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO1":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO2":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO3":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO4":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO5":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO6":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO7":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO8":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO9":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO10":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO11":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIO12":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIT0":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIT1":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIT2":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIT3":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIT4":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"BIT5":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG0":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG1":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG2":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG3":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG4":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG5":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG6":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG7":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG8":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG9":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG10":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG11":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG12":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG13":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG14":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG15":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG16":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG17":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG18":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG19":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG20":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG21":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG22":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG23":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0},"ENG24":{"st":0,"c":[0,0,0,0,0],"conf":0,"pyq":0}},"days":{"2026-11-18":{"focus":"Free / rest day","subj":"","b":[{"s":"07:00","e":"08:00","t":"Wake, wash, breakfast","st":false,"x":0},{"s":"08:00","e":"11:00","t":"Study block 1: Free / rest day","st":true,"x":0},{"s":"11:00","e":"11:30","t":"Break","st":false,"x":0},{"s":"11:30","e":"13:30","t":"Study block 2: practice questions","st":true,"x":0},{"s":"13:30","e":"14:30","t":"Lunch + rest","st":false,"x":0},{"s":"14:30","e":"16:00","t":"Study block 3: PYQs / diagrams","st":true,"x":0},{"s":"16:30","e":"18:30","t":"Tuition (fixed)","st":false,"x":0},{"s":"18:30","e":"19:30","t":"Dinner + break","st":false,"x":0},{"s":"19:30","e":"21:30","t":"Study block 4: recall + self-test","st":true,"x":0},{"s":"22:30","e":"23:00","t":"Wind down, sleep by 11 PM","st":false,"x":0}]}},"tests":[],"cuet":{"mocks":[]}};
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateISO=d=>{const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`};
const today=()=>dateISO(new Date());
const parseDate=s=>new Date(`${s}T12:00:00`);
const addDays=(s,n)=>{const d=parseDate(s);d.setDate(d.getDate()+n);return dateISO(d)};
const daysLeft=s=>Math.ceil((parseDate(s)-parseDate(today()))/86400000);
const fmt=s=>s?parseDate(s).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}):"—";
const hours=b=>{const [sh,sm]=b.start.split(":").map(Number),[eh,em]=b.end.split(":").map(Number);return Math.max(0,(eh*60+em)-(sh*60+sm))/60};
const subjectColor=k=>SUBJECTS[k].col;
const CURRENT_DATA_VERSION=12;
const FORGE_APP_VERSION="14.4.0";
const WEEKDAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function defaultSubjectSchedule(){return {0:"",1:"PHY",2:"CHE",3:"BIO",4:"PHY",5:"BIT",6:"ENG"};}
const freshState=()=>({version:CURRENT_DATA_VERSION,chapters:{},days:{},tests:[],questionLog:[],tasks:[],cuet:{items:{},mocks:[],examDate:""},admission:{priority:"CUET"},calendar:{events:[],subjectOverrides:{},moods:{}},settings:{...DEFAULT_ROUTINE,subjectSchedule:defaultSubjectSchedule(),boardDate:"2027-02-16",avgChapterHours:5},exams:{preboards:EXAMS,boards:BOARD_EXAMS},mistakes:[],revisionLog:[],readinessHistory:[],migrationHistory:[],studyCollections:[],questionBank:[],revisionMilestones:[],personalAreas:[],personalTopics:[],knowledgeNodes:[],knowledgeEdges:[],vaultEntries:[],projects:[],goals:[],habits:[],habitLogs:[],journalEntries:[],focusSessions:[],healthLogs:[],automationRules:[],aiMessages:[],activeFocus:null,backupAt:null});
let state,tab="home",subject="PHY",plannerDate=today(),chapterFilter="all",sortMode="default",calendarMonth=today().slice(0,7);
function defaultChapter(){return {status:0,checks:[false,false,false,false,false],confidence:0,level:0,pyq:0,score:"",started:"",completed:"",revision:"",notes:"",hours:5,difficulty:3,importance:3,boardWeightage:"",prerequisites:[]}}
function chapter(id){if(!state.chapters[id])state.chapters[id]=defaultChapter();let x=state.chapters[id];x.checks=Array.isArray(x.checks)?x.checks:[false,false,false,false,false];while(x.checks.length<5)x.checks.push(false);return x}
function totalStats(){let n=0,done=0,progress=0,not=0;for(const k of ORDER)for(let i=0;i<SUBJECTS[k].ch.length;i++){n++;const s=chapter(k+i).status;if(s===3)done++;else if(s===0)not++;else progress++}return {n,done,progress,not,pct:Math.round(done/n*100)}}
function subjectStats(k){let n=SUBJECTS[k].ch.length,done=0,progress=0,not=0;for(let i=0;i<n;i++){let s=chapter(k+i).status;if(s===3)done++;else if(s===0)not++;else progress++}return {n,done,progress,not,pct:Math.round(done/n*100)}}
function preboardExams(){return state?.exams?.preboards||EXAMS}
function examFor(d){return preboardExams()[d]||null}
function boardExamFor(d){return (state?.exams?.boards||BOARD_EXAMS).find(x=>x.date===d)||null}
function customExamFor(d){return (state?.calendar?.events||[]).find(x=>x.date===d&&["exam","practical"].includes(x.type))||null}
function isHolidayDate(d){return !!BIHAR_HOLIDAYS[d]||(state?.calendar?.events||[]).some(x=>x.date===d&&x.type==="holiday")}
function phase(d){if(d<=COVERAGE_END)return "Phase 1 · Intensive coverage";if(d<"2026-12-11")return "Phase 2 · Consolidation";if(d<="2026-12-26")return "Phase 3 · Pre-board revision only";return "Board preparation"}
function defaultFocus(k){return ({PHY:"Concept revision, derivations and numerical practice.",CHE:"NCERT theory, reactions and PYQ practice.",BIO:"NCERT reading, diagrams and written answers.",BIT:"Prescribed unit theory, processes and applications.",ENG:"Literature recall, reading comprehension and writing formats."})[k]||"Recovery, rest and catch-up."}
function makeBlock(start,end,title,type="study",required=true){return {id:cryptoId(),start,end,title,type,required,done:false}}
function cryptoId(){return "b"+Math.random().toString(36).slice(2,10)}
function makeDefaultDayLegacy(d){
 const ex=examFor(d),board=boardExamFor(d),customExam=customExamFor(d),dow=parseDate(d).getDay(),holiday=isHolidayDate(d),override=state.calendar?.subjectOverrides?.[d],k=ex||board?.key||(holiday?"":override||plannedSubject(d)),b=[];
 const school=d<=(state.settings.schoolLastDay||"2026-12-26")&&state.settings.schoolDays.includes(new Date(d+"T12:00:00").getDay());
 const tuition=state.settings.tuitionDays.includes(new Date(d+"T12:00:00").getDay());
 if(board){
  b.push(makeBlock("07:00","08:30","Wake-up, breakfast and final calm review","break",false));
  b.push(makeBlock("10:30","13:30",`CBSE BOARD EXAM · ${esc(board.name)}`,"exam",false));
  b.push(makeBlock("13:30","15:30","Lunch and recovery","break",false));
  b.push(makeBlock("17:00","18:00","Light review / prepare next paper","revision",true));
  b.push(makeBlock(state.settings.studyEnd,state.settings.sleep,"Wind down and sleep","sleep",false));
  return {subject:board.key,focus:`Board examination day · ${esc(board.name)}`,blocks:b};
 }
 if(customExam&&!ex&&!board){
  b.push(makeBlock("07:30","08:30","Breakfast and examination preparation","break",false));
  b.push(makeBlock("09:00","12:00",`${customExam.type==="practical"?"PRACTICAL EXAMINATION":"EXAMINATION"} · ${customExam.title}`,"exam",false));
  b.push(makeBlock("12:00","15:00","Lunch and recovery after examination","break",false));
  b.push(makeBlock("17:00","18:00","Light recovery / prepare next task","recovery",false));
  return {subject:"",focus:`Examination day · ${customExam.title}`,blocks:b};
 }
 if(!ex&&!board&&holiday&&dow!==0){
  b.push(makeBlock("08:00","09:00","Slow morning · breakfast and reset","break",false));
  b.push(makeBlock("10:00","11:30","Optional light revision · no assigned subject","revision",false));
  b.push(makeBlock("11:30","18:00","Holiday · personal time, family and recovery","personal",false));
  b.push(makeBlock("19:00","19:30","Plan the next study day","personal",false));
  return {subject:"",focus:"Government holiday · no regular subject allocation",blocks:b};
 }
 if(d>="2026-12-11"&&d<="2026-12-26"){
  if(ex)b.push(makeBlock("08:45","12:00",`PRE-BOARD EXAM · ${EXAM_LABEL[ex]}`,"exam",false));
  b.push(makeBlock(ex?"12:00":"08:00",ex?"14:00":"09:00",ex?"Lunch and recovery":"Morning routine and breakfast","break",false));
  if(ex)b.push(makeBlock("15:00","16:00",`${EXAM_LABEL[ex]} · recovery / review of paper`,"revision",true));
  else if(dow===0)b.push(makeBlock("09:00","12:00",`${k&&ORDER.includes(k)?SUBJECTS[k].n+" · ":""}Sunday · full-length mock test / timed paper`,"test",true));
  const upcoming=Object.keys(preboardExams()).filter(x=>x>d).sort()[0],revSub=dow===0?(k&&ORDER.includes(k)?k:null):(upcoming?preboardExams()[upcoming]:(ex||"BIO"));
  b.push(makeBlock("16:30","18:00",revSub?`${dow===0?SUBJECTS[revSub].n:EXAM_LABEL[revSub]} · focused revision`:"Sunday · mock paper analysis and error log","revision",true));
  b.push(makeBlock("18:00","19:00","Break and dinner","break",false));
  b.push(makeBlock("19:00","20:30",revSub?`${dow===0?SUBJECTS[revSub].n:EXAM_LABEL[revSub]} · PYQs, diagrams and recall`:"Sunday · light recall, pending tasks and weekly reset","revision",true));
  b.push(makeBlock(state.settings.studyEnd,state.settings.sleep,"Wind down and sleep","sleep",false));
  return {subject:revSub||"",focus:dow===0?(revSub?`${SUBJECTS[revSub].n} · mock test, paper analysis and recovery`:"Sunday · no assigned subject · mock test, analysis and recovery"):"Pre-board revision only · no new chapter coverage",blocks:b};
 }
 if(d>"2026-12-26"&&!board){
  b.push(makeBlock("07:00","08:00","Wake-up, morning routine and breakfast","break",false));
  b.push(makeBlock("08:00","11:00",new Date(d+"T12:00:00").getDay()===0?`${k&&ORDER.includes(k)?SUBJECTS[k].n+" · ":""}Sunday mock test · timed board paper`:k&&ORDER.includes(k)?`${SUBJECTS[k].n} · board exam preparation`:"Board exam preparation · focused revision",new Date(d+"T12:00:00").getDay()===0?"test":"study",true));
  b.push(makeBlock("11:00","11:30","Break","break",false));
  b.push(makeBlock("11:30","13:30",dow===0?"Sunday · mock paper review and error analysis":k&&ORDER.includes(k)?`${SUBJECTS[k].n} · timed paper practice`:"Board exam preparation · timed paper practice",dow===0?"revision":"practice",true));
  b.push(makeBlock("13:30","14:30","Lunch and rest","break",false));
  b.push(makeBlock("14:30","16:00","Board exam preparation · weak areas and error correction","revision",true));
  if(tuition)b.push(makeBlock(state.settings.tuitionStart,state.settings.tuitionEnd,"Tuition (routine)","tuition",false));
  b.push(makeBlock("18:30","19:30","Dinner and break","break",false));
  b.push(makeBlock("19:30","21:30","Board exam preparation · recall and mock analysis","study",true));
  b.push(makeBlock(state.settings.studyEnd,state.settings.sleep,"Wind down and sleep routine","sleep",false));
  return {subject:k&&ORDER.includes(k)?k:"",focus:k&&ORDER.includes(k)?`${SUBJECTS[k].n} · board exam preparation`:"Board exam preparation · no regular school after pre-boards",blocks:b};
 }
 if(ex){
  b.push(makeBlock("08:45","12:00",`PRE-BOARD EXAM · ${EXAM_LABEL[ex]}`,"exam",false));
  b.push(makeBlock("12:00","14:00","Lunch and recovery","break",false));
  const next=nextExamSubject(d);if(next)b.push(makeBlock("15:00","16:00",`${EXAM_LABEL[next]} · light orientation only`,"revision",true));
  if(tuition)b.push(makeBlock(state.settings.tuitionStart,state.settings.tuitionEnd,"Tuition (routine)","tuition",false));
  b.push(makeBlock("19:00","20:00","Light recall / prepare materials","revision",true));
 }else{
  const template=null;
  if(Array.isArray(template)&&template.length){
   for(const item of template){let title=item.title;if(item.type==="study"||item.type==="revision")title=`${SUBJECTS[k]?.n||"Study"} · ${title.replace(/^Study block \d+\s*·?\s*/i,"")}`;b.push(makeBlock(item.start,item.end,title,item.type||"personal",!!item.required));}
  }else{
   if(school){b.push(makeBlock(state.settings.schoolStart,state.settings.schoolEnd,"School","school",false));b.push(makeBlock(state.settings.schoolEnd,"16:15","Travel, meal and rest","break",false));}
   else{b.push(makeBlock("07:00","08:00","Wake-up, morning routine and breakfast","break",false));b.push(makeBlock("08:00","11:00",dow===0?(k?`${SUBJECTS[k].n} · focused learning`:"Sunday mock test · timed paper") :`${SUBJECTS[k]?.n||"Study"} · focused learning`,dow===0&&!k?"test":"study",true));b.push(makeBlock("11:00","11:30","Break","break",false));b.push(makeBlock("11:30","13:30",dow===0?(k?`${SUBJECTS[k].n} · practice questions`:"Sunday · mock paper review and error analysis"):`${SUBJECTS[k]?.n||"Study"} · practice questions`,dow===0&&!k?"revision":"study",true));b.push(makeBlock("13:30","14:30","Lunch and rest","break",false));b.push(makeBlock("14:30","16:00",dow===0?(k?`${SUBJECTS[k].n} · PYQs / diagrams`:"Sunday · weak-area review / catch-up"):`${SUBJECTS[k]?.n||"Study"} · PYQs / diagrams`,dow===0&&!k?"revision":"study",true));}
   if(tuition)b.push(makeBlock(state.settings.tuitionStart,state.settings.tuitionEnd,"Tuition","tuition",false));
   b.push(makeBlock("18:30","19:30","Dinner and break","break",false));
   b.push(makeBlock("19:30","21:30",dow===0?(k?`${SUBJECTS[k].n} · recall and self-test`:"Sunday · weekly reset, light recall and next-week planning"):`${SUBJECTS[k]?.n||"Study"} · recall and self-test`,dow===0&&!k?"recovery":"study",true));
   b.push(makeBlock(state.settings.studyEnd,state.settings.sleep,"Wind down and sleep routine","sleep",false));
  }
 }
 return {subject:k||"",focus:defaultFocus(k),blocks:b};
}
function makeDefaultDay(d){
 const base=makeDefaultDayLegacy(d);
 // Mark only untouched required academic blocks from a freshly generated day as scheduler-owned.
 // This lets mock insertion and later regeneration replace them without touching fixed or user-edited blocks.
 for(const b of base.blocks||[]){
  if(!b.manuallyEdited)b.originTemplate="default-day";
  if(b.required&&["study","revision","practice","test"].includes(b.type)&&!b.manuallyEdited)b.generatedByScheduler=true;
 }
 return scheduleGeneratedDay(d,base);
}

function plannedSubject(d){
 const dow=parseDate(d).getDay();if(isHolidayDate(d)&&!examFor(d)&&!boardExamFor(d))return "";if(customExamFor(d)&&!examFor(d)&&!boardExamFor(d))return "";
 if(d>="2026-12-11"&&d<="2026-12-26"){const upcoming=Object.keys(preboardExams()).filter(x=>x>=d).sort()[0];return upcoming?preboardExams()[upcoming]:"BIO";}
 const dayIndex=parseDate(d).getDay();return state?.settings?.subjectSchedule?.[String(dayIndex)]||defaultSubjectSchedule()[dayIndex];
}
function nextExamSubject(d){const future=Object.keys(preboardExams()).filter(x=>x>d).sort();return future.length?preboardExams()[future[0]]:null}
function day(d){
 if(!state.days[d])state.days[d]=makeDefaultDay(d);
 const v=state.days[d];
 if(!v.phase)v.phase=phase(d);
 if(!v.taskPurpose)v.taskPurpose=d>"2026-12-26"?"board-preparation":d>="2026-12-11"?"preboard-revision":"syllabus-coverage";
 // Existing daily notes, subject overrides and Sunday entries are user data; never rewrite them on read.
 return v;
}
let saveTimer=null, storageMode="checking", saveQueue=Promise.resolve(), lastSavedAt=null, pendingSnapshot=null;
function isISODate(v){if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=parseDate(v);return !Number.isNaN(d.getTime())&&dateISO(d)===v}
function isClock(v){return typeof v==="string"&&v.length===5&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v)}
// Accept common human-entered clock formats during recovery, but persist only strict 24-hour HH:MM.
function normalizeClockValue(value){
 if(typeof value==="number"&&Number.isInteger(value)&&value>=0&&value<1440)return `${String(Math.floor(value/60)).padStart(2,"0")}:${String(value%60).padStart(2,"0")}`;
 if(typeof value!=="string")return null;
 const v=value.trim();if(isClock(v))return v;
 let m=v.match(/^(\d{1,2})(?::|\.)(\d{2})(?::00)?\s*(AM|PM)?$/i),h,min,ampm;
 if(m){h=Number(m[1]);min=Number(m[2]);ampm=(m[3]||"").toUpperCase()}
 else{m=v.match(/^(\d{1,2})\s*(AM|PM)$/i);if(!m)return null;h=Number(m[1]);min=0;ampm=m[2].toUpperCase()}
 if(min>59||h> (ampm?12:23)||h<0)return null;
 if(ampm){if(h<1||h>12)return null;h=(h%12)+(ampm==="PM"?12:0)}
 if(h>23)return null;
 return `${String(h).padStart(2,"0")}:${String(min).padStart(2,"0")}`;
}
function clockMinutes(v){return Number(v.slice(0,2))*60+Number(v.slice(3,5))}
function minutesClock(n){return `${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`}
function repairPlannerTimeBlocks(input){
 const raw=JSON.parse(JSON.stringify(input)),repairs=[];
 if(!raw.days||typeof raw.days!=="object"||Array.isArray(raw.days))return {state:raw,repairs};
 for(const [date,dayData] of Object.entries(raw.days)){
  if(!dayData||typeof dayData!=="object")continue;
  const legacy=Array.isArray(dayData.b)&&!Array.isArray(dayData.blocks),blocks=legacy?dayData.b:(Array.isArray(dayData.blocks)?dayData.blocks:null);
  if(!blocks)continue;
  const seenExact=new Map(),occupied=[];
  const typeOf=b=>String(b.type||(/tuition/i.test(b.title??b.t??"")?"tuition":/school/i.test(b.title??b.t??"")?"school":"")).toLowerCase();
  const titleOf=b=>typeOf(b)==="tuition"?"tuition":String(b.title??b.t??"Untitled block").trim().replace(/\s+/g," ").toLowerCase();
  const timeOf=b=>[normalizeClockValue(b.start??b.s),normalizeClockValue(b.end??b.e)];
  const accepted=[];
  for(let index=0;index<blocks.length;index++){
   let b=blocks[index];
   if(!b||typeof b!=="object"||Array.isArray(b)){b={title:`Recovered planner block ${index+1}`,type:"study",required:true,done:false};}
   const startKey=legacy?"s":"start",endKey=legacy?"e":"end";
   const oldStart=b[startKey]??b.start??b.s,oldEnd=b[endKey]??b.end??b.e;
   let [start,end]=timeOf(b);
   let pair=null;
   if(start&&end&&clockMinutes(end)>clockMinutes(start))pair=[start,end];
   else if(start&&!end&&clockMinutes(start)+30<1440)pair=[start,minutesClock(clockMinutes(start)+30)];
   else if(end&&!start&&clockMinutes(end)>=30)pair=[minutesClock(clockMinutes(end)-30),end];
   else{
    for(const duration of [30,15]){
     for(let a=420;a+duration<=1410;a+=15){
      const z=a+duration;if(!occupied.some(([x,y])=>a<y&&z>x)){pair=[minutesClock(a),minutesClock(z)];break;}
     }
     if(pair)break;
    }
   }
   if(!pair)throw new Error(`Could not safely recover planner block ${index+1} on ${date}; original data was preserved.`);
   start=pair[0];end=pair[1];
   const key=`${typeOf(b)}|${titleOf(b)}|${start}|${end}`;
   const duplicateIndex=seenExact.get(key);
   if(duplicateIndex!==undefined){
    const prior=accepted[duplicateIndex];
    // Exact duplicates of routine commitments (especially Tuition) are safe to collapse.
    // Prefer the record containing user edits/completion; retain all other fields.
    const currentWins=!!(b.manuallyEdited||b.done)&&!(prior.manuallyEdited||prior.done);
    if(currentWins)accepted[duplicateIndex]=b;
    repairs.push({date,index,title:String(b.title??b.t??`Block ${index+1}`),action:"removed exact duplicate block",keptBlockId:(currentWins?b:prior).id||null});
    continue;
   }
   const a=clockMinutes(start),z=clockMinutes(end);
   const conflict=occupied.find(([x,y])=>a<y&&z>x);
   if(conflict){
    // Do not silently move or delete distinct overlapping commitments. Leave them intact
    // so validation blocks the load and the user can resolve the genuine conflict.
    accepted.push(b);seenExact.set(key,accepted.length-1);continue;
   }
   if(oldStart!==start||oldEnd!==end){
    b[startKey]=start;b[endKey]=end;
    if("start" in b)b.start=start;if("end" in b)b.end=end;if("s" in b)b.s=start;if("e" in b)b.e=end;
    repairs.push({date,index,title:String(b.title??b.t??`Block ${index+1}`),from:`${oldStart??"missing"}–${oldEnd??"missing"}`,to:`${start}–${end}`,action:"normalized invalid time"});
   }
   if(!b.id)b.id=cryptoId();
   occupied.push([a,z]);accepted.push(b);seenExact.set(key,accepted.length-1);
  }
  if(legacy)dayData.b=accepted;else dayData.blocks=accepted;
 }
 return {state:raw,repairs};
}
function prepareLegacyState(input){
 if(input&&Number.isFinite(Number(input.version))&&Number(input.version)>CURRENT_DATA_VERSION)throw new Error(`This backup uses data schema v${Number(input.version)}, but this release supports up to v${CURRENT_DATA_VERSION}. It has not been modified. Open it with a newer FORGE release.`);
 const raw=JSON.parse(JSON.stringify(input||{}));
 if(raw.days&&typeof raw.days==="object"&&!Array.isArray(raw.days)){
  for(const [date,v] of Object.entries(raw.days)){
   if(!v||typeof v!=="object"||Array.isArray(v))continue;
   const keys=["subject","subj"].filter(k=>Object.prototype.hasOwnProperty.call(v,k));if(!keys.length)keys.push("subject");
   const placeholder=keys.some(k=>v[k]==="EXAM");
   const invalidBoardSubject=date>"2026-12-26"&&keys.some(k=>v[k]&& !ORDER.includes(v[k]));
   if(placeholder||invalidBoardSubject){
    for(const key of keys)if(v[key]==="EXAM"||invalidBoardSubject&&!ORDER.includes(v[key]))v[key]="";
    v.phase=date>"2026-12-26"?"Board preparation":phase(date);
    v.taskPurpose=date>"2026-12-26"?"board-preparation":date>="2026-12-11"?"preboard-revision":"syllabus-coverage";
    if(!v.focus||/\bEXAM\b/i.test(v.focus))v.focus="Board exam preparation · no regular subject assignment";
   }
  }
 }
 return raw;
}
function validateStateData(raw){
 const errors=[];
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return ["Backup must be a JSON object."];
 if(Number.isFinite(Number(raw.version))&&Number(raw.version)>CURRENT_DATA_VERSION)errors.push(`Unsupported future data schema v${raw.version}; this release supports up to v${CURRENT_DATA_VERSION}.`);
 const legacy=!!raw.ch&&!raw.chapters;
 if(!legacy&&(!raw.chapters||typeof raw.chapters!=="object"||Array.isArray(raw.chapters)))errors.push("Chapter records are missing or malformed.");
 const chapters=legacy?raw.ch:raw.chapters;
 if(chapters&&typeof chapters==="object")for(const [id,x] of Object.entries(chapters)){
  if(!/^(PHY|CHE|BIO|BIT|ENG)\d+$/.test(id))errors.push(`Unknown chapter identifier: ${id}`);
  else{const key=id.slice(0,3),index=Number(id.slice(3));if(index<0||index>=SUBJECTS[key].ch.length)errors.push(`Chapter identifier is outside the catalogue: ${id}`)}
  if(!x||typeof x!=="object"||Array.isArray(x)){errors.push(`Chapter ${id} is malformed.`);continue}
  const st=legacy?Number(x.st??0):Number(x.status??0);
  if(!Number.isInteger(st)||st<0||st>3)errors.push(`Chapter ${id} has an invalid status.`);
  const checks=legacy?x.c:x.checks;
  if(checks!==undefined&&(!Array.isArray(checks)||checks.length>20||checks.some(v=>typeof v!=="boolean"&&v!==0&&v!==1)))errors.push(`Chapter ${id} has an invalid checklist.`);
  const score=legacy?x.score:x.score;
  if(score!==undefined&&score!==""&&(!Number.isFinite(Number(score))||Number(score)<0||Number(score)>100))errors.push(`Chapter ${id} has an invalid score.`);
  const level=legacy?x.level:x.level;
  if(level!==undefined&&(!Number.isInteger(Number(level))||Number(level)<0||Number(level)>5))errors.push(`Chapter ${id} has an invalid level.`);
  if(!legacy&&x.importance!==undefined&&(!Number.isInteger(Number(x.importance))||Number(x.importance)<1||Number(x.importance)>5))errors.push(`Chapter ${id} importance must be 1–5.`);
  if(!legacy&&x.boardWeightage!==undefined&&x.boardWeightage!==""&&(!Number.isFinite(Number(x.boardWeightage))||Number(x.boardWeightage)<0||Number(x.boardWeightage)>100))errors.push(`Chapter ${id} board weightage must be 0–100%.`);
  if(!legacy&&x.prerequisites!==undefined&&(!Array.isArray(x.prerequisites)||x.prerequisites.some(dep=>typeof dep!=="string"||! /^(PHY|CHE|BIO|BIT|ENG)\d+$/.test(dep)||dep===id||!SUBJECTS[dep.slice(0,3)]||Number(dep.slice(3))>=SUBJECTS[dep.slice(0,3)].ch.length)))errors.push(`Chapter ${id} has invalid prerequisite references.`);
 }
 if(!legacy&&chapters&&typeof chapters==="object"){
  const visiting=new Set(),visited=new Set();function hasCycle(id){if(visiting.has(id))return true;if(visited.has(id))return false;visiting.add(id);for(const dep of chapters[id]?.prerequisites||[])if(chapters[dep]&&hasCycle(dep))return true;visiting.delete(id);visited.add(id);return false;}
  for(const id of Object.keys(chapters))if(hasCycle(id)){errors.push("Chapter prerequisite mapping contains a dependency cycle.");break;}
 }
 const days=raw.days||{};
 if(typeof days!=="object"||Array.isArray(days))errors.push("Planner days are malformed.");
 else for(const [date,v] of Object.entries(days)){
  if(!isISODate(date))errors.push(`Invalid planner date: ${date}`);
  if(!v||typeof v!=="object"||!Array.isArray(v.b||v.blocks||[])){errors.push(`Planner day ${date} is malformed.`);continue}
  const seenBlockIds=new Set(),validBlocks=[];
  for(const b of (v.b||v.blocks||[])){
   if(!b||typeof b!=="object"||Array.isArray(b)){errors.push(`Planner day ${date} contains a malformed time block.`);continue}
   const start=b.start??b.s,end=b.end??b.e;
   if(!isClock(start)||!isClock(end)||end<=start)errors.push(`Planner day ${date} contains an invalid time block.`);
   if(b.id&&seenBlockIds.has(b.id))errors.push(`Planner day ${date} contains duplicate block IDs.`);
   if(b.id)seenBlockIds.add(b.id);
   const type=b.type;if(type!==undefined&&!["study","revision","school","tuition","break","exam","sleep","practice","test","personal","recovery"].includes(type))errors.push(`Planner day ${date} contains an unsupported block type.`);
   if(isClock(start)&&isClock(end)&&end>start)validBlocks.push({start,end,title:b.title||b.t||"Untitled block"});
  }
  validBlocks.sort((a,b)=>a.start.localeCompare(b.start));
  let furthest=null;for(const current of validBlocks){if(furthest&&current.start<furthest.end)errors.push(`Planner day ${date} contains overlapping blocks: ${furthest.title} / ${current.title}.`);if(!furthest||current.end>furthest.end)furthest=current;}
  const daySubject=v.subject!==undefined?v.subject:v.subj;if(daySubject!==undefined&&daySubject!==""&&!ORDER.includes(daySubject))errors.push(`Planner day ${date} references an unknown subject.`);
 }
 if(raw.tests!==undefined&&!Array.isArray(raw.tests))errors.push("Test records must be an array.");
 if(raw.tasks!==undefined&&(!Array.isArray(raw.tasks)||raw.tasks.some(t=>!t||typeof t!=="object"||!String(t.title||"").trim()||t.title.length>160||(t.date&&!isISODate(t.date)))))errors.push("Quick tasks are malformed.");
 if(raw.mistakes!==undefined&&!Array.isArray(raw.mistakes))errors.push("Mistake records must be an array.");
 if(raw.calendar!==undefined){
  const c=raw.calendar;
  if(!c||typeof c!=="object"||Array.isArray(c))errors.push("Calendar data is malformed.");
  else{
   if(c.events!==undefined&&(!Array.isArray(c.events)||c.events.some(x=>!x||!isISODate(x.date)||!String(x.title||"").trim()||String(x.title).length>120||((x.start||x.startTime||x.end||x.endTime)&&(!isClock(x.start||x.startTime)||!isClock(x.end||x.endTime)||(x.end||x.endTime)<=(x.start||x.startTime)))||(x.recurrence!==undefined&&! ["none","daily","weekly","monthly"].includes(x.recurrence))||(x.endDate!==undefined&&x.endDate!==""&&(!isISODate(x.endDate)||x.endDate<x.date))||(x.recurrenceUntil!==undefined&&x.recurrenceUntil!==""&&(!isISODate(x.recurrenceUntil)||x.recurrenceUntil<x.date)))))errors.push("A calendar event is malformed or has an invalid timed interval / recurrence.");
   if(c.subjectOverrides!==undefined&&(!c.subjectOverrides||typeof c.subjectOverrides!=="object"||Array.isArray(c.subjectOverrides)||Object.entries(c.subjectOverrides).some(([d,k])=>!isISODate(d)||!ORDER.includes(k))))errors.push("Calendar subject overrides are malformed.");
   if(c.moods!==undefined&&(!c.moods||typeof c.moods!=="object"||Array.isArray(c.moods)||Object.entries(c.moods).some(([d,m])=>!isISODate(d)||!m||!Number.isInteger(Number(m.mood))||Number(m.mood)<1||Number(m.mood)>5||!Number.isInteger(Number(m.energy??3))||Number(m.energy??3)<1||Number(m.energy??3)>5||!Number.isInteger(Number(m.stress??3))||Number(m.stress??3)<1||Number(m.stress??3)>5)))errors.push("Calendar mood records are malformed.");
  }
 }
 if(raw.admission!==undefined&&(!raw.admission||!["CUET","NEET"].includes(raw.admission.priority)))errors.push("Admission priority must be CUET or NEET.");
 if(raw.questionLog!==undefined&&!Array.isArray(raw.questionLog))errors.push("Question-level records must be an array.");
 if(Array.isArray(raw.questionLog))for(const q of raw.questionLog){if(!q||!ORDER.includes(q.subject)||!isISODate(q.date)||!String(q.prompt||"").trim()||!["correct","wrong","unattempted"].includes(q.result))errors.push("A question-level record is malformed.");}
 if(raw.revisionLog!==undefined&&!Array.isArray(raw.revisionLog))errors.push("Revision history must be an array.");
 if(raw.tests&&Array.isArray(raw.tests))for(const t of raw.tests){if(!t||!Number.isFinite(Number(t.score??t.s))||Number(t.score??t.s)<0||Number(t.score??t.s)>100||!isISODate(t.date||t.d||today()))errors.push("A test record has an invalid score or date.");if(t?.subject&&!ORDER.includes(t.subject)&&!ORDER.includes(t.k))errors.push("A test record references an unknown subject.");}
 if(raw.cuet?.mocks&&Array.isArray(raw.cuet.mocks))for(const m of raw.cuet.mocks)if(!m||!Number.isFinite(Number(m.score))||Number(m.score)<0||Number(m.score)>100||!isISODate(m.date||today()))errors.push("A CUET mock record has an invalid score or date.");
 if(raw.exams?.boards&&(!Array.isArray(raw.exams.boards)||raw.exams.boards.some(x=>!x||!isISODate(x.date)||!ORDER.includes(x.key))))errors.push("Board examination records are malformed.");
 if(raw.exams?.preboards&&(!raw.exams.preboards||typeof raw.exams.preboards!=="object"||Array.isArray(raw.exams.preboards)||Object.entries(raw.exams.preboards).some(([d,k])=>!isISODate(d)||!ORDER.includes(k))))errors.push("Pre-board examination records are malformed.");
 if(raw.mistakes&&Array.isArray(raw.mistakes))for(const m of raw.mistakes)if(!m||!ORDER.includes(m.subject)||!/^((PHY|CHE|BIO|BIT|ENG)\d+)$/.test(m.chapterId||"")||!m.description)errors.push("A mistake record has an invalid subject, chapter or description.");
 if(raw.studyCollections!==undefined&&(!Array.isArray(raw.studyCollections)||raw.studyCollections.some(x=>!x||! /^(formula|reaction|definition|diagram)$/.test(x.type)||!ORDER.includes(x.subject)||!/^((PHY|CHE|BIO|BIT|ENG)\d+)$/.test(x.chapterId||"")||!String(x.title||"").trim()||String(x.content||"").length>10000)))errors.push("Revision collection records are malformed.");
 if(raw.questionBank!==undefined&&(!Array.isArray(raw.questionBank)||raw.questionBank.some(x=>!x||!ORDER.includes(x.subject)||!/^((PHY|CHE|BIO|BIT|ENG)\d+)$/.test(x.chapterId||"")||!String(x.prompt||"").trim()||String(x.prompt).length>4000||! ["easy","medium","hard","mixed"].includes(x.difficulty||"medium"))))errors.push("Personal question bank records are malformed.");
 if(raw.revisionMilestones!==undefined&&(!Array.isArray(raw.revisionMilestones)||raw.revisionMilestones.some(x=>!x||!Number.isInteger(Number(x.threshold))||![1,5,10,25,50,100].includes(Number(x.threshold)))))errors.push("Revision milestone records are malformed.");
 const genericArrays=["personalAreas","personalTopics","knowledgeNodes","knowledgeEdges","vaultEntries"];for(const key of genericArrays)if(raw[key]!==undefined&&!Array.isArray(raw[key]))errors.push(`${key} must be an array.`);
 if(Array.isArray(raw.personalAreas)){const ids=new Set();for(const x of raw.personalAreas){if(!x||typeof x!=="object"||!String(x.name||"").trim()||String(x.name).length>100||!x.id||ids.has(x.id))errors.push("A personal field is malformed or has a duplicate ID.");if(x?.id)ids.add(x.id)}}
 if(Array.isArray(raw.personalTopics)){const ids=new Set(),areas=new Set((raw.personalAreas||[]).map(x=>x.id));for(const x of raw.personalTopics){if(!x||typeof x!=="object"||!String(x.name||"").trim()||String(x.name).length>120||!x.id||ids.has(x.id)||(x.areaId&&!areas.has(x.areaId)))errors.push("A personal topic is malformed or references an unknown field.");if(x?.id)ids.add(x.id)}}
 if(Array.isArray(raw.knowledgeNodes)){const ids=new Set(),topics=new Set((raw.personalTopics||[]).map(x=>x.id)),areas=new Set((raw.personalAreas||[]).map(x=>x.id));for(const x of raw.knowledgeNodes){if(!x||typeof x!=="object"||!String(x.title||"").trim()||String(x.title).length>140||!x.id||ids.has(x.id)||(x.areaId&&!areas.has(x.areaId))||(x.topicId&&!topics.has(x.topicId)))errors.push("A knowledge graph node is malformed or references an unknown field/topic.");if(x?.id)ids.add(x.id)}}
 if(Array.isArray(raw.knowledgeEdges)){const ids=new Set(),nodes=new Set((raw.knowledgeNodes||[]).map(x=>x.id));for(const x of raw.knowledgeEdges){if(!x||!x.id||ids.has(x.id)||!nodes.has(x.from)||!nodes.has(x.to)||x.from===x.to||!String(x.label||"").trim())errors.push("A knowledge graph connection is malformed.");if(x?.id)ids.add(x.id)}}
 if(Array.isArray(raw.vaultEntries)){const ids=new Set(),topics=new Set((raw.personalTopics||[]).map(x=>x.id)),areas=new Set((raw.personalAreas||[]).map(x=>x.id));for(const x of raw.vaultEntries){if(!x||typeof x!=="object"||!String(x.title||"").trim()||String(x.title).length>180||typeof x.content!=="string"||x.content.length>30000||!x.id||ids.has(x.id)||(x.areaId&&!areas.has(x.areaId))||(x.topicId&&!topics.has(x.topicId)))errors.push("A knowledge vault entry is malformed or references an unknown field/topic.");if(x?.id)ids.add(x.id)}}
 // v13 personal collections are checked before migration/restore. Malformed arrays must never be silently replaced with empty arrays.
 const v13ArrayKeys=["projects","goals","habits","habitLogs","journalEntries","focusSessions","healthLogs","automationRules","aiMessages"];
 for(const key of v13ArrayKeys)if(raw[key]!==undefined&&!Array.isArray(raw[key]))errors.push(`${key} must be an array.`);
 const uniqueIds=(arr)=>{const seen=new Set();for(const x of arr||[]){if(!x||typeof x!=="object"||Array.isArray(x)||!String(x.id||"").trim()||seen.has(x.id))return false;seen.add(x.id)}return true};
 const safeShort=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
 if(Array.isArray(raw.aiMessages)){if(raw.aiMessages.length>24)errors.push("FORGE Intelligence history exceeds 24 messages.");for(const m of raw.aiMessages)if(!m||!["user","assistant"].includes(m.role)||typeof m.content!=="string"||m.content.length>6000)errors.push("A FORGE Intelligence message is malformed or exceeds 6,000 characters.");}
 if(Array.isArray(raw.projects)){
  if(raw.projects.length>500||!uniqueIds(raw.projects))errors.push("Project records are too many, malformed or have duplicate IDs.");
  for(const x of raw.projects){if(!safeShort(x.title,140)||x.description!==undefined&&(typeof x.description!=="string"||x.description.length>1200)||(x.dueDate&&!isISODate(x.dueDate))||x.status!==undefined&&! ["active","completed","archived"].includes(x.status)||x.priority!==undefined&&! ["normal","high","urgent"].includes(x.priority))errors.push("A project record has invalid title, date, status, priority or description.");if(x.milestones!==undefined&&(!Array.isArray(x.milestones)||x.milestones.length>200||!uniqueIds(x.milestones)||x.milestones.some(m=>!safeShort(m.title,140)||typeof m.done!=="boolean")))errors.push("Project milestones are malformed.");}
 }
 if(Array.isArray(raw.goals)){
  if(raw.goals.length>1000||!uniqueIds(raw.goals))errors.push("Goal records are too many, malformed or have duplicate IDs.");
  for(const x of raw.goals)if(!safeShort(x.title,140)||x.description!==undefined&&(typeof x.description!=="string"||x.description.length>1200)||(x.targetDate&&!isISODate(x.targetDate))||!Number.isFinite(Number(x.targetValue))||Number(x.targetValue)<=0||!Number.isFinite(Number(x.currentValue??0))||Number(x.currentValue??0)<0||x.status!==undefined&&! ["active","completed","archived"].includes(x.status))errors.push("A goal record has invalid title, target, progress, date or status.");
 }
 if(Array.isArray(raw.habits)){
  if(raw.habits.length>500||!uniqueIds(raw.habits))errors.push("Habit records are too many, malformed or have duplicate IDs.");
  for(const x of raw.habits)if(!safeShort(x.title,100)||! ["daily","weekdays","weekly"].includes(x.frequency||"daily")||!Number.isInteger(Number(x.weeklyTarget??5))||Number(x.weeklyTarget??5)<1||Number(x.weeklyTarget??5)>7||x.description!==undefined&&(typeof x.description!=="string"||x.description.length>240))errors.push("A habit record has invalid title, frequency or weekly target.");
 }
 if(Array.isArray(raw.habitLogs)){
  if(raw.habitLogs.length>100000||!uniqueIds(raw.habitLogs))errors.push("Habit logs are too many, malformed or have duplicate IDs.");
  const habitIds=new Set((raw.habits||[]).map(x=>x.id));for(const x of raw.habitLogs)if(!habitIds.has(x.habitId)||!isISODate(x.date)||typeof x.done!=="boolean")errors.push("A habit log has an invalid habit reference, date or completion state.");
 }
 if(Array.isArray(raw.journalEntries)){
  if(raw.journalEntries.length>100000||!uniqueIds(raw.journalEntries))errors.push("Journal entries are too many, malformed or have duplicate IDs.");
  for(const x of raw.journalEntries)if(!isISODate(x.date)||typeof x.content!=="string"||x.content.length>30000||x.title!==undefined&&typeof x.title!=="string"||x.tags!==undefined&&typeof x.tags!=="string")errors.push("A journal entry has invalid date, title, tags or content.");
 }
 if(Array.isArray(raw.focusSessions)){
  if(raw.focusSessions.length>100000||!uniqueIds(raw.focusSessions))errors.push("Focus sessions are too many, malformed or have duplicate IDs.");
  for(const x of raw.focusSessions)if(!isISODate(x.date)||!Number.isFinite(Number(x.durationMinutes))||Number(x.durationMinutes)<1||Number(x.durationMinutes)>1440||x.startedAt&&!Number.isFinite(Date.parse(x.startedAt))||x.endedAt&&!Number.isFinite(Date.parse(x.endedAt)))errors.push("A focus session has invalid dates or duration.");
 }
 if(Array.isArray(raw.healthLogs)){
  if(raw.healthLogs.length>100000||!uniqueIds(raw.healthLogs))errors.push("Health logs are too many, malformed or have duplicate IDs.");
  for(const x of raw.healthLogs){if(!isISODate(x.date)||! ["workout","sleep","water"].includes(x.type))errors.push("A health log has an invalid type or date.");if(x.type==="workout"&&(!safeShort(x.activity||x.title,100)||!Number.isFinite(Number(x.durationMinutes))||Number(x.durationMinutes)<1||Number(x.durationMinutes)>1440))errors.push("A workout record has invalid activity or duration.");if(x.type==="sleep"&&(!Number.isFinite(Number(x.hours))||Number(x.hours)<=0||Number(x.hours)>24))errors.push("A sleep record has invalid hours.");if(x.type==="water"&&(!Number.isFinite(Number(x.amount))||Number(x.amount)<=0||Number(x.amount)>20000))errors.push("A water record has an invalid amount.");}
 }
 if(Array.isArray(raw.vaultEntries)){const projectIds=new Set((raw.projects||[]).map(x=>x.id)),goalIds=new Set((raw.goals||[]).map(x=>x.id));for(const x of raw.vaultEntries){if(x.projectId&&!projectIds.has(x.projectId))errors.push("A vault entry references an unknown project.");if(x.goalId&&!goalIds.has(x.goalId))errors.push("A vault entry references an unknown goal.");}}
 if(Array.isArray(raw.automationRules)&&raw.automationRules.length>500)errors.push("Automation rules exceed the supported limit.");
 if(raw.activeFocus!==undefined&&raw.activeFocus!==null&&(!raw.activeFocus||typeof raw.activeFocus!=="object"||!safeShort(raw.activeFocus.title||"Focus session",140)||!Number.isFinite(Date.parse(raw.activeFocus.startedAt))||!Number.isFinite(Number(raw.activeFocus.targetMinutes))||Number(raw.activeFocus.targetMinutes)<1||Number(raw.activeFocus.targetMinutes)>1440))errors.push("The active focus session is malformed.");
 if(raw.settings!==undefined&&(!raw.settings||typeof raw.settings!=="object"||Array.isArray(raw.settings)))errors.push("Settings are malformed.");
 if(raw.settings&&typeof raw.settings==="object"){
  for(const key of ["schoolStart","schoolEnd","tuitionStart","tuitionEnd","studyStart","sleep","studyEnd"])if(raw.settings[key]!==undefined&&!isClock(raw.settings[key]))errors.push(`Setting ${key} is not a valid time.`);
  for(const key of ["schoolDays","tuitionDays"])if(raw.settings[key]!==undefined&&(!Array.isArray(raw.settings[key])||raw.settings[key].some(v=>!Number.isInteger(v)||v<0||v>6)))errors.push(`Setting ${key} must contain weekdays 0–6.`);
  if(raw.settings.schoolLastDay!==undefined&&!isISODate(raw.settings.schoolLastDay))errors.push("School final day must be a valid date.");
  if(raw.settings.theme!==undefined&&!['light','dark','maroon-glass'].includes(raw.settings.theme))errors.push("Theme must be light, dark or maroon-glass.");
  if(raw.settings.dashboardWidgets!==undefined&&(!Array.isArray(raw.settings.dashboardWidgets)||raw.settings.dashboardWidgets.some(x=>!["progress","nextExam","today","studyHours","quickTasks","recentTests","revisionDue"].includes(x))))errors.push("Dashboard widget preferences are malformed.");
  if(raw.settings.hoursPerDay!==undefined&&(!Number.isFinite(Number(raw.settings.hoursPerDay))||Number(raw.settings.hoursPerDay)<0||Number(raw.settings.hoursPerDay)>14))errors.push("Available study hours are outside the valid range.");
  if(raw.settings.subjectSchedule!==undefined){const q=raw.settings.subjectSchedule;if(!q||typeof q!=="object"||Array.isArray(q))errors.push("Weekly subject schedule is malformed.");else for(const [day,key] of Object.entries(q))if(!/^[0-6]$/.test(day)||!(ORDER.includes(key)||key===""))errors.push("Weekly subject schedule contains an invalid day or subject.");}
  if(raw.settings.weeklyTimetable!==undefined){const w=raw.settings.weeklyTimetable;if(!w||typeof w!=="object"||Array.isArray(w))errors.push("Weekly timetable is malformed.");else for(const [day,rows] of Object.entries(w)){if(!/^[0-6]$/.test(day)||!Array.isArray(rows))errors.push("Weekly timetable day is malformed.");else{const ids=new Set();for(const b of rows){if(!b||!isClock(b.start)||!isClock(b.end)||b.end<=b.start||!String(b.title||"").trim())errors.push(`Weekly timetable ${day} has an invalid entry.`);if(b.id&&ids.has(b.id))errors.push(`Weekly timetable ${day} has duplicate entry IDs.`);if(b.id)ids.add(b.id);if(b.type&&!['study','revision','school','tuition','break','exam','sleep','practice','test','personal','recovery'].includes(b.type))errors.push(`Weekly timetable ${day} has an unsupported type.`)}const sorted=rows.filter(b=>b&&isClock(b.start)&&isClock(b.end)).slice().sort((a,b)=>a.start.localeCompare(b.start));let furthest=null;for(const current of sorted){if(furthest&&current.start<furthest.end)errors.push(`Weekly timetable ${day} contains overlapping entries.`);if(!furthest||current.end>furthest.end)furthest=current;}}}}
 }
 return [...new Set(errors)].slice(0,40);
}
function subtractInterval(interval,cut){
 const [a,b]=interval,[c,d]=cut;if(d<=a||c>=b)return [interval];
 const result=[];if(c>a)result.push([a,c]);if(d<b)result.push([d,b]);return result;
}
function availableIntervalsForDate(date){
 return freeIntervalsForDate(date,state.days?.[date]?.blocks||[]).map(([start,end])=>({start,end,hours:(end-start)/60}));
}
function availableHoursForDate(date){
 const blocks=state.days?.[date]?.blocks||[];
 const alreadyPlanned=blocks.filter(b=>b.required&&["study","revision","practice","test"].includes(b.type)&&validTimeBlock(b)).reduce((sum,b)=>sum+hours(b),0);
 const genuinelyFree=availableIntervalsForDate(date).reduce((sum,x)=>sum+x.hours,0);
 const configured=state.settings.hoursPerDay===undefined?DEFAULT_ROUTINE.hoursPerDay:Number(state.settings.hoursPerDay);
 const cap=Number.isFinite(configured)?Math.max(0,configured):DEFAULT_ROUTINE.hoursPerDay;
 return Math.min(alreadyPlanned+genuinelyFree,cap);
}

function openSaveDB(){
 return new Promise((resolve,reject)=>{
  if(!("indexedDB" in window)){reject(new Error("IndexedDB unavailable"));return}
  const req=indexedDB.open(DB_NAME,1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(DB_STORE))db.createObjectStore(DB_STORE)};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error("Database open failed"));
 });
}
async function writeIndexedDB(snapshot){
 try{const db=await openSaveDB();await new Promise((resolve,reject)=>{const tx=db.transaction(DB_STORE,"readwrite");tx.objectStore(DB_STORE).put({savedAt:Date.now(),state:snapshot},"main");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});db.close();storageMode="IndexedDB + browser backup";updateSaveBadge();return true}
 catch(e){storageMode="browser storage only / unavailable";updateSaveBadge();return false}
}
function checksumText(text){let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(16).padStart(8,"0")}
function snapshotChecksum(snapshot){return checksumText(JSON.stringify(snapshot))}
document.addEventListener("click",e=>{if(e.target.closest("[data-forge-reload]"))location.reload()});
