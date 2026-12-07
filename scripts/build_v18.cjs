const fs=require('fs'),cp=require('child_process'),vm=require('vm'),acorn=require('acorn');
const baseRef='75c8a63344234ec61049b64303634e41e201c053';
const baseline=cp.execFileSync('git',['show',baseRef+':versions/v1.7/index.html'],{encoding:'utf8',maxBuffer:40e6});
const oldCopy=JSON.parse(fs.readFileSync('docs/v1.7/editorial_copy.json','utf8')),copy=JSON.parse(fs.readFileSync('docs/v1.8/editorial_copy.json','utf8')),map={};
const clean=t=>t.replace(/【(?:图表事实|合理推断|待验证假设)】\s*/g,'');
function collect(a,b){if(typeof a==='string'&&typeof b==='string'&&a!==b){map[a]=b;if(clean(a)!==a)map[clean(a)]=b;}else if(Array.isArray(a)&&Array.isArray(b))a.forEach((v,i)=>{if(i<b.length)collect(v,b[i])});else if(a&&b&&typeof a==='object'&&typeof b==='object')for(const k of Object.keys(a))if(k in b)collect(a[k],b[k]);}
collect(oldCopy,copy);
Object.assign(map,{
'主要研究结论':'研究结论',
'计量单位为案件（案号），非被告店铺数；两者变动方向未必一致。':'计量单位：案件（案号）。',
'上诉法院规则、程序与管辖权、临时禁令与资产救济，构成三组案件分类。档案只展示可由裁判文本或明确案卷记录支撑的核心结论；仍缺乏可确认核心裁判结果的案件不进入正式档案。悬停查看核心争议、法院处理与研究启发；点击进入完整案件档案。':'档案按上诉裁判、程序与管辖权、禁令与资产救济分组，汇集争点、裁判处理、程序时间线及当事人回应。悬停查看摘要，点击打开完整档案。',
'样本档案按上诉裁判、程序与管辖权、临时禁令与资产救济分类。核心结论依据裁判文本或明确案卷记录。尚无可确认核心裁判结果的案件，不列入正式档案。悬停查看争点与结果；点击查看完整档案。':'档案按上诉裁判、程序与管辖权、禁令与资产救济分组，汇集争点、裁判处理、程序时间线及当事人回应。悬停查看摘要，点击打开完整档案。',
'【合理推断】州外增长增加了应对范围，核心法院经验仍需保留':'核心与州外同时扩张，卖家的应诉地域进一步扩大',
'伊利诺伊北区同比增加300件，其他地区增加396件。州外增加的案件没有替代核心法院原有工作，新增法院的程序准备需要与既有案件处理并行。':'核心法院保持增长，州外案件也在增加，形成并行的案件来源。地域扩张叠加程序要求差异，使多地资料准备、资金核对和谈判协调的工作量同步上升。',
'GBC与Keith合计占同期案件一半以上，律所记录因此具有跨品牌对照的价值。可对照同一律所的调查材料、送达记录及和解条款，同时保留各案权利和店铺事实的差别。本图按8,248条公开收录明细统计，与上方汇总分别统计。':'少数律所占据较高的代理份额，说明批量诉讼依赖较成熟的调查与案件组织能力。相同代理机构在不同品牌案件中反复出现，使调查材料、送达安排和谈判方式具有跨案件对照价值。本图按8,248条公开收录明细统计。',
'The Fashion Law五品牌203件样本；与全站2,969件分别统计，不互推品牌集中度。':'The Fashion Law五品牌203件样本；观察期及来源见下方说明。',
'月均分母分别为12个月和8个月，用于观察样本活动，不作为同期增速。':'月均分母：2025全年12个月；2026年1—8月8个月。',
'31份裁判档案的数量相当于同期收录总量的1.0%，用于对照具体争点和处理结果。':'收录31份裁判档案，按争议主题分类。',
'样本按结果可查性筛选，偏向已有裁决案件，不代表全部案件的结果分布。':'',
'当事人回应仅在研究档案有明确记录时展示；气泡大小是展示层级，不代表胜诉概率或裁判效力。':'气泡大小按档案展示层级设置；当事人回应以明确记录为依据。',
'未能确认权利类型，不代表商标':'权利类型未明确，单独列示',
'其他案件未能确认权利类型，不代表商标。':'其他案件按权利类型未明确单独列示。',
'研究判断 · 规则与案件对照':'裁判规则与案件对照',
'法官抽样、外部补齐和数据处理流程调整尚未开展。临时禁令／初步禁令获准率暂不计算。和解金额及平均和解额不展示。实时覆盖率无法计算。':'指标口径：临时禁令／初步禁令获准率暂不计算；和解金额及平均和解额不展示；实时覆盖率无法计算。'
});
function edit(t){for(const[a,b]of Object.entries(map).sort((a,b)=>b[0].length-a[0].length))t=t.split(a).join(b);return clean(t);}
const editorialMatch=baseline.match(/<script id="v17-editorial">([\s\S]*?)<\/script>/),editorialSource=editorialMatch[1],start=editorialSource.indexOf('window.V17Editorial=')+'window.V17Editorial='.length,end=acorn.parseExpressionAt(editorialSource,start,{ecmaVersion:'latest'}).end;
const editorial=vm.runInNewContext('('+editorialSource.slice(start,end)+')');editorial.map=Object.fromEntries(Object.entries(editorial.map).map(([k,v])=>[k,edit(v)]));Object.assign(editorial.map,map);editorial.stages=copy.stages;
const head='<script id="v17-editorial">window.V17Editorial='+JSON.stringify(editorial)+';window.V17Editorial.pairs=Object.entries(window.V17Editorial.map).sort(function(a,b){return b[0].length-a[0].length});window.V17Editorial.edit=function(t){for(const p of window.V17Editorial.pairs)if(p[0])t=t.split(p[0]).join(p[1]);return t.replace(/【(?:图表事实|合理推断|待验证假设)】\\s*/g,\"\")};</script>';
function walk(n,fn){if(!n||typeof n!=='object')return;fn(n);for(const[k,v]of Object.entries(n)){if(['start','end','loc'].includes(k))continue;if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v&&typeof v==='object')walk(v,fn);}}
function replaceFn(s,name,value){let hit;walk(acorn.parse(s,{ecmaVersion:'latest'}),n=>{if(n.type==='FunctionDeclaration'&&n.id?.name===name)hit=n});if(!hit)throw Error('Missing '+name);return s.slice(0,hit.start)+value+s.slice(hit.end);}
function js(s,tag){const protectedRanges=[];for(const name of ['originalData','UNIFIED','DEPTH','evidenceMap']){const m=(name==='evidenceMap'?'var ':'const ')+name+'=',at=s.indexOf(m);if(at>=0){const a=at+m.length,n=acorn.parseExpressionAt(s,a,{ecmaVersion:'latest'});protectedRanges.push([a,n.end]);}}
 const tokens=acorn.tokenizer(s,{ecmaVersion:'latest'}),changes=[];let t;while((t=tokens.getToken()).type.label!=='eof'){if(protectedRanges.some(([a,b])=>t.start>=a&&t.end<=b))continue;if(t.type.label==='string'){let value=t.value;if(value.length>1000&&/^[A-Za-z0-9+/=]+$/.test(value)&&s.slice(t.start-10,t.start).includes('atob('))value=Buffer.from(html(Buffer.from(value,'base64').toString('utf8'))).toString('base64');else value=edit(value);if(value!==t.value)changes.push([t.start,t.end,JSON.stringify(value)]);}else if(t.type.label==='template'){const value=s.slice(t.start,t.end),v=edit(value);if(v!==value)changes.push([t.start,t.end,v]);}}
 for(const[a,b,v]of changes.sort((a,b)=>b[0]-a[0]))s=s.slice(0,a)+v+s.slice(b);
 if(s.includes('const SPECIFIED_COPY=')){const a=s.indexOf('const SPECIFIED_COPY=')+'const SPECIFIED_COPY='.length,n=acorn.parseExpressionAt(s,a,{ecmaVersion:'latest'});const active=Object.fromEntries(Object.entries(copy).filter(([k])=>!['stages','themes'].includes(k)));s=s.slice(0,a)+JSON.stringify(active)+s.slice(n.end);}
 if(tag.includes('v16-language-head'))s=replaceFn(s,'tier','function tier(t){return t.replace(/【(?:图表事实|合理推断|待验证假设)】\\s*/g,\"\")}');
 if(tag.includes('v16-review-head')){
  s=s.replace('api.ready=true;',`var footgrid=document.querySelector('.footgrid');if(footgrid){['v16-unavailable','v16-geo-small-n','v16-heat-small-n'].forEach(function(id){var p=el(id);if(p&&p.parentElement!==footgrid)footgrid.append(p)});el('v16-heat-small-n').textContent='';if(!el('v18-sample-method')){var method=document.createElement('div');method.id='v18-sample-method';method.innerHTML='<b>样本与比较口径</b><br>31份档案按裁判记录可查性选取，用于个案观察，非结果分布统计。五品牌媒体样本与全站公开收录明细分别统计。';footgrid.append(method)}}api.ready=true;`);
  s=s.replaceAll('esc(smallN)','""');
  s=s.replace('V1.6 历史版本','V1.6 历史版本');
  s=s.replace('buildPrintReport();window.addEventListener("beforeprint",buildPrintReport);',`if(!stamp.querySelector('a[href*="/v1.7/"]')){var prior=document.createElement('a');prior.href='/schedule-a-dashboard/versions/v1.7/';prior.textContent='V1.7 历史版本';stamp.append(prior)}buildPrintReport();window.addEventListener("beforeprint",buildPrintReport);`);
 }
 return s;}
function html(s){const scripts=[];s=s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,m=>'___SCRIPT_'+(scripts.push(m)-1)+'___');s=edit(s);s=s.replace(/___SCRIPT_(\d+)___/g,(_,i)=>{const m=scripts[i];if(m.startsWith('<script id="v17-editorial">'))return head;const a=m.indexOf('>')+1,b=m.lastIndexOf('</script>');return m.slice(0,a)+js(m.slice(a,b),m.slice(0,a))+m.slice(b)});return s;}
let output=html(baseline).replace('"name":"V1.7 内容修订版"','"name":"V1.8 分析修订版"').replaceAll('美国批量侵权诉讼趋势报告｜V1.7 内容修订版','美国批量侵权诉讼趋势报告｜V1.8 分析修订版').replaceAll('/versions/v1.7/ScheduleA_V1.7.pdf','/versions/v1.8/ScheduleA_V1.8.pdf');
for(const m of output.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))acorn.parse(m[1],{ecmaVersion:'latest'});
fs.mkdirSync('versions/v1.8',{recursive:true});fs.writeFileSync('versions/v1.8/index.html',output);fs.writeFileSync('advanced/index.html',output);console.log('Built V1.8',Buffer.byteLength(output));
