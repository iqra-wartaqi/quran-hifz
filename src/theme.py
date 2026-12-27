# الألوان بعد البناء (بقية بنود التدقيق، 2026-12-13)
# 1) ألوان أعمق للتباين: تُطبَّق هنا أيضاً لأن CSS صفحتي الحساب والبحث يُقتطع من homepage/homepage.html.
# 2) بديل light-dark(): الدالة لا تعمل في Safari أقدم من 17.5 ولا Chrome أقدم من 123، فتضيع الألوان هناك.
#    لكل قاعدة فيها light-dark(a,b) نكتب: القاعدة بالقيمة الفاتحة (يفهمها كل متصفح)، ثم
#    @supports not (light-dark) { الوضع الليلي بالقيمة الداكنة تحت :root[data-theme=dark] }،
#    ثم @supports (light-dark) { القاعدة الأصلية كما هي }، فلا يتغير شيء في المتصفحات الحديثة.
# 3) لون كتاب الشعار في الوضع الليلي.
import re

COLORS = {'#1f8f4e': '#177a41', '#1F8F4E': '#177a41', '#f2603f': '#c8452a', '#F2603F': '#c8452a',
          '#211e12': '#1a1d16', 'light-dark(#9a9a9a,': 'light-dark(#757575,', 'rgba(242,96,63,': 'rgba(200,69,42,'}
SUP = '(color:light-dark(#000,#fff))'
LD = re.compile(r'light-dark\(\s*([^,()]+?)\s*,\s*([^()]+?)\s*\)')
stats = {}

def split_sel(sel):
    out, d, cur = [], 0, ''
    for ch in sel:
        if ch in '([': d += 1
        elif ch in ')]': d -= 1
        if ch == ',' and d == 0: out.append(cur.strip()); cur = ''
        else: cur += ch
    out.append(cur.strip())
    return [x for x in out if x]

def dark_sel(sel, pre):
    r = []
    for s in split_sel(sel):
        if s.startswith(':root'): r.append(pre + s[5:])
        elif s.startswith('html'): r.append(pre + s[4:])
        else: r.append(pre + ' ' + s)
    return ','.join(r)

def decls(body):
    """يقسم التصريحات على ; خارج الأقواس"""
    out, d, cur = [], 0, ''
    for ch in body:
        if ch == '(': d += 1
        elif ch == ')': d -= 1
        if ch == ';' and d == 0: out.append(cur); cur = ''
        else: cur += ch
    if cur.strip(): out.append(cur)
    return out

def blocks(css):
    """[(prelude, body)] على المستوى الأعلى؛ النص خارج الكتل يُعاد prelude بلا body"""
    i, n, res, start = 0, len(css), [], 0
    while i < n:
        if css.startswith('/*', i):
            j = css.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        ch = css[i]
        if ch in '"\'':
            j = css.find(ch, i + 1); i = n if j < 0 else j + 1; continue
        if ch == '{':
            d, j = 1, i + 1
            while j < n and d:
                if css.startswith('/*', j):
                    k = css.find('*/', j + 2); j = n if k < 0 else k + 2; continue
                if css[j] == '{': d += 1
                elif css[j] == '}': d -= 1
                j += 1
            res.append((css[start:i], css[i + 1:j - 1])); start = i = j; continue
        if ch == ';' and css[start:i].lstrip().startswith('@'):
            res.append((css[start:i + 1], None)); start = i = i + 1; continue
        i += 1
    if start < n: res.append((css[start:], None))
    return res

def fallback(css, sys_dark):
    out = []
    for pre, body in blocks(css):
        if body is None: out.append(pre); continue
        p = re.sub(r'/\*[\s\S]*?\*/', '', pre).strip()
        if p.startswith('@media') or p.startswith('@supports') or p.startswith('@layer') or p.startswith('@container'):
            out.append(pre + '{' + fallback(body, sys_dark) + '}'); continue
        if p.startswith('@') or 'light-dark(' not in body:
            out.append(pre + '{' + body + '}'); continue
        ds = decls(body)
        ld = [x for x in ds if 'light-dark(' in x]
        light = ';'.join(LD.sub(lambda m: m.group(1), x) for x in ds)
        dark = ';'.join(LD.sub(lambda m: m.group(2), x) for x in ld)
        orig = ';'.join(ld)
        lead = pre[:len(pre) - len(pre.lstrip())] + ''.join(re.findall(r'/\*[\s\S]*?\*/', pre))
        r = lead + '\n' + p + '{' + light + '}'
        alt = dark_sel(p, ':root[data-theme=dark]') + '{' + dark + '}'
        if sys_dark:  # المصحف يتبع وضع الجهاز ما لم يختر صاحبه
            alt += '@media(prefers-color-scheme:dark){' + dark_sel(p, ':root:not([data-theme=light])') + '{' + dark + '}}'
        r += '@supports not ' + SUP + '{' + alt + '}'
        r += '@supports ' + SUP + '{' + p + '{' + orig + '}}'
        stats['rules'] = stats.get('rules', 0) + 1
        out.append(r)
    return ''.join(out)

def logo_css(sys_dark):
    d = '.qa-logo .bk{fill:#2e9a59}'
    c = ':root[data-theme=dark] ' + d
    if sys_dark: c += '@media(prefers-color-scheme:dark){:root:not([data-theme=light]) ' + d + '}'
    return c

def apply(path):
    s = open(path).read()
    for a, b in COLORS.items(): s = s.replace(a, b)
    sys_dark = 'color-scheme:light dark' in s
    out, last = [], 0
    for m in re.finditer(r'<style>([\s\S]*?)</style>|<script[\s\S]*?</script>', s):
        out.append(s[last:m.start()])
        if m.group(0).startswith('<style>'): out.append('<style>' + fallback(m.group(1), sys_dark) + '</style>')
        else: out.append(m.group(0))
        last = m.end()
    out.append(s[last:])
    s = ''.join(out)
    i = s.rindex('</body>')
    s = s[:i] + '<style>' + logo_css(sys_dark) + '</style>' + s[i:]
    left = len(re.findall(r'light-dark\(', s))
    stats[path.split('/')[-1]] = left
    open(path, 'w').write(s)
