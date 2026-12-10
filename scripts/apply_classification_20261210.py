import gzip,json,re,collections
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'research/classification_20261210'
summary=json.load(gzip.open(OUT/'classification_summary.json.gz','rt'));rows=json.load(gzip.open(OUT/'reconciled_rows.json.gz','rt'))
keys=['商标相关','版权相关','专利相关','商标＋版权相关','商标＋专利相关','版权＋专利相关','商标＋版权＋专利相关','未识别']
keys=[k for k in keys if any(summary[y]['categories'].get(k,0)for y in summary)]
audit=dict(summary=summary,categories=keys,rights={r['court']+'|'+r['case']:r['right']for r in rows})
payload='const CLASSIFICATION_AUDIT='+json.dumps(audit,ensure_ascii=False,separators=(',',':'))+';\n'+(ROOT/'scripts/classification_dashboard_20261210.js').read_text()
p=ROOT/'advanced/index.html';s=p.read_text();s=re.sub(r'\n/\* CLASSIFICATION_AUDIT_START \*/.*?/\* CLASSIFICATION_AUDIT_END \*/','',s,flags=re.S)
s=s.replace('startOriginal();</script>','\n/* CLASSIFICATION_AUDIT_START */\n'+payload+'\n/* CLASSIFICATION_AUDIT_END */\nstartOriginal();</script>')
s=s.replace('观察版权、专利相关案件及各地区对增长的贡献。','观察商标、版权、专利及混合权利案件构成，结合地域增量识别增长来源。')
# Correct source descriptions embedded in the print builder, not just the visible chart.
s=s.replace('分类沿用现有逐案映射，不新增外部采集。','分类已按2026年12月10日补采清单修订，保留混合权利及来源冲突。')
s=s.replace('2026年版权相关628件（21.2%）、商标相关176件（5.9%）、专利相关94件（3.2%）、其他案件2,071件（69.8%），分母均为2,969。其他案件按权利类型未明确单独列示。','2026年类型已识别2,752件（92.7%），未识别217件（7.3%）；2025年类型已识别2,110件（92.8%），未识别163件（7.2%）。混合权利单列，分类明细见对照图。')
for path in [p,ROOT/'versions/v1.13/index.html']:path.write_text(s)
assert 'CLASSIFICATION_AUDIT_START'in s
print(len(rows),'rows',len(s.encode()),'bytes')
