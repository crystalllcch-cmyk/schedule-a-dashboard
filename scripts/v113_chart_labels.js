// Each figure keeps its scope and source beside the plotting area for screenshots.
function v113ChartLabels(){
 const get=id=>document.getElementById(id),num=n=>Number(n).toLocaleString('en-US');
 const ink='#F5FAFF',muted='#D4E1EC';
 const state=get('publicState')?.value||'all',area=state==='all'?'全部州':stateLabel[state]||state;
 const publicSource='来源：麦家星球公开案件清单；统计单位：案件（案号）';
 function text(node,value){if(node&&node.textContent!==value)node.textContent=value}
 function note(id,title,scope,source){const chart=get(id);if(!chart)return;const card=chart.closest('.card');if(card)text(card.querySelector('h3'),title);
  let top=get('figure-scope-'+id);if(!top){top=document.createElement('p');top.id='figure-scope-'+id;top.className='figure-scope';chart.before(top)}text(top,scope);
  let bottom=get('figure-source-'+id);if(!bottom){bottom=document.createElement('p');bottom.id='figure-source-'+id;bottom.className='figure-source';chart.after(bottom)}text(bottom,source);
 }
 function cartesian(key,patch){const chart=charts[key];if(!chart)return;chart.setOption(patch)}
 const valuesAxis={name:'案件数（件）',nameTextStyle:{color:muted,fontSize:12},min:0,minInterval:1,axisLabel:{color:muted,fontSize:12,formatter:v=>num(v)},splitLine:{lineStyle:{color:'#405D76'}}};
 const pointLabel={show:true,color:ink,fontSize:12,fontWeight:600,formatter:p=>num(p.value),distance:9};
 const legend={show:true,top:4,textStyle:{color:ink,fontSize:12},itemGap:24};
 cartesian('history',{grid:{left:65,right:30,top:50,bottom:65,containLabel:true},xAxis:{axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{...valuesAxis,max:v=>Math.ceil(v.max*1.2)},series:[{name:'收录案件数',label:{...pointLabel,position:'top',formatter:p=>num(p.value)+(p.dataIndex===4?'\n截至11月25日':'\n全年')}}]});
 note('history','2022—2026年批量诉讼案件数量',area+'｜2022—2025年为全年；2026年为1月1日至11月25日',publicSource);
 cartesian('quarters',{legend,grid:{left:65,right:35,top:60,bottom:60,containLabel:true},xAxis:{data:['第一季度','第二季度','第三季度','第四季度*'],axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{...valuesAxis,max:v=>Math.ceil(v.max*1.18)},series:[{name:'2025年',label:{...pointLabel,position:'top'}},{name:'2026年',label:{...pointLabel,position:'top'}}]});
 note('quarters','2025—2026年季度案件数量对照',area+'｜两年均为1月1日至11月25日；*第四季度统计至11月25日',publicSource);
 cartesian('publicMonthly',{legend,grid:{left:65,right:35,top:62,bottom:55,containLabel:true},xAxis:{data:Array.from({length:11},(_,i)=>(i+1)+'月'+(i===10?'*':'')),axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{...valuesAxis,max:v=>Math.ceil(v.max*1.22)},series:[{name:'2025年',symbolSize:7,label:{...pointLabel,position:'bottom',backgroundColor:'#29445E',padding:[2,3],borderRadius:3},labelLayout:{hideOverlap:false}},{name:'2026年',symbolSize:7,label:{...pointLabel,position:'top',backgroundColor:'#254E5C',padding:[2,3],borderRadius:3},labelLayout:{hideOverlap:false}}]});
 const monthly=get('publicMonthly');if(monthly&&monthly.style.height!=='380px'){monthly.style.height='380px';charts.publicMonthly?.resize()}
 note('publicMonthly','2025—2026年月度案件数量对照',area+'｜1—10月为完整月份；*11月两年均统计至25日',publicSource);
 cartesian('geo',{legend:{...legend,data:['伊利诺伊北区','其他地区']},grid:{left:65,right:35,top:55,bottom:50,containLabel:true},xAxis:{axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{...valuesAxis,max:v=>Math.ceil(v.max*1.12)},series:[{label:{...pointLabel,position:'inside',color:'#142D40',formatter:p=>num(p.value)+'件'}},{label:{...pointLabel,position:'inside',color:'#142D40',formatter:p=>num(p.value)+'件'}}]});
 note('geo','伊利诺伊北区与其他地区案件数量对照','2025年同期合计2,273件；2026年同期合计2,969件｜两年均截至11月25日',publicSource);
 cartesian('nos',{grid:{left:65,right:35,top:60,bottom:50,containLabel:true},xAxis:{axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{...valuesAxis,max:v=>Math.ceil(v.max*1.2)},series:[{label:{...pointLabel,position:'top',formatter:p=>num(p.value)+'件\n'+(p.value/2969*100).toFixed(1)+'%'}}]});
 note('nos','2026年公开记录中的权利类型分布','1月1日至11月25日｜合计2,969件；标注同时列示件数与占比','来源：麦家星球公开记录分类；未明确标注权利类型的记录单列');
 cartesian('growth',{series:[{radius:['38%','60%'],center:['50%','49%'],label:{show:true,color:ink,fontSize:12,lineHeight:19,formatter:p=>p.name+'\n'+num(p.value)+'件（'+p.percent.toFixed(1)+'%）',alignTo:'edge',edgeDistance:8,distanceToLabelLine:3},labelLine:{length:12,length2:8}}]});
 note('growth','2026年案件同比净增量的地区构成','两年均截至11月25日｜同比净增696件；占比以净增总量为分母',publicSource);
 cartesian('v16Firms',{grid:{left:145,right:150,top:35,bottom:50,containLabel:false},xAxis:{...valuesAxis,name:'案件数（件）',nameLocation:'middle',nameGap:30,max:v=>Math.ceil(v.max*1.05)},yAxis:{axisLabel:{color:muted,fontSize:12}},series:[{label:{...pointLabel,position:'right',formatter:p=>num(p.value)+'件 · '+(p.value/2969*100).toFixed(1)+'%'}}]});
 note('v16-firm-chart','2026年原告代理律所案件数量排名','1月1日至11月25日｜标注为件数及占全部2,969件的比例；未标注记录单列',publicSource+'；代理律所沿用来源清单标注');
 cartesian('brandAnnual',{grid:{left:70,right:30,top:50,bottom:55,containLabel:true},xAxis:{axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{...valuesAxis,name:'月均案件数（件／月）',max:v=>Math.ceil(v.max*1.2),axisLabel:{color:muted,fontSize:12}},series:[{name:'五品牌合计月均案件数',label:{...pointLabel,position:'top',formatter:p=>Number(p.value).toFixed(2)}}]});
 note('brandAnnual','五品牌样本：月均批量诉讼案件数','Dior、Chrome Hearts、Louis Vuitton、Stüssy、Gucci｜2021—2025年按12个月；2026年1—8月按8个月计算','来源：The Fashion Law五品牌203件样本；截至2026年8月31日');
 note('brandBars','五品牌月均案件数对照','2025年全年÷12个月；2026年1—8月÷8个月｜单位：件／月','来源：The Fashion Law五品牌样本；截至2026年8月31日');
 const stateTable=get('publicStateTable')?.querySelector('table');if(stateTable){let caption=stateTable.querySelector('caption');if(!caption){caption=document.createElement('caption');stateTable.prepend(caption)}text(caption,'2025—2026年州别案件同期对照｜'+area+'｜两年均截至11月25日｜单位：件');stateTable.querySelectorAll('thead th').forEach((e,i)=>text(e,['州','2025年同期（件）','2026年同期（件）','净增减（件）'][i]))}
 const chosen=GEO?.districts.find(d=>d.code===filters.district),district=chosen?(UNIFIED.court_names[chosen.code]||chosen.name):'全部收录地区';
 const period=filters.year==='all'?'2025—2026年同期':filters.year+'年';
 cartesian('geoTrend',{grid:{left:65,right:35,top:50,bottom:60,containLabel:true},xAxis:{axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{...valuesAxis,max:v=>Math.ceil(Math.max(1,v.max)*1.2)},series:[{name:district,label:{...pointLabel,position:'top'}}]});
 note('geoQuarterBars',district+'：季度案件数量',period+'｜两年第四季度均统计至11月25日',publicSource);
 const heat=charts.heat?.getOption();if(heat){const max=heat.visualMap?.[0]?.max||1;charts.heat.setOption({grid:{left:155,right:35,top:20,bottom:100},xAxis:{axisLabel:{color:muted,fontSize:12,interval:0}},yAxis:{axisLabel:{color:muted,fontSize:12}},visualMap:{text:['多（件）','少（件）'],textStyle:{color:muted,fontSize:12},bottom:5},series:[{label:{show:true,fontSize:12,formatter:p=>(p.value[2]>max*.5?'{dark|':'{light|')+num(p.value[2])+'}',rich:{dark:{color:'#13283D',fontSize:12,fontWeight:600},light:{color:ink,fontSize:12,fontWeight:600}}}}]})}
 note('heat','各法院季度案件数量矩阵',period+'｜'+(filters.quarter==='all'?'全部季度':'第'+filters.quarter+'季度')+'｜第四季度截至11月25日｜'+(hideIllinois?'已隐藏伊利诺伊北区':'包含伊利诺伊北区'),publicSource+'；每格数字为该法院当季案件数');
 note('usMap','美国联邦地区法院案件分布',period+'｜两年均截至11月25日｜节点旁标注主要法院件数',publicSource+'；节点大小表示案件数量');
 const rank=get('districtRanking');if(rank){rank.querySelectorAll('.rank-count').forEach(e=>{const n=e.textContent.replace(/件$/,'');text(e,n+'件')});let label=get('figure-ranking-scope');if(!label){label=document.createElement('p');label.id='figure-ranking-scope';label.className='figure-scope';rank.before(label)}text(label,period+'｜截至11月25日｜'+(hideIllinois?'排名隐藏伊利诺伊北区':'排名包含伊利诺伊北区'))}
 const stamp=get('releaseStamp');if(stamp)stamp.querySelectorAll('a').forEach(a=>a.remove());
 document.querySelectorAll('a').forEach(a=>{if(/历史版本/.test(a.textContent)&&/\/versions\//.test(a.getAttribute('href')||''))a.remove()});
 if(!get('figure-label-style')){const style=document.createElement('style');style.id='figure-label-style';style.textContent='.figure-scope{font-size:12px;line-height:1.7;color:#D4E1EC;margin:10px 0 2px}.figure-source{font-size:11px;line-height:1.6;color:#BFD1E0;margin:6px 0 12px}.figure-scope+table caption,#publicStateTable caption{caption-side:top;text-align:left;color:#D4E1EC;font-size:12px;line-height:1.7;padding:12px 0}.release-stamp{display:flex;align-items:center;justify-content:flex-start;gap:18px;flex-wrap:wrap}.release-stamp strong,.release-stamp span{flex:none;white-space:nowrap}';document.head.append(style)}
}
