/* חדר הלימוד: shared script for every page.
   Theme toggle, home-screen app (manifest + service worker), search link,
   "more in this course" navigation, last-visit memory, exam countdown and
   "continue where you stopped" on the home page and course pages. */
(function(){
  var KEY='studyroom-theme',root=document.documentElement,saved=null;
  try{saved=localStorage.getItem(KEY)}catch(e){}
  function apply(t){
    if(t==='light'||t==='dark'){root.setAttribute('data-theme',t);root.style.colorScheme=t}
    else{root.removeAttribute('data-theme');root.style.colorScheme=''}
  }
  apply(saved);
  function isDark(){var t=root.getAttribute('data-theme');if(t)return t==='dark';return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches}

  /* ---------- where are we ---------- */
  var me=document.currentScript;
  var ROOT=me&&me.src?me.src.replace(/assets\/theme\.js.*$/,''):location.href.replace(/[^\/]*$/,'');
  var here=location.href.split('#')[0].split('?')[0];
  var rel=here.indexOf(ROOT)===0?here.slice(ROOT.length):'';
  rel=rel.replace(/index\.html$/,'');
  var parts=rel.split('/').filter(Boolean);

  var COURSES={
    ktiva:{n:'כתיבה מדעית',src:'לפי דף המיקוד ומצגות הקורס',items:[['explained/','הסיכום המוסבר'],['summary/','הסיכום המלא'],['lessons/','סיכום לפי שיעורים'],['videos/','המפגשים המקוונים'],['slides/','המצגות בלבד'],['learn/','צעד אחר צעד'],['quiz/','תרגול שאלות'],['exam/','המבחן לדוגמה']],learn:['sw-done',9]},
    mavo:{n:'מבוא לתקשורת',src:'לפי המצגות ודגשי המרצה',items:[['timeline/','ציר זמן'],['summary/','סיכום כל החומר'],['summary-2/','שיעור 7'],['lesson-9/','שיעור 9'],['lesson-10/','שיעור 10'],['lesson-11/','שיעור 11'],['lesson-12/','שיעור 12'],['learn/','צעד אחר צעד'],['drill/','תרגול שאלות'],['quiz/','המאגר הקודם'],['memory/','זיכרון חוקרים']],learn:['study-done-v2',12]},
    digital:{n:'תרבות דיגיטלית',src:'לפי המצגות וקריאות החובה',items:[['timeline/','ציר זמן'],['summary/','סיכום זורם'],['glossary/','מילון מא׳ עד ת׳'],['extras/','פרטים שוליים'],['luddites/','הלודיטים'],['lesson-12/','שיעור 12: ילדות דיגיטלית'],['lesson-11/','שיעור 11: הזנב הארוך'],['lesson-10/','שיעור 10: יחסי כוחות'],['lesson-9/','שיעור 9: ויקיפדיה ומרגלית'],['lesson-8/','שיעור 8: ויקיפדיה'],['learn/','צעד אחר צעד'],['practice/','תרגול שאלות'],['cards/','כרטיסיות']],learn:['dg-done',12]},
    psych:{n:'פסיכולוגיה של התקשורת',src:'לפי סיכומי השיעורים',items:[['practice/','תרגול שאלות'],['timeline/','ציר זמן'],['lesson-1/','שיעור 1'],['lesson-2/','שיעור 2'],['lesson-3/','שיעור 3'],['lesson-4/','שיעור 4'],['lesson-5/','שיעור 5'],['lesson-6/','שיעור 6'],['lesson-7/','שיעור 7'],['lesson-8/','שיעור 8'],['lesson-9/','שיעור 9']]},
    media:{n:'עיתונאות וכתיבה למדיה',src:'לפי ההקלטות והמצגות',items:[['tasks/','משימות וחשוב לדעת'],['lesson-0/','שיעור הכנה'],['lesson-1/','שיעור 1'],['lesson-2/','שיעור 2'],['lesson-3/','שיעור 3'],['lesson-4/','שיעור 4'],['lesson-5/','שיעור 5'],['meeting-1/','מפגש פרונטלי, 28.10.26'],['lesson-6/','שיעור 6'],['lesson-7/','שיעור 7'],['lesson-8/','שיעור 8'],['lesson-9/','שיעור 9'],['lesson-9/','שיעור 9'],['lesson-10/','שיעור 10'],['lesson-11/','שיעור 11']]}
  };
  /* Exam dates (YYYY-MM-DD), at = start time. Add a date here and the countdown appears on the home page and the course page. */
  var EXAMS=[
    {c:'mavo',d:'2027-01-12',at:'13:00',t:'מועד א׳',g:'a'},
    {c:'digital',d:'2027-01-18',at:'09:00',t:'מועד א׳',g:'a'},
    {c:'psych',d:'2027-01-20',at:'09:00',t:'מועד א׳',g:'a'},
    {c:'digital',d:'2027-02-09',t:'מועד ב׳',g:'b'},
    {c:'mavo',d:'2027-02-09',t:'מועד ב׳',g:'b'},
    {c:'psych',d:'2027-02-17',t:'מועד ב׳',g:'b'}
  ];
  /* other semester dates, shown in the exam calendar on the home page */
  var EVENTS=[{d:'2027-01-10',t:'סוף סמסטר א׳',g:'a'},{d:'2027-03-02',t:'תחילת סמסטר ב׳',g:'b'}];
  /* College calendar 2026-27 (assets/files/luz-tashpaz.pdf), filtered to our study days: Tuesday and Wednesday.
     [from, to or '', title, kind: start|off|exam|event, note] */
  var LUZ={
    a:[['2026-10-13','','היום הראשון שלנו','start'],['2026-10-21','','אירוע פתיחת סמסטר','event','12:00–14:00'],['2026-10-27','','בחירות לכנסת','off','אין לימודים'],['2026-12-08','','חג החגים','event','12:00–14:00'],['2027-01-06','','היום האחרון שלנו בסמסטר א׳','start'],['2027-01-11','2027-02-07','תקופת מועדי א׳','exam'],['2027-02-08','2027-02-28','תקופת מועדי ב׳','exam']],
    b:[['2027-03-02','','תחילת סמסטר ב׳','start'],['2027-03-17','','אירוע פתיחת סמסטר ב׳','event','12:00–14:00'],['2027-03-23','','חופשת פורים','off'],['2027-04-13','','טקס מצטיינים','event','12:00–14:00'],['2027-04-20','2027-04-28','חופשת פסח','off','חוזרים ביום ג׳ 4.5'],['2027-05-04','','טקס יום השואה','event','10:00, אין לימודים בזמן הטקס'],['2027-05-11','2027-05-12','יום הזיכרון ויום העצמאות','off'],['2027-06-16','','היום האחרון של סמסטר ב׳','start'],['2027-06-17','2027-07-07','תקופת מועדי א׳','exam'],['2027-07-08','2027-07-28','תקופת מועדי ב׳','exam']],
    s:[['2027-07-20','','היום הראשון שלנו בקיץ','start'],['2027-09-01','','היום האחרון שלנו בקיץ','start','סמסטר הקיץ במכללה נגמר ב-3.9']]
  };
  var IC_ID='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14 10h4.5M14 13.5h3"/></svg>';
  var IC_PC='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20M9.5 10l1.8 1.8 3.4-3.6"/></svg>';
  function checklist(){return '<span class="chk"><span>'+IC_ID+'תעודת זהות</span><span>'+IC_PC+'לבדוק את תוכנת הבחינה במחשב</span></span>'}

  var course=COURSES[parts[0]]?parts[0]:null;
  var sub=course&&parts[1]?parts[1]+'/':null;
  var isHome=rel===''||rel==='index.html';
  var isSearch=parts[0]==='search';var isAsk=parts[0]==='ask';

  /* feedback: WhatsApp with the page already filled in */
  var WA='972527731544';
  function waLink(){var t='היי אביחי, הערה על חדר הלימוד:\n'+(document.title||'')+'\n'+location.href.split('#')[0]+'\n\n';return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
  function get(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
  function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  /* ---------- home-screen app ---------- */
  function head(tag,attrs){var el=document.createElement(tag);for(var k in attrs)el.setAttribute(k,attrs[k]);document.head.appendChild(el)}
  try{
    if(!document.querySelector('link[rel=manifest]'))head('link',{rel:'manifest',href:ROOT+'manifest.webmanifest'});
    head('link',{rel:'apple-touch-icon',href:ROOT+'assets/icons/apple-touch-icon.png'});
    if(!document.querySelector('link[rel~=icon]'))head('link',{rel:'icon',type:'image/png',href:ROOT+'assets/icons/icon-192.png'});
    head('meta',{name:'apple-mobile-web-app-capable',content:'yes'});
    head('meta',{name:'mobile-web-app-capable',content:'yes'});
    head('meta',{name:'apple-mobile-web-app-title',content:'חדר הלימוד'});
    head('meta',{name:'apple-mobile-web-app-status-bar-style',content:'default'});
    if(!document.querySelector('meta[name=theme-color]'))head('meta',{name:'theme-color',content:'#fafafa'});
  }catch(e){}
  /* shared leaderboard on question banks and exams */
  var BOARD_PAGES=['ktiva/quiz/','ktiva/exam/','mavo/quiz/','digital/practice/'];
  if(BOARD_PAGES.indexOf(rel)>-1){var bs=document.createElement('script');bs.src=ROOT+'assets/board.js?v=3';bs.defer=true;document.head.appendChild(bs)}
  (function(){var ss=document.createElement('script');ss.src=ROOT+'assets/study.js?v=18';ss.defer=true;document.head.appendChild(ss)})();
  /* tables and diagrams that scroll sideways can be scrolled with the keyboard */
  addEventListener('load',function(){[].forEach.call(document.querySelectorAll('pre,table,.tw,.table-wrap'),function(el){if(el.scrollWidth>el.clientWidth+1&&/(auto|scroll)/.test(getComputedStyle(el).overflowX))el.tabIndex=0})});
  /* GoatCounter: anonymous visit counts (no cookies). Dashboard: https://heder-limud.goatcounter.com */
  if(/(github\.io|avihaydigital\.com)$/.test(location.hostname)){
    var gc=document.createElement('script');gc.async=true;gc.src='//gc.zgo.at/count.js';gc.setAttribute('data-goatcounter','https://heder-limud.goatcounter.com/count');document.head.appendChild(gc);
    document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href$=".pdf"]');if(a&&window.goatcounter&&goatcounter.count)goatcounter.count({path:'pdf: '+a.getAttribute('href').split('/').pop(),title:'הורדת PDF',event:true})},true);
  }
  var installEvt=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();installEvt=e;var ib=document.querySelector('.installbox');if(ib)ib.hidden=false});
  window.addEventListener('appinstalled',function(){var ib=document.querySelector('.installbox');if(ib)ib.remove()});
  function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
  if('serviceWorker' in navigator&&location.protocol==='https:'){
    window.addEventListener('load',function(){navigator.serviceWorker.register(ROOT+'sw.js',{scope:ROOT,updateViaCache:'none'}).then(function(r){r.update()}).catch(function(){})});
    /* a new service worker took over: show the fresh version */
    var hadSW=!!navigator.serviceWorker.controller,swReloaded=false;
    navigator.serviceWorker.addEventListener('controllerchange',function(){if(hadSW&&!swReloaded){swReloaded=true;location.reload()}});
  }
  /* home-screen app: PDF links open the share sheet (save to Files, WhatsApp...) instead of trapping the app */
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href$=".pdf"]');if(!a||!standalone()||!navigator.share)return;
    e.preventDefault();
    var name=a.getAttribute('download')||decodeURIComponent(a.href.split('/').pop());if(!/\.pdf$/i.test(name))name+='.pdf';
    var label=a.querySelector('span');var old=label?label.textContent:'';if(label)label.textContent='מכין…';
    fetch(a.href,{cache:'no-cache'}).then(function(r){return r.blob()}).then(function(b){
      var f=new File([b],name,{type:'application/pdf'});
      if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:name.replace(/\.pdf$/i,'')});
      window.open(a.href,'_blank');
    }).catch(function(){}).then(function(){if(label)label.textContent=old});
  });
  /* home-screen app: the phone resumes the old page, so reload it when coming back after a while */
  (function(){var hiddenAt=0;
    document.addEventListener('visibilitychange',function(){
      if(document.visibilityState==='hidden'){hiddenAt=Date.now();return}
      var away=hiddenAt?Date.now()-hiddenAt:0;hiddenAt=0;
      if(away<30000)return;
      if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(function(r){r&&r.update()}).catch(function(){});
      var busy=document.querySelector('#quiz:not([hidden]),#stage .qcard,input:focus,textarea:focus');
      if(standalone()&&!busy)location.reload();
    });
  })();

  /* ---------- remember the last page per course ---------- */
  if(course&&sub){
    var title=null;COURSES[course].items.forEach(function(it){if(it[0]===sub)title=it[1]});
    if(!title)title=(document.title||'').split('·')[0].split(':').pop().trim();
   Theme toggle, home-screen app (manifest + service worker), search link,
   "more in this course" navigation, last-visit memory, exam countdown and
   "continue where you stopped" on the home page and course pages. */
(function(){
  var KEY='studyroom-theme',root=document.documentElement,saved=null;
  try{saved=localStorage.getItem(KEY)}catch(e){}
  function apply(t){
    if(t==='light'||t==='dark'){root.setAttribute('data-theme',t);root.style.colorScheme=t}
    else{root.removeAttribute('data-theme');root.style.colorScheme=''}
  }
  apply(saved);
  function isDark(){var t=root.getAttribute('data-theme');if(t)return t==='dark';return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches}

  /* ---------- where are we ---------- */
  var me=document.currentScript;
  var ROOT=me&&me.src?me.src.replace(/assets\/theme\.js.*$/,''):location.href.replace(/[^\/]*$/,'');
  var here=location.href.split('#')[0].split('?')[0];
  var rel=here.indexOf(ROOT)===0?here.slice(ROOT.length):'';
  rel=rel.replace(/index\.html$/,'');
  var parts=rel.split('/').filter(Boolean);

  var COURSES={
    ktiva:{n:'כתיבה מדעית',src:'לפי דף המיקוד ומצגות הקורס',items:[['explained/','הסיכום המוסבר'],['summary/','הסיכום המלא'],['lessons/','סיכום לפי שיעורים'],['videos/','המפגשים המקוונים'],['slides/','המצגות בלבד'],['learn/','צעד אחר צעד'],['quiz/','תרגול שאלות'],['exam/','המבחן לדוגמה']],learn:['sw-done',9]},
    mavo:{n:'מבוא לתקשורת',src:'לפי המצגות ודגשי המרצה',items:[['timeline/','ציר זמן'],['summary/','סיכום כל החומר'],['summary-2/','שיעור 7'],['lesson-9/','שיעור 9'],['lesson-10/','שיעור 10'],['lesson-11/','שיעור 11'],['lesson-12/','שיעור 12'],['learn/','צעד אחר צעד'],['drill/','תרגול שאלות'],['quiz/','המאגר הקודם'],['memory/','זיכרון חוקרים']],learn:['study-done-v2',12]},
    digital:{n:'תרבות דיגיטלית',src:'לפי המצגות וקריאות החובה',items:[['timeline/','ציר זמן'],['summary/','סיכום זורם'],['glossary/','מילון מא׳ עד ת׳'],['extras/','פרטים שוליים'],['luddites/','הלודיטים'],['lesson-12/','שיעור 12: ילדות דיגיטלית'],['lesson-11/','שיעור 11: הזנב הארוך'],['lesson-10/','שיעור 10: יחסי כוחות'],['lesson-9/','שיעור 9: ויקיפדיה ומרגלית'],['lesson-8/','שיעור 8: ויקיפדיה'],['learn/','צעד אחר צעד'],['practice/','תרגול שאלות'],['cards/','כרטיסיות']],learn:['dg-done',12]},
    psych:{n:'פסיכולוגיה של התקשורת',src:'לפי סיכומי השיעורים',items:[['practice/','תרגול שאלות'],['timeline/','ציר זמן'],['lesson-1/','שיעור 1'],['lesson-2/','שיעור 2'],['lesson-3/','שיעור 3'],['lesson-4/','שיעור 4'],['lesson-5/','שיעור 5'],['lesson-6/','שיעור 6'],['lesson-7/','שיעור 7'],['lesson-8/','שיעור 8'],['lesson-9/','שיעור 9']]},
    media:{n:'עיתונאות וכתיבה למדיה',src:'לפי ההקלטות והמצגות',items:[['tasks/','משימות וחשוב לדעת'],['lesson-0/','שיעור הכנה'],['lesson-1/','שיעור 1'],['lesson-2/','שיעור 2'],['lesson-3/','שיעור 3'],['lesson-4/','שיעור 4'],['lesson-5/','שיעור 5'],['meeting-1/','מפגש פרונטלי, 28.10.26'],['lesson-6/','שיעור 6'],['lesson-7/','שיעור 7'],['lesson-8/','שיעור 8'],['lesson-9/','שיעור 9'],['lesson-9/','שיעור 9'],['lesson-10/','שיעור 10'],['lesson-11/','שיעור 11']]}
  };
  /* Exam dates (YYYY-MM-DD), at = start time. Add a date here and the countdown appears on the home page and the course page. */
  var EXAMS=[
    {c:'mavo',d:'2027-01-12',at:'13:00',t:'מועד א׳',g:'a'},
    {c:'digital',d:'2027-01-18',at:'09:00',t:'מועד א׳',g:'a'},
    {c:'psych',d:'2027-01-20',at:'09:00',t:'מועד א׳',g:'a'},
    {c:'digital',d:'2027-02-09',t:'מועד ב׳',g:'b'},
    {c:'mavo',d:'2027-02-09',t:'מועד ב׳',g:'b'},
    {c:'psych',d:'2027-02-17',t:'מועד ב׳',g:'b'}
  ];
  /* other semester dates, shown in the exam calendar on the home page */
  var EVENTS=[{d:'2027-01-10',t:'סוף סמסטר א׳',g:'a'},{d:'2027-03-02',t:'תחילת סמסטר ב׳',g:'b'}];
  /* College calendar 2026-27 (assets/files/luz-tashpaz.pdf), filtered to our study days: Tuesday and Wednesday.
     [from, to or '', title, kind: start|off|exam|event, note] */
  var LUZ={
    a:[['2026-10-13','','היום הראשון שלנו','start'],['2026-10-21','','אירוע פתיחת סמסטר','event','12:00–14:00'],['2026-10-27','','בחירות לכנסת','off','אין לימודים'],['2026-12-08','','חג החגים','event','12:00–14:00'],['2027-01-06','','היום האחרון שלנו בסמסטר א׳','start'],['2027-01-11','2027-02-07','תקופת מועדי א׳','exam'],['2027-02-08','2027-02-28','תקופת מועדי ב׳','exam']],
    b:[['2027-03-02','','תחילת סמסטר ב׳','start'],['2027-03-17','','אירוע פתיחת סמסטר ב׳','event','12:00–14:00'],['2027-03-23','','חופשת פורים','off'],['2027-04-13','','טקס מצטיינים','event','12:00–14:00'],['2027-04-20','2027-04-28','חופשת פסח','off','חוזרים ביום ג׳ 4.5'],['2027-05-04','','טקס יום השואה','event','10:00, אין לימודים בזמן הטקס'],['2027-05-11','2027-05-12','יום הזיכרון ויום העצמאות','off'],['2027-06-16','','היום האחרון של סמסטר ב׳','start'],['2027-06-17','2027-07-07','תקופת מועדי א׳','exam'],['2027-07-08','2027-07-28','תקופת מועדי ב׳','exam']],
    s:[['2027-07-20','','היום הראשון שלנו בקיץ','start'],['2027-09-01','','היום האחרון שלנו בקיץ','start','סמסטר הקיץ במכללה נגמר ב-3.9']]
  };
  var IC_ID='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14 10h4.5M14 13.5h3"/></svg>';
  var IC_PC='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20M9.5 10l1.8 1.8 3.4-3.6"/></svg>';
  function checklist(){return '<span class="chk"><span>'+IC_ID+'תעודת זהות</span><span>'+IC_PC+'לבדוק את תוכנת הבחינה במחשב</span></span>'}

  var course=COURSES[parts[0]]?parts[0]:null;
  var sub=course&&parts[1]?parts[1]+'/':null;
  var isHome=rel===''||rel==='index.html';
  var isSearch=parts[0]==='search';var isAsk=parts[0]==='ask';

  /* feedback: WhatsApp with the page already filled in */
  var WA='972527731544';
  function waLink(){var t='היי אביחי, הערה על חדר הלימוד:\n'+(document.title||'')+'\n'+location.href.split('#')[0]+'\n\n';return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
  function get(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
  function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  /* ---------- home-screen app ---------- */
  function head(tag,attrs){var el=document.createElement(tag);for(var k in attrs)el.setAttribute(k,attrs[k]);document.head.appendChild(el)}
  try{
    if(!document.querySelector('link[rel=manifest]'))head('link',{rel:'manifest',href:ROOT+'manifest.webmanifest'});
    head('link',{rel:'apple-touch-icon',href:ROOT+'assets/icons/apple-touch-icon.png'});
    if(!document.querySelector('link[rel~=icon]'))head('link',{rel:'icon',type:'image/png',href:ROOT+'assets/icons/icon-192.png'});
    head('meta',{name:'apple-mobile-web-app-capable',content:'yes'});
    head('meta',{name:'mobile-web-app-capable',content:'yes'});
    head('meta',{name:'apple-mobile-web-app-title',content:'חדר הלימוד'});
    head('meta',{name:'apple-mobile-web-app-status-bar-style',content:'default'});
    if(!document.querySelector('meta[name=theme-color]'))head('meta',{name:'theme-color',content:'#fafafa'});
  }catch(e){}
  /* shared leaderboard on question banks and exams */
  var BOARD_PAGES=['ktiva/quiz/','ktiva/exam/','mavo/quiz/','digital/practice/'];
  if(BOARD_PAGES.indexOf(rel)>-1){var bs=document.createElement('script');bs.src=ROOT+'assets/board.js?v=3';bs.defer=true;document.head.appendChild(bs)}
  (function(){var ss=document.createElement('script');ss.src=ROOT+'assets/study.js?v=18';ss.defer=true;document.head.appendChild(ss)})();
  /* tables and diagrams that scroll sideways can be scrolled with the keyboard */
  addEventListener('load',function(){[].forEach.call(document.querySelectorAll('pre,table,.tw,.table-wrap'),function(el){if(el.scrollWidth>el.clientWidth+1&&/(auto|scroll)/.test(getComputedStyle(el).overflowX))el.tabIndex=0})});
  /* GoatCounter: anonymous visit counts (no cookies). Dashboard: https://heder-limud.goatcounter.com */
  var h=location.hostname;var d=/(^|\.)avihaydigital\.com$/.test(h)?'.avihaydigital.com':(h==='aviay138.github.io'?'aviay138.github.io':'');if(/[?&]gc_off=1/.test(location.search)&&d)document.cookie='gc_off=1;path=/;domain='+d+';max-age=315360000;samesite=lax';
  if(/(github\.io|avihaydigital\.com)$/.test(location.hostname)&&!/(^|;\s*)gc_off=1/.test(document.cookie)){
    var gc=document.createElement('script');gc.async=true;gc.src='//gc.zgo.at/count.js';gc.setAttribute('data-goatcounter','https://heder-limud.goatcounter.com/count');document.head.appendChild(gc);
    document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href$=".pdf"]');if(a&&window.goatcounter&&goatcounter.count)goatcounter.count({path:'pdf: '+a.getAttribute('href').split('/').pop(),title:'הורדת PDF',event:true})},true);
  }
  var installEvt=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();installEvt=e;var ib=document.querySelector('.installbox');if(ib)ib.hidden=false});
  window.addEventListener('appinstalled',function(){var ib=document.querySelector('.installbox');if(ib)ib.remove()});
  function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
  if('serviceWorker' in navigator&&location.protocol==='https:'){
    window.addEventListener('load',function(){navigator.serviceWorker.register(ROOT+'sw.js',{scope:ROOT,updateViaCache:'none'}).then(function(r){r.update()}).catch(function(){})});
    /* a new service worker took over: show the fresh version */
    var hadSW=!!navigator.serviceWorker.controller,swReloaded=false;
    navigator.serviceWorker.addEventListener('controllerchange',function(){if(hadSW&&!swReloaded){swReloaded=true;location.reload()}});
  }
  /* home-screen app: PDF links open the share sheet (save to Files, WhatsApp...) instead of trapping the app */
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href$=".pdf"]');if(!a||!standalone()||!navigator.share)return;
    e.preventDefault();
    var name=a.getAttribute('download')||decodeURIComponent(a.href.split('/').pop());if(!/\.pdf$/i.test(name))name+='.pdf';
    var label=a.querySelector('span');var old=label?label.textContent:'';if(label)label.textContent='מכין…';
    fetch(a.href,{cache:'no-cache'}).then(function(r){return r.blob()}).then(function(b){
      var f=new File([b],name,{type:'application/pdf'});
      if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:name.replace(/\.pdf$/i,'')});
      window.open(a.href,'_blank');
    }).catch(function(){}).then(function(){if(label)label.textContent=old});
  });
  /* home-screen app: the phone resumes the old page, so reload it when coming back after a while */
  (function(){var hiddenAt=0;
    document.addEventListener('visibilitychange',function(){
      if(document.visibilityState==='hidden'){hiddenAt=Date.now();return}
      var away=hiddenAt?Date.now()-hiddenAt:0;hiddenAt=0;
      if(away<30000)return;
      if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(function(r){r&&r.update()}).catch(function(){});
      var busy=document.querySelector('#quiz:not([hidden]),#stage .qcard,input:focus,textarea:focus');
      if(standalone()&&!busy)location.reload();
    });
  })();

  /* ---------- remember the last page per course ---------- */
  if(course&&sub){
    var title=null;COURSES[course].items.forEach(function(it){if(it[0]===sub)title=it[1]});
    if(!title)title=(document.title||'').split('·')[0].split(':').pop().trim();
    var v={u:rel,t:title,c:course,ts:Date.now()};
    set('studyroom-last-'+course,v);set('studyroom-last',v);
  }

  function ago(ts){var m=Math.round((Date.now()-ts)/60000);if(m<2)return 'עכשיו';if(m<60)return 'לפני '+m+' דקות';var h=Math.round(m/60);if(h<24)return h===1?'לפני שעה':h===2?'לפני שעתיים':'לפני '+h+' שעות';var d=Math.round(h/24);return d===1?'אתמול':d===2?'שלשום':'לפני '+d+' ימים'}
  var DAYS=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
  function upcoming(c){var now=new Date();now.setHours(0,0,0,0);return EXAMS.filter(function(x){return !c||x.c===c}).filter(function(x){return !over(x)}).map(function(x){var d=new Date(x.d+'T00:00:00');return {c:x.c,t:x.t,at:x.at,d:d,n:Math.round((d-now)/864e5)}}).filter(function(x){return x.n>=0&&x.n<=120}).sort(function(a,b){return a.n-b.n})}
  /* an exam is over after its day, or on its day after hour h (default 18) */
  function over(x){var e=new Date(x.d+'T00:00:00');e.setHours(x.h||18);return new Date()>=e}
  function inDays(n){return n===0?'היום':n===1?'מחר':n===2?'מחרתיים':'בעוד '+n+' ימים'}
  function dstr(d){return 'יום '+DAYS[d.getDay()]+' · '+d.getDate()+'.'+(d.getMonth()+1)}
  function learnProg(c){var L=COURSES[c].learn;if(!L)return '';var a=get(L[0],[]);return a&&a.length?a.length+'/'+L[1]+' פרקים במסע הלימוד':''}

  var CSS='.srchlink{font-family:var(--mono);font-size:12px;letter-spacing:.04em;border:2px solid currentColor!important;padding:3px 10px;text-decoration:none!important;white-space:nowrap;margin-inline-end:10px;display:inline-block;line-height:1.5}'+
  '.srchlink:hover{background:var(--ink);color:var(--paper)}'+
  '.ahead .strip .tb{display:flex;align-items:center;gap:0}.ahead .strip .themebtn{position:static;box-shadow:none}'+
  '.morenav{border-top:2px solid var(--ink);margin:56px auto 0;max-width:1080px;padding:18px 20px 48px;font-family:var(--sans);color:var(--ink)}'+
  '.morenav.pad{padding-bottom:130px}'+
  '.morenav .mh{font-family:var(--mono);font-size:12px;letter-spacing:.05em;margin-bottom:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}'+
  '.morenav .mh a{text-decoration:none;border-bottom:1px solid currentColor}'+
  '.morenav .ml{display:flex;flex-wrap:wrap;gap:8px}'+
  '.morenav .ml a{border:2px solid var(--ink);padding:7px 13px;text-decoration:none;font-weight:700;font-size:15px;background:var(--paper);transition:transform .12s,box-shadow .12s}'+
  '.morenav .ml a:hover{transform:translate(2px,-2px);box-shadow:-4px 4px 0 var(--ink)}'+
  '.morenav .src{margin-top:14px;font-size:13.5px;color:var(--mute)}'+
  '.hdoor{display:inline-block;vertical-align:-5px;margin-inline-start:8px;color:var(--ink);animation:hdoor 1.2s ease both;transition:opacity 1s}.hdoor.fade{opacity:0}@keyframes hdoor{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}'+
  '.sitefoot{max-width:1080px;margin:0 auto;padding:14px 20px 120px;font-family:var(--sans);font-size:13.5px;line-height:1.6;color:var(--mute)}.sitefoot.pad{padding-bottom:170px}.sitefoot a{color:var(--ink);font-weight:700}'+
  '.sitefoot .sr-wa{display:inline-block;margin-top:6px;border:2px solid currentColor;padding:3px 10px;font-weight:700;text-decoration:none;white-space:nowrap}'+
  '.nextexam{padding-top:18px}.nextexam[hidden]{display:none}.nextexam .nowbar{margin:0}'+
  '@media(max-width:620px){.nextexam .nowbar{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.nextexam .nowbar a{padding:12px 12px 10px}.nextexam .nowbar b{font-size:32px}.nextexam .nowbar .k{font-size:11px;letter-spacing:0}.nextexam .nowbar a .go{font-size:18px;left:10px;bottom:8px}}'+
  '.nowbar{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin:26px 0 8px}'+
  '.nowbar a{display:flex;flex-direction:column;gap:2px;border:2px solid var(--ink);padding:14px 16px;text-decoration:none;color:var(--ink);background:var(--paper);transition:transform .12s,box-shadow .12s;position:relative}'+
  '.nowbar a:hover{transform:translate(3px,-3px);box-shadow:-6px 6px 0 var(--ink)}'+
  '.nowbar .k{font-family:var(--mono);font-size:11.5px;letter-spacing:.05em}'+
  '.nowbar b{font-family:var(--display);font-size:40px;line-height:.9;font-weight:700}'+
  '.nowbar span.s{font-size:14px;color:var(--mute)}'+
  '.nowbar a.ex{background:var(--x);color:var(--xi)}.nowbar a.ex span.s{color:inherit;opacity:.85}'+
  '.nowbar a .go{position:absolute;left:14px;bottom:10px;font-size:22px}'+
  '.chk{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 2px;padding-inline-end:26px}.chk>span{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;line-height:1.2;padding:5px 9px;border:1.5px solid currentColor;border-radius:999px;background:color-mix(in srgb,currentColor 8%,transparent)}.chk svg{flex:none}'+
  '.cal{max-width:1080px;margin:28px auto 0;padding:0;font-family:var(--sans);color:var(--ink)}'+
  '.cal h2{font-family:var(--display);font-size:clamp(40px,9vw,64px);line-height:.9;margin:0 0 6px}'+
  '.cal .lead{color:var(--mute);margin:0 0 16px;font-size:15px}'+
  '.cal .bring{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;border:2px solid var(--ink);padding:12px 14px;margin:0 0 22px;font-size:15px}.cal .bring>b{font-family:var(--mono);font-size:12px;letter-spacing:.05em;font-weight:500;color:var(--mute);margin-inline-end:4px}'+
  '.cal .bring .chk{margin:0;padding:0}.cal .r .nm .at{display:block;font-weight:500;font-size:14px;margin-top:2px}'+
  '.cal h3{font-family:var(--mono);font-size:12px;letter-spacing:.06em;font-weight:500;color:var(--mute);margin:22px 0 6px;border-bottom:2px solid var(--ink);padding-bottom:6px}'+
  '.cal .r{display:grid;grid-template-columns:86px 1fr auto;align-items:center;gap:12px;padding:10px 2px;border-bottom:1px solid color-mix(in srgb,var(--ink) 25%,transparent);text-decoration:none;color:inherit}'+
  '.cal .r .dt{font-family:var(--mono);font-size:13px;line-height:1.35}.cal .r .dt b{display:block;font-family:var(--display);font-size:26px;font-weight:700;line-height:1}'+
  '.cal .r .nm{font-weight:700;font-size:16.5px;display:flex;align-items:center;gap:9px}.cal .r .nm i{width:12px;height:12px;border-radius:50%;background:var(--x);flex:none;border:1.5px solid var(--ink)}'+
  '.cal .r .tg{font-family:var(--mono);font-size:11.5px;letter-spacing:.04em;color:var(--mute);white-space:nowrap}'+
  '.cal .r.ev .nm{font-weight:500;color:var(--mute)}.cal .r.past{opacity:.45}.cal .r.past .nm{text-decoration:line-through;text-decoration-thickness:1.5px}'+
  '.cal .r.next{background:var(--x);color:var(--xi);border-bottom-color:transparent;padding-inline:10px;margin-inline:-10px}.cal .r.next .tg{color:inherit;font-weight:700}.cal .r.next .nm i{border-color:currentColor;background:var(--xi)}'+
  '.installbox{margin:16px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px}'+
  '.installbox button{border:2px solid var(--ink);background:var(--paper);color:var(--ink);font:inherit;font-weight:700;font-size:16px;line-height:1.3;padding:10px 16px;cursor:pointer;max-width:100%;white-space:normal;text-align:start;transition:transform .12s,box-shadow .12s}'+
  '.installbox ol{margin:0;padding-inline-start:22px;font-size:15px;color:var(--mute);flex-basis:100%;line-height:1.6}.installbox ol b{color:var(--ink)}'+
  '.installbox button:hover{transform:translate(3px,-3px);box-shadow:-5px 5px 0 var(--ink)}'+
  '.installbox .tip{margin:0;font-size:15px;color:var(--mute);flex-basis:100%;line-height:1.6}.installbox .tip b{color:var(--ink)}'+
  '.homesearch{display:flex;border:2px solid var(--ink);margin:24px 0 0;background:var(--paper)}'+
  '.homesearch input{flex:1;min-width:0;border:0;background:none;color:var(--ink);font:inherit;font-size:18px;padding:13px 14px;outline:none}'+
  '.homesearch button{border:0;border-inline-start:2px solid var(--ink);background:var(--ink);color:var(--paper);font:inherit;font-weight:700;padding:0 18px;cursor:pointer}'+
  '.homesearch:focus-within{box-shadow:-5px 5px 0 var(--ink)}'+
  '.chead .homesearch{border-color:var(--ink);margin-top:20px;max-width:560px;box-shadow:-5px 5px 0 var(--ink)}.homesearch input::placeholder{color:var(--mute);opacity:1}';
  CSS+='.cal{scroll-margin-top:12px}.cal .room{border:2px solid var(--ink)}.cal .rh{background:#121212;color:#fafafa;padding:20px 18px 16px}.cal .rh h2{margin:0}.cal .rh p{margin:8px 0 0;font-size:15px;opacity:.8}'+
  '.cal .tabs{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:2px solid var(--ink)}.cal .tabs button{font:inherit;font-weight:700;font-size:15px;line-height:1.2;padding:12px 4px;border:0;border-inline-start:2px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer}.cal .tabs button:first-child{border-inline-start:0}.cal .tabs button[aria-selected="true"]{background:var(--ktiva);color:#121212}'+
  '.cal .pane{padding:4px 16px 14px}.cal .pane .bring{margin:16px 0 0}'+
  '.cal .r .dt small{display:block;font-size:11.5px;color:var(--mute)}.cal .r.l{--x:var(--soft)}.cal .r.l .nm{display:block}.cal .r.l .nm small{display:block;font-weight:400;font-size:13px;color:var(--mute)}.cal .r.l.k-event .nm{font-weight:500}.cal .r.l .tg b{font-weight:500;border:1.5px solid var(--ink);padding:2px 8px}.cal .r.l.k-off .tg b{background:var(--digital);color:#121212}.cal .r.l.k-exam .tg b{background:var(--ktiva);color:#121212}'+
  '.cal .full{display:inline-block;margin-top:12px;font-weight:700;font-size:15px}';
  CSS+='.themebtn.ico{padding:0!important;width:44px;height:44px;display:inline-grid;place-items:center;line-height:0}.themebtn.ico svg{display:block}';
  var COL={ktiva:['#00b39b','#121212'],mavo:['#2b3bff','#fff'],digital:['#c8f135','#121212'],psych:['#ff7fb2','#121212'],media:['#111111','#fff']};

  function searchForm(placeholder,c){var f=document.createElement('form');f.className='homesearch';f.action=ROOT+'search/';f.setAttribute('role','search');
    f.innerHTML='<input name="q" type="search" enterkeyhint="search" placeholder="'+esc(placeholder)+'" aria-label="חיפוש באתר">'+(c?'<input type="hidden" name="c" value="'+c+'">':'')+'<button type="submit">חיפוש</button>';return f}

  document.addEventListener('DOMContentLoaded',function(){
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var body=document.body,strip=document.querySelector('.ahead .strip')||document.querySelector('.strip');

    /* theme button */
    var b=document.createElement('button');b.className='themebtn';b.type='button';
    var SUN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',MOON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';b.classList.add('ico');
    function label(){var d=isDark();b.innerHTML=d?SUN:MOON;var t=d?'מעבר למצב בהיר':'מעבר למצב כהה';b.setAttribute('aria-label',t);b.title=t}
    b.onclick=function(){var next=isDark()?'light':'dark';apply(next);try{localStorage.setItem(KEY,next)}catch(e){}label()};
    label();

    /* search link */
    var sl=null;
    if(!isSearch){sl=document.createElement('a');sl.className='srchlink';sl.href=ROOT+'search/'+(course?'?c='+course:'');sl.textContent='⌕ חיפוש'}
    var al=null;if(isHome){al=document.createElement('a');al.className='srchlink';al.href=ROOT+'about/';al.textContent='אודות'}
    var ak=null;if(!isAsk){ak=document.createElement('a');ak.className='srchlink';ak.href=ROOT+'ask/'+(course?'?c='+course:'');ak.textContent='💬 שאלו את הסיכומים'}
    if(body.classList.contains('app')&&strip){
      var holder=strip.lastElementChild&&strip.lastElementChild.tagName==='SPAN'?strip.lastElementChild:strip.appendChild(document.createElement('span'));
      holder.className='tb';holder.textContent='';if(al)holder.appendChild(al);if(sl)holder.appendChild(sl);if(ak)holder.appendChild(ak);holder.appendChild(b);
    }else{
      body.appendChild(b);
      if(isHome){var ht=document.querySelector('.hometools');if(ht)ht.appendChild(b)}
      if(ak&&strip){var lastk=strip.lastElementChild||strip;lastk.insertBefore(ak,lastk.firstChild)}
      if(sl&&strip){var last=strip.lastElementChild||strip;last.insertBefore(sl,last.firstChild)}
      if(al&&strip){var last2=strip.lastElementChild||strip;last2.insertBefore(al,last2.firstChild)}
    }

    /* quiz pages: link wrong answers to the summary */
    if(document.getElementById('qtext')&&!window.SRAsk){var as=document.createElement('script');as.src=ROOT+'assets/ask.js?v=2';document.head.appendChild(as)}
    /* disclaimer line on every page */
    if(!/^about\//.test(rel)){var sf=document.createElement('p');sf.className='sitefoot';
      if(document.getElementById('bar')||document.querySelector('body > .nav'))sf.className+=' pad';
      sf.innerHTML='חדר הלימוד הוא אתר עזר <b>לא רשמי</b> שבנה אביחי אהרוני, סטודנט, בעזרת בינה מלאכותית. יכולות להיות פה טעויות, אז אם משהו נראה לכם מוזר, שווה להציץ גם בחומר של הקורס. <a href="'+ROOT+'about/">קצת עליי ופרטיות ←</a> · <a href="'+ROOT+'about/accessibility/">הצהרת נגישות</a> · <a class="sr-wa" target="_blank" rel="noopener" href="'+waLink()+'">מצאתם טעות? שלחו לי בוואטסאפ</a>';
      setTimeout(function(){body.appendChild(sf)},0)}
    /* more in this course */
    if(course&&sub){
      var C=COURSES[course],n=document.createElement('nav');n.className='morenav';n.setAttribute('aria-label','עוד בקורס');
      if(document.getElementById('bar')||document.querySelector('body > .nav'))n.className+=' pad';
      n.innerHTML='<div class="mh"><span>עוד ב'+esc(C.n)+'</span><a href="'+ROOT+course+'/">→ לדף הקורס</a></div><div class="ml">'+
        C.items.filter(function(it){return it[0]!==sub}).map(function(it){return '<a href="'+ROOT+course+'/'+it[0]+'">'+esc(it[1])+'</a>'}).join('')+'</div>'+
        '<div class="src">החומר נכתב '+esc(C.src)+'. מצאתם טעות? כדאי לבדוק מול המקור.</div>';
      body.appendChild(n);
    }

    /* course page: countdown, continue, search */
    if(course&&!sub){
      var main=document.querySelector('main'),sec=main&&main.querySelector('.sec');
      var cards=[];
      upcoming(course).forEach(function(x){cards.push('<a class="ex" style="--x:'+COL[x.c][0]+';--xi:'+COL[x.c][1]+'" href="'+ROOT+course+'/'+(COURSES[course].items.filter(function(i){return /quiz|practice|drill/.test(i[0])})[0]||['',''])[0]+'"><span class="k">'+esc(x.t)+' · '+dstr(x.d)+(x.at?' · '+x.at:'')+'</span><b>'+inDays(x.n)+'</b><span class="s">לתרגל עכשיו</span>'+(x.n<=7?checklist():'')+'<span class="go">←</span></a>')});
      var last=get('studyroom-last-'+course,null);
      if(last&&last.u){var lp=/learn/.test(last.u)?learnProg(course):'';cards.push('<a href="'+ROOT+last.u+'"><span class="k">להמשיך מאיפה שעצרת · '+ago(last.ts)+'</span><b>'+esc(last.t)+'</b><span class="s">'+(lp||'לחצו כדי לחזור')+'</span><span class="go">←</span></a>')}
      if(cards.length&&main){var nb=document.createElement('div');nb.className='nowbar';nb.innerHTML=cards.join('');main.insertBefore(nb,main.firstChild)}
      var ch=document.querySelector('.chead .wrap');if(ch)ch.appendChild(searchForm('חיפוש ב'+COURSES[course].n+': מושג, חוקר, מודל…',course));
      var meta=document.querySelector('.chead .meta');if(meta){var s=document.createElement('span');s.textContent=COURSES[course].src;meta.appendChild(s)}
    }

    /* semester schedule room (luz/) */
    if(parts[0]==='luz'){
      (function(){
        var today=new Date();today.setHours(0,0,0,0);
        var rows=EXAMS.map(function(x){return {c:x.c,t:x.t,at:x.at,g:x.g,o:over(x),d:new Date(x.d+'T00:00:00')}}).concat(EVENTS.map(function(e){return {ev:1,t:e.t,g:e.g,d:new Date(e.d+'T00:00:00')}}));
        rows.sort(function(a,b){return a.d-b.d||(a.ev?1:0)-(b.ev?1:0)});
        var nextD=null;rows.forEach(function(r){if(!r.ev&&!r.o&&r.d>=today&&(!nextD||r.d<nextD))nextD=+r.d});
        var G={a:'מבחני סוף סמסטר · מועדי א׳',b:'מועדי ב׳'},html='<div class="bring"><b>להביא לכל מבחן</b><span class="chk"><span>'+IC_ID+'תעודת זהות</span></span></div>';
        ['a','b'].forEach(function(g){var rs=rows.filter(function(r){return r.g===g});if(!rs.length)return;html+='<h3>'+G[g]+'</h3>';
          rs.forEach(function(r){var past=r.ev?r.d<today:r.o,n=Math.round((r.d-today)/864e5),isNext=!r.ev&&+r.d===nextD;
            var dt='<span class="dt"><b>'+r.d.getDate()+'.'+(r.d.getMonth()+1)+'</b>יום '+DAYS[r.d.getDay()]+'</span>';
            if(r.ev){html+='<div class="r ev'+(past?' past':'')+'">'+dt+'<span class="nm">'+esc(r.t)+'</span><span class="tg"></span></div>';return}
            var tag=past?'עבר':isNext?inDays(n):'בעוד '+n+' ימים';
            html+='<a class="r'+(past?' past':'')+(isNext?' next':'')+'" style="--x:'+COL[r.c][0]+';--xi:'+COL[r.c][1]+'" href="'+ROOT+r.c+'/">'+dt+'<span class="nm"><i></i><span>'+esc(COURSES[r.c].n)+(r.at?'<small class="at">בשעה '+r.at+'</small>':'')+'</span></span><span class="tg">'+tag+'</span></a>'})});
        var KIND={off:'חופש',exam:'בחינות',event:'אירוע',start:''};
        function day(s){return new Date(s+'T00:00:00')}
        function dm(d){return d.getDate()+'.'+(d.getMonth()+1)}
        function list(k){return LUZ[k].map(function(e){var f=day(e[0]),t=e[1]?day(e[1]):f,past=t<today;
          return '<div class="r l k-'+e[3]+(past?' past':'')+'"><span class="dt"><b>'+dm(f)+'</b>'+(e[1]?'<small>עד '+dm(t)+'</small>':'יום '+DAYS[f.getDay()])+'</span><span class="nm">'+esc(e[2])+(e[4]?'<small>'+esc(e[4]).replace(/\d\d:\d\d–\d\d:\d\d/,'<bdi dir="ltr">$&</bdi>')+'</small>':'')+'</span><span class="tg">'+(KIND[e[3]]?'<b>'+KIND[e[3]]+'</b>':'')+'</span></div>'}).join('')}
        var TABS=[['x','מבחנים שלנו'],['a','סמסטר א׳'],['b','סמסטר ב׳'],['s','קיץ']];
        var sec=document.createElement('section');sec.className='cal';sec.id='exams';sec.setAttribute('aria-label','חדר לו״ז סמסטר');
        sec.innerHTML='<div class="room">'+
          '<div class="tabs" role="tablist">'+TABS.map(function(t,i){return '<button type="button" role="tab" data-k="'+t[0]+'" aria-selected="'+(!i)+'">'+t[1]+'</button>'}).join('')+'</div>'+
          TABS.map(function(t,i){return '<div class="pane" role="tabpanel" data-k="'+t[0]+'"'+(i?' hidden':'')+'>'+(i?list(t[0]):html)+'</div>'}).join('')+'</div>'+
          '<a class="full" href="'+ROOT+'assets/files/luz-tashpaz.pdf">הלוח המלא של המכללה (PDF) ←</a><p class="lead">מוצג רק מה שנוגע לימי שלישי ורביעי ולתקופות הבחינות, לפי לוח האקדמית עמק יזרעאל. תאריכים יכולים להשתנות, אז כדאי לבדוק גם בהודעות המכללה.</p>';
        sec.querySelector('.tabs').addEventListener('click',function(e){var k=e.target.getAttribute('data-k');if(!k)return;
          sec.querySelectorAll('.tabs button').forEach(function(b){b.setAttribute('aria-selected',b.getAttribute('data-k')===k)});
          sec.querySelectorAll('.pane').forEach(function(p){p.hidden=p.getAttribute('data-k')!==k})});
        var mn=document.querySelector('main');if(mn)mn.appendChild(sec);
      })();
    }

    /* home page: countdown, continue, search */
    if(isHome){
      var hero=document.querySelector('.hero'),cards2=[];
      var L=get('studyroom-last',null);
      if(L&&L.u&&COURSES[L.c]){var lp2=/learn/.test(L.u)?learnProg(L.c):'';cards2.push('<a href="'+ROOT+L.u+'"><span class="k">להמשיך · '+esc(COURSES[L.c].n)+' · '+ago(L.ts)+'</span><b>'+esc(L.t)+'</b><span class="s">'+(lp2||'לחצו כדי לחזור למקום שבו עצרתם')+'</span><span class="go">←</span></a>')}
      /* next exam: countdown bars at the very top, recounted when the day changes */
      if(hero){
        var nx=document.createElement('section');nx.className='examline';nx.setAttribute('aria-label','המבחן הבא');
        var nxKey='';
        var drawNext=function(){
          var gs=[];upcoming().forEach(function(x){var g=gs[gs.length-1];if(g&&+g.d===+x.d)g.x.push(x);else gs.push({d:x.d,n:x.n,x:[x]})});
          var key=gs.map(function(g){return +g.d+':'+g.n}).join();if(key===nxKey&&nx.innerHTML)return;nxKey=key;
          if(window.srDoor)srDoor(gs.length?gs[0].n:null);
          nx.hidden=!gs.length;if(!gs.length)return;
          var g0=gs[0];
          nx.innerHTML='<span class="q">המבחן הבא '+g0.d.getDate()+'.'+(g0.d.getMonth()+1)+': '+g0.x.map(function(x){return '<a href="'+ROOT+x.c+'/">'+esc(COURSES[x.c].n)+'</a>'+(x.at?' בשעה '+x.at:'')}).join(' <i>+</i> ')+'</span><b>'+inDays(g0.n)+'</b>';
          posters()};
        /* the two courses with the nearest exams get the big posters, first */
        var posters=function(){
          var box=document.querySelector('.posters');if(!box)return;var seen={},order=[];
          upcoming().forEach(function(x){if(!seen[x.c]){seen[x.c]=x;order.push(x.c)}});
          box.querySelectorAll('.when').forEach(function(w){w.remove()});
          order.forEach(function(c){var h=box.querySelector('.c-'+c+' h2');if(!h)return;var x=seen[c],w=document.createElement('span');w.className='when';w.textContent=x.d.getDate()+'.'+(x.d.getMonth()+1)+', '+inDays(x.n);h.parentNode.appendChild(w)});
          if(order.length<2)return;
          box.querySelectorAll('.big').forEach(function(p){p.classList.remove('big')});
          order.slice(0,2).reverse().forEach(function(c){var p=box.querySelector('.c-'+c);if(p){p.classList.add('big');box.insertBefore(p,box.firstChild)}});
        };
        drawNext();(function(t){t.parentNode.insertBefore(nx,t)})(document.querySelector('.top')||hero);
        setInterval(drawNext,60000);document.addEventListener('visibilitychange',function(){if(!document.hidden)drawNext()});
      }
      if(hero){var hs=document.querySelector('.hometools');if(hs)hs.parentNode.insertBefore(searchForm('מושג, חוקר, מודל'),hs)}
      /* a quiet secret: tap the footer name three times, and a small door appears */
      (function(){var fn=document.querySelector('.wrap > .foot span');if(!fn)return;var n=0,t=0,shown=false;fn.style.cursor='default';
        fn.addEventListener('click',function(){var now=Date.now();n=now-t<700?n+1:1;t=now;if(n<3||shown)return;shown=true;
          var d=document.createElement('a');d.href=ROOT+'sheket/';d.className='hdoor';d.setAttribute('aria-label','דלת');
          d.innerHTML='<svg viewBox="0 0 20 28" width="18" height="25" aria-hidden="true" style="filter:drop-shadow(0 0 4px #ffd98a)"><rect x="2" y="1" width="16" height="26" rx="1.5" fill="#ffd98a" opacity=".35" stroke="currentColor" stroke-width="1.6"/><circle cx="5.5" cy="15" r="1.4" fill="currentColor"/></svg>';
          fn.appendChild(d);setTimeout(function(){d.classList.add('fade')},7000);setTimeout(function(){d.remove();shown=false},8200)})})();
      var mainH=document.querySelector('.resume');
      if(cards2.length&&mainH){var nb2=document.createElement('div');nb2.className='nowbar';nb2.innerHTML=cards2.join('');mainH.insertBefore(nb2,mainH.firstChild)}
    }
  });
})();
