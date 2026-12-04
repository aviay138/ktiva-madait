/* חדר הלימוד: לוח תוצאות משותף למאגרי השאלות ולמבחנים.
   כל עמוד שאלות קורא ל-SRScore(correct, total) כשהתרגול מסתיים.
   השמות והציונים נשמרים ב-Supabase (טבלה scores, תצוגה leaderboard). */
(function(){
  var SB_URL='https://ukbfkgmkqojkiuxfuyec.supabase.co';   /* https://xxxx.supabase.co */
  var SB_KEY='sb_publishable_0MeOTYK7etuMPb20LPVknQ_2hDjj_6b';   /* publishable / anon key, public by design */
  var NAMEKEY='studyroom-name';
  var ROOT=(document.currentScript&&document.currentScript.src||'').replace(/assets\/board\.js.*$/,'');
  var rel=location.href.split('#')[0].split('?')[0];
  rel=rel.indexOf(ROOT)===0?rel.slice(ROOT.length):location.pathname;
  var QUIZ=rel.replace(/index\.html$/,'').replace(/^\/+|\/+$/g,'');
  var on=!!(SB_URL&&SB_KEY);

  function getName(){try{return localStorage.getItem(NAMEKEY)||''}catch(e){return ''}}
  function setName(n){try{localStorage.setItem(NAMEKEY,n)}catch(e){}}
  function clean(n){return String(n||'').replace(/\s+/g,' ').trim().slice(0,24)}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function api(path,opt){
    opt=opt||{};opt.headers=Object.assign({apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},opt.headers||{});
    return fetch(SB_URL+'/rest/v1/'+path,opt);
  }

  var CSS=
  '.srname{border:2px solid var(--ink);background:var(--paper);padding:12px 14px;margin:0 0 18px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:15px}'+
  '.srname b{font-weight:700}.srname .k{font-family:var(--mono);font-size:11.5px;letter-spacing:.05em;color:var(--mute);flex-basis:100%}'+
  '.srname input{flex:1;min-width:140px;border:2px solid var(--ink);background:none;color:var(--ink);font:inherit;padding:8px 10px}'+
  '.srname button,.srboard button{border:2px solid var(--ink);background:var(--ink);color:var(--paper);font:inherit;font-weight:700;padding:8px 14px;cursor:pointer}'+
  '.srname button.ghost{background:none;color:var(--ink);padding:4px 10px;font-weight:500}'+
  '.srboard{border-top:2px solid var(--ink);margin:36px 0 10px;padding-top:16px}'+
  '.srboard h2{font-family:var(--display);font-size:44px;line-height:.9;margin:0 0 4px}'+
  '.srboard .sub{color:var(--mute);font-size:14px;margin:0 0 12px}'+
  '.srboard table{width:100%;border-collapse:collapse;font-size:16px}'+
  '.srboard th{font-family:var(--mono);font-size:11.5px;letter-spacing:.05em;font-weight:500;text-align:start;color:var(--mute);border-bottom:2px solid var(--ink);padding:6px 4px}'+
  '.srboard td{padding:9px 4px;border-bottom:1px solid color-mix(in srgb,var(--ink) 20%,transparent)}'+
  '.srboard td.n{font-family:var(--mono);width:2.5em}.srboard td.p{font-weight:700}'+
  '.srboard tr.me td{background:color-mix(in srgb,var(--ink) 8%,transparent)}.srboard tr.me td:nth-child(2):after{content:" · את/ה";color:var(--mute);font-size:13px}'+
  '.srboard .empty{color:var(--mute)}'+
  '.srsent{margin:14px 0 0;font-size:15px;color:var(--mute)}.srsent b{color:var(--ink)}'+
  '.srsent input{border:2px solid var(--ink);background:none;color:var(--ink);font:inherit;padding:6px 8px;margin-inline-end:6px}'+
  '.srsent button{border:2px solid var(--ink);background:var(--ink);color:var(--paper);font:inherit;font-weight:700;padding:6px 12px;cursor:pointer}';

  var board=null,nameBox=null;

  function drawName(){
    if(!nameBox)return;var n=getName();
    if(n){
      nameBox.innerHTML='<span>משתתף/ת בלוח התוצאות בתור <b>'+esc(n)+'</b></span><button type="button" class="ghost">שינוי שם</button>';
      nameBox.querySelector('button').onclick=function(){setName('');drawName();var i=nameBox.querySelector('input');if(i)i.focus()};
    }else{
      nameBox.innerHTML='<span class="k">לוח התוצאות</span><input type="text" maxlength="24" placeholder="השם שיופיע בלוח (אפשר כינוי)" aria-label="השם שלך בלוח התוצאות"><button type="button">שמירה</button>';
      var inp=nameBox.querySelector('input');
      function save(){var v=clean(inp.value);if(!v){inp.focus();return}setName(v);drawName();loadBoard()}
      nameBox.querySelector('button').onclick=save;
      inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();save()}});
    }
  }

  function loadBoard(){
    if(!board)return;
    var body=board.querySelector('tbody');
    api('leaderboard?select=name,best,answered&quiz=eq.'+encodeURIComponent(QUIZ)+'&order=best.desc,answered.desc&limit=30')
      .then(function(r){return r.ok?r.json():Promise.reject(r.status)})
      .then(function(rows){
        var me=getName();
        if(!rows.length){body.innerHTML='<tr><td colspan="4" class="empty">עוד אין תוצאות. מי ראשון?</td></tr>';return}
        body.innerHTML=rows.map(function(r,i){return '<tr'+(r.name===me?' class="me"':'')+'><td class="n">'+(i+1)+'</td><td>'+esc(r.name)+'</td><td class="p">'+r.best+'%</td><td>'+r.answered+'</td></tr>'}).join('');
      })
      .catch(function(){body.innerHTML='<tr><td colspan="4" class="empty">לא הצלחתי לטעון את הלוח כרגע.</td></tr>'});
  }

  var lastSent='';
  function send(c,n,where){
    var name=getName();var key=name+'|'+c+'|'+n;
    if(Date.now()-(+lastSent.split('#')[1]||0)<4000&&lastSent.split('#')[0]===key)return;
    lastSent=key+'#'+Date.now();
    api('scores',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({quiz:QUIZ,name:name,correct:c,total:n})})
      .then(function(r){
        if(where)where.innerHTML=r.ok?'נשמר בלוח התוצאות בתור <b>'+esc(name)+'</b>: '+Math.round(c/n*100)+'%, '+n+' שאלות.':'לא הצלחתי לשמור בלוח כרגע.';
        loadBoard();
      })
      .catch(function(){if(where)where.textContent='לא הצלחתי לשמור בלוח כרגע.'});
  }

  /* called by each quiz page when a round ends */
  window.SRScore=function(c,n){
    if(!on)return;c=+c||0;n=+n||0;if(n<1||c<0||c>n)return;
    var spot=document.querySelector('#scoreline,#raw')||document.querySelector('.res');
    var note=document.createElement('p');note.className='srsent';
    var old=document.querySelector('.srsent');if(old)old.remove();
    if(spot&&spot.parentNode)spot.parentNode.insertBefore(note,spot.nextSibling);
    if(getName()){note.textContent='שומר בלוח התוצאות…';send(c,n,note);return}
    note.innerHTML='רוצה להופיע בלוח התוצאות? <input type="text" maxlength="24" placeholder="שם או כינוי" aria-label="שם ללוח התוצאות"><button type="button">שמירה</button>';
    var inp=note.querySelector('input');
    function go(){var v=clean(inp.value);if(!v){inp.focus();return}setName(v);drawName();note.textContent='שומר…';send(c,n,note)}
    note.querySelector('button').onclick=go;
    inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go()}});
  };

  if(!on)return;
  function init(){
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var first=document.querySelector('#setup')||document.querySelector('#start')||document.querySelector('main > .score')||document.querySelector('#stage');
    var host=first&&first.parentNode||document.querySelector('main')||document.body;
    nameBox=document.createElement('div');nameBox.className='srname';
    if(first)host.insertBefore(nameBox,first);else host.insertBefore(nameBox,host.firstChild);
    drawName();
    board=document.createElement('section');board.className='srboard';board.setAttribute('aria-label','לוח התוצאות');
    board.innerHTML='<h2>לוח התוצאות</h2><p class="sub">הציון הכי טוב של כל משתתף/ת, וכמה שאלות ענו בסך הכול.</p><table><thead><tr><th>#</th><th>שם</th><th>ציון הכי טוב</th><th>שאלות שענו</th></tr></thead><tbody><tr><td colspan="4" class="empty">טוען…</td></tr></tbody></table>';
    host.appendChild(board);
    loadBoard();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
