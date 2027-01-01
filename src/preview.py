"""نسخة للتجربة على رابط مستقل: python3 src/preview.py مجلد_الإخراج   (بعد make.py)
تُبنى من صفحات الموقع المبنية نفسها. لا تتصل بخادم الحسابات، وتخزينها معزول عن الموقع الحي، ولا تظهر في محركات البحث."""
import os, re, shutil, sys
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
O = os.path.abspath(sys.argv[1]) + '/'
assert not os.path.exists(O + '.git') and os.path.abspath(O) != os.path.abspath(S), 'اختر مجلداً مستقلاً للمعاينة'
os.makedirs(O, exist_ok=True)
for d in ('q', 'fonts', 'audio'): shutil.copytree(S + d, O + d, dirs_exist_ok=True)
for f in ('fonts.css', 'supabase.js', 'qr.js', 'quran.json', 'favicon.svg', 'icon-192.png', 'apple-touch-icon.png', 'og.png'): shutil.copy(S + f, O + f)
ISO = '''<meta name="robots" content="noindex,nofollow"><script>/* بيانات النسخة التجريبية معزولة عن بيانات الموقع الحي على الجهاز نفسه */
{const L=window.localStorage,P="pv:",K=()=>{const o=[];for(let i=0;i<L.length;i++){const k=L.key(i);if(k.startsWith(P))o.push(k.slice(3))}return o};
Object.defineProperty(window,"localStorage",{value:{getItem:k=>L.getItem(P+k),setItem:(k,v)=>L.setItem(P+k,v),removeItem:k=>L.removeItem(P+k),key:i=>K()[i]??null,get length(){return K().length},clear(){K().forEach(k=>L.removeItem(P+k))}}})}</script>'''
RIB = '<p style="margin:0;padding:8px 14px;background:#7a4b00;color:#fff;font:14px/1.6 sans-serif;text-align:center">نسخة للتجربة. تقدّمك فيها منفصل عن الموقع، ولا تُنشأ فيها حسابات حقيقية. <a href="../" style="color:#fff">الموقع الحالي</a></p>'
def one(pat, add, s, f):
    s, n = re.subn(pat, lambda m: m.group(1) + add, s, count=1); assert n == 1, (f, pat); return s
for f in ('index', 'hifz', 'halaqa', 'account', 'search', 'privacy'):
    s = open(S + f + '.html', encoding='utf-8').read()
    s = re.sub(r"const CFG=\{url:'[^']*',key:'[^']*'\}", "const CFG={url:'',key:''}", s)
    s = re.sub(r'\s*(?:https|wss)://\w+\.supabase\.co', '', s)
    s = one(r'(<meta http-equiv="Content-Security-Policy"[^>]*>)', ISO, s, f); s = one(r'(<body[^>]*>)', RIB, s, f)
    s = re.sub(r'<link[^>]*rel="manifest"[^>]*>', '', s).replace('"serviceWorker"in navigator', 'false').replace('indexedDB.open("qa-voice"', 'indexedDB.open("pv-voice"')
    s = s.replace('href="install.html', 'href="../install.html')
    s = s.replace('href="volunteer.html', 'href="../volunteer.html').replace('href="./volunteer.html', 'href="../volunteer.html')
    assert 'supabase.co' not in s and "sb_publishable" not in s, f
    open(O + f + '.html', 'w', encoding='utf-8').write(s)
print('preview:', O)
