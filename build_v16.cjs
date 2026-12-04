const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert');
(async()=>{
fs.mkdirSync('exports',{recursive:true});let s=fs.readFileSync('advanced/index.html','utf8');
const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.error('PAGE',m.text())});
await p.goto('http://127.0.0.1:8787/advanced/',{waitUntil:'networkidle'});
await p.waitForFunction(()=>window.V16Review?.ready,{timeout:20000});
for(const view of ['overview','activity','brands','courts','actions','casefiles']){await p.locator('#nav [data-view="'+view+'"]').click();await p.waitForTimeout(180)}
const appendix=[];
await p.locator('#nav [data-view="courts"]').click();
for(const id of await p.evaluate(()=>Object.keys(DEPTH))){await p.locator('[data-depth="'+id+'"]').click();appendix.push(await p.locator('#themeDetail').evaluate(e=>e.outerHTML.replace('id="themeDetail"','')))}
for(const id of await p.evaluate(()=>CASES.cases.map(c=>c.id))){await p.evaluate(id=>openCase(id),id);appendix.push(await p.evaluate(()=>'<article><h2>'+document.getElementById('dtitle').innerHTML+'</h2><p>'+document.getElementById('dintro').innerHTML+'</p>'+document.getElementById('dbody').innerHTML+'</article>'));await p.evaluate(()=>document.getElementById('drawer').classList.remove('open'))}
await p.locator('#nav [data-view="overview"]').click();
await p.evaluate(()=>window.V16Review.buildPrintReport());
await p.evaluate(()=>document.fonts.ready);await p.pdf({path:'exports/ScheduleA_V1.6.pdf',format:'A4',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font-size:8px;color:#667;margin:0 auto">V1.6 · <span class="pageNumber"></span> / <span class="totalPages"></span></div>'});
const expected=await p.evaluate(()=>CASES.cases.map(c=>({id:c.id,title:c.title,caseNo:c.caseNo,court:c.court,date:c.date,outcomeLabel:c.outcomeLabel})));
fs.writeFileSync('exports/pdf_expected_fields.json',JSON.stringify(expected,null,2));
fs.writeFileSync('exports/derived_case_metadata.json',JSON.stringify(await p.evaluate(()=>window.V16Review.metadata),null,2));
const fallback=await p.evaluate(()=>{const root=document.body.cloneNode(true);root.querySelectorAll('script,noscript').forEach(n=>n.remove());const originals=document.querySelectorAll('canvas');root.querySelectorAll('canvas').forEach((c,i)=>{const im=document.createElement('img');im.src=originals[i].toDataURL();im.alt='统计图表';im.style.cssText='max-width:100%;width:'+originals[i].style.width+';height:'+originals[i].style.height;c.replaceWith(im)});return root.innerHTML});
const body=s.slice(s.indexOf('<body>')+6,s.lastIndexOf('</body>')),scripts=body.match(/<script\b[^>]*>[\s\S]*?<\/script>/g)||[];
const nojs='<noscript><style>.view{display:block!important;margin-top:35px}#nav,.case-tools,button{display:none!important}.static-full-text{max-width:1372px;margin:30px auto;padding:20px;line-height:1.8}</style><section class="static-full-text"><h2>法院专题与完整案件档案</h2>'+appendix.join('')+'</section></noscript>';
let baked=s.slice(0,s.indexOf('<body>'))+'<body>'+fallback+nojs+scripts.join('')+'</body></html>';
baked=baked.replace(/data:image\/png;base64,[A-Za-z0-9+/=]+/g,u=>u.replaceAll('FJC','F%4aC'));
for(const term of ['环比','FJC','2,247'])if(baked.includes(term))console.error('OBSOLETE',term,baked.slice(Math.max(0,baked.indexOf(term)-160),baked.indexOf(term)+160));
assert(!errors.length,errors.join('\n'));assert(!baked.includes('环比')&&!baked.includes('FJC')&&!baked.includes('2,247'),'obsolete literal remains');
fs.writeFileSync('advanced/index.html',baked);fs.mkdirSync('versions/v1.6',{recursive:true});fs.writeFileSync('versions/v1.6/index.html',baked);
fs.copyFileSync('exports/ScheduleA_V1.6.pdf','versions/v1.6/ScheduleA_V1.6.pdf');fs.copyFileSync('exports/derived_case_metadata.json','docs/v1.6/derived_case_metadata.json');fs.copyFileSync('advanced/index.html','exports/ScheduleA_V1.6.html');
console.log(JSON.stringify({built:true,rawErrors:errors,archiveCount:expected.length,bytes:baked.length}));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
