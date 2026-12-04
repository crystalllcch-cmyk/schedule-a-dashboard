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
# Publish a reader-facing, grouped acceptance record only after every check passes.
qa=json.loads((root/'advanced/qa-language-results/results.json').read_text())
assert not qa['errors'] and all(c['passed'] for c in qa['checks'])
counts=json.loads((root/'advanced/qa-language-results/service-filter.json').read_text())
(root/'docs/v1.6-text/ui_verification.json').write_text(json.dumps(qa,ensure_ascii=False,indent=2))
rows=[
 ('文案检索','六视图、七个法院专题、31份案件抽屉及打印稿的指定禁词均为零'),
 ('版本标识','统一为“V1.6 文案修订版”；修订日期为2026年12月4日'),
 ('数据核对','全部图表配置、原始数据、31份档案与来源链接、日期与证据等级元数据均与原版一致'),
 ('结构核对','页面元素的标签、id、class及筛选值与原版一致；原版文件保持不变'),
 ('视图与深链','六个视图均可切换；六组深链均经刷新还原检查'),
 ('境外送达筛选',f'修改前：{counts[0]}；修改后：{counts[1]}'),
 ('案件抽屉','31份档案均检查打开、关闭、日期来源文字及来源链接'),
 ('折叠与打印','折叠区展开／收起正常；打印按钮触发打印；打印稿包含31份档案'),
 ('PDF按钮','打印报告与下载PDF标签明确区分；下载指向对应修订版PDF'),
 ('PDF完整性','31份档案的案名、案号、法院、日期及裁判结果均逐项通过文本核验'),
 ('长句检查','已检查正文与打印稿的句长，并在原有分句边界拆句'),
]
md='# V1.6 文案修订验收结果\n\n所有修改已落地。旧版V1.6及其PDF保留。\n\n| 项目 | 实测结果 |\n|---|---|\n'+''.join(f'| {a} | {b} |\n'for a,b in rows)+f'\n自动检查共{len(qa["checks"])}项，全部通过。逐项记录见 ui_verification.json；PDF字段记录见 pdf_field_verification.json。\n'
(root/'docs/v1.6-text/验收结果.md').write_text(md)
