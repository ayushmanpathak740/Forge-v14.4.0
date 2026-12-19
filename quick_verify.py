#!/usr/bin/env python3
"""Offline smoke and compatibility checks; browser network navigation is unavailable in this build environment."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json, re, sys, hashlib
ROOT=Path(__file__).resolve().parents[1]
BASELINE=Path('/mnt/data/FORGE_Student_Workspace_Consolidated.html')
index_text=(ROOT/'index.html').read_text(encoding='utf-8')
soup=BeautifulSoup(index_text,'html.parser')
script_urls=[x.get('src') for x in soup.find_all('script') if x.get('src')]
for x in soup.find_all('script'): x.decompose()
for x in soup.find_all('link',rel='stylesheet'): x.decompose()
# The production CSP is checked statically below. This synthetic about:blank harness must inject modules
# as inline test scripts because this sandbox blocks browser URL navigation and all outbound requests.
for x in soup.find_all('meta',attrs={'http-equiv':re.compile('content-security-policy',re.I)}): x.decompose()
page_html=str(soup)
report=[]

def add(name,ok,detail=''):
 report.append((name,bool(ok),detail))

# Source-level CSP and delivery checks.
meta=re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"',index_text,re.I)
policy=meta.group(1) if meta else ''
add('strict script CSP',"script-src 'self'" in policy and "'unsafe-inline'" not in policy and "'unsafe-eval'" not in policy)
add('style attribute policy',"style-src-attr 'none'" in policy)
add('no broad HTTPS connect permission',not re.search(r"(?:^|\s)https:(?:\s|;|$)",policy.split('connect-src ',1)[1].split(';',1)[0]) if 'connect-src ' in policy else False)
add('all app scripts are external',bool(script_urls) and all(x.startswith('./') for x in script_urls))
add('no static inline script or event attributes',not re.search(r'<script(?![^>]*\bsrc=)[^>]*>\s*[^<]',index_text,re.I|re.S) and not re.search(r'\son[a-z]+\s*=\s*["\']',index_text,re.I))
module_sources='\n'.join(p.read_text(encoding='utf-8') for p in (ROOT/'scripts').glob('*.js'))
add('no inline style attributes in generated templates',not re.search(r'(?<![-\w])style\s*=\s*["\']',module_sources,re.I))
add('dynamic template styles route through validated bridge', 'data-forge-style' in module_sources and 'external-stylesheet-cssom' in (ROOT/'scripts/00-style-bridge.js').read_text())

# Schema and key compatibility: these are deliberately compared against the exact uploaded baseline.
old=BASELINE.read_text(encoding='utf-8')
new_js='\n'.join(p.read_text(encoding='utf-8') for p in sorted((ROOT/'scripts').glob('*.js')))
new_constants='\n'.join((ROOT/'scripts'/x).read_text(encoding='utf-8') for x in ['01-foundation.js','02-planning-model.js','03-storage-and-migrations.js'])
for label,pattern in [('legacy key',r'LEGACY_KEY\s*=\s*["\']([^"\']+)'),('live storage key',r'\bKEY\s*=\s*["\']([^"\']+)'),('backup key',r'BACKUP_KEY\s*=\s*["\']([^"\']+)'),('IndexedDB name',r'DB_NAME\s*=\s*["\']([^"\']+)'),('IndexedDB store',r'DB_STORE\s*=\s*["\']([^"\']+)')]:
 a=re.search(pattern,old);b=re.search(pattern,new_js)
 add('preserved '+label,bool(a and b and a.group(1)==b.group(1)),f'{a.group(1) if a else None} -> {b.group(1) if b else None}')
# The data schema version must remain unchanged.
a=re.search(r'CURRENT_DATA_VERSION\s*=\s*(\d+)',old);b=re.search(r'CURRENT_DATA_VERSION\s*=\s*(\d+)',new_js)
add('preserved data schema version',bool(a and b and a.group(1)==b.group(1)),f'{a.group(1) if a else None} -> {b.group(1) if b else None}')

def luminance(hex_color):
 rgb=[int(hex_color.lstrip('#')[i:i+2],16)/255 for i in (0,2,4)]
 linear=[v/12.92 if v<=0.04045 else ((v+0.055)/1.055)**2.4 for v in rgb]
 return 0.2126*linear[0]+0.7152*linear[1]+0.0722*linear[2]
def contrast_ratio(foreground,background):
 hi,lo=sorted((luminance(foreground),luminance(background)),reverse=True)
 return (hi+0.05)/(lo+0.05)
contrast_pairs=[('light body text','#211c1b','#f6f5f2'),('light muted text','#625854','#f6f5f2'),('maroon-glass body text','#281c1d','#f1e9e6'),('maroon-glass muted text','#5f4d4b','#f1e9e6'),('dark body text','#f4eef0','#1b1719'),('dark muted text','#c9babe','#1b1719')]
for label,fg,bg in contrast_pairs:
 ratio=contrast_ratio(fg,bg)
 add('WCAG AA contrast · '+label,ratio>=4.5,f'{ratio:.2f}:1')

with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for label,viewport in [('desktop',{'width':1440,'height':1000}),('tablet',{'width':768,'height':1024}),('mobile',{'width':390,'height':844}),('small-mobile',{'width':320,'height':740})]:
  page=browser.new_page(viewport=viewport)
  errors=[];console_errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:console_errors.append(m.text) if m.type=='error' else None)
  page.set_content(page_html,wait_until='load')
  # In-memory storage adapters allow the application's real fallback persistence path to run on opaque origin.
  page.evaluate('''() => {
    const makeStore=()=>{const data=new Map();return {get length(){return data.size},getItem:k=>data.has(String(k))?data.get(String(k)):null,setItem:(k,v)=>data.set(String(k),String(v)),removeItem:k=>data.delete(String(k)),clear:()=>data.clear(),key:i=>[...data.keys()][i]??null};};
    Object.defineProperty(window,'localStorage',{configurable:true,value:makeStore()});
    Object.defineProperty(window,'sessionStorage',{configurable:true,value:makeStore()});
  }''')
  for layer in sorted((ROOT/'styles').glob('legacy-layer-*.css')): page.add_style_tag(content=layer.read_text(encoding='utf-8'))
  page.add_style_tag(content=(ROOT/'styles'/'forge-editorial.css').read_text(encoding='utf-8'))
  runtime_sheet=page.add_style_tag(content='/* synthetic runtime CSSOM sheet for offline harness */')
  runtime_sheet.evaluate('(el)=>el.setAttribute("data-forge-runtime","")')
  for rel in script_urls:
   file=ROOT/rel.replace('./','')
   page.add_script_tag(content=file.read_text(encoding='utf-8'))
  try: page.wait_for_selector('#app > *',timeout=15000)
  except Exception as e: errors.append('app did not render: '+str(e)[:200])
  snap=page.evaluate('''() => {
    const app=document.querySelector('#app'), doc=document.documentElement;
    const controls=[...app.querySelectorAll('button,a[href],input,select,textarea,[role=button],[role=checkbox],[role=switch],[role=slider]')].filter(e=>!e.disabled&&!e.hidden);
    const name=e=>!!(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.title||e.labels?.length||e.innerText?.trim()||e.textContent?.trim());
    return {title:document.title,children:app.children.length,overflow:doc.scrollWidth>innerWidth+1,controls:controls.length,unnamed:controls.filter(e=>!name(e)).length,unlabelledFields:[...app.querySelectorAll('input,select,textarea')].filter(e=>!e.disabled&&!e.hidden&&!name(e)).length,duplicateIds:[...new Set([...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!==i))],main:document.querySelectorAll('main').length,theme:getComputedStyle(document.body).getPropertyValue('--forge-page').trim(),themeAccent:getComputedStyle(document.body).getPropertyValue('--forge-accent').trim(),styleBridge:window.FORGE_STYLE_BRIDGE?.allowedProperties||0};
  }''')
  add(label+' app renders',snap['children']>0,snap['title'])
  add(label+' no horizontal overflow',not snap['overflow'],f'viewport {viewport["width"]}px')
  add(label+' all active controls named',snap['unnamed']==0,f'{snap["unnamed"]}/{snap["controls"]}')
  add(label+' form controls labelled',snap['unlabelledFields']==0,f'{snap["unlabelledFields"]} unlabelled')
  add(label+' no duplicate IDs',not snap['duplicateIds'],', '.join(snap['duplicateIds'][:4]))
  add(label+' style bridge installed',snap['styleBridge']>0)
  try:
   theme_api=page.evaluate('''() => {const el=document.createElement("div");document.body.appendChild(el);const ok=FORGE_STYLE_BRIDGE.setProperties(el,{"--level-fill":"80%","--level-color":"#2f8a62"});return {ok,fill:getComputedStyle(el).getPropertyValue("--level-fill").trim(),color:getComputedStyle(el).getPropertyValue("--level-color").trim(),bodyHasRuntimeClass:[...document.body.classList].some(c=>c.startsWith("forge-runtime-style-")),inline:el.hasAttribute("style")};}''')
   add(label+' runtime CSSOM styling works without inline attributes',theme_api['ok'] and theme_api['fill']=='80%' and theme_api['color']=='#2f8a62' and not theme_api['inline'],str(theme_api))
  except Exception as e:add(label+' runtime CSSOM styling API executes',False,str(e)[:200])
  try:
   route_audit=page.evaluate('''async () => {const rows=await runForgeScreenAudit();return {count:rows.length,failed:rows.filter(r=>!r.ok).map(r=>({route:r.route,errors:r.errors}))}}''')
   add(label+' route semantics pass across all registered views',route_audit['count']>0 and not route_audit['failed'],str(route_audit['failed'][:3]))
  except Exception as e:add(label+' route semantic audit executes',False,str(e)[:200])
  if label=='desktop':
   # Exercise at least one section switch and a local save call; do not mutate any user file/database.
   nav=page.locator('#nav button[data-tab="planner"]')
   if nav.count():
    page.evaluate("document.querySelector('#nav button[data-tab=planner]').click()") ;page.wait_for_timeout(100)
    add('planner route renders',page.locator('#app > *').count()>0)
   try:
    migration=page.evaluate('''() => {
      const sample=freshState(); sample.version=12;
      sample.chapters.PHY0={...defaultChapter(),notes:"v12 compatibility"};
      sample.tasks=[{id:"qa-task",title:"Keep task",done:false}];
      sample.projects=[{id:"qa-project",title:"Keep project",status:"active"}];
      sample.journalEntries=[{id:"qa-journal",date:"2026-12-19",title:"Keep journal",tags:"",content:"retain"}];
      const migrated=migrate(sample);
      return {version:migrated.version,notes:migrated.chapters.PHY0.notes,task:migrated.tasks[0]?.id,project:migrated.projects[0]?.id,journal:migrated.journalEntries[0]?.id,errors:validateStateData(migrated)};
    }''')
    add('schema v12 migration preserves academic and personal records',migration['version']==12 and migration['notes']=='v12 compatibility' and migration['task']=='qa-task' and migration['project']=='qa-project' and migration['journal']=='qa-journal' and not migration['errors'])
    audit=page.evaluate('''async () => {const rows=await runForgeScreenAudit();return {count:rows.length,failed:rows.filter(r=>!r.ok).map(r=>({route:r.route,errors:r.errors}))}}''')
    add('route-level semantic audit covers all registered views',audit['count']>0 and not audit['failed'],str(audit['failed'][:4]))
    clean=page.evaluate('''() => {
      const dirty='<p style="text-align:center;color:#ff0000;font-size:16px" onclick="evil()">Safe text</p><script>window.__forgeInjected=true</script><a href="javascript:alert(1)">unsafe link</a>';
      const html=sanitizeRichHtml(dirty),box=document.createElement("div");box.innerHTML=html;document.body.appendChild(box);
      const p=box.querySelector("p"),a=box.querySelector("a");
      return {script:!!box.querySelector("script"),handler:!!box.querySelector("[onclick]"),href:a?.getAttribute("href")||null,html,present:!!p};
    }''')
    page.wait_for_timeout(40)
    formatted=page.evaluate('''() => {const p=document.querySelector("body > div:last-child p");return p?{align:getComputedStyle(p).textAlign,color:getComputedStyle(p).color,size:getComputedStyle(p).fontSize,style:p.hasAttribute("style"),bridge:!!window.FORGE_STYLE_BRIDGE}:null}''')
    add('journal sanitizer strips script/event/unsafe URL',not clean['script'] and not clean['handler'] and clean['href'] is None)
    add('journal safe formatting preserved using external CSSOM',bool(formatted and formatted['align']=='center' and formatted['color']=='rgb(255, 0, 0)' and formatted['size']=='16px' and not formatted['style'] and formatted['bridge']))
    page.evaluate('''() => {state.tasks.push({id:"qa-storage-roundtrip",title:"Storage round-trip",done:false});save()}''')
    page.wait_for_timeout(450)
    persisted=page.evaluate('''() => {const raw=localStorage.getItem("academicCommandCenter2026");return !!raw&&JSON.parse(raw).tasks?.some(x=>x.id==="qa-storage-roundtrip")}''')
    add('save routine executes without throw',True)
    add('localStorage fallback persists current-format data',persisted)
   except Exception as e:add('compatibility, audit and save tests execute without throw',False,str(e)[:300])
  if errors:add(label+' no page errors',False,' | '.join(errors[:3]))
  else:add(label+' no page errors',True)
  if console_errors:add(label+' no console errors',False,' | '.join(console_errors[:3]))
  else:add(label+' no console errors',True)
  page.close()
 browser.close()

# CSS parser catches malformed syntax in the delivered stylesheets (not a substitute for browser visual review).
import tinycss2
css_ok=True;css_errors=[]
for f in (ROOT/'styles').glob('*.css'):
 parsed=tinycss2.parse_stylesheet(f.read_text(encoding='utf-8'),skip_comments=True,skip_whitespace=True)
 errs=[x for x in parsed if x.type=='error']
 if errs: css_ok=False;css_errors.extend(f'{f.name}: {x.message}' for x in errs)
add('CSS parses without top-level syntax errors',css_ok,'; '.join(css_errors[:5]))

for name,ok,detail in report:
 print(('PASS' if ok else 'FAIL'),name,('- '+detail if detail else ''))
failed=[x for x in report if not x[1]]
print(f'\nSUMMARY: {len(report)-len(failed)}/{len(report)} passed; {len(failed)} failed')
if failed: sys.exit(1)
