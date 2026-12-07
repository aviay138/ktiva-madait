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
    ktiva:{n:'כתיבה מדעית',src:'לפי דף המיקוד ומצגות הקורס',items:[['explained/','הסיכום המוסבר'],['summary/','הסיכום המלא'],['lessons/','סיכום לפי שיעורים'],['videos/','המפגשים המקוונים'],['slides/','המצגות בלבד'],['learn/','צעד אחר צעד'],['quiz/','מאגר שאלות'],['exam/','המבחן לדוגמה']],learn:['sw-done',9]},
    mavo:{n:'מבוא לתקשורת',src:'לפי המצגות ודגשי המרצה',items:[['summary/','סיכום כל החומר'],['summary-2/','סיכום למבחן השני'],['learn/','שלוש מסורות'],['quiz/','מאגר שאלות'],['hard/','150 שאלות קשות'],['hai/','השאלות של חי'],['memory/','זיכרון חוקרים']],learn:['study-done-v2',9]},
    digital:{n:'תרבות דיגיטלית',src:'לפי המצגות וקריאות החובה',items:[['summary/','סיכום זורם'],['glossary/','מילון מא׳ עד ת׳'],['extras/','פרטים שוליים'],['luddites/','הלודיטים'],['lesson-8/','שיעור 8: ויקיפדיה'],['practice/','המתרגל'],['set1/','סט שאלות 1'],['set2/','סט שאלות 2']]},
    psych:{n:'פסיכולוגיה של התקשורת',src:'לפי סיכומי השיעורים',items:[['lesson-1/','שיעור 1'],['lesson-2/','שיעור 2'],['lesson-3/','שיעור 3'],['lesson-4/','שיעור 4'],['lesson-5/','שיעור 5']]}
  };
  /* Exam dates (YYYY-MM-DD). Add a date here and the countdown appears on the home page and the course page. */
  var EXAMS=[
    {c:'ktiva',d:'2026-12-08',t:'מבחן אמצע'}
  ];

  var course=COURSES[parts[0]]?parts[0]:null;
  var sub=course&&parts[1]?parts[1]+'/':null;
  var isHome=rel===''||rel==='index.html';
  var isSearch=parts[0]==='search';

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
    if(!document.querySelector('meta[name=theme-color]'))head('meta',{name:'theme-color',content:'#f1eee6'});
  }catch(e){}
  /* shared leaderboard on question banks and exams */
  var BOARD_PAGES=['ktiva/quiz/','ktiva/exam/','mavo/quiz/','mavo/hard/','mavo/hai/','digital/practice/','digital/set1/','digital/set2/'];
  if(BOARD_PAGES.indexOf(rel)>-1){var bs=document.createElement('script');bs.src=ROOT+'assets/board.js?v=3';bs.defer=true;document.head.appendChild(bs)}
  (function(){var ss=document.createElement('script');ss.src=ROOT+'assets/study.js?v=7';ss.defer=true;document.head.appendChild(ss)})();
  /* GoatCounter: anonymous visit counts (no cookies). Dashboard: https://heder-limud.goatcounter.com */
  if(/github\.io$/.test(location.hostname)){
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
  function upcoming(c){var now=new Date();now.setHours(0,0,0,0);return EXAMS.filter(function(x){return !c||x.c===c}).map(function(x){var d=new Date(x.d+'T00:00:00');return {c:x.c,t:x.t,d:d,n:Math.round((d-now)/864e5)}}).filter(function(x){return x.n>=0&&x.n<=90}).sort(function(a,b){return a.n-b.n})}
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
  '.sitefoot{max-width:1080px;margin:0 auto;padding:14px 20px 120px;font-family:var(--sans);font-size:13.5px;line-height:1.6;color:var(--mute)}.sitefoot.pad{padding-bottom:170px}.sitefoot a{color:var(--ink);font-weight:700}'+
  '.nowbar{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin:26px 0 8px}'+
  '.nowbar a{display:flex;flex-direction:column;gap:2px;border:2px solid var(--ink);padding:14px 16px;text-decoration:none;color:var(--ink);background:var(--paper);transition:transform .12s,box-shadow .12s;position:relative}'+
  '.nowbar a:hover{transform:translate(3px,-3px);box-shadow:-6px 6px 0 var(--ink)}'+
  '.nowbar .k{font-family:var(--mono);font-size:11.5px;letter-spacing:.05em}'+
  '.nowbar b{font-family:var(--display);font-size:40px;line-height:.9;font-weight:700}'+
  '.nowbar span.s{font-size:14px;color:var(--mute)}'+
  '.nowbar a.ex{background:var(--x);color:var(--xi)}.nowbar a.ex span.s{color:inherit;opacity:.85}'+
  '.nowbar a .go{position:absolute;left:14px;bottom:10px;font-size:22px}'+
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
  CSS+='.themebtn.ico{padding:0!important;width:44px;height:44px;display:inline-grid;place-items:center;line-height:0}.themebtn.ico svg{display:block}';
  var COL={ktiva:['#ff4a1c','#121212'],mavo:['#2b3bff','#fff'],digital:['#c6f432','#121212'],psych:['#b5135f','#fff']};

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
    if(body.classList.contains('app')&&strip){
      var holder=strip.lastElementChild&&strip.lastElementChild.tagName==='SPAN'?strip.lastElementChild:strip.appendChild(document.createElement('span'));
      holder.className='tb';holder.textContent='';if(al)holder.appendChild(al);if(sl)holder.appendChild(sl);holder.appendChild(b);
    }else{
      body.appendChild(b);
      if(sl&&strip){var last=strip.lastElementChild||strip;last.insertBefore(sl,last.firstChild)}
      if(al&&strip){var last2=strip.lastElementChild||strip;last2.insertBefore(al,last2.firstChild)}
    }

    /* disclaimer line on every page */
    if(!/^about\//.test(rel)){var sf=document.createElement('p');sf.className='sitefoot';
      if(document.getElementById('bar')||document.querySelector('body > .nav'))sf.className+=' pad';
      sf.innerHTML='חדר הלימוד הוא אתר עזר <b>לא רשמי</b> שבנה אביחי אהרוני, סטודנט, בעזרת בינה מלאכותית. יכולות להיות פה טעויות, אז אם משהו נראה לכם מוזר, שווה להציץ גם בחומר של הקורס. <a href="'+ROOT+'about/">קצת עליי, פרטיות וכוס תה ←</a>';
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
      upcoming(course).forEach(function(x){cards.push('<a class="ex" style="--x:'+COL[x.c][0]+';--xi:'+COL[x.c][1]+'" href="'+ROOT+course+'/'+(COURSES[course].items.filter(function(i){return /quiz|practice/.test(i[0])})[0]||['',''])[0]+'"><span class="k">'+esc(x.t)+' · '+dstr(x.d)+'</span><b>'+inDays(x.n)+'</b><span class="s">לתרגל עכשיו</span><span class="go">←</span></a>')});
      var last=get('studyroom-last-'+course,null);
      if(last&&last.u){var lp=/learn/.test(last.u)?learnProg(course):'';cards.push('<a href="'+ROOT+last.u+'"><span class="k">להמשיך מאיפה שעצרת · '+ago(last.ts)+'</span><b>'+esc(last.t)+'</b><span class="s">'+(lp||'לחצו כדי לחזור')+'</span><span class="go">←</span></a>')}
      if(cards.length&&main){var nb=document.createElement('div');nb.className='nowbar';nb.innerHTML=cards.join('');main.insertBefore(nb,main.firstChild)}
      var ch=document.querySelector('.chead .wrap');if(ch)ch.appendChild(searchForm('חיפוש ב'+COURSES[course].n+': מושג, חוקר, מודל…',course));
      var meta=document.querySelector('.chead .meta');if(meta){var s=document.createElement('span');s.textContent=COURSES[course].src;meta.appendChild(s)}
    }

    /* home page: countdown, continue, search */
    if(isHome){
      var hero=document.querySelector('.hero'),cards2=[];
      upcoming().forEach(function(x){cards2.push('<a class="ex" style="--x:'+COL[x.c][0]+';--xi:'+COL[x.c][1]+'" href="'+ROOT+x.c+'/"><span class="k">'+esc(COURSES[x.c].n)+' · '+esc(x.t)+'</span><b>'+inDays(x.n)+'</b><span class="s">'+dstr(x.d)+'</span><span class="go">←</span></a>')});
      var L=get('studyroom-last',null);
      if(L&&L.u&&COURSES[L.c]){var lp2=/learn/.test(L.u)?learnProg(L.c):'';cards2.push('<a href="'+ROOT+L.u+'"><span class="k">להמשיך · '+esc(COURSES[L.c].n)+' · '+ago(L.ts)+'</span><b>'+esc(L.t)+'</b><span class="s">'+(lp2||'לחצו כדי לחזור למקום שבו עצרתם')+'</span><span class="go">←</span></a>')}
      if(hero){hero.appendChild(searchForm('מה לחפש? מושג, חוקר, מודל, שאלה…'))}
      if(hero&&!standalone()){
        var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
        var ib=document.createElement('div');ib.className='installbox';
        ib.innerHTML='<button type="button">הוספה למסך הבית</button><div class="tip" hidden></div>';
        var tip=ib.querySelector('.tip');
        ib.querySelector('button').onclick=function(){
          if(installEvt){installEvt.prompt();installEvt.userChoice.then(function(){installEvt=null});return}
          tip.hidden=false;
          tip.innerHTML=ios?'בספארי: <b>⋯</b> ← <b>שיתוף</b> ← <b>הוספה למסך הבית</b>':'בכרום: <b>⋮</b> ← <b>הוספה למסך הבית</b>';
        };
        hero.appendChild(ib);
      }
      var mainH=document.querySelector('main');
      if(cards2.length&&mainH){var nb2=document.createElement('div');nb2.className='nowbar';nb2.innerHTML=cards2.join('');mainH.insertBefore(nb2,mainH.firstChild)}
    }
  });
})();
