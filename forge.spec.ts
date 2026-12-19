import { test, expect, type Page } from "@playwright/test";
const runtimeErrors=new WeakMap<Page,string[]>();

test.beforeEach(async ({page})=>{
 const failures:string[]=[];runtimeErrors.set(page,failures);
 page.on("pageerror",e=>failures.push(`pageerror: ${e.message}`));
 page.on("console",m=>{if(m.type()==="error")failures.push(`console: ${m.text()}`)});
 page.on("requestfailed",r=>failures.push(`request failed: ${r.url()} · ${r.failure()?.errorText||"unknown"}`));
 await page.goto("/");
 await page.waitForSelector("#app > *",{timeout:20000});
 await page.waitForTimeout(350);
});

test("loads the application shell without runtime or resource errors",async ({page})=>{
 expect(await page.title()).toContain("v14.4.0");
 await expect(page.locator("main#app > *").first()).toBeVisible();
 expect(runtimeErrors.get(page)).toEqual([]);
});

test("ships external scripts, no author inline handlers, and a strict CSP",async ({page,request})=>{
 const html=await (await request.get("/index.html")).text();
 expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>\s*[^<]/i);
 expect(html).not.toMatch(/\son[a-z]+\s*=\s*["']/i);
 expect(html).not.toMatch(/\sstyle\s*=\s*["']/i);
 const modules=["00-style-bridge","01-foundation","02-planning-model","03-storage-and-migrations","04-planning-views","05-workspace-views","06-planner-operations","07-data-and-recovery","08-knowledge-workspace","09-personal-workspace","10-intelligence","12-pwa-and-backups"];
 for(const module of modules){const source=await (await request.get(`/scripts/${module}.js`)).text();expect(source,`${module} must not generate inline style attributes`).not.toMatch(/(?<![-\w])style\s*=\s*["']/i);}
 const policy=await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content")||"";
 expect(policy).toContain("script-src 'self'");
 expect(policy).toContain("style-src 'self'");
 expect(policy).toContain("style-src-attr 'none'");
 expect(policy).not.toContain("'unsafe-inline'");
 expect(policy).not.toContain("'unsafe-eval'");
 expect(policy).not.toMatch(/connect-src[^;]*https:\s*(?:;|$)/);
 const runtime=await page.evaluate(()=>({inline:[...document.scripts].filter(s=>!s.src&&s.textContent.trim()).length,handlers:[...document.querySelectorAll("*")].filter(e=>[...e.attributes].some(a=>/^on/i.test(a.name))).length,pendingStyles:document.querySelectorAll("[data-forge-style]").length}));
 expect(runtime.inline).toBe(0);expect(runtime.handlers).toBe(0);expect(runtime.pendingStyles).toBe(0);
});

test("loads the pinned local DOMPurify runtime before journal code",async ({page})=>{
 const runtime=await page.evaluate(()=>({available:typeof (window as any).DOMPurify?.sanitize==="function",script:[...document.scripts].some(s=>s.src.endsWith("/vendor/dompurify.min.js"))}));
 expect(runtime.available).toBeTruthy();expect(runtime.script).toBeTruthy();
});

test("runs axe WCAG 2.2 A/AA scan on the active view",async ({page})=>{
 await page.addScriptTag({url:"/node_modules/axe-core/axe.min.js"});
 const result=await page.evaluate(async()=>await (window as any).axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]}}));
 const violations=result.violations.map((v:any)=>({id:v.id,impact:v.impact,nodes:v.nodes.map((n:any)=>n.target)}));
 expect(violations).toEqual([]);
});

test("editorial theme text tokens meet WCAG AA normal-text contrast",async ({page})=>{
 const pairs=[
  {fg:"#211c1b",bg:"#f6f5f2"},{fg:"#625854",bg:"#f6f5f2"},
  {fg:"#281c1d",bg:"#f1e9e6"},{fg:"#5f4d4b",bg:"#f1e9e6"},
  {fg:"#f4eef0",bg:"#1b1719"},{fg:"#c9babe",bg:"#1b1719"}
 ];
 const ratios=await page.evaluate(input=>{
  const lum=(hex:string)=>{const rgb=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
  return input.map((p:any)=>{const values=[lum(p.fg),lum(p.bg)].sort((a:number,b:number)=>b-a);return (values[0]+.05)/(values[1]+.05)});
 },pairs);
 expect(ratios.every(r=>r>=4.5)).toBeTruthy();
});

test("keeps keyboard skip navigation available",async ({page})=>{
 await page.keyboard.press("Tab");
 await expect(page.locator(".skip-link")).toBeFocused();
 await page.keyboard.press("Enter");
 await expect(page.locator("main#app")).toBeFocused();
});

test("modal focus is trapped and Escape closes the dialog",async ({page})=>{
 await page.evaluate(()=>openModal('<button id="focusFirst">First</button><button id="focusLast">Last</button>',"Keyboard focus test"));
 const dialog=page.locator('#modalRoot [role="dialog"]');
 await expect(dialog).toBeVisible();
 await expect(dialog.locator('[data-modal-close]')).toBeFocused();
 await page.keyboard.press("Shift+Tab");
 await expect(page.locator("#focusLast")).toBeFocused();
 await page.keyboard.press("Tab");
 await expect(page.locator("#focusFirst")).toBeFocused();
 await page.keyboard.press("Escape");
 await expect(dialog).toHaveCount(0);
});

test("detects route-level semantics across the page registry",async ({page})=>{
 const result=await page.evaluate(async()=>{
  const rows=await runForgeScreenAudit();
  return {count:rows.length,failures:rows.filter((r:any)=>!r.ok).map((r:any)=>({route:r.route,errors:r.errors})),warnings:rows.filter((r:any)=>r.warnings.length).map((r:any)=>({route:r.route,warnings:r.warnings}))};
 });
 expect(result.count).toBeGreaterThan(0);
 expect(result.failures).toEqual([]);
});

test("prevents viewport overflow at desktop, tablet and mobile project sizes",async ({page})=>{
 const dims=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
 expect(dims.scroll).toBeLessThanOrEqual(dims.width+1);
});

test("preserves schema v12 and legacy academic/personal records through migration",async ({page})=>{
 const result=await page.evaluate(()=>{
  const current=freshState();
  current.version=12;
  current.chapters.PHY0={...defaultChapter(),notes:"compatibility-notes"};
  current.tasks=[{id:"qa-task",title:"Existing task",done:false}];
  current.projects=[{id:"qa-project",title:"Existing project",status:"active"}];
  current.journalEntries=[{id:"qa-journal",date:"2026-12-19",title:"Existing journal",tags:"",content:"retained"}];
  const migrated=migrate(current);
  return {version:migrated.version,notes:migrated.chapters.PHY0.notes,task:migrated.tasks[0]?.id,project:migrated.projects[0]?.id,journal:migrated.journalEntries[0]?.id,valid:validateStateData(migrated)};
 });
 expect(result.version).toBe(12);expect(result.notes).toBe("compatibility-notes");
 expect(result.task).toBe("qa-task");expect(result.project).toBe("qa-project");expect(result.journal).toBe("qa-journal");
 expect(result.valid).toEqual([]);
});

test("sanitises journal HTML and preserves validated formatting through the CSSOM bridge",async ({page})=>{
 const result=await page.evaluate(()=>{
  const dirty='<p style="text-align:center;color:#ff0000;font-size:16px" onclick="evil()">Safe text</p><script>window.__forgeInjected=true</script><a href="javascript:alert(1)">unsafe link</a>';
  const clean=sanitizeRichHtml(dirty);
  const holder=document.createElement("div");holder.innerHTML=clean;document.body.appendChild(holder);
  return {html:clean,script:holder.querySelector("script")!==null,handler:holder.querySelector("[onclick]")!==null,unsafeHref:holder.querySelector('a[href^="javascript:"]')!==null,stylePayload:holder.querySelector("[data-forge-style]")!==null};
 });
 await page.waitForTimeout(50);
 expect(result.script).toBeFalsy();expect(result.handler).toBeFalsy();expect(result.unsafeHref).toBeFalsy();
 expect(result.html).toContain("data-forge-style");
 const styled=await page.locator("body > div").last().locator("p").evaluate(el=>({align:getComputedStyle(el).textAlign,color:getComputedStyle(el).color,size:getComputedStyle(el).fontSize,inline:el.hasAttribute("style")}));
 expect(styled.align).toBe("center");expect(styled.color).toBe("rgb(255, 0, 0)");expect(styled.size).toBe("16px");expect(styled.inline).toBeFalsy();
});

test("persists a user record and reads it back from the existing storage layer",async ({page})=>{
 const persisted=await page.evaluate(async()=>{
  state.tasks.push({id:"qa-storage-roundtrip",title:"Storage round-trip",done:false});
  save();
  await new Promise(resolve=>setTimeout(resolve,650));
  const record=await readIndexedDB();
  const local=JSON.parse(localStorage.getItem("academicCommandCenter2026")||"null");
  const stored=record?.state||local;
  return !!stored?.tasks?.some((x:any)=>x.id==="qa-storage-roundtrip");
 });
 expect(persisted).toBeTruthy();
});

test("service-worker precache list contains only existing local assets",async ({request})=>{
 const source=await (await request.get("/service-worker.js")).text();
 const match=source.match(/const APP_SHELL=(\[[^;]+\]);/);
 expect(match).toBeTruthy();
 const paths=JSON.parse(match![1]) as string[];
 for(const path of paths){const response=await request.get(path);expect(response.ok(),`${path} should exist`).toBeTruthy();}
});
