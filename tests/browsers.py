"""تشغيل المسارات الأساسية في Firefox وفي WebKit (محرك Safari، نسخة لينكس) بواسطة WebDriver.
  python3 tests/browsers.py firefox|webkit [مسار البرنامج] [مسار السائق]
يحتاج selenium وخادماً محلياً على جذر المستودع: python3 -m http.server 8123
حدوده: WebKitGTK ليس Safari نفسه، ولا يثبت شيئاً عن الميكروفون ولا عن هاتف iPhone."""
import json, sys, time
from selenium import webdriver
from selenium.webdriver.common.by import By
U = 'http://localhost:8123/'
which, prog, drv = (sys.argv[1:] + [None, None])[:3]
if which == 'firefox':
    from selenium.webdriver.firefox.service import Service
    o = webdriver.FirefoxOptions(); o.add_argument('-headless'); o.binary_location = prog
    d = webdriver.Firefox(options=o, service=Service(drv))
else:
    from selenium.webdriver.webkitgtk.service import Service
    o = webdriver.WebKitGTKOptions(); o.binary_location = prog; o.add_argument('--automation')
    d = webdriver.WebKitGTK(options=o, service=Service(drv or '/usr/bin/WebKitWebDriver'))
js = d.execute_script; bad = 0
ERR = "window.__e=window.__e||[];window.addEventListener('error',e=>__e.push(e.message));"
def go(u, w=1.2):
    d.get('about:blank'); d.get(U + u); js(ERR); time.sleep(w)
def check(name, f):
    global bad
    try: f(); print('✓', name)
    except Exception as e: bad += 1; print('✗', name, '\n   ', str(e)[:300])
def css(q): return d.find_element(By.CSS_SELECTOR, q)
def seed():
    go('privacy.html'); js("""localStorage.clear();const x=QA.addLocal('تجربة','b1','b',{age:30}),y=QA.addLocal('طفل','b1','b',{age:6}),t=QA.today(),k=QA.progKey(x.id),S={surah:112,goal:5,ay:{},dy:{}};for(let i=1;i<7;i++)S.ay['114:'+i]={mem:1,b:2,due:t,cd:[t-2],lg:t-2,f1:1};S.dy[t]={r:3,c:3,n:1};localStorage.setItem(k,JSON.stringify(S));QA.use({id:x.id,name:x.name,av:x.av,g:x.g,local:1})""")
def pages():
    for u in ['index.html', 'index.html#progress', 'index.html#family', 'hifz.html?s=112', 'hifz.html?s=2', 'hifz.html#review', 'hifz.html#progress', 'hifz.html?s=1#understand', 'account.html#signup', 'search.html', 'privacy.html', 'halaqa.html', 'volunteer.html', '404.html']:
        go(u, .9); assert not js('return __e'), (u, js('return __e'))
        assert js('return document.documentElement.scrollWidth-innerWidth') <= 1, u + ' يتجاوز العرض'
        assert js('return document.body.innerText.trim().length') > 80, u + ' فارغة'
def look():
    go('index.html'); a = js("const c=getComputedStyle(document.body);return [c.backgroundColor,getComputedStyle(document.querySelector('h1')).fontFamily,document.fonts.check('20px \"Noto Naskh Arabic\"')]")
    assert a[0] == 'rgb(248, 245, 235)' and 'Noto Naskh' in a[1], a
def dark():
    js("localStorage.setItem('theme','dark')"); go('index.html'); a = js('return getComputedStyle(document.body).backgroundColor'); js("localStorage.removeItem('theme')"); assert a == 'rgb(20, 27, 22)', a
def test():
    go('hifz.html?s=112#test'); js("for(const [q,v] of [['#from',1],['#to',2]]){const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('change'))}document.querySelector('[data-m=listener]').click()"); time.sleep(.4); css('#lSave').click(); time.sleep(.5)
    S = json.loads(js("return localStorage.getItem(QA.progKey(QA.who().pid))||localStorage.getItem('hifz-proto-v1')") if js("return typeof QA!='undefined'") else js("return localStorage.getItem('hifz-proto-v1:'+JSON.parse(localStorage['qa-profile']).id)"))
    assert S['ay']['112:1']['mem'] and S['ay']['112:2']['mem'], S['ay'].keys()
def voice():
    go('hifz.html?s=112#test'); js("document.querySelector('[data-m=voice]').click()"); time.sleep(.4); t = css('#tSide').text; has = js("return !!(window.SpeechRecognition||window.webkitSpeechRecognition)")
    print('    خدمة تعرّف الكلام:', 'موجودة' if has else 'غير موجودة'); assert has or 'متصفح' in t, 'لا رسالة واضحة: ' + t[:120]
def garden():
    go('index.html#progress'); assert js("return document.querySelectorAll('#gardenBody .garden>a').length") >= 1; go('index.html#family'); assert 'تحدّي العائلة' in css('#famGoal').text
def msgs():
    js("document.querySelector('#vmTx').value='أحسنت'"); js("document.querySelector('#vmSave').click()"); time.sleep(.6); assert js("return document.querySelectorAll('#vmL li').length") == 1, css('#vmSt').text
def halaqa():
    go('halaqa.html'); css('#hqAdd').send_keys('طالب 1'); css('[data-a=add]').click(); time.sleep(.3); css('[data-a=rec]').click(); time.sleep(.8); js("document.querySelector('[data-w]').click()"); css('[data-a=saverec]').click(); time.sleep(.3); assert 'سمّع اليوم' in css('.hq-list').text
def offline():
    go('index.html', 3); assert js("return 'serviceWorker' in navigator") and js("return !!navigator.serviceWorker.controller") or js("return location.reload(),true"); time.sleep(2); assert js("return !!navigator.serviceWorker.controller"), 'عامل الخدمة لم يعمل'
print(d.capabilities.get('browserName'), d.capabilities.get('browserVersion'))
try:
    seed()
    for n, f in [('كل الصفحات تفتح بلا خطأ ولا تجاوز', pages), ('الألوان والخط', look), ('الوضع الليلي', dark), ('التسميع أمام مستمع يُحفظ', test), ('التسميع الصوتي: يعمل أو يقول إنه غير متاح', voice), ('البستان والعائلة', garden), ('رسالة تشجيع محفوظة على الجهاز', msgs), ('حلقتي', halaqa), ('العمل بلا إنترنت مسجَّل', offline)]: check(n, f)
finally: d.quit()
print('فشل %d' % bad if bad else 'نجحت كل الفحوص'); sys.exit(bad > 0)
