import json, re
J = lambda o: json.dumps(o, ensure_ascii=False)
def S(h, html, d=''): return {"h": h, "d": d, "parts": [html]}
def Q(l, s, q, a, e): return {"l": l, "s": s, "q": q, "a": a, "e": e}
def L(l, s, a, e): return {"l": l, "s": s, "a": a, "e": e}
def K(l, f, b, x=''): return {"l": l, "f": f, "b": b, "x": x}
def tbl(head, *rows):
    return '<div class="tbl"><table><thead><tr>' + ''.join(f'<th>{c}</th>' for c in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td data-h="{h}">{c}</td>' for h, c in zip(head, r)) + '</tr>' for r in rows) + '</tbody></table></div>'
class Page:
    def __init__(self, path): self.s = open(path).read()
    def span(self, name):
        i = self.s.index('const ' + name + '=') + len(name) + 7
        return i, self.s.index(';\n', i)
    def get(self, name):
        i, j = self.span(name); return json.loads(self.s[i:j])
    def set(self, name, v):
        i, j = self.span(name); self.s = self.s[:i] + J(v) + self.s[j:]
    def append(self, name, items):
        i, j = self.span(name); k = self.s.rindex(']', i, j)
        body = self.s[i:k].rstrip()
        self.s = self.s[:i] + body + ('' if body[-1] in ',[' else ',') + '\n' + ',\n'.join(J(x) for x in items) + '\n' + self.s[k:]
    def rep(self, a, b, cnt=1):
        assert self.s.count(a) == cnt, (a[:90], self.s.count(a))
        self.s = self.s.replace(a, b)
    def save(self, path): open(path, 'w').write(self.s)
