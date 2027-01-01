"""python3 tests/fahm_review_test.py : تصدير البطاقات ثم إدخال قرارات تجريبية، دون لمس ملفات الموقع."""
import json, os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))
import fahm_review as F
from openpyxl import load_workbook
before = open(F.DATA, encoding='utf-8').read(), open(F.REV, encoding='utf-8').read()
p = os.path.join(tempfile.mkdtemp(), 'r.xlsx'); F.export(p)
D, R, rep = F.load(p); assert all(rep.values()) and not R, 'ملف فارغ لا يعتمد شيئاً'
def fill(change=None, who=True):
    wb = load_workbook(p); ws = wb['البطاقات']
    for r in ws.iter_rows(min_row=2):
        if r[1].value != 112: continue
        r[10].value = F.OK
        if r[7].value == 'الحكم الشرعي': r[12].value = 'مصدر تجربة'
        if change: change(r)
    if who:
        for r in wb['المتابعة'].iter_rows(min_row=2):
            if r[0].value == 112: r[6].value, r[7].value, r[8].value = 'مراجع تجربة', 'مصدر تجربة', '2026-12-28'
    q = p + '2.xlsx'; wb.save(q); return F.load(q)
D, R, rep = fill(); assert not rep[112] and list(R) == ['112'] and R['112']['by'] == 'مراجع تجربة'; assert all(rep[n] for n in rep if n != 112)
assert next(x for x in D if x['n'] == 112)['c']['theme'] == next(x for x in json.loads(before[0]) if x['n'] == 112)['c']['theme']
_, R, rep = fill(who=False); assert rep[112] and not R, 'بلا مراجع لا يُعتمد'
def one(r):
    if r[0].value == '112-l1': r[10].value = None
_, R, rep = fill(one); assert rep[112] and not R, 'عنصر واحد بلا قرار يمنع السورة'
def fix(r):
    if r[0].value == '112-w0': r[10].value, r[11].value = F.FIX, 'معنى مصحح للتجربة'
    if r[0].value == '112-l0': r[10].value = F.DEL
D, R, rep = fill(fix); c = next(x for x in D if x['n'] == 112)['c']; assert not rep[112] and c['words'][0][2] == 'معنى مصحح للتجربة' and c['lessons'][0] == ''
def rule(r):
    if r[0].value == '112-l0': r[7].value, r[12].value = 'الحكم الشرعي', None
_, R, rep = fill(rule); assert rep[112] and not R, 'حكم شرعي بلا مصدر لا يُعتمد'
assert before == (open(F.DATA, encoding='utf-8').read(), open(F.REV, encoding='utf-8').read())
print('مراجعة «افهم»: كل الفحوص نجحت')
