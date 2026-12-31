// Builds assets/search-index.json for the site search page.
// Run from the repo root while serving it:  python3 -m http.server 8765 & node tools/build-search.js
// after this script, run python3 tools/concepts.py: it adds the concept pages to the index
const {chromium}=require('playwright');const fs=require('fs');
const BASE=process.env.BASE||'http://localhost:8765/';
const C={ktiva:'כתיבה מדעית',mavo:'מבוא לתקשורת',digital:'תרבות דיגיטלית',psych:'פסיכולוגיה של התקשורת',media:'עיתונאות וכתיבה למדיה'};
const TEXT=['media/tasks/','media/prompt/','media/lesson-0/','media/lesson-1/','media/lesson-2/','media/lesson-3/','media/lesson-4/','media/lesson-5/','media/meeting-1/','media/lesson-6/','media/lesson-7/','media/lesson-9/','media/lesson-10/','media/lesson-11/','ktiva/explained/','ktiva/slides/','ktiva/summary/','ktiva/videos/','ktiva/lessons/','mavo/summary/','mavo/summary-2/','mavo/lesson-9/','mavo/lesson-10/','mavo/lesson-11/','mavo/lesson-12/','mavo/examples/','digital/summary/','digital/glossary/','digital/luddites/','digital/lesson-8/','digital/lesson-9/','digital/margalit/','digital/lesson-10/','digital/lesson-10-short/','digital/lesson-11/','digital/lesson-11-short/','digital/lesson-12/','digital/lesson-12-short/','digital/extras/','psych/lesson-1/','psych/lesson-2/','psych/lesson-3/','psych/lesson-4/','psych/lesson-5/','psych/lesson-6/','psych/lesson-7/','psych/lesson-8/','psych/lesson-9/','psych/summary/'];
const QZ=[['ktiva/exam/','BANK','המבחן לדוגמה של אילת'],['ktiva/learn/','QB','מסע הלימוד'],['ktiva/learn/','LIFE','מסע הלימוד'],['mavo/learn/','QB','צעד אחר צעד'],['digital/learn/','QB','צעד אחר צעד'],['digital/exam-a/','BANK','מבחן לתרגול א׳'],['digital/exam-b/','BANK','מבחן לתרגול ב׳'],['digital/lecturer-exams/','BANK','מבחנים לדוגמה מהמרצה'],['digital/learn/','LIFE','צעד אחר צעד'],['mavo/learn/','LIFE','צעד אחר צעד'],['psych/learn/','QB','צעד אחר צעד'],['psych/learn/','LIFE','צעד אחר צעד']];
const JQ=[['ktiva/quiz/','תרגול שאלות'],['mavo/quiz/','המאגר הקודם'],['mavo/drill/','תרגול שאלות'],['digital/practice/','תרגול שאלות'],['psych/practice/','תרגול שאלות']]; // banks live in bank.json next to each page
const strip=h=>String(h||'').replace(/[\u0591-\u05BD\u05BF-\u05C7]/g,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();await p.route(/googleapis|gstatic/,r=>r.abort());
const out=[];const seenQ=new Set();const seenT=new Set(); // the full summaries repeat the lesson pages: index each text once per course
for(const u of TEXT){await p.goto(BASE+u);await p.waitForTimeout(150);
  const page=await p.evaluate(()=>{const t=document.title.split('·')[0].trim();const items=[];let h2=null,h3=null;
    const main=document.querySelector('main')||document.body;
    main.querySelectorAll('h2,h3,p,li,dd,blockquote,tr').forEach(el=>{
      if(el.closest('nav,.toc,header,.foot,.tea'))return;
      if(location.pathname.includes('/psych/')&&el.closest('#short'))return; // short version repeats the full one
      if(el.tagName==='H2'){h2={id:el.id,t:el.textContent.trim()};h3=null;return}
      if(el.tagName==='H3'){h3={id:el.id,t:el.textContent.trim()};return}
      if(el.tagName==='LI'&&el.querySelector('p,li'))return;
      if(el.tagName==='P'&&el.closest('li,blockquote,td,dd'))return;
      const tx=el.innerText.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g,'').replace(/\s+/g,' ').trim();if(tx.length<25)return;
      const h=h3||h2;items.push({a:h?h.id:'',h:[h2&&h2.t,h3&&h3.t].filter(Boolean).join(' › '),x:tx})});
    return {t,items}});
  const c=u.split('/')[0];
  for(const it of page.items){const tk=c+it.x;if(seenT.has(tk))continue;seenT.add(tk);out.push({k:'s',c,p:page.t,h:it.h,x:it.x,u:u+(it.a?'#'+encodeURIComponent(it.a):'')})}
}
for(const [u,label] of JQ){await p.goto(BASE+u);await p.waitForTimeout(300);
  const arr=await p.evaluate(()=>fetch('bank.json').then(r=>r.json()));const c=u.split('/')[0];
  for(const q of arr){const key=strip(q.q);if(seenQ.has(key))continue;seenQ.add(key);out.push({k:'q',c,p:label,x:strip(q.q),r:strip(q.a[0]),e:strip(q.e).slice(0,420),u})}
}
for(const [u,n,label] of QZ){await p.goto(BASE+u);await p.waitForTimeout(600);
  const arr=await p.evaluate(n=>{try{return eval(n)}catch(e){return []}},n);const c=u.split('/')[0];
  for(const q of arr){let qt,ans,ex;
    if(q.question){qt=q.question;ans=q.options[q.correctIndex];ex=q.explanation}
    else{qt=q.q||q.s;ans=q.a&&q.a[0];ex=q.e}
    if(!qt)continue;const key=strip(qt);if(seenQ.has(key))continue;seenQ.add(key);
    out.push({k:"q",c,p:label,x:strip(qt),r:strip(ans),e:strip(ex).slice(0,420),u})}
}
for(const [u,n] of [['ktiva/learn/','CARDS'],['mavo/learn/','CARDS'],['digital/learn/','CARDS'],['psych/learn/','CARDS'],['digital/cards/','CARDS']]){await p.goto(BASE+u);await p.waitForTimeout(500);
  const arr=await p.evaluate(n=>{try{return eval(n)}catch(e){return []}},n);const c=u.split('/')[0];
  for(const q of arr){const f=Array.isArray(q)?q[1]:q.f,bk=Array.isArray(q)?q[2]:q.b+(q.x?' '+q.x:'');out.push({k:'c',c,p:'כרטיסיות',h:strip(f),x:strip(bk),u:u+(u.includes('learn')?'#cards':'')})}
}
for(const u of ['ktiva/learn/','mavo/learn/','digital/learn/']){await p.goto(BASE+u);await p.waitForTimeout(500);
  const ch=await p.evaluate(()=>CH);const c=u.split('/')[0];
  for(const x of ch)for(const s of x.st||[]){const tx=strip((s.parts||[]).join(' '));if(tx.length<25)continue;out.push({k:'l',c,p:x.t,h:strip(s.h),x:tx.slice(0,900),u:u+'#learn/'+x.id})}
}
fs.writeFileSync('assets/search-index.json',JSON.stringify({v:Date.now(),C,items:out}));
const by={};out.forEach(o=>by[o.k]=(by[o.k]||0)+1);console.log(out.length,by,(fs.statSync('assets/search-index.json').size/1024|0)+'KB');await b.close()})();
