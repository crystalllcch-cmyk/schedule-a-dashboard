"""Reproduce editorial observations from unchanged public-row data, not new collection."""
from pathlib import Path
from collections import Counter
import json
root=Path(__file__).resolve().parents[1]
s=(root/'versions/v1.6-text/index.html').read_text();m='const originalData=';data,_=json.JSONDecoder().raw_decode(s[s.index(m)+len(m):]);p=data['data/public_tro.json'];rows=[dict(zip(p['columns'],r))for r in p['rows']]
assert len(rows)==len({(r['court'],r['case'])for r in rows}), 'Unexpected duplicate case keys'
def select(year,state,quarter=None):
 return [r for r in rows if r['date'].startswith(str(year))and r['date'][5:]<='11-25'and r['state']==state and(quarter is None or (int(r['date'][5:7])-1)//3+1==quarter)]
result={'source':'embedded data/public_tro.json;公开收录明细','cutoff':'各年1月1日至11月25日','courts':{},'ny_2026_quarters':{},'calculations':{}}
for state in ['PA','NY']:
 result['courts'][state]={}
 for year in [2025,2026]:
  rr=select(year,state);result['courts'][state][str(year)]={'total':len(rr),'firms':dict(Counter(r['firm']for r in rr))}
for q in range(1,5):
 rr=select(2026,'NY',q);result['ny_2026_quarters'][str(q)]={'total':len(rr),'firms':dict(Counter(r['firm']for r in rr))}
result['calculations']={'pa_keith_2025':result['courts']['PA']['2025']['firms']['Keith'],'pa_keith_2026':result['courts']['PA']['2026']['firms']['Keith'],'ny_whitewood_2026':result['courts']['NY']['2026']['firms']['Whitewood'],'ny_boies_2026':result['courts']['NY']['2026']['firms']['BOIES'],'ny_q2_total':result['ny_2026_quarters']['2']['total'],'ny_q2_whitewood':result['ny_2026_quarters']['2']['firms']['Whitewood']}
assert result['calculations']=={'pa_keith_2025':3,'pa_keith_2026':142,'ny_whitewood_2026':63,'ny_boies_2026':23,'ny_q2_total':63,'ny_q2_whitewood':39}
(root/'docs/v1.7/derived_findings.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result['calculations']))
