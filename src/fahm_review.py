"""مراجعة بطاقات «افهم» مع مختص في ملف Excel، ثم إدخال قراره إلى الموقع.

  python3 src/fahm_review.py export ملف.xlsx     يكتب كل بطاقات src/data-full.json، بلا أي اعتماد
  python3 src/fahm_review.py import ملف.xlsx     يُدخل السور التي اكتمل اعتمادها فقط، ثم شغّل make.py

لا تُعتمد سورة إلا إذا كان لكل عنصر فيها قرار، ولها مراجع ومصدر وتاريخ. ما نقص منه شيء يبقى مخفياً.
"""
import collections, datetime, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
DATA, REV = os.path.join(HERE, 'data-full.json'), os.path.join(HERE, 'reviews.json')
OK, FIX, DEL = 'معتمد', 'معتمد بعد التعديل', 'يُحذف'
KINDS = ['المعنى', 'التفسير', 'الفائدة التربوية', 'الحكم الشرعي', 'سؤال']
LV = {'k': 'الصغار', 't': 'اليافعون', 'a': 'الكبار'}
MUY = 'صيغ من التفسير الميسّر'
NONE = 'لا مصدر محدد: كُتب بمساعدة الذكاء الاصطناعي'
strip = lambda s: re.sub('[\u064b-\u0652\u0670]', '', s)
# كلمات تدل على أن في النص حكماً أو حديثاً، فيُنبَّه المراجع إليها. اقتراح للفرز لا حكم.
RULE = re.compile(r'(^|\s)(و|ف)?(يجب|واجب|يحرم|حرام|محرم|محرّم|يجوز|لا يجوز|فرض|سنة مؤكدة|مستحب|مكروه|باتفاق|ركعة|الإجماع)')
HAD = re.compile(r'رواه|ﷺ|في الحديث|متفق عليه')

def items(x):
    """(معرّف، عنصر، مستوى، آية، نص، نوع، مصدر)"""
    n, c = x['n'], x['c']
    yield f'{n}-theme', 'الفكرة العامة', 'الكل', '', c['theme'], 'التفسير', NONE
    yield f'{n}-kids', 'الفكرة للصغار', 'الصغار', '', c['kids'], 'التفسير', NONE
    verse = lambda a, i: x['v'][a - 1].split()[i]
    for j, (a, i, m) in enumerate(c['words']):
        yield f'{n}-w{j}', f'معنى كلمة: {verse(a, i)}', 'الكل', a, m, 'المعنى', NONE
    for j, l in enumerate(c['lessons']): yield f'{n}-l{j}', 'هداية', 'الكل', '', l, None, NONE
    if c.get('teen_extra'): yield f'{n}-x', 'زيادة', 'اليافعون والكبار', '', c['teen_extra'], None, NONE
    for j, l in enumerate(c.get('adult') or []): yield f'{n}-a{j}', 'هداية', 'الكبار', '', l, None, NONE
    for k, pair in enumerate(c['simple']):
        f, t = x['t'][k][0], x['t'][k][1]
        for lv, name in ((0, 'الصغار'), (1, 'اليافعون')):
            yield f'{n}-s{k}-{lv}', 'معنى الآيات', name, f if f == t else f'{f}-{t}', pair[lv], 'التفسير', MUY
    for j, (q, opts, lv) in enumerate(c['quiz']):
        yield f'{n}-q{j}', 'سؤال (الجواب الصحيح أولاً)', LV[lv], '', ' | '.join([q] + opts), 'سؤال', NONE

def kind(txt, k): return k or ('الحكم الشرعي' if RULE.search(strip(txt)) else 'الفائدة التربوية')

def export(path):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter as L
    from openpyxl.worksheet.datavalidation import DataValidation
    D = [x for x in json.load(open(DATA, encoding='utf-8')) if x.get('c')]
    wb = Workbook(); H, G, Y = PatternFill('solid', fgColor='176B50'), PatternFill('solid', fgColor='F3ECD9'), PatternFill('solid', fgColor='FFF6C9')
    line = Side(style='thin', color='D9CDB4'); B = Border(line, line, line, line)
    f, fb = Font(name='Arial', size=11), Font(name='Arial', size=11, bold=True)
    wrap = Alignment(wrap_text=True, vertical='top', horizontal='right', readingOrder=2)
    def head(ws, row, cols, widths):
        for i, (c, w) in enumerate(zip(cols, widths), 1):
            e = ws.cell(row, i, c); e.font = Font(name='Arial', size=11, bold=True, color='FFFFFF'); e.fill = H; e.border = B
            e.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center', readingOrder=2); ws.column_dimensions[L(i)].width = w
        ws.row_dimensions[row].height = 34
    g = wb.active; g.title = 'اقرأ أولاً'; g.sheet_view.rightToLeft = True; g.column_dimensions['A'].width = 110
    for i, t in enumerate(['مراجعة بطاقات «افهم» في موقع اقرأ وارتقِ',
        'في هذا الملف كل نصوص بطاقات الفاتحة وجزء عمّ (38 سورة). لم يُعتمد منها شيء، ولا تظهر في الموقع قبل اعتمادها.',
        'كُتبت المسودات بمساعدة الذكاء الاصطناعي. معاني الآيات صيغت من التفسير الميسّر، وما سواها لا مصدر محدداً له. فلا تفترض صحة شيء منها.',
        'املأ الخلايا الصفراء فقط.',
        '1. في ورقة «البطاقات»: اختر لكل صف قراراً: معتمد، أو معتمد بعد التعديل (واكتب النص الجديد)، أو يُحذف.',
        '2. تأكد من النوع: المعنى (معنى كلمة)، أو التفسير، أو الفائدة التربوية (ما يُستفاد ولا يُنسب إلى الآية نصاً)، أو الحكم الشرعي. صُنّفت الأنواع آلياً، فغيّر ما يلزم.',
        '3. اكتب المصدر في عمود «المصدر المعتمد» لما يحتاج إلى مصدر خاص، كالأحاديث وأسباب النزول والأحكام.',
        '4. في ورقة «المتابعة»: اكتب اسم المراجع وصفته، والمصدر العام للسورة، وتاريخ الاعتماد.',
        'لا تُنشر سورة حتى يكتمل القرار في كل صفوفها، ويُكتب اسم المراجع والمصدر والتاريخ. يظهر الاسم والمصدر والتاريخ للقارئ في أعلى البطاقة.',
        'الصفوف التي فيها تنبيه «حديث» أو «حكم» تُراجع أولاً. التنبيه من كلمات في النص، فقد يفوته شيء.',
        'السور من الزلزلة إلى الناس: لها مسودة أحدث راجع صاحب الموقع أكثرها، ومعها المصادر: https://claude.ai/artifact/BBqcBFViEa3qY7S3AyjLCt . إن فُضّلت، فانقل نصها إلى عمود «النص المصحح».',
        'مثال لصف مكتمل: القرار «معتمد بعد التعديل»، والنص المصحح «الذي يقصده الناس في حاجاتهم»، والمصدر «السراج في بيان غريب القرآن، مع رقم الصفحة».'], 1):
        e = g.cell(i, 1, t); e.font = Font(name='Arial', size=15, bold=True, color='176B50') if i == 1 else fb if i == 4 else f; e.alignment = wrap
        if i == 4: e.fill = Y
    ws = wb.create_sheet('البطاقات'); ws.sheet_view.rightToLeft = True
    cols = ['المعرّف', 'رقم السورة', 'السورة', 'العنصر', 'المستوى', 'الآية', 'النص الحالي', 'النوع', 'مصدر النص الحالي', 'تنبيه', 'القرار', 'النص المصحح', 'المصدر المعتمد', 'ملاحظات']
    head(ws, 1, cols, [11, 8, 11, 20, 13, 8, 62, 15, 22, 10, 17, 48, 30, 26]); r = 2
    for x in sorted(D, key=lambda x: (x['n'] != 1, x['n'])):
        for id_, el, lv, a, t, k, src in items(x):
            s = strip(t); fl = ' و'.join(w for w, c in (('حديث', HAD.search(s)), ('حكم', RULE.search(s))) if c)
            for i, v in enumerate([id_, x['n'], x['name'], el, lv, a, t, kind(t, k), src, fl], 1):
                e = ws.cell(r, i, v); e.font = f; e.alignment = wrap; e.border = B
                if i == 8: e.fill = Y
            for i in range(11, 15): e = ws.cell(r, i); e.fill = Y; e.border = B; e.font = f; e.alignment = wrap
            r += 1
    ws.freeze_panes = 'D2'; ws.auto_filter.ref = f'A1:N{r - 1}'
    for col, opts in (('K', [OK, FIX, DEL]), ('H', KINDS)):
        dv = DataValidation(type='list', formula1='"' + ','.join(opts) + '"', allow_blank=True); dv.error = 'اختر من القائمة'; ws.add_data_validation(dv); dv.add(f'{col}2:{col}{r - 1}')
    m = wb.create_sheet('المتابعة', 1); m.sheet_view.rightToLeft = True
    head(m, 1, ['رقم السورة', 'السورة', 'العناصر', 'تم القرار', 'الباقي', 'نسبة الإنجاز', 'اسم المراجع وصفته', 'المصدر العام', 'تاريخ الاعتماد', 'جاهزة للنشر؟'], [10, 13, 10, 10, 10, 12, 34, 44, 16, 14])
    k = 2
    for x in sorted(D, key=lambda x: (x['n'] != 1, x['n'])):
        rng = lambda c: f"'البطاقات'!${c}$2:${c}${r - 1}"
        row = [x['n'], x['name'], f'=COUNTIF({rng("B")},A{k})', f'=COUNTIFS({rng("B")},A{k},{rng("K")},"?*")', f'=C{k}-D{k}', f'=D{k}/C{k}', None, None, None,
               f'=IF(AND(E{k}=0,G{k}<>"",H{k}<>"",I{k}<>""),"نعم","لا")']
        for i, v in enumerate(row, 1):
            e = m.cell(k, i, v); e.font = f; e.border = B; e.alignment = wrap
            if i in (7, 8, 9): e.fill = Y
        m.cell(k, 6).number_format = '0%'; m.cell(k, 9).number_format = 'yyyy-mm-dd'; k += 1
    for i, v in enumerate(['', 'المجموع', f'=SUM(C2:C{k - 1})', f'=SUM(D2:D{k - 1})', f'=SUM(E2:E{k - 1})', f'=D{k}/C{k}', '', '', '', f'=COUNTIF(J2:J{k - 1},"نعم")'], 1):
        e = m.cell(k, i, v); e.font = fb; e.fill = G; e.border = B; e.alignment = wrap
    m.cell(k, 6).number_format = '0%'; m.freeze_panes = 'C2'
    for s in wb: s.print_options.horizontalCentered = True; s.page_setup.orientation = 'landscape'; s.page_setup.fitToWidth = 1; s.page_setup.fitToHeight = 0; s.sheet_properties.pageSetUpPr.fitToPage = True
    wb.save(path); print(f'{len(D)} سورة، {r - 2} عنصراً:', path)

def load(path):
    """يعيد (البيانات الجديدة، الاعتمادات، تقرير لكل سورة) دون أن يكتب شيئاً."""
    from openpyxl import load_workbook
    wb = load_workbook(path); D = json.load(open(DATA, encoding='utf-8')); R = json.load(open(REV, encoding='utf-8')); rep = {}
    rows = {str(r[0]): r for r in wb['البطاقات'].iter_rows(min_row=2, values_only=True) if r[0]}
    who = {int(r[0]): r[6:9] for r in wb['المتابعة'].iter_rows(min_row=2, values_only=True) if r[0]}
    for x in D:
        if not x.get('c'): continue
        n, bad, new, rules, extra = x['n'], [], {}, [], []
        by, src, at = [str(v.date() if isinstance(v, datetime.datetime) else v).strip() if v else '' for v in who.get(n, (None,) * 3)]
        if not (by and src and re.fullmatch(r'\d{4}-\d\d-\d\d', at)): bad.append('ينقص اسم المراجع أو المصدر أو التاريخ')
        for id_, _, _, _, t, _, _ in items(x):
            r = rows.get(id_)
            if not r: bad.append(f'{id_}: الصف محذوف'); continue
            d, fixed = (r[10] or '').strip(), (r[11] or '').strip()
            if str(r[6]).strip() != t.strip(): bad.append(f'{id_}: تغيّر «النص الحالي». التعديل يُكتب في «النص المصحح»')
            if d not in (OK, FIX, DEL): bad.append(f'{id_}: بلا قرار'); continue
            if d == FIX and not fixed: bad.append(f'{id_}: معتمد بعد التعديل بلا نص'); continue
            new[id_] = None if d == DEL else fixed if d == FIX else t
            if r[7] == 'الحكم الشرعي' and d != DEL: rules.append(id_)
            if r[7] == 'الحكم الشرعي' and d != DEL and not (r[12] or '').strip(): bad.append(f'{id_}: حكم شرعي بلا مصدر')
            if d != DEL and (r[12] or '').strip(): extra.append([id_, r[12].strip()])
        if not bad:
            try: c = rebuild(x, new)
            except ValueError as e: bad.append(str(e))
        rep[n] = bad
        if bad: R.pop(str(n), None); continue
        x['c'] = c; R[str(n)] = {'by': by, 'src': src, 'at': at, **({'rules': rules} if rules else {}), **({'refs': dict(extra)} if extra else {})}
    return D, R, rep

def rebuild(x, new):
    n, c, o = x['n'], x['c'], {}
    for k in ('theme', 'kids'):
        if not new[f'{n}-{k}']: raise ValueError(f'{n}-{k}: لا يُحذف، اكتب بديلاً')
        o[k] = new[f'{n}-{k}']
    # المعرّفات مرتبطة بالترتيب، فيبقى المحذوف مكانه فارغاً ولا يُعرض
    o['words'] = [[a, i, new[f'{n}-w{j}'] or ''] for j, (a, i, _) in enumerate(c['words'])]
    o['lessons'] = [new[f'{n}-l{j}'] or '' for j in range(len(c['lessons']))]
    if c.get('teen_extra'): o['teen_extra'] = new[f'{n}-x'] or ''
    o['adult'] = [new[f'{n}-a{j}'] or '' for j in range(len(c.get('adult') or []))]
    o['simple'] = [[new[f'{n}-s{k}-{l}'] or '' for l in (0, 1)] for k in range(len(c['simple']))]
    o['quiz'] = []
    for j, (_, _, lv) in enumerate(c['quiz']):
        t = new[f'{n}-q{j}']
        if t is None: continue
        p = [s.strip() for s in t.split('|')]
        if len(p) != 4 or not all(p): raise ValueError(f'{n}-q{j}: يُكتب السؤال هكذا: السؤال | الصحيح | خطأ | خطأ')
        o['quiz'].append([p[0], p[1:], lv])
    return o

def main(a):
    if len(a) != 2 or a[0] not in ('export', 'import'): sys.exit(__doc__)
    if a[0] == 'export': return export(a[1])
    D, R, rep = load(a[1]); ok = [n for n, b in rep.items() if not b]
    for n, b in rep.items():
        if b and len(b) < 12: print(f'سورة {n}: لم تُعتمد. ' + '؛ '.join(b[:6]))
    print(f'اعتُمد {len(ok)} من {len(rep)} سورة:', ok or 'لا شيء')
    if ok:
        json.dump(D, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); json.dump(R, open(REV, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('شغّل الآن: cd src && python3 make.py')
if __name__ == '__main__': main(sys.argv[1:])
