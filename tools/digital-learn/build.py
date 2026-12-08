import json, re, sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from ch1 import MAP, C1
from ch2 import C2
from ch3 import C3
from ch4 import C4
from ch5 import C5, C6
from ch7 import C7, LAST
from qb import QB
from extra import LES, GAMES, LIFE, ORDER, MX, CARDS_EXTRA

R = __import__('os').path.dirname(__file__) + '/../../'
src = open(R + 'ktiva/learn/index.html').read()
prac = open(R + 'digital/practice/index.html').read()

def grab(s, name):
    i = s.index('const ' + name + '=') + len('const ' + name + '=')
    j = s.index('];', i) + 1
    return json.loads(s[i:j])

PQ = grab(prac, 'Q')
PC = grab(prac, 'CARDS')
qb = list(QB) + [{"l": q["t"] + 1, "s": 99, "q": q["q"], "a": q["a"], "e": q["e"]} for q in PQ]
cards = [{"l": c[0] + 1, "f": c[1], "b": c[2]} for c in PC] + CARDS_EXTRA
CH = [MAP, C1, C2, C3, C4, C5, C6, C7, LAST]

# sanity: every QB answer list has 4 unique options
for q in qb:
    assert len(set(q["a"])) == len(q["a"]) >= 2, q["q"]

J = lambda o: json.dumps(o, ensure_ascii=False)
s = src
def setconst(name, val):
    global s
    i = s.index('const ' + name + '=') + len('const ' + name + '=')
    end = ';\n'
    j = s.index(end, i)
    s = s[:i] + J(val) + s[j:]
for n, v in [('LES', LES), ('GAMES', GAMES), ('LIFE', LIFE), ('ORDER', ORDER), ('MX', MX), ('CARDS', cards), ('CH', CH), ('QB', qb)]:
    setconst(n, v)

def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a))
    s = s.replace(a, b)

rep('<title>כתיבה מדעית בחלקים</title>', '<title>תרבות דיגיטלית, צעד אחר צעד</title>')
rep('class="app app-learn c-ktiva"', 'class="app app-learn c-digital"')
rep('<a href="../">→ כתיבה מדעית</a>', '<a href="../">→ תרבות דיגיטלית</a>')
for k in ['sw-stats', 'sw-known', 'sw-done', 'sw-pos']:
    s = s.replace("'" + k + "'", "'dg-" + k[3:] + "'")
assert "'sw-" not in s

# home
i = s.index('  app.innerHTML=`<div class="hero">'); j = s.index('<div class="bites">', i)
s = s[:i] + '''  app.innerHTML=`<div class="hero"><div class="tag">תרבות דיגיטלית · מועד א׳ 12.1</div>
  <h1>תרבות דיגיטלית,<br>צעד אחר צעד</h1>
  <p>כל הנושאים של הקורס, מ-ARPANET ועד ויקיפדיה, בפתקים קצרים עם שאלות בדרך. אחר כך מתאמנים עד שזה יושב.</p></div>
  ''' + s[j:]
rep('<span class="d">שאלות אמריקאיות מכל שבעת החלקים, עם הסבר אחרי כל תשובה.</span>', '<span class="d">25 שאלות יישום מכל שבעת החלקים, עם הסבר אחרי כל תשובה.</span>')
rep('<span class="n">מבחן קצר: 20 שאלות</span>', '<span class="n">סימולציה: 25 שאלות</span>')
rep('<span class="d">כל הטבלאות של המיקוד, במצב שינון</span>', '<span class="d">הוגים, מושגים וזוגות שמתבלבלים</span>')
rep('<span class="d">מודל המחקר, סדר הקריאה ועוד</span>', '<span class="d">שלוש הקומות, ההייפ, ויקיפדיה ועוד</span>')
rep('<p class="note">טיפ למבחן: קראו את כל האפשרויות לפני שבוחרים, ושאלו מה בדיוק החוקר בודק, לא אילו מילים מופיעות בשאלה.</p>',
    '<p class="note">טיפ למבחן: זהו את המילה המרכזית במקרה, ושאלו את עצמכם: מי מעצב את מי, חופש או שליטה, ומה זה עושה לקשר האנושי.</p>')
rep('style="border-top:4px solid var(--t${g.l})"', 'style="border-top:4px solid var(--${COL(g.l)})"')
rep("const KIND={mix:'מיקס מהיר',life:'מהחיים',exam:'מבחן קצר'};", "const KIND={mix:'מיקס מהיר',life:'מהחיים',exam:'סימולציה'};")
rep("flatMap(l=>shuffle(base.filter(q=>q.l===l)).slice(0,3));return shuffle(per).slice(0,20).map(mkQB)",
    "flatMap(l=>shuffle(base.filter(q=>q.l===l)).slice(0,4));return shuffle(per).slice(0,25).map(mkQB)")
rep("<p>במבחן האמיתי זה היה שווה <b>${R.score*5}</b> מתוך 100.</p>", "<p>בציון של 100: <b>${R.score*4}</b>.</p>")
rep("function mkGame(g,o){return{tag:g.t+' · '+g.k,", "function mkGame(g,o){return{tag:g.t+' · '+g.k,")
rep("${[0,1,2,3,4,5].map(l=>", "${[0,...Object.keys(LES).map(Number)].map(l=>")
rep("<span class=\"lsn\">חלק ${c.l} · ${LES[c.l]}</span>", "<span class=\"lsn\">חלק ${c.l} · ${LES[c.l]}</span>")

# diagrams
i = s.index('const DG={'); j = s.index('\n};', i) + 3
DG = r'''const DG={
 floors:()=>flowV([['רשת','הרשת כמקום שחיים בו: רשתות חברתיות, ענן'],['תקשורת','חיבור המחשבים: מייל, אתרים'],['מידע','המחשב מתרגם את העולם ל-0 ו-1']])+'<div class="loop">כל קומה יושבת על הקודמת, ולא מחליפה אותה</div>',
 arenas:()=>`<div class="tr4">${[['הצבא','שליטה'],['השוק','שליטה'],['האקדמיה','חופש'],['תרבות-הנגד','חופש'],['CERN','חופש']].map(x=>`<div><b>${x[0]}</b><i>${x[1]}</i></div>`).join('')}<div><b>ביחד</b>דיאלקטיקה</div></div>`,
 detsoc:()=>`<div class="duo"><div><b>דטרמיניזם</b>טכנולוגיה ← חברה<br><small>הסרט הנע, השעון, מקלוהן</small></div><div><b>הבניה חברתית</b>חברה ← טכנולוגיה<br><small>הגלולה, מוזס, ויליאמס</small></div></div><div class="loop">QWERTY: קודם בחרנו, ואחר כך זה מעצב אותנו</div>`,
 flew:()=>chain(['כלים','פרקטיקות','התארגנות חברתית'],'שלושתם יחד, אחרת ההסבר חד-צדדי'),
 four:()=>`<div class="tr4">${[['משתפי פעולה','תורמים'],['טרמפיסטים','נהנים בלי לתרום'],['מענישים','משלמים כדי להעניש'],['זאבים בודדים','מתנתקים']].map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`,
 games:()=>`<div class="tr4"><div><b>אולטימטום</b>יש זכות סירוב<br><i>חצי-חצי</i></div><div><b>דיקטטור</b>אין זכות סירוב<br><i>כ-2 מתוך 10</i></div><div><b>אמון</b>לסמוך על זר<br><i>תאומים: רכיב גנטי</i></div><div><b>המסקנה</b>לא הומו אקונומיקוס, אלא <i>הומו דיקטיוס</i></div></div>`,
 media:()=>`<div class="duo"><div><b>דפוס ושידור</b>אחד לרבים<br><small>ריכוזי, יש מרכז</small></div><div><b>אינטרנט</b>רבים לרבים<br><small>מבוזר, כל אחד שולח ומקבל</small></div></div>`,
 cap:()=>flowV([['מקשר (Linking)','עם מוסדות ובעלי כוח'],['מגשר (Bridging)','בין קבוצות שונות · קשרים חלשים'],['קושר (Bonding)','בתוך קבוצה דומה · קשרים חזקים']]),
 eras:()=>`<div class="duo"><div><b>עידן הסמלים</b>אדם כותב כללים<br><small>אלייזה, מערכות מומחה, SHRDLU</small></div><div><b>עידן הלמידה</b>מכונה לומדת מנתונים<br><small>למידה עמוקה, קופסה שחורה</small></div></div><div class="loop">ביניהם: חורף הבינה המלאכותית</div>`,
 hype:()=>`<div class="cyc">${['טריגר החדשנות','שיא הציפיות המנופחות','עמק ההתפכחות','מדרון ההארה','מישור הפריון'].map((x,i)=>`<span><em>${i+1}</em>${x}</span>`).join('')}<span class="back_">2026: הבינה היוצרת בתחתית העמק</span></div>`,
 levels:()=>chain(['צרה: דבר אחד','כללית: הרבה דברים','עילאית: טובה מהאדם'],'כל מה שניצח עד היום הוא בינה צרה'),
 fant:()=>`<div class="tr4"><div><b>1</b>קשב איפה שנרצה</div><div><b>2</b>תמיד ישמעו אותנו</div><div><b>3</b>לעולם לא נהיה לבד</div><div><b>ולכן</b><i>אני משתף משמע אני קיים</i></div></div>`,
 solo:()=>`<div class="duo"><div><b>התבודדות</b>להיות עם עצמך,<br>ולפנות לאחרים מתוך קשר</div><div><b>בדידות</b>להיאחז באחרים<br>כדי להרגיע חרדה</div></div>`,
 wiki:()=>chain(['ויקי 1995','ניופדיה 2000','ויקיפדיה 2001','ניופדיה נסגרת 2003'],'המומחים היו איטיים מדי, והפתיחות ניצחה'),
 motives:()=>`<div class="cyc">${['קוגניטיבי','רגשי','אינטגרטיבי אישי','אינטגרטיבי חברתי','הסחה'].map((x,i)=>`<span><em>${i+1}</em>${x}</span>`).join('')}<span class="back_">לפי תיאוריית השימושים והסיפוקים</span></div>`
};'''
s = s[:i] + DG + s[j:]

# verify every d used exists
used = {st['d'] for c in CH for st in c['st'] if st['d']}
for d in used:
    assert (' ' + d + ':()') in DG, d
# check steps & questions per chapter
for c in CH:
    if c['l']:
        n = len([q for q in qb if q['l'] == c['l']])
        print(c['id'], len(c['st']), 'steps', n, 'questions', len([x for x in LIFE if x['l'] == c['l']]), 'life')
import os
os.makedirs(R + 'digital/learn', exist_ok=True)
open(R + 'digital/learn/index.html', 'w').write(s)
print('qb', len(qb), 'cards', len(cards), 'games', len(GAMES), 'life', len(LIFE), 'mx', len(MX), 'order', len(ORDER))
