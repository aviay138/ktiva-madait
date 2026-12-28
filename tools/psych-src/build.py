# Rebuilds the psychology summaries: lessons 1, 2, 6 from the .md files here, small cleanups in 3-5, and the full course summary page.
import re, subprocess, os, html
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
def slug(t): return re.sub(r'\s+', '-', re.sub(r'[^\w\s-]', '', t)).strip('-')
def md2html(path):
    h = subprocess.run(['pandoc', '-f', 'markdown', '-t', 'html', '--wrap=none', path], capture_output=True, text=True, check=True).stdout
    h = re.sub(r'<(h[23]) id="[^"]*">(.*?)</\1>', lambda m: f'<{m[1]} id="{slug(re.sub("<.*?>", "", html.unescape(m[2])))}">{m[2]}</{m[1]}>', h)
    h = re.sub(r'<table>.*?</table>', lambda m: '<div class="tw">' + m[0] + '</div>', h, flags=re.S)
    return h
def toc(body):
    return '<nav class="toc"><span class="mono">תוכן העניינים</span><ol>' + ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in re.findall(r'<h2 id="([^"]*)">(.*?)</h2>', body)) + '</ol></nav>'
for n in (1, 2, 6):
    p = f'psych/lesson-{n}/index.html'; s = open(p).read()
    a = s.index('<nav class="toc">'); b = s.index('<nav class="lnav">')
    body = md2html(f'tools/psych-src/lesson-{n}.md')
    s = s[:a] + toc(body) + body + s[b:]
    open(p, 'w').write(s)
# lessons 3-5: already flowing prose; drop side notes about the notes themselves
FIX = {3: [('במצגת מופיע לצד זה גם המושג <strong>גניבת הברק</strong> (ויימן-סקס, 2005), בלי הסבר נוסף.', 'קרוב לזה המושג <strong>גניבת הברק</strong> (ויימן-סקס, 2005), שמוסבר בשיעור הבא.')],
       5: [(' התחבולה מופיעה במצגת, אבל בהערות מהשיעור לא היה עליה פירוט.', ''), (' המרצה ציין שאת הפירוט של ההגדרה הזו (ברזניץ, 1970) לא צריך לדעת למבחן, אבל חשוב להבין את הרעיון.', '')]}
for n, pairs in FIX.items():
    p = f'psych/lesson-{n}/index.html'; s = open(p).read()
    for a, b in pairs:
        plain = re.sub('<.*?>', '', a)
        if a in s: s = s.replace(a, b)
        elif plain in s: s = s.replace(plain, b)
        elif b and b in s: pass
        else: print('NOT FOUND', n, plain[:50])
    open(p, 'w').write(s)
# full course summary
TITLES, parts = {}, []
for n in range(1, 7):
    s = open(f'psych/lesson-{n}/index.html').read()
    TITLES[n] = re.search(r'<(?:div|h1) class="t">(.*?)</(?:div|h1)>', s)[1]
    body = s[s.index('</nav>', s.index('<nav class="toc">')) + 6: s.index('<nav class="lnav">')]
    body = re.sub(r'<p class="mono".*?</p>', '', body, flags=re.S)
    body = re.sub(r'<h3([^>]*)>(.*?)</h3>', r'<h4\1>\2</h4>', body)
    body = re.sub(r'<h2([^>]*)>(.*?)</h2>', r'<h3\1>\2</h3>', body)
    body = re.sub(r' id="([^"]*)"', lambda m: f' id="l{n}-{m[1]}"', body)
    parts.append(f'<h2 id="lesson-{n}">שיעור {n}: {TITLES[n]}</h2>' + body)
tmpl = open('psych/lesson-1/index.html').read()
head = tmpl[:tmpl.index('<nav class="toc">')]
head = head.replace('<title>שיעור 1 · פסיכולוגיה של התקשורת</title>', '<title>הסיכום המלא · פסיכולוגיה של התקשורת</title>')
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="הסיכום המלא של הקורס פסיכולוגיה של התקשורת, שיעורים 1 עד 6">', head)
head = re.sub(r'(<header class="dochead" id="top"><div class="wrap"><span class="mono">).*?(</span><(?:div|h1) class="t">).*?(</(?:div|h1)>).*?(</div></header>)', r'\1 04 · פסיכולוגיה של התקשורת · כל הקורס\2הסיכום המלא\3<a class="pdf" href="../files/psych-summary.pdf" download="פסיכולוגיה של התקשורת - הסיכום המלא.pdf">הורדה כ-PDF ↓</a>\4', head, flags=re.S)
full = head + '<nav class="toc"><span class="mono">תוכן העניינים</span><ol>' + ''.join(f'<li><a href="#lesson-{n}">{t}</a></li>' for n, t in TITLES.items()) + '</ol></nav>' + ''.join(parts) + '\n</main><a class="totop" href="#top" aria-label="למעלה">↑</a></body></html>\n'
os.makedirs('psych/summary', exist_ok=True); open('psych/summary/index.html', 'w').write(full)
p = 'psych/index.html'; s = open(p).read()
if 'href="summary/"' not in s:
    a = '<a class="card" href="lesson-1/">'; assert s.count(a) == 1
    s = s.replace(a, '<a class="card" href="summary/"><span class="k"><span>00</span><b>לקרוא</b></span><h3>הסיכום המלא</h3><p><strong>כל הקורס ברצף</strong>, שיעורים 1 עד 6.</p><span class="arr">←</span></a>' + a)
    a = '<a href="files/psych-lesson-1.pdf"'; assert s.count(a) == 1
    s = s.replace(a, '<a href="files/psych-summary.pdf" download="פסיכולוגיה של התקשורת - הסיכום המלא.pdf">הסיכום המלא: כל הקורס<span>PDF ↓</span></a>' + a)
    open(p, 'w').write(s)
p = 'sw.js'; s = open(p).read()
if '"psych/summary/"' not in s:
    open(p, 'w').write(s.replace('studyroom-v61', 'studyroom-v62').replace('"psych/learn/",', '"psych/learn/", "psych/summary/",'))
p = 'tools/build-search.js'; s = open(p).read()
if "'psych/summary/'" not in s:
    pass  # the lessons are already indexed; the full summary repeats them
print('ok')
