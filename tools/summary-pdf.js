const {chromium}=require('playwright');
// Prints one summary page to PDF. Usage: node tools/summary-pdf.js <out.pdf> <page/> "<subtitle>"
(async()=>{const b=await chromium.launch();const R='/home/claude/ktiva-madait/';const PAGE=process.argv[3]||'ktiva/summary/';const out=process.argv[2];const SUB=process.argv[4]||'';
const p=await b.newPage();await p.goto('file://'+R+PAGE+'index.html');
await p.evaluate((SUB)=>{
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
  if(ans.length)main.appendChild(sec);
  // toc: add the answers entry
  const toc=main.querySelector('.toc ol');if(toc&&ans.length){const li=document.createElement('li');li.innerHTML='<a href="#answers">תשובות</a>';toc.appendChild(li)}
  const st=document.createElement('style');st.textContent=`
   html,body{background:#fff!important;color:#111!important}
   body{font-family:"IBM Plex Sans Hebrew",Arial,sans-serif!important;font-size:11pt!important;line-height:1.65!important}
   .wrap>.strip,.dochead .mono,.dochead .pdf,.morenav,.themebtn,.srname,.srboard,.installbox,.ticker{display:none!important}
   .dochead{background:none!important;border:0!important;padding:0!important;margin:0 0 6mm!important}
   .dochead .t{font-family:inherit!important;font-size:22pt!important;font-weight:700!important;line-height:1.2!important;margin:0!important;color:#111!important}
   .dochead .wrap:after{content:"${SUB}";display:block;font-size:10.5pt;color:#555;margin-top:2mm}
   .doc{font-size:11pt!important;color:#111!important}
   .doc strong,.doc b{background:none!important;font-weight:700!important;color:inherit!important}
   .doc a{color:inherit!important;text-decoration:none!important}
   .doc h2{font-family:inherit!important;font-size:16pt!important;font-weight:700!important;border:0!important;border-bottom:1px solid #999!important;padding:0 0 2mm!important;margin:9mm 0 3mm!important;color:#111!important;break-after:avoid}
   .doc h3{font-size:13pt!important;font-weight:700!important;margin:6mm 0 2mm!important;border:0!important;padding:0!important}
   .doc h4{break-after:avoid;font-size:11.5pt!important;font-weight:700!important;margin:4mm 0 1.5mm!important}
   .doc p{margin:0 0 3mm!important}
   .doc .toc{border:1px solid #999!important;background:none!important;box-shadow:none!important;padding:4mm 6mm!important}
   .doc .toc .mono,.doc .toc span{font-family:inherit!important;font-size:12pt!important;font-weight:700!important;letter-spacing:0!important;color:#111!important}
   .doc .tw{border:0!important;margin:0 0 4mm!important}
   .doc table{font-size:10pt!important;border-collapse:collapse!important}
   .doc th{background:#eee!important;color:#111!important;border:1px solid #999!important;font-weight:700!important}
   .doc td{border:1px solid #999!important}
   .doc blockquote{background:none!important;border:0!important;border-inline-start:3px solid #999!important;padding:1mm 4mm!important}
   .doc details,.doc pre{background:none!important;border:1px solid #999!important}
   .doc .ansref{font-family:inherit;font-size:9.5pt;color:#555;border:0;padding:0;display:block;margin:-1mm 0 4mm;font-style:italic}
   .doc .answers{break-before:page}.doc .ans{break-inside:avoid;border-bottom:1px solid #ddd;padding:2mm 0 1mm}
   .doc .ans .an{font-size:9.5pt;font-weight:700;color:#555;margin-bottom:1mm}.doc .ans p{margin:0 0 1.5mm!important}
  `;
  document.head.appendChild(st);
},SUB);
await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelectorAll('body *').forEach(e=>{if(getComputedStyle(e).position==='fixed'||e.matches('.sitefoot,.nowbar,.morenav,.installbox,.srchlink,.homesearch,.lnav,.more'))e.remove()})});
await p.emulateMedia({media:'print',colorScheme:'light'});await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:out,format:'A4',printBackground:true,margin:{top:'16mm',bottom:'18mm',left:'15mm',right:'15mm'},displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font-size:8px;width:100%;text-align:center;color:#888;font-family:monospace"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'});
await b.close();console.log('ok',out)})();
