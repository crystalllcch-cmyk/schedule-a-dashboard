import gzip,json,re,collections,difflib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'research/classification_20261210'
def norm(s):return re.sub(r'[^a-z0-9\u4e00-\u9fff]','',s.lower())
def rights(s):return [k for k,pat in [('商标',r'商标|trademark'),('版权',r'版权|copyright'),('专利',r'专利|patent|\bUS\s*D?\s*\d[\d,]{3,}')]if re.search(pat,s,re.I)]
def ck(s):return re.sub('-cv-0*','-cv-',s)
def label(a):return '＋'.join(a)+'相关'if a else '未识别'
j=json.load(gzip.open(OUT/'baseline.json.gz','rt'));base=[dict(r)for r in j['data']['rows']if r['date'][:4]in('2025','2026')and r['date'][5:]<='11-25'];idx=collections.defaultdict(list)
for r in base:idx[(ck(r['case']),r['state'])].append(r)
sources=json.load(gzip.open(OUT/'mooting_pages.json.gz','rt'));candidates=collections.defaultdict(list);unmatched=[]
for p in sources:
 for s in p['rows']:
  a=idx[(s['case'],s['state'])]
  if len(a)==1:candidates[a[0]['court']+'|'+a[0]['case']].append(s)
  else:unmatched.append(s)
result=[];conflicts=[]
for b in base:
 key=b['court']+'|'+b['case'];explicit=rights(b['brand']);prior=j['data']['rights'].get(key,'');old=rights(prior);a=candidates[key];dedup={s['url']:s for s in a};a=list(dedup.values());usable=[]
 for s in a:
  same_date=b['date']==s['date'];bn=norm(re.sub(r'州[：:].*','',s['brand']));terms=[norm(b.get('plaintiff','')),norm(b.get('brand',''))];similar=any(t and bn and (bn in t or t in bn or difflib.SequenceMatcher(None,t,bn).ratio()>=.72)for t in terms)
  s=dict(s,identity_status='日期及州案号一致'if same_date else '日期冲突',caption_similar=similar)
  if not same_date:conflicts.append(dict(key=key,issue='日期冲突',baseline=b,source=s))
  if same_date and rights(s['right']):usable.append(s)
 found={tuple(rights(s['right']))for s in usable};selected=[];method='未识别';evidence=[]
 if len(found)==1:
  proposed=list(next(iter(found)))
  if explicit and not set(explicit).issubset(proposed):
   conflicts.append(dict(key=key,issue='类型冲突',baseline=b,baseline_rights=explicit,source=usable));method='类型冲突待核'
  elif old and not set(old).issubset(proposed):
   conflicts.append(dict(key=key,issue='原映射与逐案标签冲突',baseline=b,baseline_rights=old,source=usable));method='类型冲突待核'
  else:selected=proposed;method='墨婷逐案类型（法院州、案号、日期匹配）';evidence=usable
 elif len(found)>1:method='来源标签冲突待核';conflicts.append(dict(key=key,issue=method,source=usable))
 elif explicit:selected=explicit;method='主表案件名称明确标识'
 elif old:selected=old;method='原映射保留，未完成独立复核'
 r=dict(b,rights=selected,right=label(selected),classification_basis=method,classification_sources=evidence,original_right=prior or '未识别');result.append(r)
# Case-specific cross-source adjudication; never propagate this label to other brand cases.
for r in result:
 if r['court']=='ilnd' and r['case']=='2026-cv-04762':
  r.update(rights=['商标','版权'],right='商标＋版权相关',classification_basis='TROHUB同案法院、完整案号、原告及日期核验混合主张')
  r['classification_sources'].append(dict(url='https://www.trohub.com/cases/da4dc705568041e5b02d90b75e1ad44e-1-26-cv-04762-dreamworks-llc-et-al-v-the-partnerships-and-unincorporated-associations-identified-on-schedule-a',right='商标侵权、版权侵权',court='ilnd',case='1:2026-cv-04762',date='2026-04-27',decision='较完整逐案标签补足版权，保留墨婷单标签原文'))
summary={}
for y in('2025','2026'):
 a=[r for r in result if r['date'].startswith(y)];summary[y]=dict(total=len(a),categories=dict(collections.Counter(r['right']for r in a)),methods=dict(collections.Counter(r['classification_basis']for r in a)),tag_counts={t:sum(t in r['rights']for r in a)for t in ['商标','版权','专利']})
for name,obj in [('reconciled_rows.json',result),('conflicts.json',conflicts),('unmatched.json',unmatched),('classification_summary.json',summary)]: (OUT/(name+'.gz')).write_bytes(gzip.compress(json.dumps(obj,ensure_ascii=False,indent=2).encode(),mtime=0))
print(json.dumps(summary,ensure_ascii=False,indent=2));print('conflicts',len(conflicts),'pages',len(sources))
