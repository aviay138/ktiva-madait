/* חדר הלימוד: "שאלו את הסיכומים".
   Free smart search over the site's own summaries (assets/search-index.json), no AI that writes text:
   a question goes in, the passages that answer it come out, each with a link to the exact place in the summary.
   Also used by the quiz pages: after a wrong answer, a link to where the topic is explained.
   window.SRAsk = {load(), ask(query, {course, kinds, n}), related(text, course), norm()} */
(function(){
  if(window.SRAsk)return;
  var me=document.currentScript;
  var ROOT=me&&me.src?me.src.replace(/assets\/ask\.js.*$/,''):'../';
  var NAMES={ktiva:'כתיבה מדעית',mavo:'מבוא לתקשורת',digital:'תרבות דיגיטלית',psych:'פסיכולוגיה של התקשורת',media:'עיתונאות וכתיבה למדיה'};
  var STOP={};('של את על עם זה זו זאת הוא היא הם הן מה מי איך למה מדוע כי אם לא כן או גם רק יש אין כל אבל אז עוד כמו בין אל לפי היה הייתה היו להיות אני אנחנו אתה אתם שלו שלה שלהם יותר מאוד כך לו לה להם בו בה בהם אותו אותה אותם עד כדי אחד אחת שני שתי הזה הזאת האלה אלה מתי איפה איזה איזו האם הכי פי ממש עצמו').split(' ').forEach(function(w){STOP[w]=1});
  var PRE='והבלמשכ';

  function norm(s){return String(s||'').toLowerCase()
    .replace(/[֑-ׇ]/g,'')
    .replace(/ך/g,'כ').replace(/ם/g,'מ').replace(/ן/g,'נ').replace(/ף/g,'פ').replace(/ץ/g,'צ')
    .replace(/[״"׳'`’‘”“]/g,'')
    .replace(/[^a-z0-9א-ת]+/g,' ').trim()}
  /* a word and its likely stems: strip up to two prefix letters (ו, ה, ב, ל, מ, ש, כ) and a plural suffix */
  function stems(w){
    var out=[w];if(/^[a-z0-9]+$/.test(w))return out;
    var a=w;
    for(var i=0;i<2&&a.length>4&&PRE.indexOf(a[0])>-1;i++){a=a.slice(1);out.push(a)}
    out.slice().forEach(function(x){if(x.length>5&&/(ימ|ות)$/.test(x))out.push(x.slice(0,-2));if(x.length>4&&/(ית|יה)$/.test(x))out.push(x.slice(0,-1))});
    return out}
  function terms(text){var r=[];norm(text).split(' ').forEach(function(w){if(w.length<2||STOP[w])return;stems(w).forEach(function(s){if(s.length>1&&!STOP[s])r.push(s)})});return r}

  var D=null,DF={},AVG=1,P=null;
  function load(){
    if(P)return P;
    P=fetch(ROOT+'assets/search-index.json').then(function(r){return r.json()}).then(function(j){
      D=[];var tot=0;
      j.items.forEach(function(it){
        if(it.k==='q')return;
        var tf={},len=0;
        function add(t,w){terms(t).forEach(function(s){tf[s]=(tf[s]||0)+w;len+=w})}
        add(it.h||'',3);add(it.p||'',1);add(it.x||'',1);
        for(var s in tf)DF[s]=(DF[s]||0)+1;
        tot+=len;D.push({it:it,tf:tf,len:len});
      });
      AVG=tot/Math.max(1,D.length);return D});
    return P}

  function words(q){var r=[];norm(q).split(' ').forEach(function(w){if(w.length<2||STOP[w])return;var st=stems(w).filter(function(s){return s.length>1&&!STOP[s]});if(st.length)r.push(st)});return r}
  function score(q,kinds,course){
    var qs=terms(q);if(!qs.length)return[];var W=words(q);
    var seen={},uq=[];qs.forEach(function(s){if(!seen[s]){seen[s]=1;uq.push(s)}});
    var N=D.length,res=[];
    D.forEach(function(d){
      if(course&&d.it.c!==course)return;
      if(kinds&&kinds.indexOf(d.it.k)<0)return;
      var sc=0,hit=0;
      uq.forEach(function(s){var f=d.tf[s];if(!f)return;hit++;var idf=Math.log(1+(N-DF[s]+.5)/(DF[s]+.5));sc+=idf*f*2.2/(f+1.2*(.25+.75*d.len/AVG))});
      if(sc<=0)return;var wh=0;W.forEach(function(st){if(st.some(function(s){return d.tf[s]}))wh++});var fr=wh/W.length;
      res.push({d:d,sc:sc*(.5+.5*fr),hit:hit,fr:fr});
    });
    res.sort(function(a,b){return b.sc-a.sc});
    return res}

  /* the 1-2 sentences of a passage that best answer the question */
  function snippet(x,q){
    var qs={};terms(q).forEach(function(s){qs[s]=1});
    var sents=String(x).split(/(?<=[.!?:])\s+/);if(sents.length<=2)return {t:x,qs:qs};
    var sc=sents.map(function(s,i){var c=0;terms(s).forEach(function(t){if(qs[t])c++});return {i:i,c:c}});
    var best=sc.slice().sort(function(a,b){return b.c-a.c||a.i-b.i}).slice(0,2);if(!best.some(function(b){return b.i===0}))best.unshift(sc[0]);best=best.slice(0,3).sort(function(a,b){return a.i-b.i});
    var t=best.map(function(b){return sents[b.i]}).join(' ');
    if(best[0].i>0)t='… '+t;if(best[best.length-1].i<sents.length-1)t+=' …';
    return {t:t,qs:qs}}

  function ask(q,o){o=o||{};return load().then(function(){
    var r=score(q,o.kinds||['s','l','c'],o.course||null);
    var top=r.length?r[0].sc:0;
    return r.slice(0,o.n||5).map(function(x){var it=x.d.it,sn=snippet(it.x||'',q);
      return {course:it.c,courseName:NAMES[it.c]||it.c,page:it.p,title:it.h,text:sn.t,qs:sn.qs,url:ROOT+it.u,score:x.sc,frac:x.fr,rel:x.sc/(top||1)}})})}

  /* best summary section for a quiz question */
  function related(text,course){return load().then(function(){
    var r=score(text,['s','l'],course||null);if(!r.length||r[0].sc<2.5||r[0].fr<.3)return null;var it=r[0].d.it;
    return {title:it.h,page:it.p,url:ROOT+it.u}})}

  window.SRAsk={load:load,ask:ask,related:related,norm:norm,terms:terms,NAMES:NAMES};

  /* ---------- quiz pages: after a wrong answer, show where it is explained ---------- */
  function quizHook(){
    var qt=document.getElementById('qtext');if(!qt)return;
    var fb=document.getElementById('feedback')||document.getElementById('fb');if(!fb)return;
    var parts=location.pathname.split('/').filter(Boolean),course=null;
    for(var i=0;i<parts.length;i++)if(NAMES[parts[i]]){course=parts[i];break}
    var st=document.createElement('style');st.textContent='.sr-rel{display:block;margin-top:10px;font-size:14.5px;font-weight:700;text-decoration:none;border:2px solid currentColor;padding:7px 11px;width:max-content;max-width:100%}.sr-rel small{display:block;font-weight:400;font-size:12.5px;opacity:.8}';document.head.appendChild(st);
    var busy=false;
    function check(){
      if(busy)return;
      var wrong=document.querySelector('#opts .no, #opts .wrong')||/\b(bad|wrong)\b/.test(fb.className);
      if(!wrong||fb.hidden||fb.querySelector('.sr-rel'))return;
      var q=qt.textContent||'';if(!q.trim())return;
      var right=document.querySelector('#opts .yes, #opts .correct, #opts .ok');
      busy=true;var key=q;
      related(q+' '+(right?right.textContent:'')+' '+(fb.textContent||''),course).then(function(r){busy=false;
        if(!r||(qt.textContent||'')!==key||fb.querySelector('.sr-rel'))return;
        var a=document.createElement('a');a.className='sr-rel';a.href=r.url;a.target='_blank';a.rel='noopener';
        a.innerHTML='📖 איפה זה מוסבר בסיכום ←<small></small>';a.querySelector('small').textContent=r.page+' · '+r.title;
        fb.appendChild(a)}).catch(function(){busy=false})}
    new MutationObserver(function(){setTimeout(check,30)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',quizHook);else quizHook();
})();
