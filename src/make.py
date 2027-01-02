import json, os
D = json.load(open('data-full.json'))
AUD = json.load(open('audio.json')) if os.path.exists('audio.json') else {}
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')

# ---- index.html
t = open('tpl.html').read()
assert t.count('/*DATA*/') == 1 and t.count('/*TJ*/{}') == 1
TJ = json.load(open('tj.json'))
# الخادم: cloud.json فيه رابط مشروع Supabase والمفتاح العام فقط (لا أسرار)
CL = json.load(open('cloud.json')) if os.path.exists('cloud.json') else {}
CLOUD = open('qa_cloud.js').read().replace('/*SB_URL*/', CL.get('url', '')).replace('/*SB_KEY*/', CL.get('anonKey', ''))
assert t.count('/*CLOUD*/') == 1
# القرآن كاملاً: فهرس السور وبدايات الأجزاء يُضمَّنان، ونص كل سورة في q/NNN.json (يبنيه qbuild.py)
QM = json.load(open('q/meta.json'))
assert t.count('/*META*/[]') == 1 and t.count('/*JUZ*/[]') == 1
t = t.replace('/*META*/[]', J(QM['surahs'])).replace('/*JUZ*/[]', J(QM['juz'])).replace('/*PAGES*/[]', J(QM['pages']))
LN = json.load(open('mushaf_lines.json'))
assert len(LN) == 604 and t.count('/*READ*/') == 1 and t.count('/*READCSS*/') == 1
import frame
t = t.replace('/*READCSS*/', open('read.css').read().replace('/*FRAME*/', frame.css())).replace('/*READ*/', open('read.js').read().replace('/*LINES*/[]', J(LN)).replace('/*RUB*/[]', J(json.load(open('rub.json')))))
t = t.replace('/*CLOUD*/', CLOUD).replace('/*CORE*/', open('core.js').read())
# بطاقات «افهم» حُذفت من الواجهة بطلب صاحب الموقع (2027-01-01). نصوصها ومراجعاتها باقية في data-full.json وreviews.json ولا تُنشر
t = t.replace('/*DATA*/', J([{k: v for k, v in s.items() if k != 'c'} for s in D])).replace('/*TJ*/{}', J(TJ))
open('hifz.html', 'w').write(t)
i = t.index('<style>')
open('hifz-standalone.html', 'w').write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + t[:i].rstrip('\n') + '\n</head><body>' + t[i:] + '</body></html>')

# ---- record.html items
AR = lambda n: str(n).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
items = []
for s in D:
    c = s.get('c')
    if not c: continue
    n, nm = s['n'], s['name']
    add = lambda i, g, x: items.append({'id': f'{n}-{i}', 's': nm, 'n': n, 'g': g, 't': x.strip()})
    add('kids', 'الفكرة العامة (مبسّط)', c['kids'])
    add('theme', 'الفكرة العامة (متوسط وموسّع)', c['theme'])
    for j, (a, i, m) in enumerate(c['words']):
        add(f'w{j}', f'معنى كلمة «{s["v"][a-1].split()[i]}»' + (' (تظهر في المبسّط أيضاً)' if j < 3 else ''), m)
    for j, x in enumerate(c['lessons']):
        add(f'l{j}', f'هداية {AR(j+1)}' + (' (تظهر في المبسّط أيضاً)' if j < 2 else ''), x)
    for j, x in enumerate(c.get('adult') or []):
        add(f'a{j}', f'هداية (موسّع) {AR(j+1)}', x)
    if c.get('teen_extra'): add('x', 'فائدة إضافية (متوسط وموسّع)', c['teen_extra'])
    for k, g in enumerate(s["t"]):
        f, to = g[0], g[1]
        lab = f'آية {AR(f)}' if f == to else f'الآيات {AR(f)}–{AR(to)}'
        add(f's{k}-0', f'معنى {lab} (مبسّط)', c['simple'][k][0])
        add(f's{k}-1', f'معنى {lab} (متوسط)', c['simple'][k][1])
r = open('record_tpl.html').read()
json.dump(items, open('items_ref.json','w'), ensure_ascii=False)
open('record.html', 'w').write(r)
print('items', len(items), 'index', len(t.encode()), 'record', len(r.encode()))

# ---- الموقع: الرئيسية + المصحف + الحساب + التسجيل (site/)
import re
def page(t):
    i = t.index('<style>')
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + t[:i].rstrip('\n') + '\n</head><body>' + t[i:] + '</body></html>'
names = open('names.json').read()
SUR = [[m[0], m[1], m[2]] for m in QM['surahs']]  # 114 سورة
common = open('core.js').read() + '\n' + open('pin.js').read() + '\n' + open('avatars.js').read() + '\n' + open('wallet.js').read() + '\n' + CLOUD + '\n' + open('qa_common.js').read().replace('/*NAMES*/[]', names).replace('/*SURAHS*/[]', J(SUR)).replace('/*JUZ*/[]', J(QM['juz']))
base = open('base.css').read()  # الألوان والتنقل والأزرار المشتركة بين الصفحات
home = open('home_tpl.html').read()
assert home.count('/*HOMEJS*/') == 1 and home.count('/*TREE*/') == 1
# بطاقتا الدعوة: قالب واحد لصفحتي «شارك» و«ثبّت التطبيق»
invite = lambda h: open('invite_body.html').read().replace('{H}', h)
assert '<!--INVITE-->' in home
home = home.replace('<!--INVITE-->', invite('h3')).replace('/*TREE*/\n', '').replace('/*HOMEJS*/', open('qrcard.js').read() + '\n' + open('invite.js').read() + '\n' + open('home_js.js').read() + '\n' + open('shop_home.js').read() + '\n' + open('help.js').read() + '\n' + open('garden.js').read() + '\n' + open('family.js').read() + '\n' + open('marks_home.js').read() + '\n' + open('prayer.js').read() + '\n' + open('adhkar.js').read()).replace('<script>\n{\ndocument.documentElement.dir', '<script>\n' + common + '\n</script>\n<script>\n{\ndocument.documentElement.dir', 1)
# عبارة من أذكار الصباح أو المساء في أعلى الرئيسية (adhkar.json)
AZK = json.load(open('adhkar.json'))
assert home.count('/*ADHKAR*/{}') == 1
home = home.replace('/*ADHKAR*/{}', J({k: [x['t'] for x in AZK[k]] for k in 'me'})).replace('</style>', open('adhkar.css').read() + '</style>', 1)
assert 'window.QA=' in home
acc = open('account_tpl.html').read().replace('/*BASECSS*/', base).replace('/*COMMON*/', common)
SITE = os.environ.get('SITE_DIR', '../')  # جذر المستودع هو ما ينشره GitHub Pages
import chrome
assert home.count('/*NAV*/') == 1
home = home.replace('/*NAV*/', '<style>' + chrome.NAV_CSS + '</style>' + chrome.nav('home', True)) + chrome.NAV_JS
open(SITE + 'index.html', 'w').write(page(home))
_h = open('hifz-standalone.html').read()
assert _h.count('/*REG*/') == 1 and _h.count('/*TABBAR*/') == 1
_h = _h.replace('<script>try{const t=localStorage.getItem("theme")', '<script>' + open('pin.js').read() + '</script>\n<script>' + open('wallet.js').read() + '</script>\n<script>' + open('help.js').read() + '</script>\n<script>try{const t=localStorage.getItem("theme")', 1).replace('/*REG*/', chrome.REG).replace('/*TABBAR*/', '').replace('/*NAV*/', chrome.nav('mushaf')).replace('</style>', chrome.CSS + chrome.NAV_CSS + '</style>', 1).replace('</body>', '<script>' + open('avatars.js').read() + '</script>' + chrome.REG_JS + chrome.NAV_JS + '</body>', 1)
open(SITE + 'hifz.html', 'w').write(_h)
open(SITE + 'account.html', 'w').write(chrome.inject_footer(chrome.inject(page(acc))))
open(SITE + 'record.html', 'w').write(r)
# البحث في القرآن: search.html + quran.json (يُحمَّل عند فتح الصفحة فقط)
srch = open('search_tpl.html').read().replace('/*BASECSS*/', base).replace('/*COMMON*/', common)
open(SITE + 'search.html', 'w').write(chrome.inject_footer(chrome.inject(page(srch), 'search')))
# طلبات القرّاء المتطوعين (2026-12-13): صفحة التقديم، وصفحة إدارة لصاحب الموقع وحده (supabase/reader-volunteers.sql)
vol = open('volunteer_tpl.html').read().replace('/*BASECSS*/', base).replace('/*COMMON*/', common)
open(SITE + 'volunteer.html', 'w').write(chrome.inject_footer(chrome.inject(page(vol))))
adm = open('admin_tpl.html').read().replace('/*BASECSS*/', base).replace('/*SB_URL*/', CL.get('url', '')).replace('/*SB_KEY*/', CL.get('anonKey', ''))
open(SITE + 'admin.html', 'w').write(page(adm))
# صفحة 404 عربية (GitHub Pages يعرضها لأي رابط غير موجود، فالروابط نسبية إلى <base>)
e404 = open('404_tpl.html').read().replace('/*BASECSS*/', base).replace('/*COMMON*/', common)
open(SITE + '404.html', 'w').write(chrome.inject_footer(chrome.inject(page(e404))).replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="/quran-hifz/">', 1))
# الخصوصية (privacy.html) والحلقة (halaqa.html): بهيكل صفحة 404 نفسه، ومحتوى من ملف مستقل
def shell(body, js='', cur=''):
    t = open('404_tpl.html').read()
    i, j = t.index('<main'), t.index('</main>') + 7
    t = t[:i] + '<main class="band"><div class="in pg">' + body + '</div></main>' + t[j:]
    t = t.replace('main .in{max-width:640px;text-align:center}', '').replace('main.band{padding-block:clamp(40px,8vw,96px)}', 'main.band{padding-block:clamp(24px,4vw,48px)}')
    k = t.index('/* الروابط القديمة بلا امتداد'); e = t.index('\n}\n</script>', k)
    t = t[:k] + js + t[e:]
    t = t.replace('/*BASECSS*/', base).replace('/*COMMON*/', common)
    return chrome.inject_footer(chrome.inject(page(t), cur))
open(SITE + 'privacy.html', 'w').write(shell(open('privacy_body.html').read()))
open(SITE + 'halaqa.html', 'w').write(shell(open('halaqa_body.html').read(), open('halaqa.js').read(), 'family'))
# ثبّت التطبيق (install.html): رابط بطاقة QR الخاصة بالتثبيت يفتح هذه الصفحة
open(SITE + 'install.html', 'w').write(shell(open('install_body.html').read().replace('<!--INVITE-->', invite('h2')), open('qrcard.js').read() + '\n' + open('invite.js').read() + '\n' + open('install.js').read()))
import shutil; shutil.copyfile('quran_search.json', SITE + 'quran.json')
import shutil
os.makedirs(SITE + 'q', exist_ok=True)
for x in sorted(os.listdir('q')):
    if x.endswith('.json'): shutil.copyfile('q/' + x, SITE + 'q/' + x)
print('site:', {f: os.path.getsize(SITE + f) for f in ['index.html', 'hifz.html', 'account.html', 'record.html']})

# ---- وصف الصفحات للمشاركة ومحركات البحث، وأيقونة الموقع (التدقيق 2026-12-12)
SITE_URL = 'https://iqra-wartaqi.github.io/quran-hifz/'
DESC = 'احفظ القرآن الكريم، وسمِّعه بصوتك، وافهم معانيه: مصحف ملوّن بالتجويد، وتسميع ومراجعة، والتفسير الميسّر، وصفحة لمعلّم القرآن. مجاني لوجه الله.'
PAGES = {'index.html': ('اقرأ وارتقِ: احفظ القرآن وافهمه', DESC, ''),
         'hifz.html': ('المصحف: اقرأ وارتقِ', 'المصحف كاملاً بالرسم العثماني وألوان التجويد: احفظ آية آية، وسمّع بصوتك، وراجع ما حفظت.', ''),
         'search.html': ('البحث في القرآن: اقرأ وارتقِ', 'ابحث عن كلمة في القرآن الكريم، وافتح الآية في المصحف.', ''),
         'account.html': ('حسابي: اقرأ وارتقِ', DESC, 'noindex'),
         'record.html': ('استوديو التسجيل: اقرأ وارتقِ', DESC, ''),  # noindex في record_tpl.html نفسه
         'volunteer.html': ('تطوّع بصوتك: اقرأ وارتقِ', 'هل أنت قارئ متقن؟ تطوّع لوجه الله بتسجيل السور بصوتك ليحفظ بها الصغار والكبار في «اقرأ وارتقِ».', ''),
         'admin.html': ('طلبات القرّاء: إدارة', DESC, 'noindex,nofollow'),
         'privacy.html': ('الخصوصية وبيانات الأطفال: اقرأ وارتقِ', 'ما الذي يحفظه موقع «اقرأ وارتقِ» من البيانات، وأين، ولماذا، وكيف تُحمى بيانات الأطفال وتُحذف.', ''),
         'halaqa.html': ('حلقتي: اقرأ وارتقِ', 'صفحة لمعلّم القرآن: الطلاب، والحضور، والتسميع كلمة كلمة، والواجب، والتقرير. كل شيء يبقى على جهاز المعلّم.', ''),
         'install.html': ('ثبّت التطبيق: اقرأ وارتقِ', 'ثبّت «اقرأ وارتقِ» على هاتفك تطبيقاً مجانياً من المتصفح، بلا متجر ولا دفع.', ''),
         '404.html': ('الصفحة غير موجودة: اقرأ وارتقِ', DESC, 'noindex')}
for f, (ti, de, rb) in PAGES.items():
    s = open(SITE + f).read()
    assert s.count('<meta name="viewport" content="width=device-width,initial-scale=1">') >= 1, f
    url = SITE_URL + ('' if f == 'index.html' else f)
    head = (f'<meta name="description" content="{de}">' + (f'<meta name="robots" content="{rb}">' if rb else '') +
            f'<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#176b50"><meta name="apple-mobile-web-app-title" content="اقرأ وارتقِ">'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="اقرأ وارتقِ"><meta property="og:locale" content="ar_AR">'
            f'<meta property="og:title" content="{ti}"><meta property="og:description" content="{de}"><meta property="og:url" content="{url}">'
            f'<meta property="og:image" content="{SITE_URL}og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            f'<meta name="twitter:card" content="summary_large_image">')
    s = s.replace('<meta name="viewport" content="width=device-width,initial-scale=1">', '<meta name="viewport" content="width=device-width,initial-scale=1">' + head, 1)
    if f in ('account.html', 'search.html', 'record.html', '404.html', 'privacy.html', 'halaqa.html', 'install.html', 'volunteer.html', 'admin.html'):
        s = re.sub(r'<title>[^<]*</title>', f'<title>{ti}</title>', s, count=1)
    open(SITE + f, 'w').write(s)
shutil.copytree('assets', SITE, dirs_exist_ok=True)
print('meta + icons')

# ---- الأرقام: أرقام غربية (0-9) في الموقع كله، بطلب صاحب الموقع (2026-11-26)
WEST = str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789')
for f in [SITE + x for x in ['index.html', 'hifz.html', 'account.html', 'record.html', 'search.html', '404.html', 'volunteer.html', 'admin.html', 'privacy.html', 'halaqa.html', 'install.html']] + ['hifz.html', 'hifz-standalone.html', 'record.html']:
    s = open(f).read(); open(f, 'w').write(s.translate(WEST))
print('digits: western')

# ---- التنوين المتتابع (المُظهَر للإدغام والإخفاء): النص مرمَّز بترميز خط مجمع الملك فهد
# (U+0657 و U+065E و U+0656)، وخط Amiri Quran يعرضها ضمة مقلوبة ومربعاً فارغاً وألفاً صغيرة تحتية.
# نحوّلها إلى رموزها في يونيكود (U+08F0 فتحتان، U+08F1 ضمتان، U+08F2 كسرتان) التي يرسمها الخط صحيحة.
# حرف بحرف، فلا تتغير مواضع ألوان التجويد.
OPEN_TANWIN = str.maketrans({'\u0657': '\u08F0', '\u065E': '\u08F1', '\u0656': '\u08F2'})
_ot = [SITE + x for x in ['index.html', 'hifz.html', 'account.html', 'record.html', 'search.html', 'quran.json']] + [SITE + 'q/' + x for x in os.listdir(SITE + 'q') if x.endswith('.json')] + ['hifz.html', 'hifz-standalone.html']
for f in _ot:
    s = open(f).read(); open(f, 'w').write(s.translate(OPEN_TANWIN))
print('open tanwin: unicode')

# ---- نظام الخطوط (الدفعة 3، المرحلة 5): 3 خطوط و10 أحجام ثابتة متغيراتٍ في :root
import fonts
for f in ['index.html', 'hifz.html', 'account.html', 'search.html', '404.html', 'volunteer.html', 'admin.html', 'privacy.html', 'halaqa.html', 'install.html']:
    fonts.apply(SITE + f)
print('fonts:', fonts.stats)

# ---- الألوان (بقية بنود التدقيق، 2026-12-13): ألوان أعمق، وبديل light-dark() للمتصفحات الأقدم، ولون الشعار ليلاً
import theme
for f in ['index.html', 'hifz.html', 'account.html', 'search.html', '404.html', 'volunteer.html', 'admin.html', 'privacy.html', 'halaqa.html', 'install.html']:
    theme.apply(SITE + f)
print('theme:', theme.stats)

# ---- هوية «بستان القرآن» (2026-12-28): الألوان والشعار والنقش فوق ما سبق
import bustan
bustan.apply(SITE)

# ---- نخلة الحفظ (اعتُمدت 2026-12-14): تحلّ محل شجرة جزء عمّ
import palm_patch
palm_patch.patch_index(SITE + "index.html")

import finish
finish.apply(SITE, CL.get('url', ''))
