"""סיכום קצר וסיכום מורחב למבחן בתרבות דיגיטלית, א עד ת, עם אותו מספור.
Edit src/*.txt, then: python3 tools/digital-exam/build.py  ->  digital/files/digital-exam-{short,full}.pdf
Sources: a-d.txt topics, people.txt one line per scholar (name|index names|source|short|long, ¶ = new paragraph), learn-*.txt from-zero explanation per topic
(expanded file only), plain.txt one everyday example per topic (both files), path.txt study order (expanded file only), confuse.txt (short file only).
Entry format: "# title | index name; index name", "~ source", short text, ">", long text. {title} links to another entry.
Sorting and numbering are automatic. Page counts to keep low: it is meant for printing."""
import re,html,os,subprocess,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));SRC=HERE+'/src/'
FIN=str.maketrans('םןץףך','מנצפכ')
def sk(t):
    t=re.sub(r'["\'״׳“”().,:?]','',t).replace('-',' ').translate(FIN).strip().lower()
    lat=bool(re.match(r'[a-z]',t)); num=bool(re.match(r'\d',t))
    return (1 if lat else 2 if num else 0, t)
ents=[]
for f in 'abcd':
    for b in re.split(r'(?m)^# ',open(SRC+f+'.txt').read())[1:]:
        head,rest=b.split('\n',1); title,_,al=head.partition('|')
        src,rest=rest.split('\n',1); short,long=rest.split('\n>\n',1)
        ents.append(dict(new=f=='d',t=title.strip(),al=[a.strip() for a in al.split(';') if a.strip()],src=src[2:].strip(),s=short.strip(),l=long.strip().split('\n')))
for l in open(SRC+'people.txt').read().strip().split('\n'):
    t,al,src,short,long=l.split('|')
    ents.append(dict(t=t,al=[a.strip() for a in al.split(';') if a.strip()],src=src,s=short,l=long.split('¶'),p=1,new=1))
T={e['t']:e for e in ents}
for f in 'ab':
    for b in re.split(r'(?m)^# ',open(SRC+f'learn-{f}.txt').read())[1:]:
        t,body=b.split('\n',1); T[t.strip()]['learn']=[x for x in body.strip().split('\n') if x.strip()]
for l in open(SRC+'plain.txt').read().strip().split('\n'):
    t,x=l.split('|'); T[t]['ex']=x
for e in ents: # every topic must have an everyday example
    assert e.get('p') or e.get('ex'),e['t']
ents.sort(key=lambda e:sk(e['t']))
ref={}
for i,e in enumerate(ents,1):
    e['n']=i; assert e['t'] not in ref,e['t']; ref[e['t']]=i
idx={}
for e in ents:
    for a in e['al']:
        if a in ref: continue # a name that has its own entry needs no index line
        idx.setdefault(a,[]).append(e['n'])
name={e['n']:e['t'] for e in ents}
def look(k):
    if k in ref: return ref[k]
    c=[t for t in ref if t.startswith(k)]
    c=[t for t in c if t.startswith(k+',')] or c
    if len(c)==1: return ref[c[0]]
    if k in idx: return idx[k][0]
    raise SystemExit(f'missing ref {k}: {c}')
esc=lambda s:html.escape(s,quote=False)
INTRO={'את','הוא','דרך','ראו','גם','בין','של','היא','ראו גם'}
ppl={e['n'] for e in ents if e.get('p')}
def fmt(s,me=None,new=0):
    s=esc(s)
    def r(m):
        n=look(html.unescape(m[1])); assert n!=me,('self ref',name[me])
        a=f'<a class="r" href="#n{n}">{n}</a>'
        pre=s[:m.start()]
        nm=m[1] if n in ppl else esc(name[n])
        if pre.endswith('(') and s[m.end():m.end()+1]==')': return f'{nm}, {a}'
        if new: return f'{nm} ({a})'
        w=pre.split()
        bare=pre.endswith(' ') and w and w[-1][-1] not in ':,' and w[-1] not in INTRO
        return f'(ראו {a})' if bare else f'{nm} ({a})'
    return re.sub(r'\{([^{}]+)\}',r,s)
PATH=[l.split('|') for l in open(SRC+'path.txt').read().strip().split('\n')]
def path():
    o=['<div class="sec"><h2>לומדים בפעם הראשונה? זה הסדר</h2><p>הסיכום מסודר לפי א"ב כדי שיהיה קל למצוא. כדי ללמוד מההתחלה, קוראים לפי 11 השלבים האלה: בכל שלב הולכים למספרים לפי הסדר, ובסוף עונים על השאלה. שמות של חוקרים מופיעים בערכים נפרדים, ואפשר לקרוא אותם כשנתקלים בהם.</p><p>שלוש שאלות מלוות את כל הקורס: מי מעצב את מי, אנחנו או הטכנולוגיה? האם הרשת נותנת חופש או שליטה? ומה מיוחד באדם, אם מכונה יכולה לעשות את אותו דבר?</p>']
    for h,t,ns,q,a in PATH:
        o.append(f'<div class="st"><b>{esc(h)}.</b> {esc(t)}<br><b>קוראים:</b> '+' · '.join(f'<a class="r" href="#n{look(k.strip())}">{look(k.strip())}</a> {esc(name[look(k.strip())])}' for k in ns.split(';'))+f'<br><b>בודקים:</b> {esc(q)} (התשובה ב-{look(a)})</div>')
    return ''.join(o)+'</div>'
CONF=[l.split('|') for l in open(SRC+'confuse.txt').read().strip().split('\n')]
CSS="""
@font-face{font-family:P;src:url(FONTR);font-weight:400}@font-face{font-family:P;src:url(FONTB);font-weight:700}@font-face{font-family:Q;src:url(FONTLR);font-weight:400}@font-face{font-family:Q;src:url(FONTLB);font-weight:700}
@page{size:A4;margin:11mm 11mm 12mm;@bottom-center{content:counter(page);font:8pt Arial}}
*{box-sizing:border-box}body{font:SIZE/1.32 P,Q,Arial,sans-serif;color:#000;margin:0}
h1{font-size:16pt;margin:0 0 1mm}.how{margin:0 0 3mm}
h2{font-size:12pt;margin:0 0 1.5mm;border-bottom:1px solid #000}
.toc{columns:3;column-gap:6mm;font-size:TOC;line-height:1.26}.toc div,.idx div{break-inside:avoid;padding-right:7.5mm;text-indent:-7.5mm}
.toc b{display:inline-block;width:7.5mm;text-indent:0}.idx{columns:5;column-gap:4mm;font-size:7.2pt;line-height:1.2}.idx div{padding-right:3mm;text-indent:-3mm}
a{color:inherit;text-decoration:none}.r{font-weight:700}
.brk{break-before:page}.sec{margin-top:3mm}
.main{columns:2;column-gap:7mm;column-rule:.5px solid #999}
.L{font-size:12pt;font-weight:700;text-align:center;border:.5px solid #000;margin:2mm 0 1.5mm;break-after:avoid;line-height:1.3}
.e{margin:0 0 1.9mm;orphans:2;widows:2}.e.k{break-inside:avoid}
h3{font-size:1.06em;margin:0;break-after:avoid}h3 b,.nb{display:inline-block;background:#fff;border:1px solid #000;padding:0 1.3mm;margin-left:1.5mm;font-size:.95em;line-height:1.25}
.st{margin:0 0 1.6mm;break-inside:avoid}.t a{font-weight:700}.dt{font-weight:700;margin-top:.8mm;break-after:avoid}p{margin:0 0 .7mm}.src{font-size:.82em;color:#333}.li{padding-right:3mm;text-indent:-3mm}
table{border-collapse:collapse;width:100%;font-size:7.8pt;line-height:1.25}td,th{border:.5px solid #000;padding:.25mm 1.5mm;text-align:right;vertical-align:top}tr{break-inside:avoid}
"""
F=ROOT+'/assets/fonts/ibm-plex-sans-hebrew-'
import base64,glob
def uri(p): return 'data:font/woff2;base64,'+base64.b64encode(open(p,'rb').read()).decode()
def doc(full):
    T='תרבות דיגיטלית: '+('סיכום מורחב למבחן, א עד ת' if full else 'סיכום קצר למבחן, א עד ת')
    how=('המספרים זהים לסיכום הקצר: נושא 47 שם הוא נושא 47 כאן. בכל נושא קודם ההסבר הקצר, מודגש, אחריו דוגמה והסבר מההתחלה, ובסוף פרטים למבחן ומקור.' if full
      else 'מוצאים את הנושא ברשימה והולכים למספר שלו. החץ ← בסוף ערך של חוקר מוביל לנושא שלו. חסר משהו? אותו מספר בסיכום המורחב, ושם יש יותר על כל נושא.')
    o=[f'<h1>{T}</h1><p class="how">{how} החומר: שיעורים 1–11, קריאות החובה וקריאות הרשות. לכל חוקר יש ערך משלו, לפי שם המשפחה. לא מצאתם? בסוף הקובץ יש מפתח של שמות, דוגמאות ומושגים נוספים.</p><h2>תוכן עניינים (מודגש: נושא. רגיל: אדם)</h2><div class="toc">']
    o+=[f'<div class="{"q" if e.get("p") else "t"}"><b>{e["n"]}</b><a href="#n{e["n"]}">{esc(e["t"])}</a></div>' for e in ents]
    o.append('</div>')
    if full: o.append(path())
    o.append('<div class="main" style="margin-top:4mm">')
    L=None
    for e in ents:
        l=sk(e['t'])[1][0]
        if l!=L: L=l; o.append(f'<div class="L">{l}</div>')
        if e.get('p'):
            m=re.search(r'\{([^{}]+)\}',' '.join(e['l'])); see='' if full or not m else f'&nbsp;←&nbsp;<a class="r" href="#n{look(m[1])}">{look(m[1])}</a>'
            h=f'<b class="nb">{e["n"]}</b><b>{esc(e["t"])}.</b> {fmt(e["s"],e["n"],1)}{see}'
            L2=[fmt(p,e['n'],1) for p in e['l']] if full else []
            if len(L2)==1 and len(re.sub('<.*?>','',L2[0]))<110: h+=' '+L2.pop()
            ps=[h]+L2
            if full: ps[-1]+=f' <span class="src">[{esc(e["src"])}]</span>'
            o.append(f'<div class="e{"" if full else " k"}" id="n{e["n"]}">'+''.join(f'<p>{x}</p>' for x in ps))
            o.append('</div>'); continue
        o.append(f'<div class="e{"" if full else " k"}" id="n{e["n"]}"><h3><b>{e["n"]}</b>{esc(e["t"])}</h3>')
        for p in e['s'].split('\n'): o.append('<p>'+fmt(p,e['n'],e['new'])+'</p>')
        if e.get('ex'): o.append('<p class="ex"><b>דוגמה:</b> '+esc(e['ex'])+'</p>')
        if full:
            for p in e.get('learn',[]): o.append('<p>'+fmt(p,e['n'])+'</p>')
            if e.get('learn') and e['l']: o.append('<p class="dt">פרטים למבחן</p>')
            for p in e['l']:
                if p.startswith('- '): o.append('<p class="li">• '+fmt(p[2:],e['n'],e['new'])+'</p>')
                elif p.strip(): o.append('<p>'+fmt(p,e['n'],e['new'])+'</p>')
            o.append(f'<p class="src">מקור: {esc(e["src"])}</p>')
        o.append('</div>')
    o.append('</div>')
    if not full:
        o.append('<div class="sec"><h2>מושגים שקל לבלבל</h2><table>'+''.join('<tr>'+''.join(f'<td>{fmt(c)}</td>' for c in r)+'</tr>' for r in CONF)+'</table></div>')
    o.append('<div class="sec BRK"><h2>לא מצאתם ברשימה? שמות, דוגמאות ומושגים נוספים, ומספר הנושא שבו הם מופיעים</h2><div class="idx">')
    o+=[f'<div><bdi>{esc(a)}</bdi> <a class="r" href="#n{ns[0]}">{", ".join(map(str,ns))}</a></div>' for a,ns in sorted(idx.items(),key=lambda x:sk(x[0]))]
    o.append('</div></div>')
    css=CSS.replace('FONTLR',uri(F+'latin-400-normal.woff2')).replace('FONTLB',uri(F+'latin-700-normal.woff2')).replace('FONTR',uri(F+R)).replace('FONTB',uri(F+B)).replace('SIZE','9.2pt' if full else '9.2pt').replace('TOC','8.2pt')
    if full: css+='.e>h3+p{font-weight:700}'
    return f'<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><title>{T}</title><style>{css}</style>{"".join(o)}</html>'.replace('BRK','')
fs=[os.path.basename(x)[len('ibm-plex-sans-hebrew-'):] for x in glob.glob(F+'*')]
R=[f for f in fs if 'hebrew' in f.lower() and '400' in f] or [f for f in fs if '400' in f]; B=[f for f in fs if 'hebrew' in f.lower() and '700' in f] or [f for f in fs if '700' in f]
R=R[0];B=B[0]
with tempfile.TemporaryDirectory() as t:
    for n,full in (('short',0),('full',1)):
        open(f'{t}/{n}.html','w').write(doc(full)); out=f'{ROOT}/digital/files/digital-exam-{n}.pdf'
        subprocess.run([os.environ.get('CHROME','google-chrome'),'--headless','--no-sandbox','--disable-gpu','--virtual-time-budget=8000','--no-pdf-header-footer','--print-to-pdf='+out,f'file://{t}/{n}.html'],check=True,stderr=subprocess.DEVNULL)
print(len(ents),'topics',len(idx),'index')
