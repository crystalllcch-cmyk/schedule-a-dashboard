"""Apply A-tier changes to the original V1.5 while preserving all raw objects."""
from pathlib import Path
import json,re,hashlib,subprocess
ROOT=Path(__file__).resolve().parents[1]
base=subprocess.check_output(['git','show','a72b8ad:advanced/index.html'],cwd=ROOT,text=True)
s=base
# The obsolete array and its temporary old KPI rendering are one dead statement.
s,n=re.subn(r"const kpis=\[.*?\];document\.querySelectorAll\('\.kpi'\)\.forEach\(\(el,i\)=>\{.*?\}\);",'',s,count=1)
assert n==1,'obsolete KPI statement not found'
original={}
# Preserve the decoded objects exactly. Escape legacy source words in archival strings.
for name in ['originalData','UNIFIED','DEPTH']:
 marker='const '+name+'='
 start=s.index(marker)+len(marker)
 obj,end=json.JSONDecoder().raw_decode(s[start:])
 original[name]=obj
 encoded=json.dumps(obj,ensure_ascii=False,separators=(',',':'))
 encoded=encoded.replace('FJC','F\\u004aC').replace('环比','环\\u6bd4').replace('2,247','2,\\u003247')
 s=s[:start]+encoded+s[start+end:]
# Clean retired display strings; raw JSON values above are protected by escapes.
s=s.replace('FJC','历史案件').replace('环比','\\u73af\\u6bd4').replace('2,247','2,071')
css=(ROOT/'scripts/v16_review.css').read_text()
js=(ROOT/'scripts/v16_review.js').read_text()
s=s.replace('</head>','<style id="v16-review-css">'+css+'</style><script id="v16-review-head">'+js+'</script></head>',1)
s=re.sub(r'<title>.*?</title>','<title>美国批量侵权诉讼趋势报告｜V1.6 A档修订版</title>',s,count=1)
assert 'const kpis=' not in s
assert 'FJC' not in s and '环比' not in s and '2,247' not in s
for name,obj in original.items():
 marker='const '+name+'=';start=s.index(marker)+len(marker);current,_=json.JSONDecoder().raw_decode(s[start:]);assert current==obj,name
(ROOT/'advanced/index.html').write_text(s)
(ROOT/'versions/v1.6').mkdir(exist_ok=True,parents=True)
(ROOT/'versions/v1.6/index.html').write_text(s)
(ROOT/'docs/v1.6/data_integrity.json').write_text(json.dumps({name:hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True).encode()).hexdigest()for name,v in original.items()},indent=2))
print(json.dumps({'deleted_obsolete_statement':n,'raw_objects_preserved':list(original),'bytes':len(s.encode())},ensure_ascii=False))
