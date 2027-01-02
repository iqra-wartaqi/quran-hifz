"""آخر خطوة في البناء: الخطوط من الموقع نفسه، وسياسة أمان المحتوى (CSP)، وعامل الخدمة للعمل عند ضعف الإنترنت، ورابط الخصوصية.
لإيقاف عامل الخدمة عند الحاجة: اجعل KILL = True ثم ابنِ وانشر، فيُلغى من أجهزة الزوّار."""
import hashlib, json, os, re
KILL = False
PAGES = ['index.html', 'hifz.html', 'account.html', 'search.html', '404.html', 'volunteer.html', 'admin.html', 'privacy.html', 'halaqa.html', 'install.html']
CORE = ['index.html', 'hifz.html', 'account.html', 'search.html', 'halaqa.html', 'privacy.html', 'install.html', 'qr.js', 'fonts.css', 'supabase.js', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png']

NET_JS = '''<script>(()=>{if("serviceWorker"in navigator&&window.top===window&&(location.protocol==="https:"||location.hostname==="localhost"))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
const b=document.createElement("div");b.className="netoff";b.setAttribute("role","status");b.hidden=true;b.textContent="لا إنترنت الآن. القراءة والمراجعة تعملان، ويُحفظ تقدّمك على الجهاز. الاستماع والتسميع الآلي يحتاجان إلى الإنترنت.";document.body.append(b);
const f=()=>{b.hidden=navigator.onLine!==false};addEventListener("online",f);addEventListener("offline",f);f()})()</script>'''
# .inst: روابط «ثبّت التطبيق»، تختفي داخل التطبيق المثبَّت
NET_CSS = '<style>@media(display-mode:standalone){.inst{display:none!important}}.netoff{position:fixed;inset-inline:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:60;max-width:620px;margin-inline:auto;background:#3b2f14;color:#fff;border-radius:8px;padding:10px 16px;font:500 .95rem/1.7 "IBM Plex Sans Arabic",sans-serif;text-align:center}.netoff[hidden]{display:none}.upbar{position:fixed;inset-inline:12px;top:calc(76px + env(safe-area-inset-top,0px));z-index:61;max-width:440px;margin-inline:auto;display:flex;align-items:center;gap:8px;background:#124d3a;color:#fff;border-radius:12px;padding:6px 16px 6px 6px;font:500 1rem/1.5 "IBM Plex Sans Arabic",sans-serif;box-shadow:0 6px 24px rgba(20,40,30,.3)}.upbar span{flex:1}.upbar button{min-height:44px;min-width:44px;border:0;border-radius:8px;background:#fff;color:#124d3a;font:inherit;font-weight:700;padding:0 14px;cursor:pointer}.upbar button:last-child{background:none;color:#fff;padding:0;font-size:1.4rem}@media(max-width:760px){.netoff{bottom:calc(84px + env(safe-area-inset-bottom,0px))}}</style>'

# محتوى تبنيه الشيفرة: يبقى مكانه محفوظاً أو مخفياً حتى يكتمل، فلا تقفز الصفحة تحت إصبع القارئ على شبكة بطيئة. ويظهر بعد 4 ثوانٍ في كل حال
HOLD = {'hifz.html': 'main.wrap', 'index.html': '#views>:not(header)'}
def steady(f, s):
    if f == 'account.html': return s.replace('</head>', '<style>main{min-height:calc(100vh - 56px)}</style></head>', 1)
    if f not in HOLD: return s
    s = s.replace('</head>', '<style>html:not(.rdy) ' + HOLD[f] + '{visibility:hidden;animation:rdy 0s 4s forwards}@keyframes rdy{to{visibility:visible}}</style></head>', 1)
    k = s.rindex('</body>'); return s[:k] + '<script>document.documentElement.classList.add("rdy")</script>' + s[k:]

def apply(SITE, sb):
    csp = ("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; "
           f"media-src 'self' data: blob: https://everyayah.com {sb}; connect-src 'self' {sb} {sb.replace('https://', 'wss://')}; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'")
    fresh, ver = '<script>' + open('fresh.js').read() + '</script>', {}
    for f in PAGES:
        s = open(SITE + f).read()
        s = re.sub(r'<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', '', s)
        s = s.replace('<script>if(document.documentElement.classList.contains("preview")){const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500;700&display=swap";document.head.append(l)}</script>', '')
        assert 'googleapis' not in s and 'jsdelivr' not in s, f
        s = s.replace('<meta charset="utf-8">', f'<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="{csp}"><meta name="referrer" content="strict-origin-when-cross-origin">', 1)
        s = s.replace('</head>', '<link rel="preload" href="fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="fonts.css">' + NET_CSS + '</head>', 1)
        s = s.replace('<div class="legal">', '<div class="legal"><a href="privacy.html" style="display:inline;text-decoration:underline">الخصوصية وبيانات الأطفال</a> · ', 1)
        k = s.rindex('</body>'); s = s[:k] + NET_JS + (fresh if f != '404.html' else '') + s[k:]
        s = steady(f, s)
        if f != '404.html':
            ver[f] = hashlib.sha256(s.encode()).hexdigest()[:12]
            s = s.replace('<meta charset="utf-8">', f'<meta charset="utf-8"><meta name="qv" content="{ver[f]}">', 1)
            assert 'name="qv"' in s[:400], f
        open(SITE + f, 'w').write(s)
    open(SITE + 'v.txt', 'w').write(json.dumps(ver) + '\n')
    fonts = ['fonts/' + x for x in sorted(os.listdir(SITE + 'fonts')) if '-arabic-' in x and '-extra-' not in x]
    core = CORE + fonts
    qh = hashlib.sha256()
    for x in sorted(os.listdir(SITE + 'q')): qh.update(open(SITE + 'q/' + x, 'rb').read())
    h = hashlib.sha256()
    for f in core: h.update(open(SITE + f, 'rb').read())
    sw = open('sw_tpl.js').read().replace('/*VER*/', h.hexdigest()[:12]).replace('/*QVER*/', qh.hexdigest()[:12]).replace('/*CORE*/[]', json.dumps(['./'] + core))
    if KILL: sw = "self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));\n"
    open(SITE + 'sw.js', 'w').write(sw)
    print('finish: csp + fonts + sw', h.hexdigest()[:12])
