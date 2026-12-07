const fs=require('fs'),cp=require('child_process'),assert=require('assert'),{chromium}=require('playwright');
const banned=/退潮|A档|B档|本轮|现有清单|UNIFIED|sourceClass|原字段|值得追踪|司法信号|案件星系|主题星系|雷区|暴涨|抬升台阶|高位平台期|被动妥协|仍需重视|值得关注|环比|FJC/;
const sourceBanned=['V1.6 A档修订版',"RELEASE_NAME='V1.1","RELEASE_DAY='2026年11月27日'",'发生了什么','谁在发起、在哪里','法院怎么审','我们怎么做','来自UNIFIED','不过','更准确的变化是','fonts.googleapis.com'];
(async()=>{
 const checks=[],errors=[],dir='advanced/qa-final-results';fs.mkdirSync(dir,{recursive:true});
 const ok=(name,value,detail)=>{checks.push({name,passed:!!value,...(detail===undefined?{}:{detail})});assert(value,name+(detail?' '+JSON.stringify(detail):''));};
 const b=await chromium.launch({...(process.env.V16_BROWSER?{executablePath:process.env.V16_BROWSER}:{}),args:['--no-sandbox']}),base=await b.newPage({viewport:{width:1440,height:1000}}),p=await b.newPage({viewport:{width:1440,height:1000}});
 p.on('pageerror',e=>errors.push(e.message));const requests=[];
 for(const page of [base,p])await page.route('https://**/*',r=>{if(page===p)requests.push(r.request().url());return r.abort()});
 const baseline=cp.execFileSync('git',['show','9d04148:versions/v1.6-text/index.html'],{maxBuffer:40e6});fs.writeFileSync('/tmp/v16-final-qa-baseline.html',baseline);
 const views=['overview','activity','brands','courts','actions','casefiles'];
 async function load(page,url){await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.V16Review?.ready);await page.waitForTimeout(200)}
 async function snapshot(page){for(const v of views){await page.locator('#nav [data-view="'+v+'"]').click();await page.waitForTimeout(220)}return page.evaluate(()=>({raw:JSON.stringify([originalData,UNIFIED,DEPTH,CASES]),meta:JSON.stringify(V16Review.metadata),options:JSON.stringify(Object.fromEntries(Object.entries(charts).map(([k,c])=>[k,c.getOption()]))),structure:[...document.querySelectorAll('body *')].filter(e=>!e.closest('script,style,noscript,canvas')).map(e=>[e.tagName,e.id,e.getAttribute('class')]),filters:[...document.querySelectorAll('select')].map(e=>[e.id,[...e.options].map(o=>o.value)]),sources:CASES.cases.map(c=>c.sources),history:[...document.querySelectorAll('#releaseStamp a')].map(e=>[e.textContent,e.getAttribute('href')])}))}
 try{
  await load(base,'file:///tmp/v16-final-qa-baseline.html');await load(p,'file://'+process.cwd()+'/versions/v1.6-text/index.html');const before=await snapshot(base),after=await snapshot(p);fs.writeFileSync('/tmp/v16-before.json',JSON.stringify(before));fs.writeFileSync('/tmp/v16-after.json',JSON.stringify(after));
  for(const[key,label]of Object.entries({raw:'全部原始数据与31份档案',meta:'日期及证据等级元数据',options:'全部图表option和数值',structure:'DOM标签id及class结构',filters:'全部筛选值',sources:'全部档案来源',history:'历史版本入口'}))ok(label+'保持一致',JSON.stringify(before[key])===JSON.stringify(after[key]));
  const html=fs.readFileSync('versions/v1.6-text/index.html','utf8');
  for(const term of sourceBanned)ok('源码零残留：'+term,!html.includes(term));
  for(const m of html.matchAll(/atob\("([A-Za-z0-9+/=]+)"\)/g)){const hydrated=Buffer.from(m[1],'base64').toString('utf8');for(const term of sourceBanned)ok('水合正文零残留：'+term,!hydrated.includes(term));}
  ok('未新增body整体覆盖',(html.match(/document\.body\.innerHTML\s*=/g)||[]).length===(baseline.toString().match(/document\.body\.innerHTML\s*=/g)||[]).length);
  ok('页面无字体或脚本外链',await p.locator('link[href^="http"],script[src]').count()===0);
  ok('无外部资源请求',requests.length===0,requests);
  const nav=await p.locator('#nav [data-view]').allTextContents();ok('六项导航统一',JSON.stringify(nav)===JSON.stringify(['结论与口径','诉讼活动','原告与地域分布','法院审查','被告应对','个案证据库']));
  for(const view of views){await p.locator('#nav [data-view="'+view+'"]').click();await p.waitForTimeout(200);ok('视图显示：'+view,await p.locator('#view-'+view).isVisible());ok('可见文本零禁词：'+view,!banned.test(await p.locator('.shell').textContent()));ok('hash：'+view,p.url().endsWith('#view='+view));await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.V16Review?.ready);ok('刷新深链还原：'+view,await p.locator('#view-'+view).isVisible());await p.screenshot({path:dir+'/'+view+'.png',fullPage:true})}
  await p.locator('#nav [data-view="overview"]').click();
  ok('三条结论标签为事实事实推断',await p.locator('#view-overview .risk-alerts strong').allTextContents().then(t=>t.length===3&&t[0].startsWith('【图表事实】')&&t[1].startsWith('【图表事实】')&&t[2].startsWith('【合理推断】')));
  ok('折叠默认收起',await p.locator('#v16-overview-details').getAttribute('open')===null);await p.locator('#v16-overview-details summary').click();ok('折叠展开',await p.locator('#history').isVisible());
  const numbered=await p.locator('#v16-overview-details h2,#view-casefiles h2,#view-casefiles h3').allTextContents();ok('听众标题无内部编号',numbered.every(t=>!/^0[1-3]\s*[\/／｜]/.test(t)),numbered);
  await p.locator('#v16-overview-details summary').click();
  const fonts=await p.evaluate(()=>({notes:[...document.querySelectorAll('.v16-note,.kpi small,.sub')].map(e=>+parseFloat(getComputedStyle(e).fontSize)),conclusions:[...document.querySelectorAll('.risk-alerts p,.v16-stage p:not(.v16-note),.narrative')].map(e=>+parseFloat(getComputedStyle(e).fontSize)),theme:getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()}));ok('注释KPI及口径字号至少12px',fonts.notes.every(n=>n>=12));ok('主要结论字号至少14px',fonts.conclusions.every(n=>n>=14));ok('深色主题保持',fonts.theme==='#183149');
  await p.locator('#nav [data-view="courts"]').click();for(const topic of await p.evaluate(()=>Object.keys(DEPTH))){await p.locator('[data-depth="'+topic+'"]').click();ok('专题无禁词：'+topic,!banned.test(await p.locator('#themeDetail').textContent()));}
  await p.locator('#nav [data-view="actions"]').click();ok('四阶段溯源保留',await p.locator('#v16-action-stages [data-source]').count()===4&&await p.locator('#v16-action-stages article').evaluateAll(es=>es.every(e=>e.querySelector('[data-v16-case]'))));
  await p.locator('#nav [data-view="casefiles"]').click();await p.locator('#caseTopic').selectOption('service');ok('境外送达10/31',await p.locator('#caseResultCount').textContent().then(t=>/10\s*\/\s*31/.test(t)));await p.locator('#caseTopic').selectOption('all');
  await p.locator('[data-case-mode="list"]').click();ok('列表31份',await p.locator('#caseGrid .case-card').count()===31);await p.locator('[data-case-mode="bubble"]').click();ok('气泡31份',await p.locator('.case-bubble-node').count()===31);
  const ids=await p.evaluate(()=>CASES.cases.map(c=>c.id));for(const id of ids){await p.evaluate(id=>openCase(id),id);await p.waitForTimeout(40);ok('抽屉打开：'+id,await p.locator('#drawer').getAttribute('class').then(t=>t.includes('open')));ok('抽屉文字：'+id,!banned.test(await p.locator('#drawer').textContent()));ok('抽屉来源日期：'+id,await p.locator('#drawer .case-source').count()>0&&await p.locator('#v16-date-meta').textContent().then(t=>t.includes('日期与证据来源')));await p.keyboard.press('Escape');ok('抽屉关闭：'+id,await p.locator('#drawer').getAttribute('class').then(t=>!t.includes('open')));}
  // Direct synchronous invocation is inspected in the same browser task, before mutation observers or timers run.
  const report=await p.evaluate(()=>{V16Review.buildPrintReport();const e=document.querySelector('#v16-print-report');return {head:e.querySelector('p').textContent,headings:[...e.querySelectorAll(':scope > h2,:scope > section > h2')].map(e=>e.textContent),text:e.textContent,count:V16Review.printCaseCount,title:document.title,stamp:document.querySelector('#releaseStamp strong').textContent,day:document.querySelector('#releaseStamp span').textContent,footer:document.querySelector('.footer>div').textContent}});
  ok('同步打印首部版本',report.head.includes('V1.6 文案修订版')&&!report.head.includes('A档'));
  ok('打印章节与六导航一致',nav.every((t,i)=>report.headings[i]===t),report.headings);
  ok('同步打印无禁词',!banned.test(report.text));ok('同步打印无元讨论',!report.text.includes('不过')&&!report.text.includes('更准确的变化是'));ok('同步printCaseCount=31',report.count===31);
  ok('当前标题版本日期页脚同源',report.title==='美国批量侵权诉讼趋势报告｜V1.6 文案修订版'&&report.stamp==='V1.6 文案修订版'&&report.day==='2026年12月4日'&&report.footer==='美国批量侵权诉讼趋势报告 · V1.6 文案修订版 · 2026年12月4日');
  await p.evaluate(()=>{window.__printCalled=false;window.print=()=>{window.__printCalled=true;window.dispatchEvent(new Event('beforeprint'))}});await p.locator('#v16-print-button').click();ok('打印按钮触发',await p.evaluate(()=>window.__printCalled));ok('下载PDF按钮正确',await p.locator('#v16-pdf-download').getAttribute('href').then(t=>t==='/schedule-a-dashboard/versions/v1.6-text/ScheduleA_V1.6.pdf'));
  ok('31份打印档案五项字段',await p.locator('#v16-print-cases [data-print-case]').evaluateAll(es=>es.length===31&&es.every(e=>e.querySelector('h3')&&e.querySelectorAll('[data-print-field]').length===4)));
  await p.emulateMedia({media:'print'});ok('打印模式全部档案可见',await p.locator('[data-print-case]').evaluateAll(es=>es.every(e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0)));await p.pdf({path:'versions/v1.6-text/ScheduleA_V1.6.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
  const expected=await p.evaluate(()=>CASES.cases.map(c=>({id:c.id,title:c.title,caseNo:c.caseNo,court:c.court,date:c.date,outcomeLabel:c.outcomeLabel})));fs.writeFileSync(dir+'/pdf_expected.json',JSON.stringify(expected,null,2));fs.writeFileSync(dir+'/print_audit.json',JSON.stringify(report,null,2));
  await p.emulateMedia({media:'screen'});await p.locator('#nav [data-view="overview"]').click();await p.screenshot({path:dir+'/final-overview.png',fullPage:true});
  ok('无浏览器运行错误',!errors.length,errors);
 }catch(e){errors.push(e.stack);await p.screenshot({path:dir+'/failure.png',fullPage:true}).catch(()=>{});}
 fs.writeFileSync('docs/v1.6-final/verification.json',JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({checks:checks.length,passed:checks.filter(c=>c.passed).length,errors},null,2));await b.close();if(errors.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1)});
