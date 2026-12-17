const CACHE="cze-amigo-shell-v59";
const ASSETS=["./","./index.html","./style.css","./theme-refresh.css","./experience.css","./script.js","./a2-course.js","./b1-b2-courses.js","./academic-levels.js","./experience.js","./learning-expansion.js","./learning-expansion.css","./poland-world.js","./poland-world.css","./eagle-mascot.svg","./eagle-mascot.svg?v=20261217-02","./alex-mascot.svg","./assets/icons/alex-app-icon.svg","./assets/icons/alex-app-icon.svg?v=20261217-02","./manifest.webmanifest","./style.css?v=20261217-07","./experience.css?v=20261217-06","./learning-expansion.css?v=20261217-02","./poland-world.css?v=20261217-05","./theme-refresh.css?v=20261217-05","./script.js?v=20261217-16","./a2-course.js?v=20261217-07","./b1-b2-courses.js?v=20261217-04","./experience.js?v=20261217-03","./academic-levels.js?v=20261217-04","./learning-expansion.js?v=20261217-07","./poland-world.js?v=20261217-06","./assets/audio/manifest.json","./assets/audio/vocabulary-manifest.json","./vocabulary-practice.js?v=20261217-04","./vocabulary-practice.css?v=20261217-01","./assets/characters/portraits.webp","./ai-config.js?v=20261217-01","./ai-conversations.js?v=20261217-03","./ai-conversations.css?v=20261217-02","./mascot-life.js?v=20261217-03","./ai-config.js?v=20261217-01","./ai-conversations.js?v=20261217-03"];
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS);await self.skipWaiting();})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith("cze-amigo-")&&key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim();})()));
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;
 if(url.pathname.endsWith("/assets/audio/vocabulary-manifest.json")){
  event.respondWith((async()=>{try{const response=await fetch(request,{cache:"no-store"});if(response.ok){const cache=await caches.open(CACHE);cache.put(request,response.clone());}return response;}catch{return(await caches.match(request))||Response.error();}})());return;
 }
 if(request.mode==="navigate"){
  event.respondWith((async()=>{try{const response=await fetch(request);const cache=await caches.open(CACHE);cache.put("./index.html",response.clone());return response;}catch{return(await caches.match("./index.html"))||Response.error();}})());return;
 }
 event.respondWith((async()=>{const cached=await caches.match(request);if(cached)return cached;try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE);cache.put(request,response.clone());}return response;}catch{return Response.error();}})());
});