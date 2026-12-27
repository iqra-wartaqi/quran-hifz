"""المرحلة 5: نظام الخطوط. ثلاثة خطوط (Baloo للعناوين، IBM Plex لكل نص، Amiri Quran لكل آية)،
وعشرة أحجام ثابتة متغيراتٍ في :root، تُكبَّر كلها معاً بأزرار أ− أ+ (rem في الرئيسية، zoom في المصحف).
تُقرَّب أحجام الخط المكتوبة في CSS القوالب إلى أقرب درجة من المقياس."""
import re

TOK = [  # (الحد الأعلى بالـrem، المتغير)
    (0.845, 'var(--fs-cap)'),
    (0.94, 'var(--fs-sm)'),
    (1.04, 'var(--fs-body)'),
    (1.3, 'var(--fs-h3)'),
    (1.6, 'var(--fs-h2)'),
    (2.4, 'var(--fs-h1)'),
]
def tok(rem):
    for top, v in TOK:
        if rem < top:
            return v
    return None  # أكبر من 2.4rem: أرقام وأيقونات زخرفية تبقى كما هي

def to_rem(val):
    m = re.fullmatch(r'\s*([\d.]+)(rem|px)\s*', val)
    if m:
        x = float(m.group(1))
        return x if m.group(2) == 'rem' else x / 16
    m = re.fullmatch(r'\s*clamp\(([^,]+),[^,]+,([^)]+)\)\s*', val)
    if m:  # العنوان المرن يُقاس بحدّه الأعلى
        return to_rem(m.group(2))
    return None

stats = {}
def snap_css(css):
    def fs(m):
        v, imp = m.group(1), m.group(2) or ''
        r = to_rem(v)
        t = tok(r) if r is not None else None
        if not t:
            return m.group(0)
        stats[t] = stats.get(t, 0) + 1
        return f'font-size:{t}{imp}'
    css = re.sub(r'font-size:((?:clamp\([^)]*\)|[^;}!]+?))(\s*!important)?(?=[;}])', fs, css)
    def font(m):  # font:700 1.05rem/1.3 "IBM..." → الحجم وحده
        w, v, rest = m.group(1), m.group(2), m.group(3)
        r = to_rem(v)
        t = tok(r) if r is not None else None
        if not t:
            return m.group(0)
        stats[t] = stats.get(t, 0) + 1
        return f'font:{w}{t}{rest}'
    css = re.sub(r'font:((?:\d00\s+)?)([\d.]+(?:rem|px))((?:/[\d.]+)?\s)', font, css)
    return css

def snap_file(path):
    s = open(path).read()
    out, i = [], 0
    # CSS خارج السكربتات فقط
    for m in re.finditer(r'<style>([\s\S]*?)</style>|<script[\s\S]*?</script>', s):
        out.append(s[i:m.start()])
        if m.group(0).startswith('<style>'):
            out.append('<style>' + snap_css(m.group(1)) + '</style>')
        else:
            out.append(m.group(0))
        i = m.end()
    out.append(s[i:])
    s = ''.join(out)
    # الخطوط المحمّلة: أوزان Baloo المستعملة فعلاً، و Reem Kufi لا يُحمَّل للعامة
    s = s.replace('Baloo+Bhaijaan+2:wght@600;800', 'Baloo+Bhaijaan+2:wght@700;800').replace('&family=Reem+Kufi:wght@500;700', '')
    s = s.replace('family=Amiri+Quran&family=IBM+Plex+Sans+Arabic:wght@400;500;700', 'family=Amiri+Quran&family=Baloo+Bhaijaan+2:wght@700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;700')
    open(path, 'w').write(s)


FONT_CSS = """
:root{--fs-cap:.8125rem;--fs-sm:.875rem;--fs-body:1rem;--fs-h3:1.125rem;--fs-h2:1.375rem;--fs-h1:1.75rem;--fs-hero:2.25rem;--fs-ayah:1.75rem;--fs-ayahc:1.375rem}
@media(min-width:761px){:root{--fs-body:1.0625rem;--fs-h3:1.25rem;--fs-h2:1.75rem;--fs-h1:2.25rem;--fs-hero:3.25rem;--fs-ayah:2.125rem;--fs-ayahc:1.625rem}}
h1,h2,.hb-logo,.logo .nm{font-family:"Baloo Bhaijaan 2","IBM Plex Sans Arabic",sans-serif}
h1{font-size:var(--fs-h1);line-height:1.25}
h2{font-size:var(--fs-h2);line-height:1.3}
h3{font-size:var(--fs-h3);line-height:1.4}
.btn{line-height:1.4}
.qt{font-size:var(--fs-ayah)}
body.kids .qt{font-size:calc(var(--fs-ayah) * 1.18)}
.qopts button{font-size:var(--fs-ayahc);line-height:2}
.qq,.ayd{font-size:var(--fs-ayahc)}
"""
REEM_JS = '<script>if(document.documentElement.classList.contains("preview")){const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500;700&display=swap";document.head.append(l)}</script>'

def apply(path):
    snap_file(path)
    s = open(path).read()
    assert s.count('</body>') >= 1, path
    i = s.rindex('</body>')
    s = s[:i] + '<style>' + FONT_CSS + '</style>' + (REEM_JS if path.endswith('index.html') else '') + s[i:]
    open(path, 'w').write(s)
