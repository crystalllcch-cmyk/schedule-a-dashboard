(function(){
"use strict";
var installed=false;
var api=window.V16Review={version:window.V16ReportConfig.name,metadata:{},checks:{},firms:[],stages:[]};
var smallN="n < 100 的分组仅作方向参考，不构成趋势判断；n < 30 的分组不单独解读。";
var quarterText="2026年前三季度分别为729、822、835件，均高于去年同期；第四季度截至11月25日为583件，高于去年同期的462件。";
var regionText="宾州西区今年前三季度分别为58件、51件和96件，各季度数量存在差异，仅作方向参考。纽约南区的季度分布不均，但样本量不足以确认是否为稳定模式。";
var brandScope="本段基于 The Fashion Law 203 件媒体样本，与全站收录口径（2,969 件）不可相加、不可互推品牌集中度。";
var brandMonths="两侧分母不同，为全年月均与年内月均的对比，非同期口径。";
var brandDate="本段数据截至 2026-08-31，比全页口径（11-25）早约 3 个月。";
var archiveScope="本段为31件裁判档案样本，数量相当于同期收录总量的1.0%，仅作案例观察，不代表全量分布。";
var archiveBias="档案按结果可查性筛选，取样偏向已有裁决案件，不代表案件结果分布。";
var firmScope="本图按8,248条公开收录明细统计。与上方汇总数据分别统计，不可直接相减或互推。";
var navSpec=window.V16ReportConfig.navigation;
function el(id){return document.getElementById(id)}
function esc(t){return window.V16Language.text(String(t==null?"":t)).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function num(n){return Number(n).toLocaleString("en-US")}
function note(id,host,text,where){if(!host||el(id))return el(id);var p=document.createElement("p");p.id=id;p.className="v16-note";p.textContent=text;host.insertAdjacentElement(where||"afterend",p);return p}
function dateMeta(c){
 var raw=String(c.date||"").trim(),one=raw.match(/^(\d{4}-\d{2}-\d{2})$/),range=raw.match(/^(\d{4}-\d{2}-\d{2})\s*[—–~至]\s*(\d{4}-\d{2}-\d{2})$/);
 var m={dateOriginal:raw,dateStart:null,dateEnd:null,dateType:"unknown"};
 function valid(x){return !Number.isNaN(Date.parse(x))&&new Date(x+"T00:00:00Z").toISOString().slice(0,10)===x}
 if(one&&valid(one[1])){m.dateStart=one[1];m.dateEnd=one[1];m.dateType="single"}
 if(range&&valid(range[1])&&valid(range[2])){m.dateStart=range[1];m.dateEnd=range[2];m.dateType="range"}
 if(c.caseNo.indexOf("2:25-cv-01850-CCW")>=0)m.dateCheck="需核对：区间起点2025-12-05与既有核对记录中的立案日2025-12-01不一致，原日期保留。";
 return m;
}
var evidenceMap={
 "法院文件公开副本":1,"官方法院文件PDF":1,"法院签署Opinion & Order公开PDF副本":1,"官方记录＋裁判公开副本":1,
 "官方法院来源":2,"公开案卷文字裁定及全文公开副本":2,
 "第三方案卷文字":3,"第三方案卷文字转录（无签署PDF）":3,
 "公开案卷记录":4,"待决上诉相关记录":4
};
function metadata(){
 CASES.cases.forEach(function(c){var m=dateMeta(c);m.evidenceOriginal=c.evidenceType||"";m.evidenceLevel=evidenceMap[m.evidenceOriginal]||null;
 m.sourceClass=["official","court-copy","third-party","unknown"].indexOf(c.sourceClass)>=0?c.sourceClass:(c.sourceClass==="docket-index"?"third-party":"unknown");api.metadata[c.id]=m;});
}
function rightsRows(){var counts=UNIFIED.classifications_2026;return ["版权相关","商标相关","专利相关","其他案件"].map(function(k){return {name:k,value:counts[k],pct:(counts[k]/2969*100).toFixed(1)}})}
function rightsChart(){
 if(!charts.nos)return;var rs=rightsRows();charts.nos.setOption({animation:false,legend:{show:false},grid:{left:65,right:28,top:40,bottom:48,containLabel:true},tooltip:{trigger:"axis",backgroundColor:"#294B65",textStyle:{color:"#F5FAFF"},formatter:function(ps){var p=ps[0];return esc(p.name)+"<br>"+num(p.value)+"件 · "+(p.value/2969*100).toFixed(1)+"%"}},xAxis:{type:"category",data:rs.map(function(r){return r.name}),axisLabel:{color:"#D4E1EC",fontSize:11}},yAxis:{type:"value",axisLabel:{color:"#D4E1EC"},splitLine:{lineStyle:{color:"#405D76"}}},series:[{name:"2026年截至11月25日",type:"bar",data:rs.map(function(r){return r.value}),barMaxWidth:56,label:{show:true,position:"top",color:"#F5FAFF",fontSize:12,fontWeight:600},itemStyle:{color:"#73E7DF"}}]},true);
 charts.nos.off("click");charts.nos.on("click",function(p){var t=rs[p.dataIndex].name;pubCases("2026年同期 · "+t,PR.filter(function(r){return r.date.slice(0,4)==="2026"&&r.date.slice(5)<="11-25"&&v15Rights(r)===t}))});
}
function brandLabels(){
 var rows=R.brands.brandRows;el("brandCards").querySelectorAll(".card").forEach(function(card,i){
 var b=rows[i],id="v16-brand-month-"+i;if(!el(id)){var p=document.createElement("p");p.id=id;p.className="v16-metric";p.textContent=b.brand+" · 2025 "+(b["2025"]/12).toFixed(2)+"件/月（12个月） → 2026 "+(b["2026"]/8).toFixed(2)+"件/月（8个月，1–8月）";card.querySelector("h3").after(p)}
 });
 el("brandBars").querySelectorAll(".brandrow").forEach(function(row,i){var b=rows[i],sm=row.querySelectorAll("small");if(sm[0])sm[0].textContent="2025 "+(b["2025"]/12).toFixed(2)+"件/月（12个月）";if(sm[1])sm[1].textContent="2026 "+(b["2026"]/8).toFixed(2)+"件/月（8个月，1–8月）"});
}
function notes(){
 note("v16-brand-scope",el("view-brands").querySelector(".section-title"),brandScope);
 note("v16-brand-date",el("v16-brand-scope"),brandDate);
 note("v16-brand-months",el("v16-brand-date"),brandMonths);
 note("v16-archive-scope",el("view-casefiles").querySelector(".section-title"),archiveScope).classList.add("v16-archive-note");
 note("v16-archive-bias",el("v16-archive-scope"),archiveBias).classList.add("v16-archive-note");
 note("v16-case-unit",el("view-overview").querySelector(".kpis"),"计量单位为案件（案号），非被告店铺数；两者变动方向未必一致。");
 note("v16-history-note",el("history").closest(".card").querySelector(".head"),"2025年柱为全年2,547；KPI 与季度图使用同期口径2,273，两者相差274件。");
 note("v16-geo-small-n",el("geoQuarterBars"),smallN);
 note("v16-heat-small-n",el("heat"),smallN);
 note("v16-fixed-scope",el("nos").closest(".grid").previousElementSibling,"本组权利类型与地域增量图不随州筛选变化。");
 note("v16-month-scope",el("publicMonthly").closest(".card").querySelector(".head"),"州下拉仅影响公开收录的年度、季度、月度图及州表；其余图表不随州筛选变化。");
 var card=el("nos").closest(".card");if(!el("v16-rights-table")){
 var tbl=document.createElement("table");tbl.id="v16-rights-table";tbl.className="v16-rights-table";
 tbl.innerHTML="<thead><tr><th>分类</th><th>件数</th><th>占比</th><th>说明</th></tr></thead><tbody>"+rightsRows().map(function(r){return "<tr><td>"+r.name+"</td><td>"+num(r.value)+"</td><td>"+r.pct+"%</td><td>"+(r.name==="其他案件"?"未能确认权利类型，不代表商标":"")+"</td></tr>"}).join("")+"<tr><td>合计</td><td>2,969</td><td>100%</td><td></td></tr></tbody>";card.append(tbl);
 note("v16-rights-denom",tbl,"占比分母统一为2026年同期收录2,969件；分项百分比四舍五入后合计可能有尾差。");
 }
 note("v16-unavailable",el("v16-case-unit"),"TRO／PI 获准率：暂不计算；和解金额及平均和解额：不展示；实时覆盖率：无法计算。");
}
function narratives(){
 SPECIFIED_COPY.quarters.lead="【图表事实】同口径季度同比均高于去年";SPECIFIED_COPY.quarters.points=[quarterText];
 SPECIFIED_COPY.geoLine.lead="【图表事实】同口径季度同比均高于去年";SPECIFIED_COPY.geoLine.points=[quarterText];
 SPECIFIED_COPY.heat.lead="【图表事实】地区季度分布存在差异，小样本仅作方向参考";SPECIFIED_COPY.heat.points=[regionText];
 putSpecified(el("quarters").closest(".card").querySelector(".narrative"),SPECIFIED_COPY.quarters);
 putSpecified(el("view-geography").querySelector(".card.panel.section:last-child"),SPECIFIED_COPY.heat);
 var chosen=GEO.districts.find(function(d){return d.code===filters.district}),sub=el("geoQuarterTitle").parentElement.querySelector(".sub");
 if(!chosen)putSpecified(sub,SPECIFIED_COPY.geoLine);
 else{
  var n=geoValue(chosen),a=Object.entries(chosen.quarters).filter(function(x){return x[0].slice(0,4)==="2025"}).reduce(function(v,x){return v+x[1]},0),b=Object.entries(chosen.quarters).filter(function(x){return x[0].slice(0,4)==="2026"}).reduce(function(v,x){return v+x[1]},0);
  putSpecified(sub,{lead:UNIFIED.court_names[chosen.code]+" · n="+num(n),points:["2025年同期"+num(a)+"件，2026年同期"+num(b)+"件。"+(n<30?"本组不单独解读。":n<100?"本组仅作方向参考。":"季度分布见图中数量。")]});
 }
}
function mapLabels(){
 var ns="http://www.w3.org/2000/svg",nodes=Array.from(el("mapNodes").querySelectorAll(".map-node"));
 var data=nodes.map(function(n){var circle=n.querySelector(".node-core"),d=GEO.districts.find(function(x){return x.code===n.dataset.code});return {node:n,d:d,x:+circle.getAttribute("cx"),y:+circle.getAttribute("cy")}}).filter(function(r){return r.d});
 var sides=[data.filter(function(r){return r.x<600}),data.filter(function(r){return r.x>=600})];
 sides.forEach(function(side,si){side.sort(function(a,b){return a.y-b.y});side.forEach(function(r,i){
  var n=r.node,y=45+i*(510/Math.max(1,side.length-1)),x=si?850:20;
  n.querySelectorAll(".map-label,.map-label-count,.map-label-line,.v16-map-leader,.v16-map-name,.v16-map-count").forEach(function(t){t.remove()});
  var line=document.createElementNS(ns,"path");line.setAttribute("class","v16-map-leader");line.setAttribute("d","M"+r.x+" "+r.y+" L"+(si?x-5:x+130)+" "+(y+2));n.append(line);
  var name=document.createElementNS(ns,"text");name.setAttribute("x",x);name.setAttribute("y",y);name.setAttribute("class","v16-map-name");name.textContent=UNIFIED.court_names[r.d.code]||r.d.name;n.append(name);
  var count=document.createElementNS(ns,"text");count.setAttribute("x",x);count.setAttribute("y",y+13);count.setAttribute("class","v16-map-count");count.textContent=num(geoValue(r.d))+"件";n.append(count);
  var title=n.querySelector("title");if(title)title.textContent=name.textContent+" · 当前"+count.textContent+" · 两年同期合计 "+num(r.d.count)+" 件";
  n.setAttribute("aria-label",name.textContent+" "+count.textContent);
 })});
}
function bubbleLabels(){
 el("caseBubbleNodes").querySelectorAll(".case-bubble-node").forEach(function(n){
 var c=CASES.cases.find(function(c){return c.id===n.dataset.caseId});if(!c)return;var m=CASE_BUBBLES[c.id];if(!m)return;
 var text=n.querySelector(".bubble-case-no");if(text){text.innerHTML="";text.classList.add("v16-bubble-result");text.setAttribute("data-v16-result","true");var value=c.outcomeLabel||c.outcome||"结果见档案",short=value.length>16?value.slice(0,15)+"…":value;
 for(var i=0;i<short.length;i+=8){var t=document.createElementNS("http://www.w3.org/2000/svg","tspan");t.setAttribute("x",m.x);t.setAttribute("y",m.y+m.r*.35+(i/8)*9);t.textContent=short.slice(i,i+8);text.append(t)}
 }
 });
 el("caseGrid").querySelectorAll(".case-card").forEach(function(n){var id=n.dataset.caseId,m=api.metadata[id];if(m&&!n.querySelector(".v16-evidence")){var p=document.createElement("span");p.className="v16-evidence";p.textContent=m.evidenceLevel?["","一级","二级","三级","四级"][m.evidenceLevel]+"证据":"证据待分类";n.querySelector(".case-top").append(p)}});
}
function firmData(){
 var map={};PR.forEach(function(r){if(r.date.slice(0,4)==="2026"&&r.date.slice(5)<="11-25"){var k=r.firm&&r.firm!=="--"?r.firm:"未标注";map[k]=(map[k]||0)+1}});
 api.firms=Object.keys(map).map(function(k){return {name:k,value:map[k],share:map[k]/2969*100}}).sort(function(a,b){return b.value-a.value}).slice(0,10);
}
function firms(){
 firmData();if(!el("v16-lawfirms")){
 var card=document.createElement("section");card.id="v16-lawfirms";card.className="card panel section";card.innerHTML="<div class='head'><div><h3>原告诉讼活动 · 律所 Top 10</h3><div class='sub'>2026年1月1日至11月25日 · 件数／占比</div></div></div><div id='v16-firm-chart' class='chart' style='height:430px'></div><p id='v16-firm-scope' class='v16-note'></p><p class='v16-note'>本图不随州筛选变化；未标注记录单列，未从分母剔除。</p>";
 el("view-activity").append(card);el("v16-firm-scope").textContent=firmScope;
 }
 if(!charts.v16Firms)charts.v16Firms=echarts.init(el("v16-firm-chart"));
 var rows=api.firms.slice().reverse();charts.v16Firms.setOption({animation:false,grid:{left:130,right:105,top:15,bottom:25},tooltip:{trigger:"axis",axisPointer:{type:"shadow"},backgroundColor:"#294B65",textStyle:{color:"#F5FAFF"}},xAxis:{type:"value",axisLabel:{color:"#D4E1EC"},splitLine:{lineStyle:{color:"#405D76"}}},yAxis:{type:"category",data:rows.map(function(r){return r.name}),axisLabel:{color:"#D4E1EC",fontSize:11}},series:[{type:"bar",data:rows.map(function(r){return r.value}),barMaxWidth:23,itemStyle:{color:"#73E7DF",borderRadius:4},label:{show:true,position:"right",color:"#F5FAFF",formatter:function(p){return num(p.value)+" · "+(p.value/2969*100).toFixed(1)+"%"}}}]},true);
}
function sourceButtons(ids){return ids.map(function(id){var c=CASES.cases.find(function(c){return c.id===id});if(!c)return "";return "<button class='v16-source' data-v16-case='"+esc(id)+"'>"+esc(shortCaseName(c))+"</button>"}).join("")}
function actions(){
 if(el("view-actions"))return;
 var sec=document.createElement("section");sec.id="view-actions";sec.className="view";
 sec.innerHTML="<div class='section-title'><div><h2>被告应对</h2><p>按程序阶段列示被告应对要点及裁判依据。</p></div></div><div id='v16-action-stages' class='v16-stage-grid'></div>";
 el("view-courts").after(sec);
 var checklist=document.querySelector(".emergency-checklist");if(checklist){sec.append(checklist);checklist.id="v16-existing-checklist"}
 var texts=document.querySelectorAll(".checklist-grid p");var daily=texts[0]?texts[0].textContent:"待补充",freeze=texts[1]?texts[1].textContent:"待补充";
 api.stages=[
  {id:"pre",title:"立案前 · 名单与证据",quote:daily,source:"《卖家风险防范与应急自查清单》“日常合规留证”项；被告合并专题",cases:["advance-magazine"],extra:DEPTH.joinder.impact},
  {id:"tro",title:"TRO 阶段 · 保全与保证金",quote:freeze,source:"《卖家风险防范与应急自查清单》“冻结依据与资金影响核查”项；资产与保证金专题",cases:DEPTH.assets.cases,extra:DEPTH.assets.impact},
  {id:"pi",title:"PI 阶段 · 举证升级",quote:DEPTH["tro-pi"].impact,source:"临时与初步禁令专题／对被告的影响",cases:DEPTH["tro-pi"].cases,extra:DEPTH["tro-pi"].contrast},
  {id:"default",title:"缺席后 · 赔偿核算与第60(b)条撤销救济",quote:DEPTH.damages.impact,source:"缺席赔偿与利润专题；境外送达专题",cases:["kangol","adidas-11th-pending","huajie-default-damages"],extra:DEPTH.service.impact}
 ];
 el("v16-action-stages").innerHTML=api.stages.map(function(s){return "<article class='card v16-stage' id='v16-stage-"+s.id+"' data-source='"+esc(s.source)+"'><h3>"+esc(s.title)+"</h3><p>"+esc(s.quote)+"</p><p>"+esc(s.extra)+"</p><p class='v16-note'>来源："+esc(s.source)+"</p>"+sourceButtons(s.cases)+"</article>"}).join("");
 var heading=el("caseCards").previousElementSibling;var cardHost=el("caseCards");if(heading&&heading.classList.contains("section-title"))sec.append(heading);sec.append(cardHost);
 sec.addEventListener("click",function(e){var t=e.target.closest("[data-v16-case]");if(t)openCase(t.dataset.v16Case)});
}
function foldOverview(){
 if(el("v16-overview-details"))return;var host=el("view-overview"),first=host.querySelector(".section-title");if(!first)return;
 var details=document.createElement("details");details.id="v16-overview-details";details.className="v16-details";details.innerHTML="<summary>统计图表与裁判依据</summary>";
 first.before(details);var n=first;while(n){var next=n.nextSibling;details.append(n);n=next}
}
function navigation(){
 var nav=el("nav"),brand=el("view-brands"),map=el("view-geography");
 if(!el("v16-actor-subnav")){
 var sub=document.createElement("div");sub.id="v16-actor-subnav";sub.className="v16-subnav";sub.innerHTML="<button class='ghost' data-v16-scroll='v16-brand-scope'>品牌样本</button><button class='ghost' data-v16-scroll='view-geography'>法院地图</button>";brand.prepend(sub);sub.onclick=function(e){var t=e.target.closest("[data-v16-scroll]");if(t)el(t.dataset.v16Scroll).scrollIntoView({behavior:"smooth",block:"start"})};
 map.classList.remove("view","active");map.classList.add("v16-map-section");map.style.marginTop="36px";brand.append(map);
 }
 var geo=nav.querySelector("[data-view='geography']");if(geo)geo.remove();
 navSpec.forEach(function(pair){var b=nav.querySelector("[data-view='"+pair[0]+"']");if(!b){b=document.createElement("button");b.className="tab";b.dataset.view=pair[0]}b.textContent=pair[1];nav.append(b)});
 var oldGo=go;go=function(v){var scroll=v==="geography";if(scroll)v="brands";if(!navSpec.some(function(x){return x[0]===v}))v="overview";oldGo(v);api.currentView=v;var hash="#view="+v;if(location.hash!==hash)location.hash=hash;
 if(v==="brands")setTimeout(function(){renderGeo();Object.values(charts).forEach(function(c){c.resize()});if(scroll)el("view-geography").scrollIntoView({behavior:"smooth",block:"start"})},160)};
 nav.onclick=function(e){var b=e.target.closest("[data-view]");if(b)go(b.dataset.view)};
 window.addEventListener("hashchange",function(){var m=location.hash.match(/^#view=([a-z]+)$/);if(m&&m[1]!==api.currentView)go(m[1])});
 var m=location.hash.match(/^#view=([a-z]+)$/);go(m?m[1]:"overview");
}
function foot(){
 var f=document.querySelector(".footgrid");if(!f)return;
 f.querySelectorAll("div").forEach(function(n){var b=n.querySelector("b");if(b&&b.textContent==="权利类型线索")n.innerHTML="<b>权利类型线索</b><br>2026年版权相关628件（21.2%）、商标相关176件（5.9%）、专利相关94件（3.2%）、其他案件2,071件（69.8%），分母均为2,969。其他案件未能确认权利类型，不代表商标。分类沿用现有逐案映射，不新增外部采集。分项百分比四舍五入后可能有尾差。<br><a href='https://worldtro.com/troyear/' target='_blank'>WorldTRO 年度列表</a>"});
 if(!el("v16-footer-extra")){var p=document.createElement("div");p.id="v16-footer-extra";p.innerHTML="<b>数据范围与未开展事项</b><br>法官抽样、外部补齐和数据处理流程调整尚未开展。临时禁令／初步禁令获准率暂不计算。和解金额及平均和解额不展示。实时覆盖率无法计算。";f.append(p)}
}
function normalizedOpenCase(){
 var old=openCase;openCase=function(id){old(id);var m=api.metadata[id];if(!m)return;
 var d=document.createElement("div");d.id="v16-date-meta";d.className="drow";d.innerHTML="<small>日期与证据来源</small><p>"+esc(m.dateType==="range"?"记录期间："+m.dateStart+"至"+m.dateEnd:m.dateType==="single"?"记录日期："+m.dateStart:"日期信息（依据待核对）："+m.dateOriginal)+"</p><p>"+esc(m.dateCheck||"")+"<br>"+esc(m.evidenceLevel?["","一级","二级","三级","四级"][m.evidenceLevel]+"证据 · "+m.evidenceOriginal:m.evidenceOriginal)+"<br>来源类别："+esc(({official:"官方来源","court-copy":"法院文书公开副本","third-party":"第三方来源",unknown:"未明确"})[m.sourceClass])+"</p>";el("dbody").append(d)};
}
function hooks(){
 var oldSource=v15SourceCharts;v15SourceCharts=function(){oldSource();rightsChart()};
 var oldGeo=renderGeo;renderGeo=function(){oldGeo();mapLabels();narratives()};
 var oldPub=pubRender;pubRender=function(){oldPub();brandLabels();narratives();rightsChart()};
 var oldBubble=renderBubbleMap;renderBubbleMap=function(rows){oldBubble(rows);bubbleLabels()};
 showGeoTooltip=function(code,e){var d=GEO.districts.find(function(d){return d.code===code});if(!d)return;el("geoTooltip").innerHTML="<b>"+esc(UNIFIED.court_names[code]||d.name)+"</b><small>两年同期合计 "+num(d.count)+" 件</small><strong>"+num(geoValue(d))+"件</strong><span>当前地图期间</span>";positionGeoTooltip(e);el("geoTooltip").classList.add("show")};
}
function table(headers,rows){return "<table><thead><tr>"+headers.map(function(t){return "<th>"+esc(t)+"</th>"}).join("")+"</tr></thead><tbody>"+rows.map(function(r){return "<tr>"+r.map(function(t){return "<td>"+esc(t)+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table>"}
function buildPrintReport(){
 var old=el("v16-print-report");if(old)old.remove();var sec=document.createElement("section");sec.id="v16-print-report";sec.className="v16-print-only v16-print-report";
 var body="<h1>"+window.V16ReportConfig.reportTitle+"</h1><p>"+window.V16ReportConfig.name+" · 主统计截至2026年11月25日 · 修订日期"+window.V16ReportConfig.day+"</p>";
 body+="<h2>结论与口径</h2>"+table(["2026年收录案件","案件数量同比","已识别版权相关案件","伊利诺伊北区占比"],[["2,969","+30.6%","628","79.0%"]])+"<p class='print-note'>计量单位为案件（案号），非被告店铺数；两者变动方向未必一致。</p>";
 body+=document.querySelector(".risk-alerts").outerHTML;
 body+="<section class='print-section'><h2>诉讼活动</h2><p>"+esc(quarterText)+"</p>"+table(["期间","2025年同期","2026年同期"],[["第一季度",528,729],["第二季度",575,822],["第三季度",708,835],["第四季度截至11月25日",462,583]])+"<p class='print-note'>2025年全年2,547件；同期2,273件，相差274件。</p><h3>现有四分类</h3>"+table(["分类","件数","占比"],rightsRows().map(function(r){return [r.name,num(r.value),r.pct+"%"]}))+"<p class='print-note'>分母2,969；其他案件未能确认权利类型，不代表商标。</p></section>";
 body+="<section class='print-section'><h2>原告与地域分布</h2><h3>品牌专项观察</h3><p class='print-note'>"+esc(brandScope+" "+brandDate+" "+brandMonths)+"</p>"+table(["品牌","2025全年月均（12个月）","2026年1–8月月均（8个月）"],R.brands.brandRows.map(function(b){return [b.brand,(b["2025"]/12).toFixed(2),(b["2026"]/8).toFixed(2)]}))+"<h3>律所 Top10</h3>"+table(["律所","件数","占比"],api.firms.map(function(r){return [r.name,num(r.value),r.share.toFixed(1)+"%"]}))+"<p class='print-note'>"+esc(firmScope)+"</p><h3>法院地区</h3>"+table(["法院","2025年同期","2026年同期"],GEO.districts.map(function(d){var a=0,b=0;Object.entries(d.quarters).forEach(function(x){if(x[0].slice(0,4)==="2025")a+=x[1];else b+=x[1]});return [UNIFIED.court_names[d.code]||d.name,a,b]}))+"<p class='print-note'>"+esc(smallN)+"</p></section>";
 body+="<section class='print-section'><h2>法院审查</h2>"+Object.keys(DEPTH).map(function(id){var t=DEPTH[id];return "<article class='print-theme'><h3>"+esc(t.title)+"</h3><p>"+esc(t.lead)+"</p><p>"+esc(t.mechanism)+"</p><p>"+esc(t.contrast)+"</p><p><b>对被告的影响：</b>"+esc(t.impact)+"</p></article>"}).join("")+"</section>";
 body+="<section class='print-section'><h2>被告应对</h2>"+api.stages.map(function(t){return "<article class='print-stage'><h3>"+esc(t.title)+"</h3><p>"+esc(t.quote)+"</p><p>"+esc(t.extra)+"</p><p class='print-note'>来源："+esc(t.source)+"；对应档案："+esc(t.cases.map(function(id){var c=CASES.cases.find(function(c){return c.id===id});return c?c.title:id}).join("；"))+"</p></article>"}).join("")+"</section>";
 body+="<section class='print-section' id='v16-print-cases'><h2>个案证据库</h2><p class='print-note'>"+esc(archiveScope+" "+archiveBias)+"</p>"+CASES.cases.map(function(c,i){var m=api.metadata[c.id];return "<article class='print-case' data-print-case='"+esc(c.id)+"'><h3>"+(i+1)+". "+esc(c.title)+"</h3><div class='print-key'><b>案号：</b><span data-print-field='caseNo'>"+esc(c.caseNo)+"</span><br><b>法院：</b><span data-print-field='court'>"+esc(c.court)+"</span><br><b>日期：</b><span data-print-field='date'>"+esc(c.date)+"</span><br><b>裁判结果：</b><span data-print-field='outcomeLabel'>"+esc(c.outcomeLabel)+"</span></div>"+(m.dateCheck?"<p class='print-note'>"+esc(m.dateCheck)+"</p>":"")+"<p><b>核心争点：</b>"+esc(c.issue)+"</p><p><b>法院处理：</b>"+esc(c.decision)+"</p><p class='print-note'>"+esc(m.evidenceLevel?["","一级","二级","三级","四级"][m.evidenceLevel]+"证据 · "+m.evidenceOriginal:m.evidenceOriginal)+"</p>"+c.sources.map(function(t){return "<p class='print-source'><a href='"+esc(t.url)+"'>"+esc(t.label)+"</a></p>"}).join("")+"</article>"}).join("")+"</section>";
 body+="<section class='print-section'><h2>数据来源与统计口径</h2>"+document.querySelector(".footgrid").outerHTML+"</section>";sec.innerHTML=body;document.body.append(sec);api.printCaseCount=sec.querySelectorAll("[data-print-case]").length;window.V16Language.apply();
}
api.buildPrintReport=buildPrintReport;
function cleanRetiredDisplayLabels(){
 var walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nodes=[],n;
 while(n=walk.nextNode())if(!n.parentElement.closest("script,style,noscript")&&/\u0046\u004a\u0043/.test(n.nodeValue))nodes.push(n);
 nodes.forEach(function(n){n.nodeValue=n.nodeValue.replace(/\u0046\u004a\u0043/g,"")});
}
function insert(){
 if(installed)return;
 try{
 if(!el("mapPeriod")||!el("releaseStamp")||typeof CASES==="undefined"||!CASES||typeof UNIFIED==="undefined"||!el("caseCards"))return;
 installed=true;
 metadata();narratives();notes();actions();foldOverview();navigation();hooks();normalizedOpenCase();firmData();firms();brandLabels();mapLabels();bubbleLabels();rightsChart();foot();cleanRetiredDisplayLabels();
 var stamp=el("releaseStamp");stamp.querySelector("strong").textContent=api.version;stamp.querySelector("span").textContent=window.V16ReportConfig.day;
 if(!stamp.querySelector("a[href*='/v1.5/']")){var a=document.createElement("a");a.href="/schedule-a-dashboard/versions/v1.5/";a.textContent="V1.5 历史版本";stamp.append(a)}
 document.title=window.V16ReportConfig.title;
 document.querySelector(".footer>div").textContent=window.V16ReportConfig.footer;
 var button=document.createElement("button");button.id="v16-print-button";button.className="ghost v16-print-button";button.textContent="打印报告";button.onclick=function(){buildPrintReport();window.print()};document.querySelector(".topright").append(button);var pdf=document.createElement("a");pdf.id="v16-pdf-download";pdf.className="ghost";pdf.href="/schedule-a-dashboard/versions/v1.6-text/ScheduleA_V1.6.pdf";pdf.textContent="下载 PDF 报告";document.querySelector(".topright").append(pdf);
 buildPrintReport();window.addEventListener("beforeprint",buildPrintReport);
 document.documentElement.dataset.v16Ready="true";api.ready=true;
 }catch(e){installed=false;api.lastError=String(e.stack||e);console.error("V1.6 installation",e)}
}
insert();document.addEventListener("DOMContentLoaded",insert);setInterval(insert,1800);
})();
