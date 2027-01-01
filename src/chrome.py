# الهوية الموحّدة (2026-12-08): شريط الأيقونات وزر «دخول / تسجيل» في الصفحات الأخرى (الحساب، البحث، المصحف)
# كما في الرئيسية. يُستدعى من make.py بعد بناء الصفحات.
TABS = [('home', 'الرئيسية', '🏠'), ('hifz', 'احفظ', '📖'), ('test', 'سمّع', '🎙️'), ('fahm', 'افهم', '💡'),
        ('review', 'راجع', '🔁'), ('journal', 'رحلتي', '📔'), ('family', 'العائلة', '🏡'), ('share', 'شارك', '💌')]

def tabbar(cur=''):
    a = ''.join(f'<a href="./#{k}"><i aria-hidden="true">{e}</i><span>{n}</span></a>' for k, n, e in TABS)
    m = '<a href="hifz.html" class="ext"%s><i aria-hidden="true">📗</i><span>المصحف</span></a>' % (' aria-current="page"' if cur == 'mushaf' else '')
    q = '<a href="search.html" class="ext"%s><i aria-hidden="true">🔍</i><span>البحث</span></a>' % (' aria-current="page"' if cur == 'search' else '')
    return f'<nav class="tabbar" aria-label="أقسام الموقع"><div class="tin">{a}{m}{q}</div></nav>'

REG = '<a class="reg gh" id="newX" href="./#new">تسجيل</a><a class="reg" id="regX" href="./#who"><span class="av" aria-hidden="true"><svg class="qi" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg></span><span class="tx">دخول</span></a><a class="reg gh" id="outX" href="./#who" hidden>خروج</a>'
REG_JS = '''<script>(()=>{try{const J=k=>JSON.parse(localStorage.getItem(k)||"null");const p=J("qa-profile"),L=J("qa-locals")||[];
let w=p&&p.id?(L.find(x=>x.id==p.id)||p):null;
if(!w&&window.QA&&QA.who)w=QA.who();
/* صاحب حساب (اسم مستخدم أو بريد): صفحة المصحف لا تحمّل QA، فنقرأ الحساب من ذاكرة الجهاز */
if(!w){const C=J("qa-cache"),u=C&&C.user;let s=0;for(let i=0;i<localStorage.length;i++)if(/^sb-.*-auth-token$/.test(localStorage.key(i)))s=1;
  if(s&&u&&u.name){const S=J("hifz-proto-v1")||{};w={name:u.name,g:localStorage.getItem("qa-acct-g")||S.g||"",av:localStorage.getItem("qa-acct-av")||S.av||"",acct:1}}}
const e=document.getElementById("regX");if(e&&w&&w.name){const g=w.g=="b"?"الحافظ ":w.g=="g"?"الحافظة ":"";e.querySelector(".av").innerHTML=window.QAV?QAV.html(w.av||(w.g=="g"?"g1":w.g=="b"?"b1":"⭐")):(w.av||"⭐");e.querySelector(".tx").textContent=g+w.name;e.title="تبديل الاسم";document.getElementById("newX").hidden=true;const o=document.getElementById("outX");o.hidden=false;o.onclick=ev=>{if(p&&p.id){localStorage.removeItem("qa-profile")}else{ev.preventDefault();location.href="account.html"}}}}catch(_){}})()</script>'''

CSS = '''
.tabbar{position:sticky;top:0;z-index:4;background:var(--bg);border-bottom:1px solid var(--line)}
.tabbar .tin{max-width:1240px;margin:0 auto;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding:6px max(2vw,10px)}
.tabbar .tin::-webkit-scrollbar{display:none}
.tabbar a{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:72px;padding:8px 10px;border-radius:14px;text-decoration:none;color:var(--soft,var(--mute));font:700 .92rem "IBM Plex Sans Arabic",sans-serif}
.tabbar a i{font-style:normal;font-size:1.5rem;line-height:1.2}
.tabbar a:hover{background:var(--field,var(--green2))}
.tabbar a[aria-current=page]{background:var(--tint,var(--green2));color:var(--p,var(--green))}
.tabbar a.ext{border:1.5px dashed var(--line)}
.reg{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:0;background:var(--ink,#14231a);color:var(--bg,#fff)!important;font:800 1rem "IBM Plex Sans Arabic",sans-serif;text-decoration:none;white-space:nowrap;box-shadow:none}
.reg .av{font-size:1.25rem}
.reg.gh{background:transparent;color:var(--ink,#14231a)!important;border:2px solid var(--line,#e1e9e3);box-shadow:none}
.reg[hidden],.site .reg[hidden]{display:none!important}
'''

def inject(html, cur=''):
    """صفحة لها شريط .site (الحساب، البحث): زر الدخول بدل «افتح المصحف»، وشريط الأيقونات تحتها"""
    import re
    html, n = re.subn(r'\n  <div class="links">.*?</div>', lambda m: '\n  ' + nav(), html, 1, flags=re.S)
    assert n == 1
    assert html.count('<a class="btn" href="hifz.html">افتح المصحف</a>\n</div></nav>') == 1
    html = html.replace('<a class="btn" href="hifz.html">افتح المصحف</a>\n</div></nav>', REG + '\n</div></nav>\n', 1)
    html = html.replace('</style>', CSS + '.site .reg{display:inline-flex!important}\n' + NAV_CSS + '</style>', 1)
    html = html.replace('</body>', REG_JS + NAV_JS + '</body>', 1)
    return html

# ===== التنقل الموحّد (الدفعة 3، 2026-12-13): 4 أقسام + حسابي، وعلى الجوال شريط سفلي ثابت =====
# أيقونات SVG خطية بلون النص بدل الإيموجي. الأفعال الأربعة (احفظ، سمّع، افهم، راجع) أوضاع داخل المصحف.
ICONS = {
    'home': '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    'mushaf': '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>',
    'progress': '<path d="M12 21v-6M12 15c-4 0-7-2.5-7-6a7 7 0 0 1 14 0c0 3.5-3 6-7 6z"/><path d="M9 21h6"/>',
    'family': '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M14.5 20c0-2.5 1.2-4.5 3.5-4.5s3.5 2 3.5 4.5"/>',
    'acct': '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    'search': '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    'aa': '<path d="M3 19l5-13 5 13M5 14h6M15 19l3.5-8 3.5 8M16 16.5h5"/>',
}
def svg(k):
    return f'<svg class="qi" viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg>'

def nav(cur='', home=False):
    """home=True: داخل الرئيسية (روابط #… يلتقطها التبويب)، وإلا ./#…"""
    p = '' if home else './'
    items = [('home', 'الرئيسية', p + '#home'), ('mushaf', 'المصحف', 'hifz.html'),
             ('progress', 'تقدّمي', p + '#progress'), ('family', 'العائلة', p + '#family')]
    a = ''.join(f'<a href="{h}" data-tab="{k}"{" aria-current=\"page\"" if k == cur else ""}>{svg(k)}<span>{n}</span></a>' for k, n, h in items)
    a += f'<a href="{p}#who" class="qn-acct"{" data-who" if home else ""}>{svg("acct")}<span>حسابي</span></a>'
    return f'<nav class="qnav" aria-label="أقسام الموقع">{a}</nav>'

NAV_CSS = '''
.qi{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.qnav{display:flex;gap:4px;margin-inline:auto}
.qnav a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;text-decoration:none;color:var(--soft,var(--mute,#4b5d51));font:700 15px/1.3 "IBM Plex Sans Arabic",sans-serif;white-space:nowrap}
.qnav a:hover{background:var(--field,var(--green2,#eef4ef))}
.qnav a[aria-current=page]{background:var(--tint,var(--green2,#e6f3ea));color:var(--p,var(--green,#177a41))}
.qnav a:focus-visible{outline:2px solid var(--p,var(--green));outline-offset:2px}
.qnav .qn-acct{display:none}
.qtools{display:inline-flex;align-items:center;gap:6px;position:relative}
.qtools .qib{width:44px;height:44px;border-radius:999px;border:1px solid var(--line);background:var(--bg,#fff);color:var(--ink);display:inline-grid;place-items:center;cursor:pointer;text-decoration:none;padding:0}
.qtools .qib[aria-expanded=true]{background:var(--tint,var(--green2));color:var(--p,var(--green))}
.qpop{position:absolute;top:calc(100% + 8px);inset-inline-end:0;z-index:30;min-width:230px;background:var(--card,var(--bg,#fff));color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.2);padding:14px;display:grid;gap:12px}
.qpop[hidden]{display:none}
/* ترويسة المصحف ثابتة في الأعلى مثل بقية الصفحات، فتبقى شارة النقاط ظاهرة */
.homebar{position:sticky;top:0;z-index:20}
.qpts{display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px 0 12px;border-radius:999px;border:1px solid color-mix(in srgb,#e0b44c 55%,var(--line));background:color-mix(in srgb,#e0b44c 12%,var(--bg,#fff));color:var(--ink);text-decoration:none;font:800 15px "IBM Plex Sans Arabic",sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}
.qpts svg{width:20px;height:20px;flex:none}
.qpts:hover{background:color-mix(in srgb,#e0b44c 22%,var(--bg,#fff))}
.qpts.fz{border-color:#9cc3e4;background:color-mix(in srgb,#dcecf9 60%,var(--bg,#fff));color:#2f6fa3}
@media(max-width:760px){.qpts{height:40px;padding:0 10px;font-size:14px}}
@media(min-width:761px) and (max-width:1000px){.qnav a{padding:0 11px}.qnav a .qi{display:none}}
.qpop .qrow{display:flex;align-items:center;justify-content:space-between;gap:12px;font:700 14px "IBM Plex Sans Arabic",sans-serif}
.qpop .qrow>span:last-child{display:inline-flex;gap:6px}
.qpop .qins{text-decoration:none;border-radius:12px!important}
.qpop :is(button,.qins){min-width:44px;min-height:44px;border-radius:999px;border:1px solid var(--line);background:var(--bg,#fff);color:var(--ink);font:700 15px "IBM Plex Sans Arabic",sans-serif;cursor:pointer;display:inline-grid;place-items:center;padding:0 10px}
.qpop button svg{width:20px;height:20px}
/* زر الحساب واحد ومحايد: «دخول» أو الاسم والصورة؛ التسجيل والخروج داخل نافذته */
#newBtn,#outBtn,#newX,#outX{display:none!important}
.reg,.reg.gh{background:var(--bg,#fff)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;font-weight:700!important}
@media(max-width:760px){
  .qnav{position:fixed;inset-inline:0;bottom:0;z-index:40;margin:0;justify-content:space-around;gap:0;background:var(--bg,#fff);border-top:1px solid var(--line);padding:6px 4px calc(8px + env(safe-area-inset-bottom,0px));box-shadow:0 -4px 16px rgba(0,0,0,.06)}
  .qnav a{flex-direction:column;gap:2px;min-height:52px;min-width:0;flex:1;padding:4px 2px;font-size:12px;background:none!important;border-radius:12px}
  .qnav a .qi{width:24px;height:24px;padding:2px 12px;box-sizing:content-box;border-radius:999px}
  .qnav a[aria-current=page] .qi{background:var(--tint,var(--green2,#e6f3ea))}
  .qnav .qn-acct{display:flex}
  body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}
  .reg,.site .reg,.homebar .reg,.acc-on{display:none!important}
  /* backdrop-filter يجعل الترويسة حاوية للعناصر الثابتة، فيلتصق الشريط بها لا بأسفل الشاشة */
  .site,.homebar{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:var(--bg,#fff)!important}
}
'''

# أدوات العرض: يجمع أزرار حجم الخط والوضع الليلي الموجودة في الصفحة (بمعالجاتها) في قائمة واحدة، ويضيف البحث
NAV_JS = '''<script>(()=>{const $=id=>document.getElementById(id);
const d=$("fsDown")||$("hbFsD"),u=$("fsUp")||$("hbFsU"),t=$("theme")||$("hbTheme");if(!d||!u||!t)return;
const host=d.closest(".tools,.hb-tools");if(!host)return;
const ic=p=>`<svg class="qi" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const w=document.createElement("span");w.className="qtools";
w.innerHTML=`<a class="qib" href="search.html" aria-label="ابحث في القرآن" title="ابحث في القرآن">${ic('SEARCH')}</a><button class="qib" type="button" aria-label="العرض والمساعدة: حجم الخط، والوضع الليلي، والتلميحات" title="العرض والمساعدة" aria-expanded="false" aria-controls="qPop">${ic('AA')}</button><div class="qpop" id="qPop" hidden><div class="qrow"><span>حجم الخط</span><span class="qfs"></span></div><div class="qrow"><span>الوضع الليلي</span><span class="qth"></span></div><div class="qrow" id="qHelpRow" hidden><span>التلميحات</span><span><button type="button" id="qHelp"></button></span></div><div class="qrow"><span>بلا إنترنت</span><span><button type="button" class="qoff">نزّل المصحف</button></span></div><div class="qrow inst"><span>التطبيق</span><span><a class="qins" href="install.html">ثبّته على جهازك</a></span></div></div>`;
const b=w.querySelector("button.qib"),pop=w.querySelector(".qpop");
w.querySelector(".qfs").append(d,u);w.querySelector(".qth").append(t);
{const o=w.querySelector(".qoff");if(!("serviceWorker"in navigator)||window.top!==window)o.closest(".qrow").remove();
else{if(localStorage.getItem("qa-off"))o.textContent="✓ على جهازك";o.onclick=async()=>{o.disabled=true;let n=0,bad=0;const L=Array.from({length:114},(_,i)=>"q/"+String(i+1).padStart(3,"0")+".json").concat("q/mut.json");
await navigator.serviceWorker.ready;const run=async()=>{while(L.length){const u=L.shift();try{const r=await fetch(u);if(!r.ok)throw 0;await r.arrayBuffer()}catch(e){bad++}o.textContent=Math.round(++n/115*100)+"%"}};
await Promise.all([run(),run(),run(),run()]);o.disabled=false;if(bad)o.textContent="لم يكتمل، أعد المحاولة";else{o.textContent="✓ على جهازك";try{localStorage.setItem("qa-off","1")}catch(e){}}}}}
/* التلميحات: في الصفحات التي فيها مكان لها فقط */
if(window.QAHelp&&$("helpBar")){const r=w.querySelector("#qHelpRow"),h=r.querySelector("button"),s=()=>{const o=QAHelp.on();h.textContent=o?"ظاهرة":"مخفية";h.setAttribute("aria-pressed",o)};r.hidden=false;h.setAttribute("aria-label","التلميحات");h.onclick=()=>QAHelp.set(!QAHelp.on());document.addEventListener("qa-help",s);s()}
host.querySelectorAll('a[href="#share"],.tgrp').forEach(x=>x.remove());
host.prepend(w);
if(window.QAW)QAW.badge();
const open=o=>{pop.hidden=!o;b.setAttribute("aria-expanded",o)};
b.onclick=e=>{e.stopPropagation();open(pop.hidden)};
document.addEventListener("click",e=>{if(!w.contains(e.target))open(false)});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!pop.hidden){open(false);b.focus()}});
})()</script>'''.replace('SEARCH', ICONS['search']).replace('AA', ICONS['aa'])

# ===== التذييل الموحّد لصفحات .site (الحساب، البحث، 404) — 2026-12-13 =====
# نفس أقسام تذييل الرئيسية، بروابط تعمل من أي صفحة.
FOOTER = '''<footer class="qfoot band"><div class="in">
  <div class="about"><a class="logo" href="./"><svg class="qa-logo" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 33c-4.5-2.6-10-3.2-16-2V14.5c6-1.4 11.5-.6 16 2.2z" class="bk" fill="#177a41"/><path d="M20 33c4.5-2.6 10-3.2 16-2V14.5c-6-1.4-11.5-.6-16 2.2z" class="bk" fill="#177a41"/><path d="M20 16.7V33" stroke="#fff" stroke-width="1.2" opacity=".55"/><path d="M7.5 19.5c3.5-.6 6.8-.2 9.5 1M7.5 23.5c3.5-.6 6.8-.2 9.5 1M32.5 19.5c-3.5-.6-6.8-.2-9.5 1M32.5 23.5c-3.5-.6-6.8-.2-9.5 1" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".5" fill="none"/><path d="M20 16.5V9" stroke="#3fae6a" stroke-width="1.8" stroke-linecap="round"/><path d="M20 11.5c-1-3.6-4-5.6-7.6-5.2.6 3.6 3.8 5.8 7.6 5.2z" fill="#3fae6a"/><path d="M20 9.5c.8-3.6 3.6-5.8 7.2-5.6-.4 3.6-3.4 6-7.2 5.6z" fill="#3fae6a"/></svg><span>اقرأ وارتقِ</span></a><p>«اقرأ وارتقِ ورتّل كما كنت ترتّل في الدنيا، فإنّ منزلتك عند آخر آية تقرؤها». رواه أبو داود والترمذي.</p></div>
  <div><h4>تعلّم</h4><a href="hifz.html#learn">احفظ</a><a href="hifz.html#test">سمّع</a><a href="hifz.html#understand">افهم</a><a href="hifz.html#review">راجع</a></div>
  <div><h4>للعائلة</h4><a href="./#family">لوليّ الأمر</a><a href="halaqa.html">لمعلّم القرآن</a><a href="account.html">حسابي</a><a href="./#daily">اختبر حفظك</a></div>
  <div><h4>عن الموقع</h4><a href="./#share">شارك الموقع</a><a class="inst" href="install.html">ثبّت التطبيق</a><a href="search.html">ابحث في القرآن</a><a href="./#ideas">اقترح فكرة أو أبلغ عن خطأ</a></div>
  <div class="legal">النص القرآني بالرسم العثماني، والتفسير الميسّر من مجمع الملك فهد.</div>
</div></footer>'''
FOOT_CSS = '''
.qfoot{background:var(--field);color:var(--ink);font-size:var(--fs-body,1rem);border-top:1px solid var(--line);padding-block:44px 28px!important;margin-top:clamp(28px,5vw,56px)}
.qfoot .in{display:grid!important;grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(0,1fr));gap:24px;align-items:start}
.qfoot h4{margin:0 0 8px;font-size:var(--fs-body,1rem)}
.qfoot a{display:block;text-decoration:none;color:var(--soft);padding:3px 0}
.qfoot a:hover{color:var(--p)}
.qfoot .logo{display:flex;align-items:center;gap:8px;color:var(--p);font:800 1.3rem "Baloo Bhaijaan 2",sans-serif}
.qfoot .logo svg{width:34px;height:34px}
.qfoot .about p{color:var(--soft);margin:6px 0 0}
.qfoot .legal{grid-column:1/-1;border-top:1px solid var(--line);padding-top:14px;color:var(--soft);font-size:var(--fs-sm,.9rem)}
@media(max-width:900px){.qfoot .in{grid-template-columns:repeat(3,minmax(0,1fr))}.qfoot .about{grid-column:1/-1}}
@media(max-width:560px){.qfoot .in{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.qfoot{padding-bottom:96px!important}}
'''

def inject_footer(html):
    assert html.count('</body>') == 1
    return html.replace('</style>', FOOT_CSS + '</style>', 1).replace('</body>', FOOTER + '\n</body>', 1)
