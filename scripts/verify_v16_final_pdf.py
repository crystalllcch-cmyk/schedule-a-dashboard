from pathlib import Path
import json,re,subprocess,unicodedata
root=Path(__file__).resolve().parents[1]
pdf=root/'versions/v1.6-text/ScheduleA_V1.6.pdf'
expected=json.loads((root/'advanced/qa-final-results/pdf_expected.json').read_text())
text=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True)
def norm(s):return re.sub(r'[\W_]+','',unicodedata.normalize('NFKC',s),flags=re.UNICODE).lower()
s=norm(text);cursor=s.rfind(norm('个案证据库'));assert cursor>=0
positions=[]
for c in expected:
 pos=s.find(norm(c['title']),cursor);assert pos>=0,(c['id'],'title');positions.append((c,pos));cursor=pos+len(norm(c['title']))
issues=[]
for i,(c,pos)in enumerate(positions):
 end=positions[i+1][1]if i+1<len(positions)else len(s);block=s[pos:end]
 for f in ['title','caseNo','court','date','outcomeLabel']:
  if norm(c[f])not in block:issues.append({'case':c['id'],'field':f,'value':c[f]})
banned=re.findall(r'退潮|A档|B档|本轮|现有清单|UNIFIED|sourceClass|原字段|值得追踪|司法信号|案件星系|主题星系|雷区|暴涨|抬升台阶|高位平台期|被动妥协|仍需重视|值得关注|环比|FJC|发生了什么|谁在发起、在哪里|法院怎么审|我们怎么做|不过|更准确的变化是',text)
result={'cases_checked':len(expected),'fields_per_case':['title','caseNo','court','date','outcomeLabel'],'issues':issues,'banned_terms':banned,'pages':text.count('\f'),'complete':not issues and not banned}
(root/'docs/v1.6-final/pdf_verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False));assert len(expected)==31 and not issues and not banned
