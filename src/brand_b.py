"""الاتجاه «ب مصحف هادئ» (اعتمده صاحب الموقع 2026-12-13 مع الاسم): يُستدعى في آخر make.py على صفحات site/.
الألوان: أخضر المصحف #0b6b50 (ليلاً #3fb08c) وذهبي #c9a55a، الخط Noto Naskh Arabic للعناوين، والزوايا 8px."""
import re, sys

def apply(SITE):
    MAP = {'#177a41': '#0b6b50', '#4cc47c': '#3fb08c', '#e2f4e8': '#e3f0ea', '#1c3024': '#16291f',
           '#eef8f1': '#f1f7f4', '#132018': '#111d18', '#fff8e3': '#faf7ef', '#ffc83d': '#c9a55a',
           '#e7b234': '#c9a55a', '#2e9a59': '#3fb08c', '#3fae6a': '#3fb08c'}
    HF, HFQ = 'Noto Naskh Arabic', 'Noto+Naskh+Arabic:wght@600;700'  # خط العناوين (2026-12-13: بدل Reem Kufi)
    LINK = f'<link href="https://fonts.googleapis.com/css2?family={HFQ}&display=swap" rel="stylesheet">'
    def rad(m):
        v = float(m.group(1))
        return m.group(0) if v < 10 or v >= 40 else 'border-radius:8px'
    for f in ['index.html', 'hifz.html', 'account.html', 'search.html', '404.html', 'volunteer.html', 'admin.html', 'privacy.html', 'halaqa.html']:
        s = open(SITE + f).read()
        for a, b in MAP.items():
            s = re.sub(re.escape(a), b, s, flags=re.I)
        s = s.replace('ls.get("dir")||"a"', '"b"').replace('store.get("dir")||"a"', '"b"')
        s = s.replace('"Baloo Bhaijaan 2"', f'"{HF}"').replace('"Reem Kufi"', f'"{HF}"')
        s = re.sub(r'family=Baloo\+Bhaijaan\+2:wght@[0-9;]+&', '', s)
        s = re.sub(r'border-radius:(\d+(?:\.\d+)?)px', rad, s)
        s = s.replace('</head>', LINK + '</head>', 1)
        # آخر الصفحة حتى يغلب ما قبله من قواعد الخط
        k = s.rfind('</body>'); s = s[:k] + f'<style>h1,h2,h3,.logo,.nm{{font-family:"{HF}","IBM Plex Sans Arabic",sans-serif!important;font-weight:700!important}}</style>' + s[k:]
        open(SITE + f, 'w').write(s)
    print('dir b applied')

if __name__ == '__main__':
    apply(sys.argv[1] if len(sys.argv) > 1 else '../')
