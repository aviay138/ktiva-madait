/* חדר הלימוד: opening screen of the home page.
   To change a text, colour or link, edit the list below. "make" is the name of the object in home3d-scene.js.
   Works without 3D too: the text, buttons and links stay if WebGL is missing or the scene fails to load. */
(function(){
  var S=[
    {tab:'החדר',title:'חדר הלימוד',text:'כל חומרי ההכנה למבחנים במקום אחד: סיכומים, לימוד צעד אחר צעד, מאגרי שאלות ותרגול.',go:'לכל הקורסים',href:'#courses',bg:'#0b4a4c',glow:'#1c9a92',fg:'#ffffff',alt:'שולחן לימוד עם מנורה, ספרים ומחשב',make:'desk'},
    {tab:'מבוא לתקשורת',title:'מבוא לתקשורת',text:'מוען, מסר, נמען. הכול מתחיל בחוט שמחבר בין שניים.',href:'mavo/',bg:'#1a27c4',glow:'#5a68ff',fg:'#ffffff',alt:'שתי קופסאות שימורים מחוברות בחוט, כמו טלפון של ילדים',make:'cans'},
    {tab:'תרבות דיגיטלית',title:'תרבות דיגיטלית',text:'מה המסך עושה לנו, ומה אנחנו עושים איתו.',href:'digital/',bg:'#a3ba7b',glow:'#d5e3b9',fg:'#121212',alt:'טלפון עם לב, בועת שיחה וסמן עכבר',make:'phone'},
    {tab:'פסיכולוגיה של התקשורת',title:'פסיכולוגיה של התקשורת',text:'מה קורה בראש בדרך מהמחשבה אל המילה.',href:'psych/',bg:'#8f0c49',glow:'#d62a7c',fg:'#ffffff',alt:'פרופיל של ראש עם פקעת חוט בפנים ובועת דיבור',make:'head'},
    {tab:'כתיבה מדעית',title:'כתיבה מדעית',text:'לקרוא מחקר, לצטט נכון ולכתוב ברור.',href:'ktiva/',bg:'#00a698',glow:'#6fe0d6',fg:'#121212',alt:'מחברת ספירלה ועיפרון',make:'note'},
    {tab:'עיתונאות',title:'עיתונאות וכתיבה למדיה',text:'מהכותרת והפתיח ועד הכתבה המלאה.',href:'media/',bg:'#0f5c2b',glow:'#2ea65a',fg:'#ffffff',alt:'עיתון ומיקרופון של כתב',make:'news'},
    {tab:'צילום ועריכה',title:'סדנת צילום ועריכה',text:'מצלמה, אור וקומפוזיציה, ואז עריכה.',href:'photo/',bg:'#4b2bb0',glow:'#8d6bf5',fg:'#ffffff',alt:'מצלמה עם רצועה',make:'camera'}
  ];
  var hero=document.querySelector('.h3d');if(!hero)return;
  function q(s){return hero.querySelector(s)}
  var h1=q('h1'),p=q('.ctl p'),go=q('.enter'),tabs=q('.tabs3'),box=q('.stage3'),cv=q('canvas'),cur=0,scene=null;
  tabs.innerHTML=S.map(function(s,i){return '<button type="button" data-i="'+i+'" aria-current="'+(!i)+'">'+s.tab+'</button>'}).join('');
  function show(i){
    var dir=i>cur?1:-1;i=(i+S.length)%S.length;if(i===cur)return;cur=i;var s=S[i],st=hero.style;
    st.setProperty('--bg',s.bg);st.setProperty('--glow',s.glow);st.setProperty('--fg',s.fg);st.setProperty('--on',s.fg==='#ffffff'?s.bg:'#ffffff');
    h1.textContent=s.title;p.textContent=s.text;go.textContent=s.go||'להיכנס לקורס';go.setAttribute('href',s.href);cv.setAttribute('aria-label',s.alt+'. אפשר לגרור כדי לסובב.');
    [].forEach.call(tabs.children,function(t,k){t.setAttribute('aria-current',k===i);if(k===i)tabs.scrollBy({left:t.getBoundingClientRect().left+t.offsetWidth/2-innerWidth/2,behavior:'smooth'})});
    if(scene)scene.pick(i,dir);
  }
  q('.nx').onclick=function(){show(cur+1)};q('.pv').onclick=function(){show(cur-1)};
  tabs.onclick=function(e){var t=e.target.closest('button');if(t)show(+t.getAttribute('data-i'))};
  hero.addEventListener('keydown',function(e){if(/INPUT/.test(e.target.tagName))return;if(e.key==='ArrowLeft')show(cur+1);if(e.key==='ArrowRight')show(cur-1)});
  window.home3d={show:show};
  var at=cur;
  import('./home3d-scene.js?v=1').then(function(m){at=cur;return m.start(cv,S,at)}).then(function(s){scene=s;window.home3d.scene=s;if(cur!==at)s.pick(cur,1);box.classList.add('on')}).catch(function(){box.classList.add('off')});
})();
