/* חדר הלימוד: כלי ריכוז – צליל רקע (רעש חום/לבן, גשם, מוזיקה רגועה) והקראה בקול.
   הכול כבוי כברירת מחדל. הצלילים נוצרים בדפדפן (Web Audio), בלי קבצים. */
(function(){
  if(window.__srStudy)return;window.__srStudy=1;
  function g(k,d){try{var v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}}
  function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}

  var CSS=
  '.sr-dock[hidden]{display:none!important}.sr-dock{position:fixed;right:18px;z-index:70;font-family:var(--sans,system-ui);direction:rtl}'+
  '.sr-fab svg{display:block}.sr-fab{min-width:46px;min-height:46px;justify-content:center;border:2px solid var(--ink,#121212);background:var(--paper,#fff);color:var(--ink,#121212);font:inherit;font-weight:700;font-size:14px;padding:8px 12px;cursor:pointer;box-shadow:-4px 4px 0 var(--ink,#121212);display:flex;align-items:center;gap:6px}'+
  '.sr-fab.on{background:var(--ink,#121212);color:var(--paper,#fff)}'+
  '.sr-fab .dot{width:8px;height:8px;border-radius:50%;background:currentColor;animation:srp 1.6s ease-in-out infinite}'+
  '@keyframes srp{50%{opacity:.25}}'+
  '.sr-panel{position:absolute;bottom:calc(100% + 10px);right:0;width:min(330px,calc(100vw - 32px));background:var(--paper,#fff);color:var(--ink,#121212);border:2px solid var(--ink,#121212);box-shadow:-6px 6px 0 var(--ink,#121212);padding:14px 14px 12px}'+
  '.sr-panel[hidden]{display:none}'+
  '.sr-panel h3{font-family:var(--mono,monospace);font-size:11.5px;letter-spacing:.06em;font-weight:500;margin:0 0 8px;color:var(--mute,#666)}'+
  '.sr-panel .row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}'+
  '.sr-panel button{border:2px solid var(--ink,#121212);background:none;color:var(--ink,#121212);font:inherit;font-size:14px;font-weight:600;padding:6px 10px;cursor:pointer}'+
  '.sr-panel button.sel{background:var(--ink,#121212);color:var(--paper,#fff)}'+
  '.sr-panel input[type=range]{width:100%;accent-color:var(--ink,#121212);margin:0 0 4px}'+
  '.sr-panel .note{font-size:13px;color:var(--mute,#666);margin:2px 0 10px;line-height:1.5}'+
  '.sr-panel hr{border:0;border-top:2px solid var(--ink,#121212);margin:6px 0 12px}'+
  '.sr-panel .x{position:absolute;top:6px;left:8px;border:0;font-size:18px;padding:2px 6px}'+
  '.sr-reading{outline:3px solid var(--x,#00b3a4)!important;outline-offset:4px;background:color-mix(in srgb,var(--x,#00b3a4) 12%,transparent)!important;scroll-margin:30vh}'+
  'body.sr-readmode .sr-rb{cursor:pointer}';

  /* ---------- sound ---------- */
  var ctx=null,master=null,cur=null,nodes=[],timers=[];
  var MODES=[['off','כבוי'],['brown','רעש חום'],['white','רעש לבן'],['rain','גשם'],['music','מוזיקה רגועה'],['piano','פסנתר רגוע']];
  function ac(){if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume();return ctx}
  function vol(){return (+g('sr-vol','0.5'))}
  function setVol(){if(master)master.gain.setTargetAtTime(cur?vol()*0.6:0,ctx.currentTime,0.3)}
  function noiseBuf(kind){var n=ctx.sampleRate*4,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0),last=0;
    for(var i=0;i<n;i++){var w=Math.random()*2-1;if(kind==='brown'){last=(last+0.02*w)/1.02;d[i]=last*3.2}else d[i]=w*0.35}return b}
  function loop(buf){var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.start();nodes.push(src);return src}
  function stopAll(){nodes.forEach(function(n){try{n.stop?n.stop():0}catch(e){}try{n.disconnect()}catch(e){}});nodes=[];timers.forEach(clearTimeout);timers=[]}
  function play(mode){
    if(!ac())return;stopAll();cur=mode==='off'?null:mode;s('sr-sound',mode);s('sr-playing',cur?'1':'0');
    if(!cur){setVol();ui();return}
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(0,ctx.currentTime);
    if(mode==='brown'||mode==='white'){var sN=loop(noiseBuf(mode));var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=mode==='brown'?900:9000;sN.connect(f);f.connect(master);nodes.push(f)}
    if(mode==='rain'){
      var a=loop(noiseBuf('white')),bp=ctx.createBiquadFilter();bp.type='highpass';bp.frequency.value=1200;var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;var gn=ctx.createGain();gn.gain.value=0.55;a.connect(bp);bp.connect(lp);lp.connect(gn);gn.connect(master);
      var b=loop(noiseBuf('brown')),gb=ctx.createGain();gb.gain.value=0.5;b.connect(gb);gb.connect(master);
      var lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=0.08;lg.gain.value=0.15;lfo.connect(lg);lg.connect(gn.gain);lfo.start();
      nodes.push(bp,lp,gn,gb,lfo,lg);
      (function drop(){if(cur!=='rain')return;var t=ctx.currentTime,o=ctx.createBufferSource();o.buffer=noiseBuf('white');var f2=ctx.createBiquadFilter();f2.type='bandpass';f2.frequency.value=2500+Math.random()*3500;f2.Q.value=8;var e=ctx.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(0.25+Math.random()*0.3,t+0.004);e.gain.exponentialRampToValueAtTime(0.001,t+0.06);o.connect(f2);f2.connect(e);e.connect(master);o.start(t);o.stop(t+0.08);timers.push(setTimeout(drop,30+Math.random()*160))})();
    }
    if(mode==='music')music();
    if(mode==='piano')piano();
    setVol();ui();
  }
  /* soft generative piano: slow arpeggios over a gentle progression, light echo */
  function piano(){
    var out=ctx.createGain();out.gain.value=0.8;var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;
    var dl=ctx.createDelay(1.5);dl.delayTime.value=0.42;var fb=ctx.createGain();fb.gain.value=0.28;var wet=ctx.createGain();wet.gain.value=0.35;
    out.connect(lp);lp.connect(master);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(master);nodes.push(out,lp,dl,fb,wet);
    function hz(m){return 440*Math.pow(2,(m-69)/12)}
    function note(m,t,vel,len){[1,2,3].forEach(function(h,i){var o=ctx.createOscillator();o.type=i?'sine':'triangle';o.frequency.value=hz(m)*h;var e=ctx.createGain();var v=vel*[1,0.25,0.08][i];
      e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+0.008);e.gain.exponentialRampToValueAtTime(0.0006,t+len*(i?0.5:1));o.connect(e);e.connect(out);o.start(t);o.stop(t+len+0.05)})}
    /* Fmaj7 · Em7 · Dm7 · Cmaj7(add9) */
    var PR=[[41,53,57,60,64,67],[40,52,55,59,62,67],[38,50,53,57,60,65],[36,48,55,59,62,64]],k=0,STEP=0.62;
    function bar(){if(cur!=='piano')return;var t=ctx.currentTime+0.05,ch=PR[k++%PR.length];
      note(ch[0],t,0.16,6);note(ch[1],t+0.02,0.07,5);
      var pat=[2,3,4,5,4,3,2,4];pat.forEach(function(ix,i){if(Math.random()<0.18&&i>0)return;var mm=ch[ix]+(Math.random()<0.12?12:0);note(mm,t+i*STEP+(Math.random()-.5)*0.03,0.05+Math.random()*0.03,3.2)});
      timers.push(setTimeout(bar,pat.length*STEP*1000))}
    bar();
  }
  function music(){
    var out=ctx.createGain();out.gain.value=0.9;var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
    var dl=ctx.createDelay(1.5);dl.delayTime.value=0.55;var fb=ctx.createGain();fb.gain.value=0.35;
    out.connect(lp);lp.connect(master);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(master);nodes.push(out,lp,dl,fb);
    var CH=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62]],PENT=[72,74,76,79,81,84],k=0;
    function hz(m){return 440*Math.pow(2,(m-69)/12)}
    function pad(){if(cur!=='music')return;var t=ctx.currentTime,ch=CH[k++%CH.length];
      ch.forEach(function(m,i){var o=ctx.createOscillator();o.type=i?'sine':'triangle';o.frequency.value=hz(m);o.detune.value=(Math.random()-.5)*8;var e=ctx.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(0.07,t+2.5);e.gain.setValueAtTime(0.07,t+6);e.gain.linearRampToValueAtTime(0,t+9.5);o.connect(e);e.connect(out);o.start(t);o.stop(t+10)});
      timers.push(setTimeout(pad,8000))}
    function bell(){if(cur!=='music')return;var t=ctx.currentTime,o=ctx.createOscillator();o.type='sine';o.frequency.value=hz(PENT[Math.floor(Math.random()*PENT.length)]);var e=ctx.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(0.05,t+0.02);e.gain.exponentialRampToValueAtTime(0.0008,t+3);o.connect(e);e.connect(out);o.start(t);o.stop(t+3.2);timers.push(setTimeout(bell,1800+Math.random()*4200))}
    pad();timers.push(setTimeout(bell,2500));
  }

  /* ---------- read aloud ---------- */
  var SS=window.speechSynthesis,reading=false,queue=[],qi=0,curEl=null,rate=+g('sr-rate','1');
  /* Hebrew voices, best first. Natural/neural voices (Edge: Hila, Avri; Apple Enhanced/Premium; Google) sound most human */
  var FEM=/carmit|hila|כרמית|הילה|female|אישה/i,MALE=/avri|asaf|אברי|אסף|male|גבר/i;
  function gender(v){return MALE.test(v.name)&&!/female/i.test(v.name)?'m':FEM.test(v.name)?'f':''}
  function score(v){var n=v.name,sc=0;if(/natural|neural|online/i.test(n))sc+=50;if(/premium/i.test(n))sc+=40;if(/enhanced|משופר/i.test(n))sc+=30;if(/google/i.test(n))sc+=20;if(!v.localService)sc+=5;return sc}
  function heVoices(){if(!SS)return [];return (SS.getVoices()||[]).filter(function(v){return /^(he|iw)/i.test(v.lang)}).sort(function(a,b){return score(b)-score(a)})}
  function heVoice(){var all=heVoices();if(!all.length)return null;var want=g('sr-voice',''),gd=g('sr-gender','f');
    for(var i=0;i<all.length;i++)if(all[i].name===want)return all[i];
    for(i=0;i<all.length;i++)if(gender(all[i])===gd)return all[i];return all[0]}
  function vlabel(v){var gd=gender(v);return v.name.replace(/Microsoft |Google |\s*-\s*Hebrew.*$|\s*\(Hebrew.*\)$/g,'').trim()+(gd==='m'?' · גבר':gd==='f'?' · אישה':'')}
  function blocks(){var root=document.querySelector('main')||document.querySelector('.doc')||document.body;
    return Array.prototype.filter.call(root.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,td,.flow,.q,.opt'),function(el){
      if(el.closest('.sr-dock,nav,.morenav,.srboard,.srname,script,style,[hidden]'))return false;
      if(el.querySelector('p,li,h1,h2,h3,h4,blockquote,td'))return false;
      var t=(el.innerText||'').trim();if(t.length<2)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0})}
  function chunks(t){t=t.replace(/\s+/g,' ').trim();var out=[],parts=t.split(/(?<=[.!?:;])\s+/);var buf='';parts.forEach(function(p){if((buf+' '+p).length>180&&buf){out.push(buf);buf=p}else buf=buf?buf+' '+p:p});if(buf)out.push(buf);return out}
  function mark(el){if(curEl)curEl.classList.remove('sr-reading');curEl=el;if(el){el.classList.add('sr-reading');var r=el.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight-120)el.scrollIntoView({block:'center',behavior:'smooth'})}}
  /* human voice: Google Cloud TTS Chirp 3 HD through the Supabase function "tts"; falls back to the device voice */
  var HQ={url:'https://ukbfkgmkqojkiuxfuyec.supabase.co/functions/v1/tts',key:'sb_publishable_0MeOTYK7etuMPb20LPVknQ_2hDjj_6b'};
  var AU=null,urlCache={};
  function engine(){return g('sr-engine','hq')}
  var HQV={f:[['Achernar','אכרנר'],['Despina','דספינה'],['Aoede','אאודה'],['Kore','קורה'],['Leda','לדה'],['Zephyr','זפיר']],m:[['Puck','פאק'],['Charon','כארון'],['Orus','אורוס'],['Fenrir','פנריר'],['Achird','אכירד'],['Iapetus','יאפטוס']]};
  function hqVoice(){var gd=g('sr-gender','f');return g('sr-hqv-'+gd,HQV[gd][0][0])}
  function hqPieces(t){t=t.replace(/\s+/g,' ').trim();if(t.length<=1400)return [t];var out=[],buf='';t.split(/(?<=[.!?:;])\s+/).forEach(function(p){if((buf+' '+p).length>1400&&buf){out.push(buf);buf=p}else buf=buf?buf+' '+p:p});if(buf)out.push(buf);return out}
  function hqUrl(text){var k=g('sr-gender','f')+'|'+hqVoice()+'|'+text;if(urlCache[k])return urlCache[k];
    urlCache[k]=fetch(HQ.url,{method:'POST',headers:{'Content-Type':'application/json',apikey:HQ.key,Authorization:'Bearer '+HQ.key},body:JSON.stringify({text:text,page:location.pathname,g:g('sr-gender','f'),v:hqVoice()})})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.url)throw j;return j.url})}).catch(function(e){delete urlCache[k];throw e});
    return urlCache[k]}
  function unlockAudio(){if(!AU){AU=new Audio();AU.preload='auto'}try{AU.src='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAykAWlpaWlpaWlpaWlpaWlpaWnt7e3t7e3t7e3t7e3t7e3t7nJycnJycnJycnJycnJycnL29vb29vb29vb29vb29vb293t7e3t7e3t7e3t7e3t7e3t7/////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCowAAAAAAAAMpso+sIAAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';var pr=AU.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}
  function hqNote(msg){var n=panel&&panel.querySelector('.sr-vn');if(n)n.textContent=msg}
  function nextHQ(){
    if(!reading)return;if(qi>=queue.length){stopRead();return}
    var el=queue[qi];if(!document.contains(el)){queue=blocks();if(qi>=queue.length){stopRead();return}el=queue[qi]}
    mark(el);var ps=hqPieces(el.innerText||''),pi=0,my=el;
    var nx=queue[qi+1];if(nx)hqPieces(nx.innerText||'').slice(0,1).forEach(function(t){hqUrl(t).catch(function(){})});
    (function playPiece(){if(!reading||curEl!==my)return;if(pi>=ps.length){qi++;nextHQ();return}
      var t=ps[pi++];hqUrl(t).then(function(u){if(!reading||curEl!==my)return;AU.src=u;AU.playbackRate=rate;AU.onended=playPiece;AU.onerror=function(){speakDevice(t,playPiece)};var pr=AU.play();if(pr&&pr.catch)pr.catch(function(){speakDevice(t,playPiece)})})
        .catch(function(e){if(e&&/google|cap|no-key|no-voice/.test(e.error||''))hqNote('הקול האנושי לא זמין כרגע (ייתכן שנגמרה המכסה החודשית), אז מוקרא בקול של המכשיר.');speakDevice(t,playPiece)})})();
  }
  function speakDevice(t,done){if(!SS){done();return}var cs=chunks(t),ci=0,v=heVoice();
    (function say(){if(!reading)return;if(ci>=cs.length){done();return}var u=new SpeechSynthesisUtterance(cs[ci++]);u.lang='he-IL';if(v)u.voice=v;u.rate=rate;u.onend=say;u.onerror=function(e){if(e.error!=='interrupted'&&e.error!=='canceled')say()};SS.speak(u)})()}
  function speakFrom(i){
    if(engine()==='hq'){if(SS)SS.cancel();if(AU)AU.pause();queue=blocks();if(!queue.length)return;qi=Math.max(0,Math.min(i,queue.length-1));reading=true;document.body.classList.add('sr-readmode');nextHQ();ui();return}
    if(!SS)return;SS.cancel();queue=blocks();if(!queue.length)return;qi=Math.max(0,Math.min(i,queue.length-1));reading=true;document.body.classList.add('sr-readmode');next();ui()}
  function next(){
    if(!reading)return;if(qi>=queue.length){stopRead();return}
    var el=queue[qi];if(!document.contains(el)){queue=blocks();if(qi>=queue.length){stopRead();return}el=queue[qi]}
    mark(el);var cs=chunks(el.innerText||''),ci=0,v=heVoice();
    (function say(){if(!reading)return;if(ci>=cs.length){qi++;next();return}
      var u=new SpeechSynthesisUtterance(cs[ci++]);u.lang='he-IL';if(v)u.voice=v;u.rate=rate;
      u.onend=function(){say()};u.onerror=function(e){if(e.error==='interrupted'||e.error==='canceled')return;if(/synthesis|language|voice|not-allowed/.test(e.error||'')){stopRead();var n=panel.querySelector('.sr-vn');n.textContent='ההקראה לא הצליחה במכשיר הזה. נסו לבחור קול אחר, או לפתוח את האתר בדפדפן אחר.';panel.hidden=false;return}say()};SS.speak(u)})();
  }
  function firstVisible(){var q=blocks();for(var i=0;i<q.length;i++){var r=q[i].getBoundingClientRect();if(r.bottom>70)return i}return 0}
  function stopRead(){reading=false;if(SS)SS.cancel();if(AU){AU.pause();AU.onended=null}mark(null);document.body.classList.remove('sr-readmode');ui()}
  document.addEventListener('click',function(e){
    if(!reading||e.target.closest('a,button,input,select,textarea,label,.sr-dock'))return;
    var q=blocks(),el=e.target.closest('h1,h2,h3,h4,p,li,blockquote,td,.flow,.q,.opt');if(!el)return;var i=q.indexOf(el);if(i>-1){if(engine()==='hq')unlockAudio();speakFrom(i)}},true);
  addEventListener('pagehide',function(){if(SS)SS.cancel();if(AU)AU.pause()});

  /* ---------- UI ---------- */
  var dock,fab,panel;
  function ui(){if(!fab)return;var on=!!cur||reading;fab.classList.toggle('on',on);
    fab.innerHTML=(on?'<span class="dot"></span>':'')+'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>';fab.setAttribute('aria-label','צליל והקראה');fab.title='צליל והקראה';
    panel.querySelectorAll('[data-m]').forEach(function(b){b.classList.toggle('sel',(cur||'off')===b.dataset.m)});
    var rb=panel.querySelector('.rd');rb.textContent=reading?'■ עצירת ההקראה':'▶ הקראה מהמקום שבו אני נמצא/ת';
    panel.querySelectorAll('[data-r]').forEach(function(b){b.classList.toggle('sel',+b.dataset.r===rate)});
    var hq=engine()==='hq';panel.querySelectorAll('[data-e]').forEach(function(b){b.classList.toggle('sel',b.dataset.e===(hq?'hq':'dev'))});
    var sel=panel.querySelector('.sr-vs');if(hq)sel.hidden=true;
    var hv=panel.querySelector('.sr-hv');hv.hidden=!hq;if(hq){var gq=g('sr-gender','f'),cur2=hqVoice();hv.innerHTML=HQV[gq].map(function(x,i){return '<option value="'+x[0]+'"'+(x[0]===cur2?' selected':'')+'>'+x[1]+(i<(gq==='f'?2:1)?' ★ מומלץ':'')+'</option>'}).join('')}
    var cv=heVoice(),gd=hq?g('sr-gender','f'):(cv?gender(cv):'');panel.querySelectorAll('[data-g]').forEach(function(b){b.classList.toggle('sel',gd?gd===b.dataset.g:g('sr-gender','f')===b.dataset.g)})}
  function fillVoices(){var sel=panel.querySelector('.sr-vs'),all=heVoices(),cv=heVoice();sel.hidden=all.length<2;
    sel.innerHTML=all.map(function(v,i){return '<option value="'+v.name.replace(/"/g,'&quot;')+'"'+(cv&&v.name===cv.name?' selected':'')+'>'+(i===0?'★ ':'')+vlabel(v)+'</option>'}).join('');
    var note=panel.querySelector('.sr-vn'),gd=g('sr-gender','f'),has=all.some(function(v){return gender(v)===gd});
    if(engine()==='hq')note.textContent='קול אנושי (Google). בזמן ההקראה אפשר ללחוץ על כל פסקה כדי לקפוץ אליה.';
    else if(!all.length&&(SS.getVoices()||[]).length)note.innerHTML='לא נמצא במכשיר קול בעברית. באייפון: הגדרות ← נגישות ← תוכן מוקרא ← קולות ← עברית. הקולות הכי אנושיים (הילה ואברי) נמצאים בדפדפן Edge.';
    else if(all.length&&!has)note.innerHTML='אין במכשיר הזה '+(gd==='m'?'קול גבר':'קול אישה')+' בעברית. הקולות הכי אנושיים, הילה (אישה) ואברי (גבר), זמינים בחינם בדפדפן Microsoft Edge.';
    else note.textContent='★ = הקול האיכותי ביותר במכשיר. בזמן ההקראה אפשר ללחוץ על כל פסקה כדי לקפוץ אליה.';
    ui()}
  function place(){var bot=18,th=document.querySelector('body > .themebtn');
    var bar=document.getElementById('bar')||document.querySelector('body > .nav')||document.querySelector('.navbar');
    if(bar&&/fixed|sticky/.test(getComputedStyle(bar).position)){var r=bar.getBoundingClientRect();if(r.height&&r.top>innerHeight/2&&r.top<innerHeight)bot=Math.round(innerHeight-r.top)+12}
    if(th&&getComputedStyle(th).position==='fixed'&&getComputedStyle(th).display!=='none'){var tr=th.getBoundingClientRect();bot=Math.max(bot,Math.round(innerHeight-tr.top)+10)}
    dock.style.bottom='calc('+bot+'px + env(safe-area-inset-bottom))';
    requestAnimationFrame(function(){var sp=document.querySelector('.sr-spacer');if(!sp){sp=document.createElement('div');sp.className='sr-spacer';sp.setAttribute('aria-hidden','true');document.body.appendChild(sp)}
      var r=dock.getBoundingClientRect();sp.style.height=r.height?Math.max(0,Math.round(innerHeight-r.top)+12)+'px':'0'})}
  /* בנייד הכפתורים הצפים מסתירים טקסט: מוצגים רק בראש הדף, ובתרגול שאלות בכלל לא */
  function away(){var phone=matchMedia('(max-width:700px)').matches,quiz=document.body.matches('.app-quiz,.no-dock');
    var hide=phone&&!reading&&panel.hidden&&(quiz||scrollY>80);
    var th=document.querySelector('body > .themebtn');if(th&&phone)th.style.display=(quiz||scrollY>80)?'none':'';
    if(dock.hidden!==hide){dock.hidden=hide;if(!hide)place()}}
  function init(){
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    dock=document.createElement('div');dock.className='sr-dock';
    dock.innerHTML='<div class="sr-panel" hidden role="dialog" aria-label="צליל והקראה"><button class="x" type="button" aria-label="סגירה">×</button>'+
      '<h3>צליל ללמידה</h3><div class="row">'+MODES.map(function(m){return '<button type="button" data-m="'+m[0]+'">'+m[1]+'</button>'}).join('')+'</div>'+
      '<input type="range" min="0.05" max="1" step="0.05" aria-label="עוצמה"><p class="note">רעש חום ולבן "ממלאים" את הרקע ומפחיתים הסחות. המוזיקה בלי מילים, כדי לא להתחרות בקריאה.</p><hr>'+
      '<h3>הקראה בקול</h3><div class="row"><button type="button" class="rd"></button></div>'+
      '<div class="row"><button type="button" data-e="hq">קול אנושי</button><button type="button" data-e="dev">קול של המכשיר</button></div>'+
      '<div class="row"><button type="button" data-g="f">קול אישה</button><button type="button" data-g="m">קול גבר</button></div>'+
      '<select class="sr-hv" aria-label="בחירת קול אנושי" style="width:100%;border:2px solid var(--ink,#121212);background:var(--paper,#fff);color:var(--ink,#121212);font:inherit;font-size:14px;padding:6px;margin:0 0 10px"></select>'+
      '<select class="sr-vs" aria-label="בחירת קול" style="width:100%;border:2px solid var(--ink,#121212);background:var(--paper,#fff);color:var(--ink,#121212);font:inherit;font-size:14px;padding:6px;margin:0 0 10px"></select>'+
      '<div class="row"><button type="button" data-r="0.8">איטי</button><button type="button" data-r="1">רגיל</button><button type="button" data-r="1.25">מהיר</button></div>'+
      '<p class="note sr-vn">בזמן ההקראה אפשר ללחוץ על כל פסקה כדי לקפוץ אליה.</p></div><button class="sr-fab" type="button" aria-expanded="false"></button>';
    document.body.appendChild(dock);fab=dock.querySelector('.sr-fab');panel=dock.querySelector('.sr-panel');
    var rng=panel.querySelector('input');rng.value=vol();rng.oninput=function(){s('sr-vol',rng.value);setVol()};
    fab.onclick=function(){var o=panel.hidden;panel.hidden=!o;fab.setAttribute('aria-expanded',o)};
    panel.querySelector('.x').onclick=function(){panel.hidden=true;fab.setAttribute('aria-expanded','false')};
    panel.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){play(b.dataset.m)}});
    panel.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){rate=+b.dataset.r;s('sr-rate',rate);ui();if(reading)speakFrom(qi)}});
    panel.querySelector('.sr-hv').onchange=function(e){s('sr-hqv-'+g('sr-gender','f'),e.target.value);var was=reading;if(was){unlockAudio();speakFrom(qi)}ui()};
    panel.querySelectorAll('[data-e]').forEach(function(b){b.onclick=function(){s('sr-engine',b.dataset.e);var was=reading;if(was)stopRead();fillVoices();if(was)speakFrom(qi)}});
    panel.querySelector('.rd').onclick=function(){if(reading)stopRead();else{if(engine()==='hq'){unlockAudio();speakFrom(firstVisible());panel.hidden=true;return}if(!SS){panel.querySelector('.sr-vn').textContent='הדפדפן הזה לא תומך בהקראה.';return}speakFrom(firstVisible());panel.hidden=true}};
    panel.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){s('sr-gender',b.dataset.g);s('sr-voice','');fillVoices();if(reading){unlockAudio();speakFrom(qi)}}});
    panel.querySelector('.sr-vs').onchange=function(e){s('sr-voice',e.target.value);var v=heVoice();if(v&&gender(v))s('sr-gender',gender(v));fillVoices();if(reading)speakFrom(qi)};
    if(SS){fillVoices();SS.onvoiceschanged=fillVoices;setTimeout(fillVoices,700)}
    ui();place();addEventListener('resize',place);setTimeout(place,800);
    away();addEventListener('scroll',away,{passive:true});addEventListener('resize',away);
    /* the bottom bar of the study pages appears only after entering a lesson */
    var nb=document.getElementById('bar')||document.querySelector('.navbar');if(nb&&window.ResizeObserver)new ResizeObserver(place).observe(nb);
    /* שורת הניווט של התרגול נדבקת לתחתית וזזה עם הגלילה ועם אורך השאלה */
    if(nb&&nb.classList.contains('navbar')){var tick=0,again=function(){if(!tick)tick=requestAnimationFrame(function(){tick=0;place()})};addEventListener('scroll',again,{passive:true});addEventListener('click',again)}
    /* resume remembered sound on the first tap of a new page (browsers need a gesture) */
    if(g('sr-playing','0')==='1'){var m=g('sr-sound','off');cur=null;var once=function(e){if(e.target.closest&&e.target.closest('.sr-dock [data-m]'))return;removeEventListener('pointerdown',once,true);removeEventListener('keydown',once,true);play(m)};addEventListener('pointerdown',once,true);addEventListener('keydown',once,true);fab.title='הצליל יחזור בלחיצה הראשונה בעמוד'}
  }

  /* ---------- study timer: a small sprout that grows while you focus ---------- */
  var TCSS=
  '.sr-dock{display:flex;flex-direction:column;align-items:flex-end;gap:10px}'+
  '.tm-fab{min-width:46px;height:46px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 10px 0 8px;border:2px solid var(--ink,#121212);background:var(--paper,#fff);color:var(--ink,#121212);box-shadow:-4px 4px 0 var(--ink,#121212);cursor:pointer;font:inherit;font-weight:700;border-radius:999px;transition:transform .15s}'+
  '.tm-fab:active{transform:translate(-2px,2px);box-shadow:-2px 2px 0 var(--ink,#121212)}'+
  '.tm-fab b{font-family:var(--mono,monospace);font-size:14px;font-weight:600;letter-spacing:.02em;font-variant-numeric:tabular-nums}'+
  '.tm-fab b:empty{display:none}.tm-fab:not(.run){padding:0;width:46px}'+
  '.tm-fab.brk{background:#dff3e4;color:#123d22}.tm-fab.paused b{opacity:.55}'+
  '.tm-ring{display:block}.tm-ring .bg{stroke:color-mix(in srgb,currentColor 18%,transparent)}'+
  '.tm-ring .fg{stroke:#3fa463;transition:stroke-dashoffset .6s linear}.tm-fab.brk .tm-ring .fg{stroke:#e8963a}'+
  '.tm-panel{position:absolute;bottom:calc(100% + 10px);right:0;width:min(300px,calc(100vw - 32px));background:var(--paper,#fff);color:var(--ink,#121212);border:2px solid var(--ink,#121212);box-shadow:-6px 6px 0 var(--ink,#121212);padding:16px 16px 14px;border-radius:18px;text-align:center}'+
  '.tm-panel[hidden]{display:none}'+
  '.tm-panel .x{position:absolute;top:8px;left:10px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer;padding:2px 6px}'+
  '.tm-panel h3{font-family:var(--mono,monospace);font-size:11.5px;letter-spacing:.06em;font-weight:500;margin:0 0 6px;color:var(--mute,#666)}'+
  '.tm-big{position:relative;width:150px;height:150px;margin:4px auto 6px}'+
  '.tm-big svg{position:absolute;inset:0}.tm-big .t{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}'+
  '.tm-big .t b{font-family:var(--mono,monospace);font-size:30px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1}'+
  '.tm-big .t small{font-size:12.5px;color:var(--mute,#666)}'+
  '.tm-sprout{font-size:30px;line-height:1;transition:transform .5s}'+
  '.tm-row{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:6px 0 10px}'+
  '.tm-row button{border:2px solid var(--ink,#121212);background:none;color:var(--ink,#121212);font:inherit;font-size:14px;font-weight:600;padding:6px 11px;cursor:pointer;border-radius:999px}'+
  '.tm-row button.sel{background:var(--ink,#121212);color:var(--paper,#fff)}'+
  '.tm-go{border:2px solid var(--ink,#121212)!important;background:#3fa463!important;color:#fff!important;padding:8px 20px!important;font-size:15px!important;box-shadow:-3px 3px 0 var(--ink,#121212)}'+
  '.tm-dots{display:flex;justify-content:center;gap:5px;min-height:14px;margin:2px 0 8px;font-size:12.5px;color:var(--mute,#666);align-items:center}'+
  '.tm-dots i{width:9px;height:9px;border-radius:50%;background:#3fa463;display:inline-block}'+
  '.tm-tabs{display:flex;gap:4px;justify-content:center;margin:0 0 10px;padding:3px;border:2px solid var(--ink,#121212);border-radius:999px;width:max-content;margin-inline:auto}.tm-tabs button{border:0;background:none;color:inherit;font:inherit;font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px;cursor:pointer}.tm-tabs button.sel{background:var(--ink,#121212);color:var(--paper,#fff)}'+
  '.tm-pres{display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;margin:0 0 2px}.tm-pres i,.sr-now i{width:8px;height:8px;border-radius:50%;background:#3fa463;box-shadow:0 0 0 0 rgba(63,164,99,.6);animation:tmp 2s infinite}@keyframes tmp{70%{box-shadow:0 0 0 7px rgba(63,164,99,0)}100%{box-shadow:0 0 0 0 rgba(63,164,99,0)}}'+
  '.sr-now{display:inline-flex;align-items:center;gap:6px;margin:28px 0 14px;padding:5px 12px;border:2px solid var(--ink,#121212);border-radius:999px;background:var(--paper,#fff);color:var(--ink,#121212);font:inherit;font-size:14px;cursor:pointer;box-shadow:-3px 3px 0 var(--ink,#121212)}.sr-now[hidden]{display:none}.sr-now b{font-family:var(--mono,monospace)}'+
  '@media (prefers-reduced-motion:reduce){.tm-pres i,.sr-now i{animation:none}}'+
  '.tm-tip{font-size:12.5px;color:var(--mute,#666);line-height:1.5;margin:4px 0 0}'+
  '.tm-toast{position:fixed;left:50%;top:18px;transform:translateX(-50%) translateY(-140%);z-index:90;background:var(--paper,#fff);color:var(--ink,#121212);border:2px solid var(--ink,#121212);box-shadow:-4px 4px 0 var(--ink,#121212);border-radius:16px;padding:10px 16px;font-weight:700;font-size:15px;line-height:1.4;width:max-content;transition:transform .45s cubic-bezier(.2,1.4,.4,1);direction:rtl;font-family:var(--sans,system-ui);max-width:calc(100vw - 30px);text-align:center}'+
  '.tm-toast.on{transform:translateX(-50%) translateY(0)}'+
  '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .tm-fab,:root:not([data-theme="light"]) .tm-panel,:root:not([data-theme="light"]) .tm-toast,:root:not([data-theme="light"]) .sr-now{box-shadow:-4px 4px 0 rgba(0,0,0,.55)}:root:not([data-theme="light"]) .tm-go{box-shadow:-3px 3px 0 rgba(0,0,0,.55)!important}}'+
  ':root[data-theme="dark"] .tm-fab,:root[data-theme="dark"] .tm-panel,:root[data-theme="dark"] .tm-toast,:root[data-theme="dark"] .sr-now{box-shadow:-4px 4px 0 rgba(0,0,0,.55)}:root[data-theme="dark"] .tm-go{box-shadow:-3px 3px 0 rgba(0,0,0,.55)!important}'+
  '.sr-spacer{height:0;pointer-events:none}'+
  '@media (prefers-reduced-motion:reduce){.tm-toast,.tm-ring .fg,.tm-sprout{transition:none}}';
  var TM={f:25,b:5},tmFab,tmPanel,tmTick=null,wake=null;
  function tmState(){try{return JSON.parse(g('tm-state','null'))}catch(e){return null}}
  function tmSave(st){s('tm-state',JSON.stringify(st))}
  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function doneToday(){var d=g('tm-day','');return d===today()?+g('tm-count','0'):0}
  function left(st){if(!st)return 0;if(st.k==='s')return shPhase(Date.now()).left;return Math.max(0,st.paused?st.rem:st.end-Date.now())}
  function mmss(ms){var t=Math.ceil(ms/1000),m=Math.floor(t/60),x=t%60;return m+':'+(x<10?'0':'')+x}
  function sprout(p){return p<.34?'🌱':p<.67?'🌿':p<1?'🪴':'🌼'}
  function ring(size,w,p){var r=(size-w)/2,c=2*Math.PI*r;return '<svg class="tm-ring" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><circle class="bg" cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke-width="'+w+'"/><circle class="fg" cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-p)).toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/></svg>'}
  function chime(){var c=ac();if(!c)return;var t=c.currentTime;[[784,0],[988,.18],[1175,.36]].forEach(function(n){var o=c.createOscillator(),e=c.createGain();o.type='sine';o.frequency.value=n[0];e.gain.setValueAtTime(0,t+n[1]);e.gain.linearRampToValueAtTime(.18,t+n[1]+.02);e.gain.exponentialRampToValueAtTime(.001,t+n[1]+1.1);o.connect(e);e.connect(c.destination);o.start(t+n[1]);o.stop(t+n[1]+1.2)})}
  function toast(msg){var el=document.createElement('div');el.className='tm-toast';el.setAttribute('role','status');el.textContent=msg;document.body.appendChild(el);requestAnimationFrame(function(){el.classList.add('on')});setTimeout(function(){el.classList.remove('on');setTimeout(function(){el.remove()},600)},5200)}
  function keepAwake(on){try{if(on&&navigator.wakeLock&&!wake&&document.visibilityState==='visible'){navigator.wakeLock.request('screen').then(function(w){wake=w;w.addEventListener('release',function(){wake=null})}).catch(function(){})}if(!on&&wake){wake.release();wake=null}}catch(e){}}
  /* shared round: same clock for everyone. Every half hour: 25 min focus, 5 min break */
  var SH_F=25*60000,SH_C=30*60000;
  function shPhase(now){var t=now%SH_C;return t<SH_F?{k:'f',left:SH_F-t,len:SH_F}:{k:'b',left:SH_C-t,len:SH_C-SH_F}}
  function shAt(ms){var d=new Date(Date.now()+ms);return d.getHours()+':'+(d.getMinutes()<10?'0':'')+d.getMinutes()}
  /* "studying now": anonymous presence through Supabase Realtime (no names, nothing stored) */
  var PR={n:0,s:0,ch:null,on:false},PID=g('sr-pid','')||(function(){var x=Math.random().toString(36).slice(2,10);s('sr-pid',x);return x})(),hideT=null;
  function prCourse(){var m=(location.pathname.match(/\/(ktiva|mavo|digital|psych)\//)||[])[1];return m||''}
  function prTrack(){if(PR.ch&&PR.on){var st=tmState();PR.ch.track({s:st&&st.k==='s'?1:0,c:prCourse()}).catch(function(){})}}
  function prDraw(){var el=document.querySelector('.sr-now');if(el){el.hidden=PR.n<2;el.innerHTML='<i></i><b>'+PR.n+'</b> בחדר עכשיו'+(PR.s?' · '+PR.s+' בסבב':'')}if(tmPanel&&!tmPanel.hidden)tmDraw()}
  function prInit(){if(!/^https?:/.test(location.protocol))return;var sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';sc.async=true;
    sc.onload=function(){try{var cl=window.supabase.createClient('https://ukbfkgmkqojkiuxfuyec.supabase.co','sb_publishable_0MeOTYK7etuMPb20LPVknQ_2hDjj_6b',{auth:{persistSession:false,autoRefreshToken:false}});
      var ch=cl.channel('studyroom-now',{config:{presence:{key:PID}}});PR.ch=ch;
      ch.on('presence',{event:'sync'},function(){var st=ch.presenceState(),k=Object.keys(st);PR.n=k.length;PR.s=k.filter(function(x){return (st[x]||[]).some(function(m){return m.s===1})}).length;prDraw()});
      ch.subscribe(function(status){if(status==='SUBSCRIBED'){PR.on=true;if(document.visibilityState==='visible')prTrack()}});
      document.addEventListener('visibilitychange',function(){clearTimeout(hideT);if(document.visibilityState==='visible')prTrack();else hideT=setTimeout(function(){if(PR.ch)PR.ch.untrack().catch(function(){})},180000)});
    }catch(e){}};document.head.appendChild(sc)}
  function tmStart(kind,min){var st=kind==='s'?{k:'s',ph:shPhase(Date.now()).k}:{k:kind,len:min*60000,end:Date.now()+min*60000,paused:false};tmSave(st);keepAwake(true);tmLoop();tmDraw();prTrack()}
  function tmFinish(st){tmSave(null);keepAwake(false);chime();try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(e){}
    if(st.k==='f'){var n=doneToday()+1;s('tm-day',today());s('tm-count',String(n));toast('🌼 כל הכבוד! '+(n>1?n+' סבבים היום. ':'')+'זמן להפסקה קטנה')}
    else toast('🌱 ההפסקה נגמרה. עוד סבב?');
    tmPanel.dataset.next=st.k==='f'?'b':'f';tmDraw()}
  function tmLoop(){if(tmTick)return;tmTick=setInterval(function(){var st=tmState();
    if(st&&st.k==='s'){var ph=shPhase(Date.now()).k;if(ph!==st.ph){st.ph=ph;tmSave(st);chime();try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(e){}if(ph==='b'){var n=doneToday()+1;s('tm-day',today());s('tm-count',String(n));toast('🌼 סיימנו סבב, כולם יחד! 5 דקות הפסקה')}else toast('🌱 ההפסקה נגמרה, חוזרים ללמוד יחד')}tmDraw();return}
    if(!st||st.paused){clearInterval(tmTick);tmTick=null;tmDraw();return}if(left(st)<=0){clearInterval(tmTick);tmTick=null;tmFinish(st);return}tmDraw()},1000)}
  function tmDraw(){if(!tmFab)return;var st=tmState(),run=!!st,sh=run&&st.k==='s',ph=shPhase(Date.now()),ms=left(st),p=run?1-ms/(sh?ph.len:st.len):0,brk=run&&(st.k==='b'||(sh&&ph.k==='b'));
    tmFab.className='tm-fab'+(run?' run':'')+(brk?' brk':'')+(run&&st.paused?' paused':'');
    tmFab.innerHTML=run?ring(26,3.5,p)+'<b>'+mmss(ms)+'</b>':'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.8v3.9l2.4 1.6M9.5 2.8h5M12 2.8V6"/></svg>';
    var lab=run?(brk?'הפסקה, נשארו ':(sh?'סבב משותף, נשארו ':'טיימר למידה, נשארו '))+mmss(ms):'טיימר למידה';tmFab.setAttribute('aria-label',lab);tmFab.title=lab;
    if(tmPanel.hidden)return;
    var mode=tmPanel.dataset.mode||'me',nx=tmPanel.dataset.next||'f',k=run?(sh?(ph.k==='f'?'f':'b'):st.k):nx;
    var others=Math.max(0,PR.n-1),pres=PR.n?'<p class="tm-pres"><i></i>'+(others?'<b>'+others+'</b> איתך בחדר':'רק את/ה בחדר')+(PR.s?' · '+PR.s+' בסבב':'')+'</p>':'';
    var tabs=run?'':'<div class="tm-tabs"><button type="button" data-mode="me" class="'+(mode==='me'?'sel':'')+'">הטיימר שלי</button><button type="button" data-mode="sh" class="'+(mode==='sh'?'sel':'')+'">סבב משותף</button></div>';
    var n=doneToday(),dots=n?Array.apply(null,Array(Math.min(n,8))).map(function(){return '<i></i>'}).join('')+(n>8?' +'+(n-8):'')+' &nbsp;היום':'';
    var head,big,sub,pp=p,icon,btns,tip;
    if(sh||(!run&&mode==='sh')){
      var shk=ph.k;head='סבב משותף';big=mmss(ph.left);pp=1-ph.left/ph.len;icon=shk==='b'?'☕':sprout(pp);
      sub=shk==='f'?'לומדים יחד עד '+shAt(ph.left):'הפסקה משותפת עד '+shAt(ph.left);
      btns=run?'<div class="tm-row"><button type="button" data-t="stop">לצאת מהסבב</button></div>':'<div class="tm-row"><button type="button" class="tm-go" data-t="join">🌱 מצטרפים לסבב</button></div>';
      tip='כולם לומדים באותו שעון: 25 דקות למידה ו-5 דקות הפסקה, כל חצי שעה עגולה. בסוף כל סבב הצליל מצלצל לכולם יחד.';
    }else{
      var sel=k==='f'?TM.f:TM.b;head=k==='f'?'טיימר למידה':'הפסקה';big=run?mmss(ms):sel+':00';icon=k==='b'?'☕':sprout(p);
      sub=run?(st.paused?'בהשהיה':(st.k==='f'?'לומדים בנחת':'נושמים רגע')):(k==='f'?'מוכנים כשאתם מוכנים':'הפסקה קטנה');
      btns=run?'<div class="tm-row"><button type="button" class="tm-go" data-t="pause">'+(st.paused?'▶ ממשיכים':'❚❚ השהיה')+'</button><button type="button" data-t="stop">איפוס</button></div>':
      '<div class="tm-row">'+(k==='f'?[15,25,45].map(function(m){return '<button type="button" data-f="'+m+'" class="'+(TM.f===m?'sel':'')+'">'+m+' דק׳</button>'}).join(''):[5,10].map(function(m){return '<button type="button" data-b="'+m+'" class="'+(TM.b===m?'sel':'')+'">'+m+' דק׳</button>'}).join(''))+'</div>'+
      '<div class="tm-row"><button type="button" class="tm-go" data-t="go">'+(k==='f'?'🌱 מתחילים':'☕ להפסקה')+'</button>'+(k==='b'?'<button type="button" data-t="skip">לדלג</button>':'')+'</div>';
      tip=k==='f'&&!run?'טיפ: לפני שמתחילים, כדאי להפעיל בטלפון מצב "נא לא להפריע". המסך יישאר דלוק בזמן הטיימר.':'הטיימר ממשיך לרוץ גם כשעוברים בין עמודים באתר.';
    }
    tmPanel.querySelector('.tm-body').innerHTML=tabs+'<h3>'+head+'</h3>'+pres+
      '<div class="tm-big">'+ring(150,9,pp)+'<div class="t"><span class="tm-sprout" style="transform:scale('+(0.8+pp*0.5).toFixed(2)+')">'+icon+'</span><b>'+big+'</b><small>'+sub+'</small></div></div>'+
      '<div class="tm-dots">'+dots+'</div>'+btns+'<p class="tm-tip">'+tip+'</p>';
    if(!run&&mode==='sh'&&!tmPanel._shTick){tmPanel._shTick=setInterval(function(){if(tmPanel.hidden||tmState()||(tmPanel.dataset.mode||'me')!=='sh'){clearInterval(tmPanel._shTick);tmPanel._shTick=null;return}tmDraw()},1000)}}
  function tmInit(){
    var st=document.createElement('style');st.textContent=TCSS;document.head.appendChild(st);
    TM.f=+g('tm-f','25');TM.b=+g('tm-b','5');
    var wrap=document.createElement('div');wrap.style.position='relative';
    wrap.innerHTML='<div class="tm-panel" hidden role="dialog" aria-label="טיימר למידה"><button class="x" type="button" aria-label="סגירה">×</button><div class="tm-body"></div></div><button class="tm-fab" type="button" aria-expanded="false"></button>';
    dock.insertBefore(wrap,dock.firstChild);tmFab=wrap.querySelector('.tm-fab');tmPanel=wrap.querySelector('.tm-panel');
    tmFab.onclick=function(){var o=tmPanel.hidden;tmPanel.hidden=!o;tmFab.setAttribute('aria-expanded',o);if(o&&panel)panel.hidden=true;tmDraw()};
    if(fab)fab.addEventListener('click',function(){tmPanel.hidden=true});
    tmPanel.querySelector('.x').onclick=function(){tmPanel.hidden=true;tmFab.setAttribute('aria-expanded','false')};
    tmPanel.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.classList.contains('x'))return;
      if(b.dataset.mode){tmPanel.dataset.mode=b.dataset.mode;s('tm-mode',b.dataset.mode)}
      else if(b.dataset.t==='join'){ac();tmStart('s');return}
      else if(b.dataset.f){TM.f=+b.dataset.f;s('tm-f',b.dataset.f)}
      else if(b.dataset.b){TM.b=+b.dataset.b;s('tm-b',b.dataset.b)}
      else if(b.dataset.t==='go'){var k=tmPanel.dataset.next||'f';ac();tmStart(k,k==='f'?TM.f:TM.b);return}
      else if(b.dataset.t==='skip'){tmPanel.dataset.next='f'}
      else if(b.dataset.t==='stop'){tmSave(null);keepAwake(false);tmPanel.dataset.next='f';prTrack()}
      else if(b.dataset.t==='pause'){var x=tmState();if(x){if(x.paused){x.end=Date.now()+x.rem;x.paused=false;tmSave(x);keepAwake(true);tmLoop()}else{x.rem=left(x);x.paused=true;tmSave(x);keepAwake(false)}}}
      tmDraw()});
    document.addEventListener('visibilitychange',function(){var x=tmState();if(document.visibilityState==='visible'&&x&&!x.paused)keepAwake(true);tmDraw()});
    tmPanel.dataset.mode=g('tm-mode','me');
    var x=tmState();if(x){if(x.k==='s'){x.ph=shPhase(Date.now()).k;tmSave(x);keepAwake(true);tmLoop()}else if(!x.paused&&left(x)<=0){tmSave(null)}else{if(!x.paused){keepAwake(true);tmLoop()}}}
    var hero=document.querySelector('header.hero'),foot=hero&&document.querySelector('.wrap > .foot');if(foot&&!document.querySelector('.sr-now')){var nw=document.createElement('button');nw.type='button';nw.className='sr-now';nw.hidden=true;nw.onclick=function(){tmPanel.dataset.mode='sh';tmPanel.hidden=false;tmFab.setAttribute('aria-expanded','true');tmDraw()};foot.parentNode.insertBefore(nw,foot)}
    setTimeout(prInit,1200);
    tmDraw();place()}
  var _init=init;init=function(){_init();try{tmInit()}catch(e){}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
