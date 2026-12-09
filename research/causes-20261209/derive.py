import json,re
from pathlib import Path
from collections import Counter,defaultdict
root=Path(__file__).resolve().parents[2]
s=(root/'versions/v1.12/index.html').read_text();m='const originalData=';d,_=json.JSONDecoder().raw_decode(s[s.index(m)+len(m):]);p=d['data/public_tro.json'];rows=[dict(zip(p['columns'],r))for r in p['rows']]
def norm(x):return re.sub(r'[^a-z0-9\u4e00-\u9fff]','',x.lower())
a={y:[r for r in rows if r['date'].startswith(str(y)) and r['date'][5:]<='11-25']for y in (2025,2026)}
counts={y:Counter(norm(r['plaintiff'])for r in a[y])for y in a}; labels={norm(r['plaintiff']):r['plaintiff']for r in rows}
new=set(counts[2026])-set(counts[2025]);gone=set(counts[2025])-set(counts[2026]);both=set(counts[2025])&set(counts[2026])
res={'annual_full_available':dict(Counter(r['date'][:4]for r in rows)),'cohort':{'2025_names':len(counts[2025]),'2026_names':len(counts[2026]),'new_labels':len(new),'new_cases':sum(counts[2026][x]for x in new),'departed_labels':len(gone),'departed_cases':sum(counts[2025][x]for x in gone),'continuing_labels':len(both),'continuing_net':sum(counts[2026][x]-counts[2025][x]for x in both)},'new_top':[(labels[x],counts[2026][x])for x in sorted(new,key=lambda x:-counts[2026][x])[:15]],'continuing_top':[(labels[x],counts[2025][x],counts[2026][x])for x in sorted(both,key=lambda x:counts[2025][x]-counts[2026][x])[:15]],'firms':{},'regions':{}}
for f in ['GBC','Keith','Whitewood']:
 res['firms'][f]={str(y):{'total':len(rr:=[r for r in a[y]if r['firm']==f]),'states':dict(Counter(r['state']for r in rr)),'plaintiffs':len(set(norm(r['plaintiff'])for r in rr)),'top':Counter(r['plaintiff']for r in rr).most_common(7)}for y in a}
for st in ['PA','NY']:
 rr=[r for r in a[2026]if r['state']==st];res['regions'][st]={'top':Counter((r['plaintiff'],r['firm'])for r in rr).most_common(12),'examples':[{k:r[k]for k in ['date','plaintiff','firm','case','source_url']}for r in rr[:4]]}
(root/'research/causes-20261209/derived.json').write_text(json.dumps(res,ensure_ascii=False,indent=2));print(json.dumps(res,ensure_ascii=False))
selected=['Toyota Motor Sales, U.S.A., Inc.','FCA US LLC','Nissan North America, Inc.','Levi Strauss & Co.']
res['selected_existing_gbc']={label:{str(y):sum(r['plaintiff']==label and r['firm']=='GBC'for r in a[y])for y in a}for label in selected}
res['regional_timing']={}
for st,f in [('PA','Keith'),('NY','Whitewood'),('PA','Whitewood')]:
 rr=[r for r in a[2026]if r['state']==st and r['firm']==f];res['regional_timing'][st+'_'+f]={'first_date':min(r['date']for r in rr),'months':dict(sorted(Counter(r['date'][5:7]for r in rr).items())),'first_half':sum(r['date'][5:7]<='06'for r in rr)}
p25=Counter(norm(r['plaintiff'])for r in a[2025]if r['firm']=='Keith'and r['state']=='IL');p26=Counter(norm(r['plaintiff'])for r in a[2026]if r['firm']=='Keith'and r['state']=='PA');shared=set(p25)&set(p26)
res['keith_cross_region_name_overlap']={'labels':len(shared),'PA_2026_cases':sum(p26[x]for x in shared),'note':'Name matching is not proof of same defendants or transferred cases.'}
res['severance_check']={'original_case':'2026-cv-00497','new_case':'2026-cv-06139','original_found':any(r['court']=='ilnd'and r['case']=='2026-cv-00497'for r in rows),'new_found':any(r['court']=='ilnd'and r['case']=='2026-cv-06139'for r in rows)}
res['method']={'key':'court + case','comparison':'2025/2026 Jan 1-Nov 25','name_matching':'lowercase; remove punctuation and whitespace only; no entity resolution','excluded_from_conclusions':'new/departed normalized-name counts are diagnostic only; aliases, jointly named plaintiffs, abbreviations and blanks are unresolved','firm_labels':'source-attributed firm label; not a complete list of all co-counsel','annual':'2022-2025 entire available calendar year; 2026 through Nov25; public-list counts, not a national census'}
assert len(rows)==len({(r['court'],r['case'])for r in rows})
assert sum(res['annual_full_available'].values())==8248
assert sum(v['2026']-v['2025']for v in res['selected_existing_gbc'].values())==184
assert res['regional_timing']['PA_Keith']['first_half']==65
assert res['regional_timing']['NY_Whitewood']['first_half']==50
assert not res['severance_check']['new_found']
(root/'research/causes-20261209/derived.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
print('Verified: 8248 unique court/case rows; selected GBC +184; Keith PA H1 65; Whitewood NY H1 50; severed case not in count.')
