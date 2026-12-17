const CACHE="cze-amigo-shell-v32";
const ASSETS=["./","./index.html","./style.css","./theme-refresh.css","./experience.css","./script.js","./a2-course.js","./academic-levels.js","./experience.js","./learning-expansion.js","./learning-expansion.css","./poland-world.js","./poland-world.css","./eagle-mascot.svg","./alex-mascot.svg","./assets/icons/alex-app-icon.svg","./assets/icons/alex-192.png","./assets/icons/alex-512.png","./assets/icons/alex-maskable-512.png","./assets/icons/apple-touch-icon.png","./assets/icons/favicon-48.png","./assets/mascot/alex-character.webp","./assets/mascot/alex-wing.webp","./manifest.webmanifest","./style.css?v=20261217-07","./experience.css?v=20261217-03","./learning-expansion.css?v=20261217-02","./poland-world.css?v=20261217-05","./theme-refresh.css?v=20261217-05","./script.js?v=20261217-11","./a2-course.js?v=20261217-03","./experience.js?v=20261217-03","./academic-levels.js?v=20261217-03","./learning-expansion.js?v=20261217-03","./poland-world.js?v=20261217-06","./assets/audio/manifest.json","./assets/audio/vocabulary-manifest.json","./vocabulary-practice.js?v=20261217-01","./vocabulary-practice.css?v=20261217-01","./assets/characters/portraits.webp"];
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