"use strict";
const CACHE_NAME="forge-v14.4.0-shell";
const APP_SHELL=["./", "./index.html", "./manifest.webmanifest", "./styles/legacy-layer-01.css", "./styles/legacy-layer-02.css", "./styles/legacy-layer-03.css", "./styles/legacy-layer-04.css", "./styles/legacy-layer-05.css", "./styles/legacy-layer-06.css", "./styles/legacy-layer-07.css", "./styles/legacy-layer-08.css", "./styles/legacy-layer-09.css", "./styles/legacy-layer-10.css", "./styles/legacy-layer-11.css", "./styles/legacy-layer-12.css", "./styles/forge-editorial.css", "./styles/runtime.css", "./styles/print.css", "./scripts/00-style-bridge.js", "./scripts/01-foundation.js", "./scripts/02-planning-model.js", "./scripts/03-storage-and-migrations.js", "./scripts/04-planning-views.js", "./scripts/05-workspace-views.js", "./scripts/06-planner-operations.js", "./scripts/07-data-and-recovery.js", "./scripts/08-knowledge-workspace.js", "./scripts/09-personal-workspace.js", "./scripts/10-intelligence.js", "./scripts/12-pwa-and-backups.js", "./config/forge-config.js", "./icons/forge-192.svg", "./icons/forge-512.svg", "./icons/forge-180.png", "./icons/forge-192.png", "./icons/forge-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("forge-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const request=event.request;if(request.method!=="GET")return;
 const url=new URL(request.url);if(url.origin!==self.location.origin)return;
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
  if(response.ok&&response.type==="basic"){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
  return response;
 }).catch(()=>request.mode==="navigate"?caches.match("./index.html"):Promise.reject(new Error("Offline asset unavailable")))));
});
