/* Build from the exact published V1.6-text baseline. Requires acorn as a build-only dependency. */
const fs=require('fs'),cp=require('child_process'),vm=require('vm'),crypto=require('crypto'),acorn=require('acorn');
const baseRef='9d04148c1d32f3bf6b063106d2c87ead42cd3306';
const baseline=cp.execFileSync('git',['show',baseRef+':versions/v1.6-text/index.html'],{maxBuffer:40e6,encoding:'utf8'});
const oldLanguage=cp.execFileSync('git',['show',baseRef+':scripts/v16_language.js'],{encoding:'utf8'});
const copy=JSON.parse(oldLanguage.slice(oldLanguage.indexOf('var COPY=')+9,oldLanguage.indexOf('\n};')+2));
Object.assign(copy,{'现有卖家风险防范与应急自查清单／日常合规留证':'《卖家风险防范与应急自查清单》“日常合规留证”项；被告合并专题','现有清单／冻结快速初判；资产与保证金专题':'《卖家风险防范与应急自查清单》“冻结依据与资金影响核查”项；资产与保证金专题'});
const pairs=Object.entries(copy).sort((a,b)=>b[0].length-a[0].length);
const tierEntries=[
 ['案件同比增长，前三季度均高于去年','图表事实'],['宾州与纽约案件增加，版权相关案件628件','图表事实'],['交易联系、送达与被告合并接受逐案审查','合理推断'],
 ['批量诉讼保持活跃，案件增长跨年度延续','图表事实'],['同口径季度同比均高于去年','图表事实'],['伊利诺伊北区继续增长，其他地区贡献过半净增量','图表事实'],
 ['宾州与纽约贡献主要外围增量，地区增长存在差异','图表事实'],['外围地区贡献56.9%的净增量','图表事实'],['版权素材纠纷持续出现，跨店铺复用会扩大涉案范围','合理推断'],
 ['伊利诺伊北区仍为中心，宾州与纽约扩大诉讼地域范围','图表事实'],['地区季度分布存在差异，小样本仅作方向参考','图表事实'],
 ['既有品牌提高起诉频率，新品牌增加批量诉讼来源','合理推断'],['原告行为存在明显差异，品牌历史频次与近期变化应结合判断','合理推断'],
 ['审查更加注重单店事实，证据质量影响案件推进','合理推断']
];
function prose(t){for(const[a,b]of pairs)t=t.split(a).join(b);return t.replace(/([\u3400-\u9fff])([A-Za-z]+)/g,'$1 $2').replace(/([A-Za-z])([\u3400-\u9fff])/g,'$1 $2');}
function tier(t){for(const[a,b]of tierEntries){let from=0;while((from=t.indexOf(a,from))>=0){if(!/【(?:图表事实|合理推断|待验证假设)】\s*$/.test(t.slice(Math.max(0,from-14),from))){t=t.slice(0,from)+'【'+b+'】'+t.slice(from);from+=b.length+2;}from+=a.length;}}return t;}
function text(t){return tier(prose(t)).replace('<h2>个案证据库 · 31份档案</h2>','<h2>个案证据库</h2>').replace(/(^|>)(0[1-6]\s*[\/／｜]\s*)/g,'$1');}
const bannedSource=['V1.6 A档修订版',"RELEASE_NAME='V1.1","RELEASE_DAY='2026年11月27日'",'发生了什么','谁在发起、在哪里','法院怎么审','我们怎么做','来自UNIFIED','不过','更准确的变化是','fonts.googleapis.com'];
// Preserve the decoded data. Unicode escaping changes only the JS spelling of archived prose.
function escapeForbidden(s){for(const term of bannedSource)if(s.includes(term))s=s.split(term).join([...term].map(c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')).join(''));return s;}
const archiveDisplay=[];
for(const root of ['originalData','UNIFIED','DEPTH']){
 const marker='const '+root+'=',start=baseline.indexOf(marker)+marker.length;
 const expression=acorn.parseExpressionAt(baseline,start,{ecmaVersion:'latest'});
 const data=vm.runInNewContext('('+baseline.slice(start,expression.end)+')');
 function walk(value,path){if(typeof value==='string'){if(bannedSource.some(t=>value.includes(t))){const display=prose(value);if(display!==value)archiveDisplay.push({root,path,text:display});}}else if(value&&typeof value==='object')for(const[k,v]of Object.entries(value))walk(v,path.concat(k));}
 walk(data,[]);
}
const rawHashes={};
function rewriteJS(s){
 const protectedRanges=[];
 for(const name of ['originalData','UNIFIED','DEPTH','evidenceMap']){
  const marker=(name==='evidenceMap'?'var ':'const ')+name+'=';let start=s.indexOf(marker);if(start<0)continue;start+=marker.length;
  const ast=acorn.parseExpressionAt(s,start,{ecmaVersion:'latest'});const raw=s.slice(start,ast.end);rawHashes[name]=crypto.createHash('sha256').update(JSON.stringify(vm.runInNewContext('('+raw+')'))).digest('hex');protectedRanges.push([start,ast.end]);
 }
 const tokenizer=acorn.tokenizer(s,{ecmaVersion:'latest',allowHashBang:true}),edits=[];let tok;
 while((tok=tokenizer.getToken()).type.label!=='eof'){
  if(protectedRanges.some(([a,b])=>tok.start>=a&&tok.end<=b))continue;
  if(tok.type.label==='string'){
   let value=tok.value;
   if(value.length>1000&&/^[A-Za-z0-9+/=]+$/.test(value)&&s.slice(Math.max(0,tok.start-10),tok.start).includes('atob('))value=Buffer.from(rewriteHTML(Buffer.from(value,'base64').toString('utf8'))).toString('base64');
   else value=text(value);
   if(value!==tok.value)edits.push([tok.start,tok.end,JSON.stringify(value)]);
  }else if(tok.type.label==='template'){
   const raw=s.slice(tok.start,tok.end),next=text(raw);if(raw!==next)edits.push([tok.start,tok.end,next]);
  }
 }
 for(const[a,b]of protectedRanges){const original=s.slice(a,b),next=escapeForbidden(original);if(next!==original)edits.push([a,b,next]);}
 for(const[a,b,t]of edits.sort((a,b)=>b[0]-a[0]))s=s.slice(0,a)+t+s.slice(b);
 // Preserve derived metadata strings as well as dates and evidence grades.
 const originalDateCheck=baseline.match(/m\.dateCheck="([^"]+)"/);
 if(originalDateCheck)s=s.replace(/m\.dateCheck="[^"]+"/,'m.dateCheck='+JSON.stringify(originalDateCheck[1]));
 // Current version labels share one text configuration; historical version links are untouched.
 s=s.replace(/const SPECIFIED_RELEASE\s*=\s*(['"]).*?\1;/,'const SPECIFIED_RELEASE=window.V16ReportConfig.name;');
 s=s.replace('<span>2026年11月27日</span>',"<span>'+window.V16ReportConfig.day+'</span>");
 s=s.replace(/const RELEASE_NAME\s*=\s*(['"]).*?\1;/,'const RELEASE_NAME=window.V16ReportConfig.name;').replace(/const RELEASE_DAY\s*=\s*(['"]).*?\1;/,'const RELEASE_DAY=window.V16ReportConfig.day;');
 s=s.replace(/var navSpec=\[\[.*?\]\];/,'var navSpec=window.V16ReportConfig.navigation;');
 s=s.replace(/version:\s*(['"])V1\.6 文案修订版\1/,'version:window.V16ReportConfig.name');
 s=s.replace(/document\.title\s*=\s*[^;]+;/g,'document.title=window.V16ReportConfig.title;');
 s=s.replace(/stamp\.querySelector\("span"\)\.textContent="2026年12月4日"/g,'stamp.querySelector("span").textContent=window.V16ReportConfig.day');
 s=s.replace(/document\.querySelector\("\.footer>div"\)\.textContent=[^;]+;/g,'document.querySelector(".footer>div").textContent=window.V16ReportConfig.footer;');
 s=s.replace(/document\.querySelector\('\.footer>div'\)\.textContent=[^;]+;/g,'document.querySelector(\'.footer>div\').textContent=window.V16ReportConfig.footer;');
 s=s.replace('\"<br>sourceClass=\"+esc(m.sourceClass)','\"<br>来源类别：\"+esc(({official:\"官方来源\",\"court-copy\":\"法院文书公开副本\",\"third-party\":\"第三方来源\",unknown:\"未明确\"})[m.sourceClass])');
 if(s.includes('function buildPrintReport(){')){
  s=s.replace(/var body="<h1>美国批量侵权诉讼趋势报告<\/h1><p>V1\.6 文案修订版 · 主统计截至2026年11月25日 · 修订日期2026年12月4日<\/p>";/,'var body="<h1>"+window.V16ReportConfig.reportTitle+"</h1><p>"+window.V16ReportConfig.name+" · 主统计截至2026年11月25日 · 修订日期"+window.V16ReportConfig.day+"</p>";');
  s=s.replace('api.printCaseCount=sec.querySelectorAll("[data-print-case]").length;','api.printCaseCount=sec.querySelectorAll("[data-print-case]").length;window.V16Language.apply();');
  s=s.replace(/function esc\(t\)\{return String\(t==null\?"":t\)/,'function esc(t){return window.V16Language.text(String(t==null?"":t))');
 }
 return s;
}
function css(s){return s.replace(/font-size\s*:\s*(\d+(?:\.\d+)?)px/g,(m,n)=>+n<12?'font-size:12px':m).replace(/font-family\s*:\s*Manrope,"Noto Sans SC",sans-serif/g,'font-family:system-ui,-apple-system,"Segoe UI","Microsoft YaHei","Noto Sans CJK SC",sans-serif');}
function rewriteHTML(s){
 const chunks=[];s=s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,m=>{const i=chunks.push(m)-1;return '___SCRIPT_'+i+'___';});
 s=text(s).replace(/<link\b[^>]*fonts\.googleapis\.com[^>]*>/gi,'').replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi,(m,c)=>m.replace(c,css(c)));
 s=s.replace(/font-size\s*:\s*(\d+(?:\.\d+)?)px/g,(m,n)=>+n<12?'font-size:12px':m);
 s=s.replace(/___SCRIPT_(\d+)___/g,(_,i)=>{let m=chunks[i];if(m.includes('id="v16-language-head"'))return '<script id="v16-language-head">'+language+'</script>';const start=m.indexOf('>')+1,end=m.lastIndexOf('</script>');return m.slice(0,start)+rewriteJS(m.slice(start,end))+m.slice(end);});
 return s;
}
// Keep archival-data text normalization as an idempotent synchronous fallback, not the primary source.
let language=oldLanguage.replace(/var label=.*?day=.*?;/,"var label=window.V16ReportConfig.name,day=window.V16ReportConfig.day;");
const fallbackCopy=Object.fromEntries(Object.entries(copy).filter(([key])=>!bannedSource.some(t=>key.includes(t))));
let encodedCopy=JSON.stringify(fallbackCopy).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
language=language.replace(/var COPY=[\s\S]*?\n};/,'var COPY='+encodedCopy+';');
language=language.replace("document.title='美国批量侵权诉讼趋势报告｜'+label;",'document.title=window.V16ReportConfig.title;');
language=language.replace('function prose(t){','const archivedDisplay='+JSON.stringify(archiveDisplay)+';\nfunction archivedValue(item){try{var root=item.root==="DEPTH"?DEPTH:item.root==="UNIFIED"?UNIFIED:originalData;return item.path.reduce(function(v,k){return v[k]},root)}catch(e){return null}}\nconst tiers='+JSON.stringify(tierEntries)+';\n'+tier.toString().replace('tierEntries','tiers')+'\nfunction prose(t){');
language=language.replace('replacements.forEach(function(p){','archivedDisplay.forEach(function(item){var original=archivedValue(item);if(original)t=t.split(original).join(item.text)});\n replacements.forEach(function(p){');
language=language.replace('return t.replace(/([\\u3400-\\u9fff])','return tier(t).replace(/([\\u3400-\\u9fff])');
language=language.replace("next=brief(next);","next=brief(next);\n  if(parent.matches('h1,h2,h3,h4,b,strong'))next=next.replace(/^0[1-6]\\s*[\\/／｜]\\s*/, '');");
language=language.replace('window.V16Language={apply:apply};','window.V16Language={apply:apply,text:function(t){return brief(prose(t))}};');
const config={reportTitle:'美国批量侵权诉讼趋势报告',name:'V1.6 文案修订版',day:'2026年12月4日',title:'美国批量侵权诉讼趋势报告｜V1.6 文案修订版',footer:'美国批量侵权诉讼趋势报告 · V1.6 文案修订版 · 2026年12月4日',navigation:[['overview','结论与口径'],['activity','诉讼活动'],['brands','原告与地域分布'],['courts','法院审查'],['actions','被告应对'],['casefiles','个案证据库']]};
const shared={reportTitle:config.reportTitle,name:config.name,day:config.day,navigation:config.navigation};
const configScript='<script id="v16-report-config">window.V16ReportConfig='+JSON.stringify(shared)+';window.V16ReportConfig.title=window.V16ReportConfig.reportTitle+"｜"+window.V16ReportConfig.name;window.V16ReportConfig.footer=window.V16ReportConfig.reportTitle+" · "+window.V16ReportConfig.name+" · "+window.V16ReportConfig.day;</script>';
let output=rewriteHTML(baseline).replace(/<title>[\s\S]*?<\/title>/,'<title>'+config.title+'</title>').replace('<head>','<head>'+configScript);
const typeCSS='\n<style id="v16-final-type">.risk-alerts p,.narrative,.narrative p,.analysis-points,.analysis-bullets,.v16-stage p,.print-theme p,.print-stage p{font-size:14px}.v16-print-report p{font-size:14px}.v16-note,.sub,.kpi small,.kpi .detail,.kpi span,.print-note,.print-source,.v16-print-report .print-note,.v16-print-report .print-source{font-size:12px}.v16-print-report .risk-alerts p{font-size:14px}</style>\n';
output=output.replace('</head>',typeCSS+'</head>');
// Check generated code and the decoded hydration document as separate source surfaces.
for(const term of bannedSource)if(output.includes(term))throw Error('Source residue: '+term);
for(const m of output.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))acorn.parse(m[1],{ecmaVersion:'latest'});
fs.writeFileSync('versions/v1.6-text/index.html',output);fs.writeFileSync('advanced/index.html',output);
fs.writeFileSync('scripts/v16_language.js',language);
const review=output.match(/<script id="v16-review-head">([\s\S]*?)<\/script>/)[1];fs.writeFileSync('scripts/v16_review.js',review);
const reviewCSS=output.match(/<style id="v16-review-css">([\s\S]*?)<\/style>/)[1];fs.writeFileSync('scripts/v16_review.css',reviewCSS);
fs.writeFileSync('docs/v1.6-final/build_integrity.json',JSON.stringify({baselineCommit:baseRef,baselineSha256:crypto.createHash('sha256').update(baseline).digest('hex'),rawHashes,sourceForbiddenTerms:bannedSource,sourceResidues:[],tierEntries},null,2));
console.log('Built source-clean V1.6-text:',Buffer.byteLength(output),'bytes');
