import json, sys
sys.path.insert(0, '/home/claude/work')
from mavo7 import C7, QB7, LIFE7, CARDS7, ORDER7, SORT7, WHO7

P = '/home/claude/ktiva-madait/mavo/learn/index.html'
s = open(P).read()
J = lambda o: json.dumps(o, ensure_ascii=False)

def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a))
    s = s.replace(a, b)

def jsonconst(name):
    i = s.index('const ' + name + '=') + len('const ' + name + '=')
    j = s.index(';\n', i)
    return i, j, json.loads(s[i:j])

def append_literal(name, items):
    """append JSON objects to a JS array literal const (keys quoted is valid JS)"""
    global s
    i = s.index('const ' + name + '=')
    j = s.index(';\n', i)
    k = s.rindex(']', i, j)
    body = s[i:k].rstrip()
    sep = '' if body.endswith(',') or body.endswith('[') else ','
    s = s[:i] + body + sep + '\n' + ',\n'.join(J(x) for x in items) + '\n' + s[k:]

# LES
rep('6:"סדר יום וסוציאליזציה"}', '6:"סדר יום וסוציאליזציה",7:"ספירלת השתיקה ופער הידע"}')

# CH
i, j, CH = jsonconst('CH')
ids = [c['id'] for c in CH]
assert 'l7' not in ids
for c in CH:
    if c['id'] == 'map':
        p = c['st'][0]['parts'][0]
        assert 'הבחינה תתקיים בשיעור השמיני.' in p
        c['st'][0]['parts'][0] = p.replace('הבחינה תתקיים בשיעור השמיני.', 'מבחן האמצע (על שיעורים 1–6) התקיים ב-2.12. החומר של מבחן סוף הסמסטר מתחיל בספירלת השתיקה ובפער הידע, ויש לו פרק משלו בסוף המסע.')
    if c['id'] == 'exam':
        c['t'] = 'מה היה במבחן האמצע'
        c['sub'] = 'הדגשים של המרצה'
        c['st'][0]['h'] = 'מבנה מבחן האמצע ואיך לענות'
        last = c['st'][2]
        assert last['h'] == 'מה לא יהיה במבחן הזה'
        last['h'] = 'מה לא נכנס למבחן האמצע'
        last['parts'][0] = last['parts'][0].replace('ספירלת השתיקה ופער הידע שייכים למבחן סוף הסמסטר.', 'ספירלת השתיקה ופער הידע שייכים למבחן סוף הסמסטר, ויש להם פרק משלהם בסוף המסע.')
        assert 'פרק משלהם' in last['parts'][0], last['parts'][0][-300:]
CH.append(C7)
s = s[:i] + J(CH) + s[j:]

# QB
i, j, QB = jsonconst('QB')
for q in QB:
    if q['l'] == 7:
        q['l'] = 8   # comparison questions from the "big picture" chapter
QB += QB7
s = s[:i] + J(QB) + s[j:]

append_literal('CARDS', CARDS7)
append_literal('LIFE', LIFE7)
append_literal('ORDER', ORDER7)
append_literal('SORT', SORT7)
append_literal('WHO', WHO7)

# colors, chips
rep("function chColor(c){return {0:'ink',1:'ink',2:'t1',3:'t2',4:'t2',5:'t3',6:'t3'}[c.l]}", "function chColor(c){return {0:'ink',1:'ink',2:'t1',3:'t2',4:'t2',5:'t3',6:'t3',7:'t3'}[c.l]}")
rep("${[0,1,2,3,4,5,6].map(l=>`<button class=\"chip ${C.les===l?'on':''}\" data-les=\"${l}\">${l?'שיעור '+l:'הכל'}</button>`)",
    "${[0,1,2,3,4,5,6,7].map(l=>`<button class=\"chip ${C.les===l?'on':''}\" data-les=\"${l}\">${l===7?'מבחן 2':l?'שיעור '+l:'הכל'}</button>`)")

# more checks: one after every two notes, not only after every second section
rep("""  c.st.forEach((s,i)=>{
    const sum=s.h==='בקצרה';
    s.parts.forEach((p,j)=>S.push({k:'st',h:s.h,sum,html:(j===0&&s.d&&DG[s.d]?`<div class="diag">${DG[s.d]()}</div>`:'')+p,part:s.parts.length>1?`${j+1}/${s.parts.length}`:''}));
    if(c.l&&i%2===1&&!sum&&i<c.st.length-1){const q=pickQ(c.l,1)[0];if(q)S.push({k:'chk',q,label:'עצור ובדוק'})}
  });""", """  let since=0;
  c.st.forEach((s,i)=>{
    const sum=s.h==='בקצרה';
    s.parts.forEach((p,j)=>S.push({k:'st',h:s.h,sum,html:(j===0&&s.d&&DG[s.d]?`<div class="diag">${DG[s.d]()}</div>`:'')+p,part:s.parts.length>1?`${j+1}/${s.parts.length}`:''}));
    since+=s.parts.length;
    if(c.l&&since>=2&&!sum&&i<c.st.length-1){since=0;const q=pickQ(c.l,1)[0];if(q)S.push({k:'chk',q,label:'עצור ובדוק'})}
  });""")

# diagrams
rep(" reality:()=>flowV([['מציאות אובייקטיבית','מה שקרה באמת'],['מציאות מתווכת','מה שהתקשורת בחרה להראות'],['מציאות סובייקטיבית','התמונה שנבנתה אצלנו בראש']])\n};",
    """ reality:()=>flowV([['מציאות אובייקטיבית','מה שקרה באמת'],['מציאות מתווכת','מה שהתקשורת בחרה להראות'],['מציאות סובייקטיבית','התמונה שנבנתה אצלנו בראש']]),
 scale:()=>flowV([['סדר יום','על מה לחשוב'],['מסגור','איך לחשוב'],['ספירלת השתיקה','משנה את המציאות עצמה']])+'<div class="loop">מהחלש לחזק</div>',
 spiral:()=>`<svg viewBox="0 0 320 200" class="svg" role="img" aria-label="ספירלה שמתהדקת"><path d="M160 100 m0 -8 a8 8 0 1 1 -8 8 a16 16 0 1 1 16 16 a26 26 0 1 1 -26 -26 a38 38 0 1 1 38 38 a52 52 0 1 1 -52 -52 a68 68 0 1 1 68 68" fill="none" stroke="var(--t3)" stroke-width="3" stroke-linecap="round"/><text x="300" y="30" text-anchor="end" font-size="12.5" font-weight="700" fill="currentColor">1. מצג שווא</text><text x="300" y="185" text-anchor="end" font-size="12.5" font-weight="700" fill="currentColor">2. הרוב שותק</text><text x="20" y="185" font-size="12.5" font-weight="700" fill="currentColor">3. האשליה גדלה</text><text x="20" y="30" font-size="12.5" font-weight="700" fill="currentColor">4. חוצים קווים</text><text x="160" y="104" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">5</text></svg><div class="loop">5. המציאות מתהפכת: נבואה המגשימה את עצמה</div>`,
 runners:()=>`<svg viewBox="0 0 320 120" class="svg" role="img" aria-label="שני רצים, הפער גדל"><line x1="20" y1="40" x2="300" y2="40" stroke="currentColor" opacity=".25"/><line x1="20" y1="88" x2="300" y2="88" stroke="currentColor" opacity=".25"/><circle cx="60" cy="40" r="7" fill="var(--t3)"/><circle cx="60" cy="88" r="7" fill="var(--t1)"/><circle cx="270" cy="40" r="9" fill="var(--t3)"/><circle cx="160" cy="88" r="9" fill="var(--t1)"/><line x1="160" y1="64" x2="270" y2="64" stroke="currentColor" stroke-width="2" marker-end="url(#ar)" marker-start="url(#ar)"/><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs><text x="215" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">הפער גדל</text><text x="300" y="28" text-anchor="end" font-size="12" fill="currentColor">פוטנציאל גבוה</text><text x="300" y="110" text-anchor="end" font-size="12" fill="currentColor">פוטנציאל נמוך</text></svg><div class="loop">שניהם מתקדמים, אבל המהיר מתרחק</div>`,
 potential:()=>`<div class="cyc"><span><em>1</em>ידע מוקדם</span><span><em>2</em>מקורות מידע</span><span><em>3</em>יכולת קליטה ועיבוד</span><span><em>=</em>פוטנציאל תקשורתי</span><span class="back_">יכולת העיבוד קשורה במידה רבה להשכלה</span></div>`,
 gapcycle:()=>flowV([['פערים אישיים ו/או חברתיים',''],['דפוסי התעניינות שונים במידע',''],['דפוסי חשיפה, קליטה, זכירה ואחסון שונים',''],['פערי ידע',''],['פערים גדולים עוד יותר','']])+'<div class="loop">↺ והמעגל מתחיל מחדש</div>'
};""")

# exam simulation + second-exam drill
rep("function mkSort(o){", "function mkQB(o){return{tag:LES[o.l]||'השוואה',p:o.q,opts:pinAll(o.a).map(x=>({k:x.i,txt:x.t})),ok:0,e:o.e}}\nfunction mkSort(o){")
rep("const KIND={sort:'איזו מסורת?',life:'מהחיים',who:'מי אמר?',mix:'מיקס מהיר',matrix:'בוחן טבלה'};",
    "const KIND={sort:'איזו מסורת?',life:'מהחיים',who:'מי אמר?',mix:'מיקס מהיר',matrix:'בוחן טבלה',exam:'מבחן מדומה',exam2:'ספירלת השתיקה ופער הידע'};")
rep("  if(k==='sort')return shuffle(SORT).slice(0,12).map(mkSort);",
    """  if(k==='exam'){const per=[1,2,3,4,5,6,7,8].flatMap(l=>shuffle(QB.filter(q=>q.l===l)).slice(0,l===7?5:l===8?1:4));return shuffle(per).slice(0,26).map(mkQB)}
  if(k==='exam2')return shuffle(QB.filter(q=>q.l===7)).slice(0,12).map(mkQB);
  if(k==='sort')return shuffle(SORT).slice(0,12).map(mkSort);""")

# home
rep('<div class="tag">מבוא לתקשורת · חזרה למבחן אמצע</div>', '<div class="tag">מבוא לתקשורת · מועד א׳ 12.1</div>')
rep('<p>שינון, השוואה ותרגול מהחיים. הכל לפי המצגות ומה שנאמר בכיתה, לפי מיקוד המרצה.</p>', '<p>שינון, השוואה ותרגול מהחיים. הכל לפי המצגות ומה שנאמר בכיתה, כולל החומר של מבחן סוף הסמסטר: ספירלת השתיקה ופער הידע.</p>')
rep('<button class="tile wide" data-go="play/mix">', '<button class="tile wide" data-go="play/exam"><span class="k">סימולציה</span><span class="n">מבחן מדומה: 26 שאלות</span><span class="d">שאלות אמריקאיות מכל השיעורים ומהחומר של מבחן סוף הסמסטר, עם הסבר אחרי כל תשובה.</span></button>\n   <button class="tile" data-go="play/exam2" style="border-top:4px solid var(--t3)"><span class="k">למבחן סוף הסמסטר</span><span class="n">ספירלה ופער ידע</span><span class="d">12 שאלות רק על החומר החדש</span></button>\n   <button class="tile" data-go="play/mix">')
rep('<span class="n">מיקס מהיר: 12 שאלות מכל הסוגים</span>', '<span class="n">מיקס מהיר</span>')
rep('<span class="d">מסורות, מקרים מהחיים, חוקרים והשוואות. כמה תצליח ברצף?</span>', '<span class="d">12 שאלות מכל הסוגים. כמה ברצף?</span>')
rep('ספירלת השתיקה ופער הידע אינם כאן, כי הם שייכים למבחן סוף הסמסטר.</p>', 'ובשאלות דיון על הרשתות, אין תשובה אחת נכונה: מנמקים עם המושגים.</p>')

open(P, 'w').write(s)
print('ok', len(CH), 'chapters', len(QB), 'questions')
