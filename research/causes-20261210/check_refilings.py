import json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
s=(root/'versions/v1.12/index.html').read_text();m='const originalData=';d,_=json.JSONDecoder().raw_decode(s[s.index(m)+len(m):]);p=d['data/public_tro.json'];rows=[dict(zip(p['columns'],r))for r in p['rows']];idx={(r['court'],r['case']):r for r in rows}
groups={'Advance Magazine':[11858,14118,14226,14335],'ALO':[10119,14027,14383,14427,14524],'FCA':[10743,14050,14143,14281,14343,14428,14572],'General Motors':[11679,13981,14038,14132],'Nissan - first chain':[8275,14043,14114,14250,14355,14417,14518,14681,14816]}
result={'cutoff':'2026-11-25','source_order':'https://docs.justia.com/cases/federal/district-courts/illinois/ilndce/1:2026cv10119/506460/30','groups':{},'method':'Five chains traced in the Dec4 opinion. Match original baseline by court+case. Count captured chain records beyond one per chain; not an estimate of national excess filings; no adjustment of published case totals.'}
for name,nums in groups.items():
 hits=[];missing=[]
 for n in nums:
  k=('ilnd',f'2026-cv-{n:05d}');r=idx.get(k)
  if r and r['date']<='2026-11-25':hits.append(r)
  else:missing.append({'case':k[1],'reason':'outside cutoff'if n==14816 else 'not in baseline'})
 result['groups'][name]={'matched':len(hits),'beyond_one':max(0,len(hits)-1),'rows':hits,'missing':missing}
result['matched_total']=sum(v['matched']for v in result['groups'].values());result['beyond_one_total']=sum(v['beyond_one']for v in result['groups'].values());assert all(r['firm']=='GBC'for g in result['groups'].values()for r in g['rows'])
(root/'research/causes-20261210/refiling_matches.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:{'matched':v['matched'],'beyond_one':v['beyond_one'],'missing':v['missing']}for k,v in result['groups'].items()},ensure_ascii=False));print(result['matched_total'],result['beyond_one_total'])
