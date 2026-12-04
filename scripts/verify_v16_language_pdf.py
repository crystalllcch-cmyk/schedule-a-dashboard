from pathlib import Path
import json,re,subprocess,unicodedata
root=Path(__file__).resolve().parents[1]
pdf=root/'exports/ScheduleA_V1.6.pdf';expected=json.loads((root/'exports/pdf_expected_fields.json').read_text())
text=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True)
def norm(s):return re.sub(r'[\W_]+','',unicodedata.normalize('NFKC',s),flags=re.UNICODE).lower()
alltext=norm(text);cursor=0;issues=[];positions=[]
for c in expected:
 pos=alltext.find(norm(c['title']),cursor)
 if pos<0:issues.append({'id':c['id'],'missing':'title'});continue
 positions.append((c,pos));cursor=pos+len(norm(c['title']))
# Last occurrences in the evidence section avoid earlier citations of case titles.
positions=[];cursor=alltext.rfind(norm('个案证据库 · 31份档案'))
assert cursor>=0,'Missing printed evidence section'
for c in expected:
 pos=alltext.find(norm(c['title']),cursor)
 assert pos>=0,(c['id'],'title')
 positions.append((c,pos));cursor=pos+len(norm(c['title']))
for i,(c,pos)in enumerate(positions):
 end=positions[i+1][1]if i+1<len(positions)else len(alltext);block=alltext[pos:end]
 for field in ['title','caseNo','court','date','outcomeLabel']:
  if norm(c[field])not in block:issues.append({'id':c['id'],'missing':field,'value':c[field]})
report={'cases_checked':len(expected),'fields_per_case':['title','caseNo','court','date','outcomeLabel'],'issues':issues,'complete':not issues}
(root/'docs/v1.6-text/pdf_field_verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
(root/'exports/pdf_text.txt').write_text(text)
print(json.dumps(report,ensure_ascii=False))
assert len(expected)==31 and not issues
