const fs=require('fs');
const scope='2026年1月1日至11月25日共2,969件，GBC与Keith合计1,579件，占53.2%。优先沉淀两家律所的取证习惯、送达安排及公司实际谈判记录，有助于提高重复案件的处理效率。两家合计同比净增139件，其余律所及未标注记录净增557件，增长来源比当前案件存量更为分散。';
const categoryNote='近七成案件在公开列表中未单独标注权利类型，本表仅反映已识别线索，不代表商标实际占比低于版权。占比分母为2026年同期2,969件。';
const overview=`<section id="v19-review-overview" class="card panel section"><h3>审查实务分层速览</h3><table><thead><tr><th>审查作用</th><th>关键要求与适用条件</th><th>实务抓手</th></tr></thead><tbody><tr><td>直接限制送达路径</td><td>第二、七巡回：海牙公约适用于中国被告时，电子邮件送达受到限制；地址是否确属未知及调查是否勤勉仍须分别审查。</td><td>核对登记地址与调查记录，判断公约适用及送达依据。代表：Smart Study、Kangol。</td></tr><tr><td>阻断缺乏法院地联系的主张</td><td>Liu v. Monthly：未完成结账页面不足以证明法院地销售。该事实应与完成订单后取消或未发货分开。</td><td>核对原告提交的是页面、已付款订单还是履行记录，逐店指出证据缺口。</td></tr><tr><td>显著提高原告资金门槛</td><td>Kendall法官常设命令原则上要求每名被告10,000美元保证金；适用于该法官案件。</td><td>按被告人数核对担保金额及例外依据。Advance Magazine涉及30名被告、300,000美元要求，另有合并及举证缺口。</td></tr><tr><td>补证后仍可推进</td><td>Dior概括地址调查被拒后，补交逐被告调查材料，仍获准送达与初步禁令。</td><td>判断问题能否补救，避免把一次申请被拒视为案件终结。</td></tr><tr><td>实体证据改变禁令结果</td><td>Duoleduo对三名出庭反对被告的初步禁令被拒，整体视觉比对是关键。</td><td>在期限内正式提交具体比对材料，把抗辩落实到本店铺与被诉产品。</td></tr></tbody></table><p class="v16-note">来源：下方境外送达、个人管辖权、资产与保证金及临时／初步禁令专题，代表裁判原文链接见对应档案。</p></section>`;
module.exports=function(s){
 s=s.replaceAll('V1.8 分析修订版','V1.9 口径与分析修订版').replaceAll('2026年12月7日','2026年12月8日').replaceAll('/versions/v1.8/ScheduleA_V1.8.pdf','/versions/v1.9/ScheduleA_V1.9.pdf');
 s=s.replace(/var firmScope="[^"\n]*";/,'var firmScope='+JSON.stringify(scope)+';');
 s=s.replace(/var smallN="[^"\n]*";/,'var smallN="";');
 s=s.replaceAll('现有四分类','已标注权利类型分布').replaceAll('2026年权利线索分布','已标注权利类型分布');
 s=s.replaceAll("const values=['2,969','+30.6%','628','79.0%'];","const values=['2,969','+30.6%','53.2%','79.0%'];");
 s=s.replaceAll("'已识别版权相关案件'","'前两大律所占比'").replaceAll("'占2026年同期收录的21.2%'","'GBC与Keith合计1,579件'");
 s=s.replaceAll('["2026年收录案件","案件数量同比","已识别版权相关案件","伊利诺伊北区占比"],[["2,969","+30.6%","628","79.0%"]]','["2026年收录案件","案件数量同比","前两大律所占比","伊利诺伊北区占比"],[["2,969","+30.6%","53.2%（1,579件）","79.0%"]]');
 s=s.replaceAll('+printAnalysis("history")','');
 s=s.replace(/if\(c\.caseNo\.indexOf\("2:25-cv-01850-CCW"\)>=0\)m.dateCheck="[^"\n]*";/,'');
 s=s.replaceAll('法院据此认定ECF法院据此认定ECF52动议程序不合规','法院据此认定ECF52动议程序不合规');
 s=s.replace(/var evidenceMap=\{[\s\S]*?\};/, 'var evidenceMap={"官方法院来源":1,"官方法院文件PDF":1,"官方记录＋裁判公开副本":1,"法院文件公开副本":2,"法院签署Opinion & Order公开PDF副本":2,"公开案卷文字裁定及全文公开副本":2,"第三方案卷文字":3,"第三方案卷文字转录（无签署PDF）":3,"公开案卷记录":4,"待决上诉相关记录":4};');
 // Source grades follow the document actually supporting the decision, not unrelated official links.
 s=s.replace('m.evidenceLevel=evidenceMap[m.evidenceOriginal]||null;',`m.evidenceLevel=evidenceMap[m.evidenceOriginal]||null;
 var officialIds=['smart-study','liu-monthly','kangol','nike-lanahan','edtx-liu','goodegg','steel-city','tang','kurtulus','shangyou-jiayi','louis-poulsen','wood-3d-cir','jacki-easlick','dolls-kill','abc-corp-i-appeal-2025','dyson-profits','huajie-default-damages','forcel-rule20','glitch-rule20'];
 m.evidenceLevel=officialIds.includes(c.id)?1:c.id==='plout-rule20'||c.id==='intercontinental'?3:c.id==='dior-kocoras'?4:2;
 m.evidenceOriginal=['','官方法院原文／GovInfo','法院文件第三方公开副本','第三方案卷文字转录','公开案卷索引／记录'][m.evidenceLevel];`);
 s=s.replace('m.sourceClass=["official","court-copy","third-party","unknown"].indexOf(c.sourceClass)>=0?c.sourceClass:(c.sourceClass==="docket-index"?"third-party":"unknown");','m.sourceClass=m.evidenceLevel===1?"official":m.evidenceLevel===2?"court-copy":"third-party";');
 const refine=`function v19Refine(){
 var activity=el('view-activity');if(activity&&!el('v19-quarter-analysis')){var block=document.createElement('div');block.id='v19-quarter-analysis';block.className='card panel section';block.innerHTML='<h3>'+esc(SPECIFIED_COPY.quarters.lead)+'</h3>'+SPECIFIED_COPY.quarters.points.map(function(t){return '<p>'+esc(t)+'</p>'}).join('');activity.querySelector('.section-title').after(block)}
 var scope=el('v16-firm-scope');if(scope)scope.textContent=${JSON.stringify(scope)};
 var rights=el('v16-rights-denom');if(rights)rights.textContent=${JSON.stringify(categoryNote)};
 document.querySelectorAll('#view-overview .narrative,#view-overview .print-analysis').forEach(function(n){if(n.textContent.includes('批量诉讼持续扩张'))n.remove()});
 var cards=document.querySelectorAll('#view-overview .kpi');if(cards[2]){cards[2].querySelector('label').textContent='前两大律所占比';cards[2].querySelector('strong').textContent='53.2%';cards[2].querySelector('small').textContent='GBC与Keith合计1,579件'}
 if(!el('v19-review-overview'))el('view-courts').querySelector('.section-title').insertAdjacentHTML('afterend',${JSON.stringify(overview)});
 ['v16-unavailable','v16-geo-small-n','v16-heat-small-n'].forEach(function(id){var n=el(id);if(n)n.textContent=''});
 var footer=el('v16-footer-extra');if(footer)footer.innerHTML='<b>指标与来源等级</b><br>临时禁令／初步禁令获准率暂不计算；和解金额及平均和解额不展示；实时覆盖率无法计算。<br>一级：官方法院原文／GovInfo；二级：法院文件第三方公开副本；三级：第三方案卷文字转录；四级：公开案卷索引／记录。等级表示来源可核验程度。';
 var stamp=el('releaseStamp');if(stamp&&!stamp.querySelector('a[href*="/v1.8/"]')){var a=document.createElement('a');a.href='/schedule-a-dashboard/versions/v1.8/';a.textContent='V1.8 历史版本';stamp.append(a)}
}
`;
 s=s.replace('function buildPrintReport(){',refine+'function buildPrintReport(){v19Refine();');
 s=s.replace('api.ready=true;','v19Refine();api.ready=true;');
 s=s.replaceAll('分母2,969；其他案件按权利类型未明确单独列示。',categoryNote);
 s=s.replace('body+="<section class=\'print-section\'><h2>法院审查','body+="<section class=\'print-section\'><h2>法院审查');
 // Include the same practical overview in printed and PDF report.
 s=s.replace('sec.innerHTML=body;document.body.append(sec);','sec.innerHTML=body;var courtHeading=Array.from(sec.querySelectorAll("h2")).find(function(n){return n.textContent.includes("法院审查")});if(courtHeading)courtHeading.insertAdjacentHTML("afterend",'+JSON.stringify(overview.replace('id="v19-review-overview"','class="v19-print-overview"'))+');document.body.append(sec);');
 s=s.replace('</head>','<style id="v19-table-layout">#v19-review-overview table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.8}#v19-review-overview th,#v19-review-overview td{padding:12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}#v19-review-overview td:first-child{width:18%}.v16-print-report table th:first-child,.v16-print-report table td:first-child{white-space:nowrap}.v19-print-overview{break-inside:auto!important}.v19-print-overview tr{break-inside:avoid}#v16-rights-denom{line-height:1.8}</style></head>');
 return s;
};
