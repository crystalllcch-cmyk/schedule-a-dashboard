import json,re
from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parents[2];s=(root/'versions/v1.12/index.html').read_text();m='const originalData=';d,_=json.JSONDecoder().raw_decode(s[s.index(m)+len(m):]);p=d['data/public_tro.json'];rows=[dict(zip(p['columns'],r))for r in p['rows']]
def pick(y,q=None):return [r for r in rows if r['date'].startswith(str(y))and r['date'][5:]<='11-25'and(q is None or(int(r['date'][5:7])-1)//3+1==q)]
a,b=pick(2025),pick(2026);out={}
for q in [None,1,2,3,4]:
 x,y=pick(2025,q),pick(2026,q);v={'totals':[len(x),len(y)],'net':len(y)-len(x)}
 for key in ['firm','state','plaintiff']:
  c,e=Counter(r[key]for r in x),Counter(r[key]for r in y);delta=sorted([(k,c[k],e[k],e[k]-c[k])for k in c.keys()|e.keys()],key=lambda z:-z[3]);v[key]={'positive':delta[:12],'negative':delta[-5:]}
 out[str(q)]=v
for st,f in [('PA','Keith'),('NY','Whitewood')]:
 rr=[r for r in b if r['state']==st and r['firm']==f];old=Counter(r['plaintiff']for r in a);same=[r for r in rr if old[r['plaintiff']]];out[st+'_'+f]={'recurrent_candidates':[],'new_labels_top':Counter(r['plaintiff']for r in rr if not old[r['plaintiff']]).most_common(5)}
 for name,n in Counter(r['plaintiff']for r in same).most_common(5):out[st+'_'+f]['recurrent_candidates'].append({'name':name,'2025':[r for r in a if r['plaintiff']==name][:2],'2026':[r for r in rr if r['plaintiff']==name][:2]})
(root/'research/analysis-ready-20261210/derived.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
for k in ['None','1','2','3','4']:
 v=out[k];print(k,v['totals'],'net',v['net'],'firms',v['firm']['positive'][:6],'states',v['state']['positive'][:4],'plaintiffs',v['plaintiff']['positive'][:4])
for k in ['PA_Keith','NY_Whitewood']:print(k,json.dumps(out[k],ensure_ascii=False))
