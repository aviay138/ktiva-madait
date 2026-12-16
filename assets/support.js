/* חדר הלימוד: פינת תמיכה באתר.
   כפתור קטן וקבוע בפינה, וכרטיס חמים שמחליק פנימה פעם בביקור ופותח את קבוצת הביט.
   האתר נשאר פתוח לכולם. אפשר לסגור, וזה נזכר ל-14 יום. לא מופיע בעמודי התרגול והמבחנים, כדי לא להפריע. */
(function(){
  var BIT_URL='https://www.bitpay.co.il/app/share-info?i=luhru3Ad&j=true';   /* קבוצת הביט לתמיכה */
  var DISMISS_KEY='studyroom-support-dismissed',SEEN_KEY='studyroom-support-seen',DAYS=14,DELAY=7000;

  function ready(f){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()}
  ready(function(){
    var b=document.body;
    if(!b||b.classList.contains('app')||document.getElementById('sr-support'))return;   /* עמודי תרגול ומבחנים: בלי הפרעות */
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

    var st=document.createElement('style');
    st.textContent=
      '#sr-support{position:fixed;inset-inline-start:14px;inset-block-end:14px;z-index:900;font-family:inherit;direction:rtl}'+
      '#sr-support .pill{display:flex;align-items:center;gap:8px;border:2px solid var(--ink,#111);background:var(--paper,#fff);color:var(--ink,#111);font:inherit;font-weight:700;font-size:15px;padding:9px 14px;cursor:pointer;box-shadow:3px 3px 0 var(--ink,#111)}'+
      '#sr-support .card{position:absolute;inset-inline-start:0;inset-block-end:54px;width:min(340px,calc(100vw - 28px));box-sizing:border-box;border:2px solid var(--ink,#111);background:var(--paper,#fff);color:var(--ink,#111);padding:16px 16px 14px;box-shadow:5px 5px 0 var(--ink,#111);'+
        'transform:translateY(14px);opacity:0;visibility:hidden;'+(reduce?'':'transition:transform .35s ease,opacity .35s ease,visibility .35s;')+'}'+
      '#sr-support.open .card{transform:none;opacity:1;visibility:visible}'+
      '#sr-support h2{font-family:var(--display,inherit);font-size:30px;line-height:1;margin:0 0 8px;font-weight:700}'+
      '#sr-support p{font-size:15.5px;line-height:1.6;margin:0 0 12px}'+
      '#sr-support p.s{font-size:13.5px;color:var(--mute,#666);margin:10px 0 0}'+
      '#sr-support .go{display:inline-block;border:2px solid var(--ink,#111);background:var(--ink,#111);color:var(--paper,#fff);font:inherit;font-weight:700;padding:9px 16px;text-decoration:none;margin-inline-end:8px}'+
      '#sr-support .later{border:2px solid var(--ink,#111);background:none;color:inherit;font:inherit;padding:7px 12px;cursor:pointer}'+
      '#sr-support :focus-visible{outline:3px solid var(--ink,#111);outline-offset:2px}'+
      '@media print{#sr-support{display:none}}';
    document.head.appendChild(st);

    var w=document.createElement('div');w.id='sr-support';
    w.innerHTML=
      '<div class="card" id="sr-support-card" role="region" aria-label="תמיכה באתר">'+
        '<h2>היי חברים</h2>'+
        '<p>האתר הזה נבנה בהרבה שעות, וגם בקצת כסף על קלוד. אם הוא עוזר לכם ללמוד, אשמח לתמיכה קטנה, כל סכום, כדי שיוכל להמשיך ולגדול.</p>'+
        '<a class="go" href="'+BIT_URL+'" target="_blank" rel="noopener">לתמיכה בביט</a>'+
        '<button type="button" class="later">אולי בהמשך</button>'+
        '<p class="s">בלי שום חובה. האתר נשאר פתוח לכולם, ותודה שאתם כאן.</p>'+
      '</div>'+
      '<button type="button" class="pill" aria-expanded="false" aria-controls="sr-support-card">☕ תמיכה באתר</button>';
    b.appendChild(w);

    var pill=w.querySelector('.pill'),later=w.querySelector('.later');
    function open(v){w.classList.toggle('open',v);pill.setAttribute('aria-expanded',v?'true':'false')}
    function dismiss(){open(false);try{localStorage.setItem(DISMISS_KEY,String(Date.now()))}catch(e){}}
    pill.onclick=function(){open(!w.classList.contains('open'))};
    later.onclick=dismiss;
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&w.classList.contains('open'))dismiss()});

    /* החלקה אוטומטית: פעם אחת בביקור, ולא אם סגרו לאחרונה */
    var skip=false;
    try{
      var d=parseInt(localStorage.getItem(DISMISS_KEY)||'0',10);
      if(d&&Date.now()-d<DAYS*864e5)skip=true;
      if(sessionStorage.getItem(SEEN_KEY))skip=true;
    }catch(e){}
    if(!skip)setTimeout(function(){
      try{sessionStorage.setItem(SEEN_KEY,'1')}catch(e){}
      if(!w.classList.contains('open'))open(true);
    },DELAY);
  });
})();
