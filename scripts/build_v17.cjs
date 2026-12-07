/* Content revision from the published V1.6-text; raw research data are immutable. Build dependency: acorn. */
const fs=require('fs'),cp=require('child_process'),vm=require('vm'),crypto=require('crypto'),acorn=require('acorn');
const baseRef='a22cf3f1109658207473e97b9911e1ff479c75fe';
const baseline=cp.execFileSync('git',['show',baseRef+':versions/v1.6-text/index.html'],{encoding:'utf8',maxBuffer:40e6});
const copy=JSON.parse(fs.readFileSync('docs/v1.7/editorial_copy.json','utf8'));
function object(name){const m='const '+name+'=',start=baseline.indexOf(m)+m.length,n=acorn.parseExpressionAt(baseline,start,{ecmaVersion:'latest'});return vm.runInNewContext('('+baseline.slice(start,n.end)+')');}
const oldCopy=object('SPECIFIED_COPY'),depth=object('DEPTH'),raw=object('originalData'),overrides={};
const baselineDisplay=JSON.parse(fs.readFileSync('docs/v1.7/baseline_display.json','utf8'));
for(const[id,fields]of Object.entries(copy.themes))for(const[field,value]of Object.entries(fields)){overrides[baselineDisplay[id][field].raw]=value;overrides[baselineDisplay[id][field].display]=value;}
for(const [id,fields]of Object.entries(copy.themes))for(const [field,value]of Object.entries(fields))overrides[depth[id][field]]=value;
for(const [key,entry]of Object.entries(copy)){if(['themes','stages','brands','alerts','court'].includes(key))continue;if(oldCopy[key]){overrides[oldCopy[key].lead]=entry.lead;if(oldCopy[key].points?.length===1)overrides[oldCopy[key].points[0]]=entry.points.join(' ');}}
for(let i=0;i<3;i++){overrides[oldCopy.alerts[i].lead]=copy.alerts[i].lead;overrides[oldCopy.alerts[i].body]=copy.alerts[i].body;}
for(const[id,entry]of Object.entries(copy.brands)){overrides[oldCopy.brands[id].lead]=entry.lead;overrides[oldCopy.brands[id].points[0]]=entry.points[0];}
overrides[oldCopy.court.lead]=copy.court.lead;overrides[oldCopy.court.body]=copy.court.body;
const custom={
 'narratives':'',
 'brandScope':'The Fashion Law五品牌203件样本；与全站2,969件分别统计，不互推品牌集中度。',
 'brandDate':'品牌数据截至2026-08-31；全站统计截至11-25。',
 'brandMonths':'月均分母分别为12个月和8个月，用于观察样本活动，不作为同期增速。',
 'firmScope':'GBC与Keith合计占同期案件一半以上，律所记录因此具有跨品牌对照的价值。可对照同一律所的调查材料、送达记录及和解条款，同时保留各案权利和店铺事实的差别。本图按8,248条公开收录明细统计，与上方汇总分别统计。',
 'archiveScope':'31份裁判档案的数量相当于同期收录总量的1.0%，用于对照具体争点和处理结果。',
 'archiveBias':'样本按结果可查性筛选，偏向已有裁决案件，不代表全部案件的结果分布。'
};
const oldSource=cp.execFileSync('git',['show',baseRef+':scripts/v16_review.js'],{encoding:'utf8'});
for(const[k,v]of Object.entries(custom)){const m=oldSource.match(new RegExp('var '+k+'=("[^\\n]*?");'));if(m&&k!=='narratives')overrides[JSON.parse(m[1])]=v;}
overrides['按程序阶段列示被告应对要点及裁判依据。']='按处理时点整理证据、资金和投入判断，并列明对应裁判。';
overrides['分析诉讼数量、法院分布与原告行为的变化，结合裁判规则判断卖家风险及被告应对空间。']='解释案件增长的地区与原告来源，结合裁判资料分析名单、证据和救济变化。';
overrides['【图表事实】外围地区贡献56.9%的净增量']='【合理推断】州外增长增加了应对范围，核心法院经验仍需保留';
overrides['伊利诺伊北区同比增加300件，其他地区增加396件。核心地区继续增长，外围地区增长更快，共同推动案件数量上升。']='伊利诺伊北区同比增加300件，其他地区增加396件。州外增加的案件没有替代核心法院原有工作，新增法院的程序准备需要与既有案件处理并行。';
overrides['趋势与法院审查变化']='增长来源与原告活动变化';
overrides['日常合规留证：']='素材与版本留存：';
overrides['按独立店铺归档后台地址、主体资料及订单发货／取消记录，重点加强商品图片、文案与设计素材的授权留档。']='按店铺留存主体、地址及订单记录，并把图片、图案和设计素材对应到使用它们的SKU。发现某项素材存在问题时，按复用范围核对相关店铺。';
overrides['收到限制通知后，区分法院冻结与平台风控。核对单店涉案销售额、冻结金额及资金影响。']='对照法院命令和平台通知，核对本店铺涉案销售、受限金额与已经划转款项，分别记录可用资金和后续处理进度。';
overrides['重点核查原告有无发往起诉地的实际完成交易、是否合规履行送达与地址调查、是否存在不当合并或拆案后的重复追诉。']='把原告材料对应到本店铺，核对交易、地址调查、被告关联和侵权比对。已取消订单与仅有结账截图分别记录，不把不同证据状态混为一谈。';
overrides['针对具体法院和承办法官的常设规则（而非笼统按州）评估应诉与和解筹码，避免套用过时经验。']='结合承办法官要求、可争取结果、律师费用和资金压力确定投入。同律所或同品牌的历史案件可作对照，具体报价和异议仍按本案材料判断。';
const shortOutcomes={'smart-study':'送达无效','liu-monthly':'撤销判决','kangol':'撤销并发回','intercontinental':'暂不批准','hublot':'诉状驳回','duoleduo':'禁令被拒','nike-schelp':'禁令获准','nike-lanahan':'临时令被拒','edtx-liu':'救济被拒','goodegg':'部分保留','steel-city':'申请被拒','tang':'禁令获准','milwaukee':'禁令被拒','daisili':'程序不合规','coules':'禁令获准','kurtulus':'禁令获准','shangyou-jiayi':'请求未获准','louis-poulsen':'费用被拒','wood-3d-cir':'撤销并发回','jacki-easlick':'禁令被拒','adidas-11th-pending':'上诉待决','plout-rule20':'异议被拒','dolls-kill':'撤销并发回','abc-corp-i-appeal-2025':'维持非侵权','dyson-profits':'利润举证','huajie-default-damages':'维持赔偿','forcel-rule20':'要求说明','glitch-rule20':'分别处理','chrome-hearts-rule20':'被告分案','dior-kocoras':'补证后获准','advance-magazine':'临时令被拒'};
function editorial(t){for(const[a,b]of Object.entries(overrides).sort((a,b)=>b[0].length-a[0].length))if(a)t=t.split(a).join(b);return t;}
function visit(n,fn){if(!n||typeof n!=='object')return;fn(n);for(const[k,v]of Object.entries(n)){if(['start','end','loc'].includes(k))continue;if(Array.isArray(v))for(const a of v)visit(a,fn);else if(v&&typeof v==='object')visit(v,fn);}}
function replaceFunction(s,name,next){const ast=acorn.parse(s,{ecmaVersion:'latest'});let target;visit(ast,n=>{if(n.type==='FunctionDeclaration'&&n.id.name===name)target=n});if(!target)throw Error('missing function '+name);return s.slice(0,target.start)+next+s.slice(target.end);}
function rewriteJS(s,tag){
 const protectedRanges=[];for(const name of ['originalData','UNIFIED','DEPTH','evidenceMap']){const m=(name==='evidenceMap'?'var ':'const ')+name+'=',start=s.indexOf(m);if(start>=0){const a=start+m.length,n=acorn.parseExpressionAt(s,a,{ecmaVersion:'latest'});protectedRanges.push([a,n.end]);}}
 const edits=[],tokens=acorn.tokenizer(s,{ecmaVersion:'latest'});let token;
 while((token=tokens.getToken()).type.label!=='eof'){
  if(protectedRanges.some(([a,b])=>token.start>=a&&token.end<=b))continue;
  if(token.type.label==='string'){
   let value=token.value;
   if(value.length>1000&&/^[A-Za-z0-9+/=]+$/.test(value)&&s.slice(Math.max(0,token.start-10),token.start).includes('atob('))value=Buffer.from(rewriteHTML(Buffer.from(value,'base64').toString('utf8'))).toString('base64');else value=editorial(value);
   if(value!==token.value)edits.push([token.start,token.end,JSON.stringify(value)]);
  }else if(token.type.label==='template'){const value=s.slice(token.start,token.end),next=editorial(value);if(value!==next)edits.push([token.start,token.end,next]);}
 }
 for(const[a,b,next]of edits.sort((a,b)=>b[0]-a[0]))s=s.slice(0,a)+next+s.slice(b);
 const marker='const SPECIFIED_COPY=';if(s.includes(marker)){const a=s.indexOf(marker)+marker.length,n=acorn.parseExpressionAt(s,a,{ecmaVersion:'latest'}),active=Object.fromEntries(Object.entries(copy).filter(([k])=>!['themes','stages'].includes(k)));s=s.slice(0,a)+JSON.stringify(active)+s.slice(n.end);}
 if(tag.includes('v16-review-head')){
  s=replaceFunction(s,'narratives',`function narratives(){
   putSpecified(el('quarters').closest('.card').querySelector('.narrative'),SPECIFIED_COPY.quarters);
   putSpecified(el('view-geography').querySelector('.card.panel.section:last-child'),SPECIFIED_COPY.heat);
   var chosen=GEO.districts.find(function(d){return d.code===filters.district}),sub=el('geoQuarterTitle').parentElement.querySelector('.sub');
   if(!chosen)putSpecified(sub,SPECIFIED_COPY.geoLine);
   else{var a=Object.entries(chosen.quarters).filter(function(x){return x[0].slice(0,4)==='2025'}).reduce(function(v,x){return v+x[1]},0),b=Object.entries(chosen.quarters).filter(function(x){return x[0].slice(0,4)==='2026'}).reduce(function(v,x){return v+x[1]},0);putSpecified(sub,{lead:UNIFIED.court_names[chosen.code]+' · 同期比较',points:['2025年同期'+num(a)+'件，2026年同期'+num(b)+'件。季度分布用于核对案件出现的时间；具体案件的关联仍需对应原告、商品与店铺。']});}
  }`);
  const a=s.indexOf('api.stages=')+'api.stages='.length,n=acorn.parseExpressionAt(s,a,{ecmaVersion:'latest'});s=s.slice(0,a)+'window.V17Editorial.stages'+s.slice(n.end);
  s=s.replace(/var quarterText="[^"]*";/,'var quarterText='+JSON.stringify(copy.quarters.points.join(' '))+';');
  s=s.replace('var value=c.outcomeLabel||c.outcome||"结果见档案"','var value=window.V17Editorial.shortOutcomes[c.id]||c.outcomeLabel||c.outcome||"结果见档案"');
  s=s.replace('m.y+m.r*.35+(i/8)*9','m.y+m.r*.65+(i/8)*12');
  s=s.replace('function buildPrintReport(){',`function printAnalysis(key){var c=SPECIFIED_COPY[key];return c?'<article class="print-analysis"><p><b>'+esc(c.lead)+'</b></p>'+c.points.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</article>':'';}\nfunction buildPrintReport(){`);
  s=s.replace('body+=document.querySelector(".risk-alerts").outerHTML;', 'body+=document.querySelector(".risk-alerts").outerHTML+printAnalysis("history");');
  s=s.replace('分母2,969；其他案件未能确认权利类型，不代表商标。</p></section>','分母2,969；其他案件未能确认权利类型，不代表商标。</p>\"+printAnalysis(\"category\")+\"</section>');
  s=s.replace('\"<h3>律所 Top10</h3>\"','printAnalysis(\"brandStrategy\")+printAnalysis(\"brandBottom\")+\"<h3>律所 Top10</h3>\"');
  s=s.replace('function printAnalysis(key){', `function printBrandAnalysis(){return Object.entries(SPECIFIED_COPY.brands).map(function(pair){var name=pair[0],c=pair[1];return '<article class="print-brand"><h4>'+esc(name)+'</h4><p><b>'+esc(c.lead)+'</b></p>'+c.points.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</article>'}).join('')}\nfunction printAnalysis(key){`);
  s=s.replace('printAnalysis("brandStrategy")+printAnalysis("brandBottom")','printAnalysis("brandStrategy")+printAnalysis("brandBottom")+printBrandAnalysis()');
  s=s.replace('esc(smallN)+\"</p></section>\"','esc(smallN)+\"</p>\"+printAnalysis(\"geography\")+printAnalysis(\"monthly\")+\"</section>\"');
  s=s.replace('buildPrintReport();window.addEventListener("beforeprint",buildPrintReport);',`if(!stamp.querySelector('a[href*="/v1.6-text/"]')){var prior=document.createElement('a');prior.href='/schedule-a-dashboard/versions/v1.6-text/';prior.textContent='V1.6 历史版本';stamp.append(prior)}buildPrintReport();window.addEventListener("beforeprint",buildPrintReport);`);
 }
 if(tag.includes('v16-language-head')){
  s=s.replace('function prose(t){','function prose(t){\n t=window.V17Editorial.edit(t);');
  s=s.replace('return tier(t).replace(', 'return window.V17Editorial.edit(tier(t).replace(').replace('.replace(/([A-Za-z])([\\u3400-\\u9fff])/g,"$1 $2");', '.replace(/([A-Za-z])([\\u3400-\\u9fff])/g,"$1 $2"));');
  s=replaceFunction(s,'brief','function brief(t){return t;}');
 }
 return s;
}
function rewriteHTML(s){const chunks=[];s=s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,m=>'___SCRIPT_'+(chunks.push(m)-1)+'___');s=editorial(s);s=s.replace(/___SCRIPT_(\d+)___/g,(_,i)=>{const m=chunks[i],start=m.indexOf('>')+1,end=m.lastIndexOf('</script>');return m.slice(0,start)+rewriteJS(m.slice(start,end),m.slice(0,start))+m.slice(end)});return s;}
let html=rewriteHTML(baseline);
// Current release and downloads move together; previous versions and their artifacts remain untouched.
html=html.replace('"name":"V1.6 文案修订版","day":"2026年12月4日"','"name":"V1.7 内容修订版","day":"2026年12月7日"').replace(/美国批量侵权诉讼趋势报告｜V1\.6 文案修订版/g,'美国批量侵权诉讼趋势报告｜V1.7 内容修订版');
html=html.replace('</head>','<style id="v17-analysis-type">#v16-firm-scope{font-size:14px;line-height:1.9}.v16-print-report .print-analysis p{font-size:14px}</style></head>');
html=html.replaceAll('/versions/v1.6-text/ScheduleA_V1.6.pdf','/versions/v1.7/ScheduleA_V1.7.pdf');
html=html.replace('<span class="gradient">趋势与法院审查变化</span>','<span class="gradient">增长来源与原告活动变化</span>');
for(const key of Object.keys(overrides))if(key.includes('不过')||key.includes('更准确的变化是'))delete overrides[key];
const helpers=`<script id="v17-editorial">window.V17Editorial=${JSON.stringify({stages:copy.stages,map:overrides,shortOutcomes})};window.V17Editorial.pairs=Object.entries(window.V17Editorial.map).sort(function(a,b){return b[0].length-a[0].length});window.V17Editorial.edit=function(t){for(const p of window.V17Editorial.pairs)if(p[0])t=t.split(p[0]).join(p[1]);return t};</script>`;
html=html.replace(/(<script id="v16-report-config">[\s\S]*?<\/script>)/,'$1'+helpers);
for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))acorn.parse(m[1],{ecmaVersion:'latest'});
fs.mkdirSync('versions/v1.7',{recursive:true});fs.writeFileSync('versions/v1.7/index.html',html);fs.writeFileSync('advanced/index.html',html);
const hashes={};for(const n of ['originalData','UNIFIED','DEPTH'])hashes[n]=crypto.createHash('sha256').update(JSON.stringify(object(n))).digest('hex');fs.writeFileSync('docs/v1.7/build_integrity.json',JSON.stringify({baselineCommit:baseRef,rawHashes:hashes,version:'V1.7 内容修订版'},null,2));
console.log('Built V1.7 analysis revision',Buffer.byteLength(html));
