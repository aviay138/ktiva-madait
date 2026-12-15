/* חדר הלימוד: שער כניסה לחברים.
   נטען בכל עמוד. בלי קוד כניסה תקף במכשיר, מוצג מסך תשלום והרשמה במקום תוכן העמוד.
   הזרימה: משלמים בביט בקבוצה, מקלידים אימייל ולוחצים "שילמתי". התראה מגיעה אליך במייל,
   אתה מאשר ב-Supabase (טבלה members, status = approved), והחבר חוזר, מקליד את אותו אימייל ונכנס.
   כל אימייל מאושר יכול לחבר עד 3 מכשירים. הקוד נשמר במכשיר.
   שימו לב: זו נעילה רכה. האתר סטטי, וגולש טכני שיחפש קבצים ישירות עדיין ימצא אותם. */
(function(){
  /* ---------- הגדרות ---------- */
  var CFG={
    ENABLED:true,                 /* false = השער כבוי והאתר פתוח לכולם */
    SB_URL:'https://ukbfkgmkqojkiuxfuyec.supabase.co',
    SB_KEY:'sb_publishable_0MeOTYK7etuMPb20LPVknQ_2hDjj_6b',   /* publishable key, ציבורי מעצם הגדרתו */
    BIT_URL:'https://www.bitpay.co.il/app/share-info?i=luhru3Ad&j=true',   /* קישור הקבוצה בביט */
    PRICE:'30 ₪ לחודש הקרוב',              /* למשל '30 ₪' */
    NOTIFY_EMAIL:'Aviay138@gmail.com',              /* לאן נשלחת התראה על בקשה חדשה (FormSubmit). אפשר גם את הכתובת האקראית שהוא נותן אחרי ההפעלה */
    CONTACT_WA:'972527731544',    /* וואטסאפ לפניות */
    EXEMPT:['/about/accessibility/']   /* עמודים שנשארים פתוחים תמיד */
  };
  var TOKEN_KEY='studyroom-member',VERIFIED_KEY='studyroom-member-checked';
  var root=document.documentElement;
  var SELF=(document.currentScript&&document.currentScript.src)||'';

  if(!CFG.ENABLED)return;
  var path=location.pathname.replace(/index\.html$/,'');
  for(var i=0;i<CFG.EXEMPT.length;i++){if(path.slice(-CFG.EXEMPT[i].length)===CFG.EXEMPT[i])return}

  function getTok(){try{return localStorage.getItem(TOKEN_KEY)||''}catch(e){return ''}}
  function setTok(t){try{if(t)localStorage.setItem(TOKEN_KEY,t);else localStorage.removeItem(TOKEN_KEY)}catch(e){}}
  function rpc(fn,body){
    return fetch(CFG.SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',
      headers:{apikey:CFG.SB_KEY,Authorization:'Bearer '+CFG.SB_KEY,'Content-Type':'application/json'},
      body:JSON.stringify(body)}).then(function(r){return r.ok?r.json():Promise.reject(r.status)});
  }

  /* ---------- מצב: יש קוד במכשיר? ---------- */
  var tok=getTok();
  if(tok){
    /* כניסה מיידית, ובדיקה שקטה פעם בביקור שהקוד עדיין תקף. בלי רשת או בשגיאה נשארים בפנים */
    var checked=false;try{checked=sessionStorage.getItem(VERIFIED_KEY)==='1'}catch(e){}
    if(!checked&&navigator.onLine!==false){
      rpc('check_access',{p_token:tok}).then(function(ok){
        try{sessionStorage.setItem(VERIFIED_KEY,'1')}catch(e){}
        if(ok===false){setTok('');lock()}
      }).catch(function(){});
    }
    return;
  }
  lock();
  /* בטיחות: כל עוד הפונקציות ב-Supabase לא הותקנו (tools/members.sql), האתר נשאר פתוח. אחרי ההתקנה הוא ננעל מעצמו */
  rpc('check_access',{p_token:'-'}).catch(function(st){if(st===404)unlock()});

  /* ---------- נעילה ---------- */
  function lock(){
    if(!document.getElementById('sr-gate-css')){
      var st=document.createElement('style');st.id='sr-gate-css';
      st.textContent=
        'html.sr-locked{overflow:hidden!important}'+
        'html.sr-locked body>*:not(#sr-gate){display:none!important}'+
        'html.sr-locked body{background:var(--paper,#fff)!important}'+
        '#sr-gate{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:var(--paper,#fff);color:var(--ink,#111);font-family:inherit;direction:rtl}'+
        '#sr-gate .w{max-width:560px;margin:0 auto;padding:clamp(24px,6vw,56px) 20px 48px}'+
        '#sr-gate .k{font-family:var(--mono,monospace);font-size:11.5px;letter-spacing:.05em;color:var(--mute,#666);margin:0 0 10px}'+
        '#sr-gate h1{font-family:var(--display,inherit);font-size:clamp(44px,12vw,72px);line-height:.9;margin:0 0 12px;font-weight:700}'+
        '#sr-gate .cute{font-size:18px;font-weight:700;line-height:1.5;margin:0 0 16px}'+
        '#sr-gate p{font-size:16px;line-height:1.6;margin:0 0 14px}'+
        '#sr-gate .step{border:2px solid var(--ink,#111);padding:14px 16px;margin:0 0 14px}'+
        '#sr-gate .step b{display:block;margin:0 0 8px;font-size:17px}'+
        '#sr-gate label{display:block;font-size:14px;margin:0 0 6px}'+
        '#sr-gate input{width:100%;box-sizing:border-box;border:2px solid var(--ink,#111);background:none;color:inherit;font:inherit;padding:10px 12px;direction:ltr;text-align:left;margin:0 0 10px}'+
        '#sr-gate .btn{display:inline-block;border:2px solid var(--ink,#111);background:var(--ink,#111);color:var(--paper,#fff);font:inherit;font-weight:700;padding:10px 16px;cursor:pointer;text-decoration:none;margin:0 0 8px;margin-inline-end:8px}'+
        '#sr-gate .btn.ghost{background:none;color:var(--ink,#111)}'+
        '#sr-gate .btn[disabled]{opacity:.55;cursor:wait}'+
        '#sr-gate .msg{min-height:1.6em;font-size:15px;margin:6px 0 0}'+
        '#sr-gate .msg.err{font-weight:700}'+
        '#sr-gate a.wa{color:inherit}'+
        '#sr-gate :focus-visible{outline:3px solid var(--ink,#111);outline-offset:2px}';
      root.appendChild(st);
    }
    root.classList.add('sr-locked');
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  }
  function unlock(){
    root.classList.remove('sr-locked');
    var g=document.getElementById('sr-gate');if(g)g.remove();
  }

  /* ---------- מסך השער ---------- */
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function build(){
    if(document.getElementById('sr-gate'))return;
    var g=document.createElement('div');g.id='sr-gate';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.setAttribute('aria-labelledby','sr-gate-h');
    var pay=CFG.BIT_URL
      ?'<a class="btn" href="'+esc(CFG.BIT_URL)+'" target="_blank" rel="noopener">לתשלום בביט</a>'
      :'<p class="msg">קישור התשלום עוד לא הוגדר.</p>';
    g.innerHTML=
      '<div class="w">'+
      '<p class="k">חדר הלימוד · כניסה לחברים</p>'+
      '<h1 id="sr-gate-h">חדר הלימוד</h1>'+
      '<p class="cute">היי חברים, התוכן באתר נבנה בהרבה זמן, וגם בקצת כסף על קלוד. אשמח שתשתתפו: 30 ₪ לחודש הקרוב.</p>'+
      '<p>סיכומים, מאגרי שאלות ולימוד צעד אחר צעד לחמישה קורסים: כתיבה מדעית, מבוא לתקשורת, תרבות דיגיטלית, פסיכולוגיה של התקשורת ועיתונאות וכתיבה למדיה.</p>'+
      '<div class="step"><b>1. תשלום בביט'+(CFG.PRICE?' · '+esc(CFG.PRICE):'')+'</b>'+pay+'</div>'+
      '<div class="step"><b>2. האימייל שלכם</b>'+
        '<label for="sr-email">האימייל שבו תיכנסו לאתר</label>'+
        '<input id="sr-email" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com">'+
        '<button type="button" class="btn" id="sr-paid">שילמתי, אשרו אותי</button>'+
        '<button type="button" class="btn ghost" id="sr-enter">כבר אושרתי, כניסה</button>'+
        '<p class="msg" id="sr-msg" role="status" aria-live="polite"></p>'+
      '</div>'+
      '<p class="k">אחרי התשלום אני מאשר ידנית, בדרך כלל תוך יום. כשמאשרים, חוזרים לכאן, מקלידים את אותו אימייל ולוחצים "כבר אושרתי".</p>'+
      '<p><a class="wa" href="https://wa.me/'+esc(CFG.CONTACT_WA)+'" target="_blank" rel="noopener">שאלה או בעיה? וואטסאפ</a> · <a class="wa" href="'+relRoot()+'about/accessibility/">הצהרת נגישות</a></p>'+
      '</div>';
    document.body.appendChild(g);
    var email=g.querySelector('#sr-email'),msg=g.querySelector('#sr-msg'),paid=g.querySelector('#sr-paid'),enter=g.querySelector('#sr-enter');
    function say(t,err){msg.textContent=t;msg.className='msg'+(err?' err':'')}
    function val(){var v=(email.value||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){say('כתבו אימייל תקין.',true);email.focus();return ''}return v}
    function busy(b){paid.disabled=enter.disabled=b}

    paid.onclick=function(){
      var v=val();if(!v)return;busy(true);say('שולח...');
      rpc('request_access',{p_email:v}).then(function(r){
        if(r==='new')notify(v);
        if(r==='approved')say('האימייל הזה כבר מאושר. לחצו "כבר אושרתי, כניסה".');
        else say('קיבלתי, תודה. אחרי שאאשר, חוזרים לכאן ולוחצים "כבר אושרתי, כניסה".');
      }).catch(function(){say('לא הצלחתי לשלוח כרגע. נסו שוב, או כתבו לי בוואטסאפ.',true)}).then(function(){busy(false)});
    };
    enter.onclick=function(){
      var v=val();if(!v)return;busy(true);say('בודק...');
      rpc('claim_access',{p_email:v}).then(function(r){
        if(typeof r==='string'&&r.indexOf('ok:')===0){setTok(r.slice(3));try{sessionStorage.setItem(VERIFIED_KEY,'1')}catch(e){}unlock();return}
        if(r==='pending')say('עוד לא אושרתם. אם שילמתם, לחצו "שילמתי, אשרו אותי" ואחכה לכם.',true);
        else if(r==='limit')say('האימייל הזה כבר חובר ל-3 מכשירים. כתבו לי בוואטסאפ ואאפס.',true);
        else say('האימייל הזה לא מוכר לי. שלמו, ואז לחצו "שילמתי, אשרו אותי".',true);
      }).catch(function(){say('לא הצלחתי להתחבר כרגע. נסו שוב עוד רגע.',true)}).then(function(){busy(false)});
    };
    email.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();enter.click()}});
  }

  function relRoot(){
    return SELF?SELF.replace(/assets\/gate\.js.*$/,''):'/';
  }
  /* התראה במייל על בקשה חדשה (FormSubmit). בפעם הראשונה הוא שולח אליך מייל הפעלה */
  function notify(v){
    if(!CFG.NOTIFY_EMAIL)return;
    try{fetch('https://formsubmit.co/ajax/'+encodeURIComponent(CFG.NOTIFY_EMAIL),{method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({_subject:'חדר הלימוד: בקשת כניסה חדשה',email:v,message:'מישהו לחץ "שילמתי" בחדר הלימוד: '+v+'. בדוק בקבוצת הביט, ואם שילם, אשר ב-Supabase (טבלה members, status = approved).'})}).catch(function(){})}catch(e){}
  }
})();
