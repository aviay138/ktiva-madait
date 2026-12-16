/* "מה חדש" בדף הבית: נפתח פעם אחת אחרי כל עדכון, ונסגר לבד אחרי כמה שניות.
   לעדכון חדש: לשנות את V ואת הרשימה. */
(function(){
  var V='2026-12-16',KEY='whatsnew-seen',M='mavo/';
  var NEW=[
    ['drill/','שאלות לפי נושא','398 שאלות יישום ב־22 נושאים. בוחרים כמה נושאים יחד, ורואים מה כבר עניתם ומה לא.'],
    ['examples/','כל נושא בדוגמה','הרעיון, דוגמאות מהחיים, וכפתור לעוד דוגמה קשה.'],
    ['lesson-10/','סיכום שיעור 10','גישות טכנולוגיות, עם מעבר בין סיכום מלא למקוצר.'],
    ['lesson-9/','סיכום שיעור 9','נכתב מחדש ובהיר יותר, גם כן במלא ובמקוצר.'],
    ['learn/','זירת האימון','התקדמות לפי נושא, והתרגולים הקודמים בתיקייה אחת.']];
  var MORE=[['timeline/','ציר זמן','המסורות, החוקרים והאסכולות לפי הסדר'],['learn/','צעד אחר צעד','לימוד בשלבים'],['memory/','זיכרון חוקרים','משחק התאמה'],['summary/','סיכום כל החומר','שיעורים 1–7'],['summary-2/','סיכום למבחן השני','']];
  function li(x){return '<li><a href="'+M+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></a></li>'}
  var st=document.createElement('style');st.textContent=
    '.wn{direction:rtl;width:min(560px,calc(100vw - 24px));max-height:85vh;padding:0;border:2px solid var(--ink,#121212);background:var(--paper,#f1eee6);color:var(--ink,#121212);box-shadow:-6px 6px 0 var(--ink,#121212)}'+
    '.wn::backdrop{background:rgba(0,0,0,.55)}.wn .in{padding:18px}.wn h2{margin:0 0 4px;font-size:30px}.wn h3{margin:20px 0 6px;font-size:18px}.wn ul{list-style:none;margin:0;padding:0}'+
    '.wn li a{display:block;padding:10px 0;border-bottom:1px solid currentColor;color:inherit;text-decoration:none}.wn li b{display:block;font-size:17px}.wn li span{display:block;font-size:14px;opacity:.8}'+
    '.wn .ok{font:inherit;font-weight:700;padding:11px 16px;border:2px solid var(--ink,#121212);cursor:pointer}.wn .ok{width:100%;margin-top:18px;background:var(--ink,#121212);color:var(--paper,#fff)}.wn .tm{position:sticky;top:0;height:5px;background:currentColor;animation:wnt 8s linear forwards;transform-origin:right}@keyframes wnt{to{transform:scaleX(0)}}';
  document.head.appendChild(st);
  var d=document.createElement('dialog');d.className='wn';d.setAttribute('aria-label','מה חדש באתר');
  d.innerHTML='<div class="tm"></div><div class="in"><h2 tabindex="-1" autofocus>מה חדש באתר</h2><p>עדכון 16.12 · מבוא לתקשורת</p><ul>'+NEW.map(li).join('')+'</ul>'+
    '<p>ובנייד הכפתורים הצפים כבר לא מסתירים את הטקסט.</p><h3>עוד דברים שיש באתר</h3><ul>'+MORE.map(li).join('')+'</ul><button type="button" class="ok">הבנתי, להיכנס לאתר</button></div>';
  document.body.appendChild(d);
  function seen(){try{localStorage.setItem(KEY,V)}catch(e){}}
  // קופץ לרגע ונסגר לבד, אלא אם נוגעים בו
  var timer=0;
  function keep(){clearTimeout(timer);var bar=d.querySelector('.tm');if(bar)bar.remove()}
  function open(){if(!d.showModal)return;d.showModal();d.scrollTop=0;timer=setTimeout(function(){d.close()},8000)}
  ['pointerdown','keydown','wheel','touchstart'].forEach(function(t){d.addEventListener(t,keep,{passive:true})});
  d.querySelector('.ok').onclick=function(){d.close()};
  d.addEventListener('close',seen);d.addEventListener('click',function(e){if(e.target===d)d.close();if(e.target.closest('a'))seen()});
  var last;try{last=localStorage.getItem(KEY)}catch(e){}
  if(last!==V)open();
})();
