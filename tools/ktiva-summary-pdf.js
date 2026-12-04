const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const R='/home/claude/ktiva-madait/';const out=process.argv[2]||R+'ktiva/files/ktiva-summary.pdf';
const p=await b.newPage();await p.goto('file://'+R+'ktiva/summary/index.html');
await p.evaluate(()=>{
  const main=document.querySelector('main.doc');
  // headings one level down, like the Mavo summary
  const tag=(el,t)=>{const n=document.createElement(t);for(const a of el.attributes)n.setAttribute(a.name,a.value);n.innerHTML=el.innerHTML;el.replaceWith(n);return n};
  [...main.querySelectorAll('h3')].forEach(h=>tag(h,'h4'));
  [...main.querySelectorAll('h2')].forEach(h=>tag(h,'h3'));
  [...main.querySelectorAll('h1')].forEach(h=>tag(h,'h2'));
  // answers to an appendix
  const ans=[];let n=0;
  main.querySelectorAll('details').forEach(d=>{
    n++;const body=d.cloneNode(true);body.querySelector('summary')&&body.querySelector('summary').remove();
    // which part is this in?
    let h=d.previousElementSibling;while(h&&h.tagName!=='H2')h=h.previousElementSibling;
    ans.push({n,part:h?h.textContent.replace(/:.*$/,''):'',html:body.innerHTML});
    const note=document.createElement('p');note.className='ansref';note.textContent='התשובה בעמוד התשובות בסוף הסיכום · מס׳ '+n;d.replaceWith(note);
  });
  main.innerHTML=main.innerHTML.replace(/\(התשובות מתחת\)/g,'(התשובות בסוף הסיכום)').replace(/התשובות מתחת/g,'התשובות בסוף הסיכום');
  const sec=document.createElement('section');sec.className='answers';
  sec.innerHTML='<h2 id="answers">תשובות</h2><p>התשובות לשאלות "בדקו את עצמכם" ולשאלות התרגול, לפי המספר שמופיע ליד כל שאלה.</p>'+
    ans.map(a=>'<div class="ans"><div class="an">'+a.n+(a.part?' · '+a.part:'')+'</div>'+a.html+'</div>').join('');
  main.appendChild(sec);
  // toc: add the answers entry
  const toc=main.querySelector('.toc ol');if(toc){const li=document.createElement('li');li.innerHTML='<a href="#answers">תשובות</a>';toc.appendChild(li)}
  const st=document.createElement('style');st.textContent=
   '.doc strong,.doc b{background:linear-gradient(transparent 62%,color-mix(in srgb,var(--acc) 22%,transparent) 62%)!important}'+
   '.morenav,.themebtn,.srname,.srboard,.installbox{display:none!important}'+
   '.doc .ansref{font-family:var(--mono);font-size:11.5px;letter-spacing:.03em;border:1px dashed var(--ink);padding:5px 10px;display:inline-block;margin:0 0 16px}'+
   '.doc .answers{break-before:page}.doc .ans{break-inside:avoid;border-bottom:1px solid var(--rule);padding:8px 0 4px}'+
   '.doc .ans .an{font-family:var(--mono);font-size:11px;letter-spacing:.05em;color:var(--mute);margin-bottom:4px}.doc .ans p{margin:0 0 6px}';
  document.head.appendChild(st);
});
await p.emulateMedia({media:'print',colorScheme:'light'});await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:out,format:'A4',printBackground:true,margin:{top:'16mm',bottom:'18mm',left:'15mm',right:'15mm'},displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font-size:8px;width:100%;text-align:center;color:#888;font-family:monospace"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'});
await b.close();console.log('ok',out)})();
