import gzip,urllib.request,json,re,concurrent.futures,time
from lxml import html
from pathlib import Path
from urllib.parse import urljoin
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'research/classification_20261210';CACHE=Path('/tmp/schedule-a-audit/mooting');CACHE.mkdir(exist_ok=True,parents=True)
def get(n):
 url=f'https://www.mooting.cn/tro/list_69_{n}/';f=CACHE/f'{n}.html'
 try:
  if f.exists():b=f.read_bytes()
  else:
   b=urllib.request.urlopen(url,timeout=35).read();f.write_bytes(b)
  d=html.fromstring(b);rows=[]
  for tr in d.xpath('//table//tr[td]'):
   c=tr.xpath('./td');v=[' '.join(x.text_content().split())for x in c]
   if len(v)<6:continue
   m=re.search(r'(\d{2,4})-cv-0*(\d+)',v[1]);s=re.search(r'州[：:]\s*([A-Z]{2})',v[3]);a=c[1].xpath('.//a/@href')or c[-1].xpath('.//a/@href')
   if m:rows.append(dict(date=v[0],case='20'+m[1][-2:]+'-cv-'+str(int(m[2])),state=s[1]if s else '',firm=v[2],brand=v[3],right=v[4],url=urljoin(url,a[0])if a else url,page=n))
  return dict(page=n,rows=rows)
 except Exception as e:return dict(page=n,error=str(e),rows=[])
if __name__=='__main__':
 results=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=4)as ex:
  for r in ex.map(get,range(1,113)):
   results.append(r)
   if len(results)%8==0:
    (OUT/'mooting_pages.json.gz').write_bytes(gzip.compress(json.dumps(results,ensure_ascii=False).encode(),mtime=0));print(len(results),sum(len(x['rows'])for x in results),flush=True)
 (OUT/'mooting_pages.json.gz').write_bytes(gzip.compress(json.dumps(results,ensure_ascii=False).encode(),mtime=0))
 print('DONE',len(results),sum(len(x['rows'])for x in results),flush=True)
