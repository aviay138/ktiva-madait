const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.emulateMedia({colorScheme:'light'});
await p.goto('file:///home/claude/ktiva-madait/'+(process.argv[3]||'digital/summary/')+'index.html');await p.waitForTimeout(800);await p.evaluate(()=>{document.querySelectorAll('body *').forEach(e=>{const s=getComputedStyle(e).position;if(s==='fixed'||s==='sticky')e.style.setProperty('display','none','important')})});
await p.pdf({path:process.argv[2],format:'A4',printBackground:true,margin:{top:'14mm',bottom:'16mm',left:'14mm',right:'14mm'},displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="width:100%;text-align:center;font-size:8px;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'});
await b.close();console.log('ok')})();
