"""هوية «بستان القرآن» (بتكليف صاحب الموقع 2026-12-28)، آخر طبقة شكلية في make.py بدل brand_b.py:
زمردي #176B50، زيتوني #82966A، عاجي #F8F5EB، ذهبي #C6A45C، ترابي #78634C. والعناوين بخط Noto Naskh Arabic كما اعتُمد من قبل.
وتضع على <html> وسم الواجهة العمرية (data-tier) قبل الرسم، فلا تتبدّل الصفحة أمام القارئ."""
import re, urllib.parse
import theme

PAGES = ['index.html', 'hifz.html', 'account.html', 'search.html', '404.html', 'volunteer.html', 'admin.html', 'privacy.html', 'halaqa.html']
HF = 'Noto Naskh Arabic'
MAP = {'#177a41': '#176b50', '#4cc47c': '#63c49d', '#e2f4e8': '#dfe9d9', '#1c3024': '#25382d', '#0b6b50': '#176b50', '#3fb08c': '#63c49d',
       '#eef8f1': '#edefdd', '#132018': '#19221b', '#fff8e3': '#f3ecd9', '#1a1d16': '#1f241c', '#ffc83d': '#c6a45c', '#e7b234': '#d3b673',
       '#2e9a59': '#3f9b7a', '#3fae6a': '#82966a', '#c9a55a': '#c6a45c', '#e0b44c': '#c6a45c', '#c9a24a': '#c6a45c', '#14231a': '#2b2a22'}

# ---- الشعار: المصحف المفتوح والورقتان كما اعتُمدا، بحواف أنعم، وبرعم ذهبي في الوسط
_M = ('<path d="M20 34c-4.4-2.7-9.8-3.5-15.6-2.6a.9.9 0 0 1-1-.9V15.6c0-.5.3-.9.8-1 6-1.1 11.4-.2 15.8 2.7z" class="bk" fill="{b}"/><path d="M20 34c4.4-2.7 9.8-3.5 15.6-2.6a.9.9 0 0 0 1-.9V15.6c0-.5-.3-.9-.8-1-6-1.1-11.4-.2-15.8 2.7z" class="bk" fill="{b}"/>'
      '<path d="M20 17.6V33.6" stroke="{l}" stroke-width="1.1" opacity=".7"/><path d="M7.4 19.4c3.5-.5 6.7 0 9.4 1.3M7.4 23.3c3.5-.5 6.7 0 9.4 1.3M7.4 27.2c3.5-.5 6.7 0 9.4 1.3M32.6 19.4c-3.5-.5-6.7 0-9.4 1.3M32.6 23.3c-3.5-.5-6.7 0-9.4 1.3M32.6 27.2c-3.5-.5-6.7 0-9.4 1.3" stroke="{l}" stroke-width="1.1" stroke-linecap="round" opacity=".55" fill="none"/>'
      '<path d="M20 17.4V8.6" stroke="{o}" stroke-width="1.7" stroke-linecap="round"/><path d="M20 14.6c-.9-3.7-4.1-5.8-8.4-5.3.7 3.9 4.1 6.1 8.4 5.3z" fill="{o}"/><path d="M20 12.2c.8-3.8 3.9-6.1 8.2-5.8-.5 4-3.9 6.5-8.2 5.8z" fill="{o}"/><path d="M20 9.4c-1.7-1.6-1.9-4.1 0-6.6 1.9 2.5 1.7 5 0 6.6z" fill="{g}"/>')
def mark(b='#176b50', o='#82966a', g='#c6a45c', l='#fffdf7'):
    return _M.format(b=b, o=o, g=g, l=l)
LOGO = '<svg class="qa-logo" viewBox="0 0 40 40" aria-hidden="true">' + mark() + '</svg>'

def uri(vb, body):
    return '"data:image/svg+xml,' + urllib.parse.quote(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"' + (' preserveAspectRatio="none"' if vb.startswith('0 0 1440') else '') + f'>{body}</svg>', safe="/:=, ()") + '"'
_leaf = 'M0 0C5 -6 5 -15 0 -22C-5 -15 -5 -6 0 0Z'
_star = ''.join(f'<path transform="translate(66 66) rotate({a}) translate(0 -8)" d="{_leaf}"/>' for a in range(0, 360, 45))
_corn = ''.join(f'<path transform="translate({x} {y}) rotate({a}) scale(.62)" d="{_leaf}"/>' for x, y in [(0, 0), (132, 0), (0, 132), (132, 132)] for a in range(0, 360, 45))
ART = {
    'LEAF': uri('0 0 24 24', '<path d="M3 21C3 10 9 3 21 3c0 12-7 18-16 17l5-8-7 9z"/>'),
    'TILE': uri('0 0 132 132', _star + _corn + '<path d="M66 22v14M66 96v14M22 66h14M96 66h14" stroke="#000" stroke-width="1.2"/>'),
    'HILL1': uri('0 0 1440 210', '<path d="M0 120C180 40 330 30 520 84S900 150 1090 70s260-40 350-10V210H0Z"/>'),
    'HILL2': uri('0 0 1440 210', '<path d="M0 170C160 110 300 96 470 132s330 50 560-8 300-44 410-14V210H0Z"/>'),
    'HILL3': uri('0 0 1440 210', '<path d="M0 200c240-40 420-44 700-24s520-20 740-14v48H0Z"/>'),
    'CORNER': uri('0 0 40 40', '<path d="M38 38C24 38 10 34 4 20c12 0 22 5 28 13C27 23 27 12 34 2c5 11 6 24 4 36z"/>'),
}
TIER = ('<script>/* الواجهة العمرية: دون 8، و8 إلى 14، و15 فأكثر أو زائر. القاعدة نفسها في core.js (tier) */\n'
        '(()=>{let t="adult";try{const J=k=>JSON.parse(localStorage.getItem(k)||"null"),p=J("qa-profile"),S=J("hifz-proto-v1"+(p&&p.id?":"+p.id:""))||{},a=+((p&&p.age)||(S.prof||{}).age)||0;'
        't=["kid","teen","adult"].includes(S.ui)?S.ui:!a||a>=15?"adult":a<8?"kid":"teen"}catch(e){}document.documentElement.dataset.tier=t})()</script>')

def css(sys_dark):
    c = open('bustan.css').read()
    for k, v in ART.items(): c = c.replace(f'url({k})', f'url({v})')
    return theme.fallback(c, sys_dark)

def rad(m):
    v = float(m.group(1))
    return m.group(0) if v < 10 or v >= 40 else 'border-radius:12px'

def apply(SITE):
    for f in PAGES:
        s = open(SITE + f).read()
        sd = 'color-scheme:light dark' in s
        s, n = re.subn(r'<svg class="qa-logo"[\s\S]*?</svg>', lambda m: LOGO, s)
        for a, b in MAP.items(): s = re.sub(re.escape(a), b, s, flags=re.I)
        s = s.replace('ls.get("dir")||"a"', '"b"').replace('store.get("dir")||"a"', '"b"')
        s = s.replace('"Baloo Bhaijaan 2"', f'"{HF}"').replace('"Reem Kufi"', f'"{HF}"')
        s = re.sub(r'family=Baloo\+Bhaijaan\+2:wght@[0-9;]+&', '', s)
        s = re.sub(r'border-radius:(\d+(?:\.\d+)?)px', rad, s)
        s = s.replace('</head>', TIER + '</head>', 1)
        st = f'<style>h1,h2,h3,.logo,.nm{{font-family:"{HF}","IBM Plex Sans Arabic",sans-serif!important;font-weight:700!important}}\n' + css(sd) + '</style>'
        # بعد آخر <style> في الصفحة وقبل محتواها قدر الإمكان، فلا يظهر الشكل القديم لحظة
        k = s.rfind('</body>'); s = s[:k] + st + s[k:]
        assert n or f == 'admin.html', f
        open(SITE + f, 'w').write(s)
    print('bustan applied')
