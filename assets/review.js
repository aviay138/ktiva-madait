/* "החזרה שלי": אוספים נושאים מהסיכומים ומתרגלים רק אותם. נשמר בדפדפן בלבד.
   מקור יחיד לרשימת הנושאים: [עמוד, מזהה הכותרת, מספר הנושא במאגר mavo/drill]. */
(function(){
  var KEY='mavo-review-v1',WRONG='mavo-drill-wrong-v1';
  var PAGES={summary:'שיעורים 1 עד 7','summary-2':'ספירלת השתיקה ופער הידע','lesson-9':'שיעור 9','lesson-10':'שיעור 10','lesson-11':'שיעור 11','lesson-12':'שיעור 12'};
  var MAP={summary:{1:['ההגדרה-של-תקשורת','שלושה-סוגי-תקשורת-בקורס','תקשורת-המונים-מול-תקשורת-בינאישית','שני-סוגי-תקשורת-בינאישית','תפיסה-סלקטיבית-ופיצול-הקהל'],
      2:['המודל-ההיסטורי-של-התפתחות-אמצעי-התקשורת'],3:['מבוא-למחקרי-השפעה','המסורת-המוקדמת-של-השפעות-חזקות-שנות-ה-20-עד-ה-40'],
      4:['רקע','מחקר-המערכה-1940-לזרספלד-ושותפים','המרכיבים-התיאורטיים-של-המסורת','מאפייני-המסורת'],5:['מודל-הזרימה-הדו-שלבית-אליהוא-כץ','מנהיגי-דעה'],
      6:['אסכולת-השימושים-והסיפוקים','המודל-מצורך-ועד-סיפוק','מחקר-תרבות-הפנאי-19701990-כץ-ושותפיו','הביקורת-על-האסכולה'],
      7:['אסכולת-הפצת-החידושים-רוגרס','חמשת-השלבים','ערוצים-חיצוניים-קוסמופוליטיים-ומקומיים','סוכן-שינוי-מול-מנהיג-דעה'],8:['הגורמים-שמנבאים-את-קצב-ההפצה-והקליטה-של-חידוש'],
      9:['הרקע','מאפייני-המסורת-1','חמש-האסכולות-של-המסורת-השלישית'],10:['אסכולת-הבניית-המציאות'],11:['טיפוח-תפיסת-העולם-גרבנר-וגרוס-1976','מסגור-framing-בהקשר-של-הבניית-המציאות'],
      12:['אסכולת-קביעת-סדר-היום-agenda-setting','יחסי-הכוחות-בין-שלושת-סדרי-היום','הכלים-לעיצוב-סדר-יום','טיוב-priming'],13:['אסכולת-הסוציאליזציה-חִברות'],
      19:['סיכום-שלוש-המסורות-זו-לצד-זו','מי-עשה-מה']},
    'summary-2':{14:['אסכולת-ספירלת-השתיקה'],15:['אסכולת-פער-הידע'],19:['שאלות-לדיון-האסכולות-בעידן-הרשתות-החברתיות']},
    'lesson-9':{16:['החברה-כמו-גוף-האדם','צורך-מבנה-תפקיד-תפקוד','שתי-דרכים-לנתח-תפקוד','הדוגמה-של-מערכת-החינוך','גישה-מאוזנת-והרמונית'],17:['ומה-עם-התקשורת','איך-זה-נראה-בזמן-אמת-הקורונה'],18:['מחקרי-קהל','המאמר-של-ויסמן-וסימון']},
    'lesson-10':{20:['דטרמיניזם-טכנולוגי','שני-זרמים','מרשל-מקלוהן-המדיום-הוא-המסר'],21:['הרולד-איניס-זמן-מול-מרחב'],22:['ג-ושוע-מאירוביץ-הטלוויזיה-מול-הספר']},
    'lesson-11':{22:['קוד-הנגישות-ספר-מול-טלוויזיה','הטלוויזיה-שינתה-את-הפוליטיקה'],23:['רוזנברג-הסמארטפון-בטירונות','חברת-הפלטפורמות','ניל-פוסטמן-אובדן-הילדות'],24:['הגישות-הביקורתיות-קרל-מרקס','מלחמת-המעמדות','דטרמיניזם-כלכלי-תשתית-ובניין-על','תודעה-כוזבת-מול-תודעה-מעמדית']},
    'lesson-12':{25:['ממרקס-לניאו-מרקסיזם','אסכולת-ההגמוניה','גרמשי-אידיאולוגיה-שלטת','החלום-האמריקאי','ההגמוניה-משתנה-כדי-להישאר']}};
  var ITEMS={};Object.keys(MAP).forEach(function(p){Object.keys(MAP[p]).forEach(function(t){MAP[p][t].forEach(function(id){ITEMS[p+'#'+id]={page:p,id:id,topic:+t}})})});
  function read(k){try{var v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:[]}catch(e){return []}}
  function list(){return read(KEY).filter(function(k){return ITEMS[k]})}
  function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
  function toggle(k,on){var a=list().filter(function(x){return x!==k});if(on)a.push(k);save(a)}
  window.REVIEW={pages:PAGES,items:ITEMS,list:list,save:save,toggle:toggle,wrong:function(){return read(WRONG)}};

  /* כפתורים בעמודי הסיכום */
  var page=(location.pathname.match(/\/mavo\/([^\/]+)\//)||[])[1];if(!PAGES[page])return;
  function init(){
    var st=document.createElement('style');st.textContent='.rvbtn{display:block;margin:4px 0 12px;font:inherit;font-size:13.5px;color:var(--ink);background:var(--paper);border:2px solid var(--ink);padding:4px 12px;cursor:pointer}.rvbtn[aria-pressed=true]{background:var(--ink);color:var(--paper)}.rvbar{position:fixed;inset-inline-start:14px;bottom:14px;z-index:30;background:var(--ink);color:var(--paper)!important;padding:9px 14px;font-size:14px;text-decoration:none!important}@media print{.rvbtn,.rvbar{display:none}}';document.head.appendChild(st);
    var bar=document.createElement('a');bar.className='rvbar';bar.href='../review/';document.body.appendChild(bar);
    function count(){var n=list().length;bar.textContent='החזרה שלי ('+n+') ←';bar.hidden=!n}
    Object.keys(ITEMS).forEach(function(k){var it=ITEMS[k];if(it.page!==page&&page!=='summary')return;var h=document.getElementById(it.id);if(!h)return;
      var b=document.createElement('button');b.type='button';b.className='rvbtn';
      function paint(){var on=list().indexOf(k)>-1;b.setAttribute('aria-pressed',on);b.textContent=on?'✓ בחזרה שלי':'+ הוסף לחזרה שלי'}
      b.onclick=function(){toggle(k,list().indexOf(k)<0);paint();count()};paint();h.insertAdjacentElement('afterend',b)});
    count();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
