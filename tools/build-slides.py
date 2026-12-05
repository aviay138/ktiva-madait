import re,subprocess,sys
S=sys.argv[1]; P='ktiva/slides/index.html'
old=open(P).read()
head=old.split('<main class="doc">')[0]
body=subprocess.run(['pandoc','-f','markdown','-t','html',S+'/slides.md'],capture_output=True,text=True,check=True).stdout
body=re.sub(r'<table(?=[ >])','<div class="tw"><table',body).replace('</table>','</table></div>')
toc=''.join(f'<li><a href="#{i}">{" ".join(t.split())}</a></li>' for i,t in re.findall(r'<h1 id="([^"]+)">(.*?)</h1>',body,re.S))
tail=old[old.index('</main>'):]
open(P,'w').write(head+'<main class="doc"><nav class="toc"><span class="mono">תוכן העניינים</span><ol>'+toc+'</ol></nav>'+body+tail)
print('toc',toc.count('<li>'),'tables',body.count('<table'))
