/* חדר הלימוד service worker: works offline after the first visit.
   Pages: network first, cached copy when offline. Everything else: cache first, refreshed in the background.
   Bump VERSION when the page list changes. */
const VERSION='studyroom-v16';
const PRECACHE=["./", "digital/", "digital/extras/", "digital/glossary/", "digital/luddites/", "digital/practice/", "digital/set1/", "digital/set2/", "digital/summary/", "ktiva/", "ktiva/learn/", "ktiva/quiz/", "ktiva/summary/", "ktiva/explained/", "ktiva/videos/", "ktiva/lessons/", "ktiva/exam/", "mavo/", "mavo/hai/", "mavo/hard/", "mavo/learn/", "mavo/memory/", "mavo/quiz/", "mavo/summary-2/", "mavo/summary/", "psych/", "psych/lesson-1/", "psych/lesson-2/", "psych/lesson-3/", "psych/lesson-4/", "psych/lesson-5/", "search/", "assets/site.css?v=10", "assets/app.css?v=2", "assets/theme.js?v=19", "manifest.webmanifest", "mavo/quiz/questions.json", "assets/search-index.json", "assets/icons/icon-192.png", "assets/icons/apple-touch-icon.png", "assets/fonts/ibm-plex-mono-latin-500-normal.woff2", "assets/fonts/ibm-plex-sans-hebrew-hebrew-400-normal.woff2", "assets/fonts/ibm-plex-sans-hebrew-hebrew-500-normal.woff2", "assets/fonts/ibm-plex-sans-hebrew-hebrew-700-normal.woff2", "assets/fonts/ibm-plex-sans-hebrew-latin-400-normal.woff2", "assets/fonts/ibm-plex-sans-hebrew-latin-500-normal.woff2", "assets/fonts/ibm-plex-sans-hebrew-latin-700-normal.woff2", "assets/fonts/karantina-hebrew-400-normal.woff2", "assets/fonts/karantina-hebrew-700-normal.woff2", "assets/fonts/karantina-latin-400-normal.woff2", "assets/fonts/karantina-latin-700-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(PRECACHE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'||(r.headers.get('accept')||'').includes('text/html')){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
  e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||net}));
});
