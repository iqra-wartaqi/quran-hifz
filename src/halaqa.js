/* ===== حلقتي: سجلّ المعلّم على جهازه وحده (localStorage: qa-halaqa). لا يُرسل شيء إلى الخادم =====
   D={v,name,st:[{id,n,hw:{s,a,b,t},at:{يوم:'p'|'a'|'e'},rec:[{id,d,s,a,b,g,e:[[آية,كلمة,نوع]],f:[آيات لم تُحفظ],t:ملاحظة}]}]}
   الأنواع: m حفظ، h تشكيل، j تجويد. g: 2 أتقن، 1 حفظ مع أخطاء، 0 يعيد */
/* أكثر من حلقة على الجهاز نفسه: qa-halaqat=[{id,n}]، والأولى تبقى في qa-halaqa كما كانت */
let HI=QA.ls.get("qa-halaqa-cur")||"";const HL=()=>QA.J("qa-halaqat",[{id:"",n:""}]),hk=id=>"qa-halaqa"+(id?":"+id:"");if(!HL().some(h=>h.id==HI))HI="";
const KN={m:"حفظ",h:"تشكيل",j:"تجويد"},GN=["يعيد","حفظ مع أخطاء","أتقن"],AN={p:"حاضر",a:"غائب",e:"معذور"};
const {SUR,esc,today,num}=QA,V=$("#hqV");
let D=QA.J(hk(HI),null)||{v:1,name:"",st:[]},tab="day",cur=null,flash="";
const save=()=>{try{localStorage.setItem(hk(HI),JSON.stringify(D));return true}catch(e){msg("لم يُحفظ: امتلأت ذاكرة المتصفح. نزّل نسخة ثم احذف السجلات القديمة.",1);return false}};
const msg=(t,bad)=>{const m=$("#hqMsg");m.textContent=t||"";m.className="hq-msg"+(bad?" bad":"")};
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sn=n=>(SUR[n-1]||[])[1]||"",sc=n=>(SUR[n-1]||[])[2]||0,rng=x=>`سورة ${sn(x.s)}، ${x.a==x.b?`الآية ${num(x.a)}`:`الآيات ${num(x.a)} إلى ${num(x.b)}`}`;
const dt=d=>{try{return new Intl.DateTimeFormat("ar-u-nu-latn",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"}).format(new Date(d*864e5))}catch(e){return String(d)}};
const T=()=>today(),stu=id=>D.st.find(x=>x.id==id);
const surOpts=s=>SUR.map(([n,m])=>`<option value="${n}"${n==s?" selected":""}>${num(n)}. ${m}</option>`).join("");
/* الكلمات المتكررة الخطأ: في آخر 10 تسميعات */
function weak(x){const m={};x.rec.slice(-10).forEach(r=>r.e.forEach(([a,w,k])=>{if(k!="j"){const y=`${r.s}:${a}:${w}`;m[y]=(m[y]||0)+1}}));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,8)}
const QC={};async function sura(n){if(QC[n])return QC[n];const r=await fetch(`q/${String(n).padStart(3,"0")}.json`);if(!r.ok)throw 0;return QC[n]=await r.json()}
/* كلمات أخطأ فيها طالبان فأكثر في آخر 30 يوماً: يصحّحها المعلّم للجميع مرة واحدة */
function shared(){const m={},t=T();D.st.forEach(x=>{const own=new Set();x.rec.filter(r=>r.d>t-30).forEach(r=>r.e.forEach(([a,w,k])=>{if(k!="j")own.add(`${r.s}:${a}:${w}`)}));own.forEach(k=>m[k]=(m[k]||0)+1)});return Object.entries(m).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,10)}
/* مدة لم يسمّع فيها: تنبيه للمعلّم لا عقوبة */
const idle=x=>{const l=x.rec[x.rec.length-1];return l?T()-l.d:null};
const switcher=()=>{const L0=HL();return L0.length>1?`<label class="hq-sw">الحلقة<select id="hqSel">${L0.map(h=>`<option value="${h.id}"${h.id==HI?" selected":""}>${esc(h.id==HI?(D.name||h.n||"حلقة 1"):(h.n||"حلقة 1"))}</option>`).join("")}</select></label>`:""};
/* ---- اليوم ---- */
function vDay(){if(!D.st.length)return switcher()+`<div class="hq-card"><h3 style="margin-top:0">ابدأ بإضافة طلابك</h3><p>اكتب اسماً في كل سطر. يكفي الاسم الأول أو لقب أو رقم، ولا تكتب الاسم الكامل ولا رقم هاتف.</p><textarea id="hqAdd" rows="5" aria-label="أسماء الطلاب" placeholder="طالب 1&#10;طالب 2"></textarea><div class="hq-bar"><button class="btn" data-a="add">أضف الطلاب</button></div></div>${limits()}`;
  const t=T(),n=k=>D.st.filter(x=>(x.at||{})[t]==k).length;
  return switcher()+`<div class="hq-bar"><b>${dt(t)}</b><span class="muted">حاضر ${num(n("p"))}، غائب ${num(n("a"))}، معذور ${num(n("e"))}، من ${num(D.st.length)}</span></div>
  <ul class="hq-list">${D.st.map(x=>{const r=x.rec[x.rec.length-1],done=x.rec.some(y=>y.d==t);return `<li data-id="${x.id}"><div><b class="nm2">${esc(x.n)}</b>${done?' <span class="muted">✓ سمّع اليوم</span>':idle(x)>=7?` <span class="hq-idle">لم يسمّع منذ ${QA.count(idle(x),["يوم","يومين","أيام","يوماً"])}</span>`:""}
    <small>${x.hw?`الواجب: ${rng(x.hw)}${x.hw.t?` (${esc(x.hw.t)})`:""}`:"لا واجب محدّداً"}</small>${r?`<small>آخر تسميع: ${rng(r)}، ${GN[r.g]}، ${dt(r.d)}</small>`:""}</div>
    <div class="do"><span class="hq-seg" role="group" aria-label="حضور ${esc(x.n)}">${Object.entries(AN).map(([k,l])=>`<button data-at="${k}" aria-pressed="${(x.at||{})[t]==k}">${l}</button>`).join("")}</span><button class="btn s" data-a="rec">استمع إليه</button></div></li>`}).join("")}</ul>`}
const limits=()=>`<div class="hq-note"><b>حدود هذه الصفحة</b><br>السجل على هذا الجهاز وهذا المتصفح وحدهما، ولا يصل إلى خادمنا ولا إلى أجهزة الطلاب. إن مُسحت بيانات المتصفح ضاع السجل، فنزّل نسخة كل أسبوع من «الطلاب والنسخ». ولا تُغني علامات الصفحة عن حكمك: أنت من يقرّر إتقان الطالب.</div>`;
/* ---- الاستماع ---- */
let L=null;
function vRec(){const x=stu(cur);if(!L){const h=x.hw,l=x.rec[x.rec.length-1];L={s:h?h.s:l?l.s:114,a:h?h.a:1,b:h?h.b:Math.min(5,sc(l?l.s:114)),mk:{},fg:new Set(),t:""}}
  return `<div class="hq-bar"><button class="btn o s" data-a="back">رجوع</button><h2 style="margin:0">${esc(x.n)}</h2></div>
  <div class="hq-card"><div class="hq-f"><label>السورة<select id="rS">${surOpts(L.s)}</select></label><label>من الآية<input type="number" id="rA" min="1" max="${sc(L.s)}" value="${L.a}" inputmode="numeric"></label><label>إلى الآية<input type="number" id="rB" min="1" max="${sc(L.s)}" value="${L.b}" inputmode="numeric"></label></div>
  <p class="muted" style="margin:12px 0 0">اضغط الكلمة مرة لخطأ الحفظ، ومرتين للتشكيل، وثلاثاً للتجويد، ورابعة لتزيل العلامة. واضغط رقم الآية إن لم يحفظها.</p>
  <div class="hq-q" id="rQ"><p class="muted">تُحمَّل الآيات…</p></div><div id="rSum"></div></div>`}
async function drawQ(){const q=$("#rQ");if(!q)return;const s=L.s,a=L.a,b=L.b;let d;try{d=await sura(s)}catch(e){q.innerHTML='<p class="muted">تعذّر تحميل السورة. تحقّق من الإنترنت.</p>';return}
  if(!$("#rQ")||s!=L.s||a!=L.a||b!=L.b)return;let h="";
  for(let i=a;i<=b;i++)h+=QH.words(d.v[i-1]).map((w,k)=>{const m=L.mk[i+"|"+k]||"";return `<span class="w${m?" k"+m:""}" role="button" tabindex="0" data-w="${i}|${k}"${m?` title="${KN[m]}"`:""}>${esc(QH.show(w))}</span>`}).join(" ")+` <span class="n${L.fg.has(i)?" fg":""}" role="button" tabindex="0" data-n="${i}">﴿${num(i)}﴾</span> `;
  q.innerHTML=h;sum()}
const cnt=k=>Object.values(L.mk).filter(x=>x==k).length;
/* اقتراح النتيجة، والقرار للمعلّم */
function propose(){const n=L.b-L.a+1,bad=cnt("m")+cnt("h");return L.fg.size>n*.3||bad>n*1.5?0:bad||L.fg.size?1:2}
function sum(){const g=L.g??propose(),x=stu(cur);$("#rSum").innerHTML=`<p class="hq-key"><span class="hq-q km" style="font:inherit;padding:2px 10px">حفظ ${num(cnt("m"))}</span><span class="hq-q kh" style="font:inherit;padding:2px 10px">تشكيل ${num(cnt("h"))}</span><span class="hq-q kj" style="font:inherit;padding:2px 10px">تجويد ${num(cnt("j"))}</span><span>آيات لم تُحفظ: ${num(L.fg.size)}</span></p>
  <p style="margin:0 0 6px"><b>قرارك</b> <span class="muted">(نقترح: ${GN[propose()]})</span></p><div class="hq-seg" id="rG">${[2,1,0].map(k=>`<button data-g="${k}" aria-pressed="${g==k}">${GN[k]}</button>`).join("")}</div>
  <label style="display:grid;gap:5px;margin-top:12px;font-weight:700">ملاحظة (اختيارية)<input type="text" id="rT" maxlength="200" value="${esc(L.t)}"></label>
  <h3>الواجب القادم</h3><div class="hq-f"><label>السورة<select id="wS"><option value="">بلا واجب</option>${surOpts(g==0?L.s:L.b<sc(L.s)?L.s:Math.max(1,L.s-1))}</select></label><label>من الآية<input type="number" id="wA" min="1" inputmode="numeric" value="${g==0?L.a:L.b<sc(L.s)?L.b+1:1}"></label><label>إلى الآية<input type="number" id="wB" min="1" inputmode="numeric" value="${g==0?L.b:L.b<sc(L.s)?Math.min(sc(L.s),L.b+(L.b-L.a+1)):Math.min(sc(Math.max(1,L.s-1)),L.b-L.a+1)}"></label><label>النوع<select id="wT"><option value="">حفظ جديد</option><option${g<2?" selected":""}>مراجعة</option></select></label></div>
  <div class="hq-bar"><button class="btn" data-a="saverec">احفظ النتيجة والواجب</button></div>`;
  $("#rT").oninput=e=>{L.t=e.target.value}}
/* رمز النتيجة للطالب: يفتحه في موقعه فيُضاف التسميع إلى سجله بموافقته. لا اسم فيه */
function codeOf(r){const o={v:1,i:r.id,s:r.s,a:r.a,b:r.b,d:r.d,e:r.e,f:r.f};return QA.CFG.siteUrl+"hifz.html#teacher="+btoa(JSON.stringify(o)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
/* ---- التقارير ---- */
function repText(x){const t=T(),R=x.rec.filter(r=>r.d>t-30),at=Object.entries(x.at||{}).filter(([d])=>+d>t-30),c=k=>at.filter(y=>y[1]==k).length;
  return `تقرير ${x.n} في الحلقة${D.name?` (${D.name})`:""}، آخر 30 يوماً:\nالحضور: ${c("p")}، الغياب: ${c("a")}، بعذر: ${c("e")}\nالتسميع: ${R.length} (أتقن ${R.filter(r=>r.g==2).length}، حفظ مع أخطاء ${R.filter(r=>r.g==1).length}، يعيد ${R.filter(r=>r.g==0).length})`+(R.length?`\nآخر تسميع: ${rng(R[R.length-1])}، ${GN[R[R.length-1].g]}${R[R.length-1].t?`. ${R[R.length-1].t}`:""}`:"")+(x.hw?`\nالواجب: ${rng(x.hw)}${x.hw.t?` (${x.hw.t})`:""}`:"")}
function vRep(){if(!D.st.length)return `<p class="muted">أضف طلابك أولاً من صفحة «اليوم».</p>`;const t=T();if(cur&&stu(cur))return vOne(stu(cur));
  return `<div class="hq-card hq-wrap"><h2 style="margin-top:0">${esc(D.name||"الحلقة")}: آخر 30 يوماً</h2><table class="hq-t"><thead><tr><th>الطالب</th><th>الحضور</th><th>الغياب</th><th>التسميع</th><th>أتقن</th><th>يعيد</th><th>آخر تسميع</th><th class="noprint"></th></tr></thead><tbody>${D.st.map(x=>{const R=x.rec.filter(r=>r.d>t-30),at=Object.entries(x.at||{}).filter(([d])=>+d>t-30),c=k=>at.filter(y=>y[1]==k).length,l=x.rec[x.rec.length-1];
    return `<tr data-id="${x.id}"><td><b>${esc(x.n)}</b></td><td>${num(c("p"))}</td><td>${num(c("a"))}</td><td>${num(R.length)}</td><td>${num(R.filter(r=>r.g==2).length)}</td><td>${num(R.filter(r=>r.g==0).length)}</td><td>${l?`${rng(l)}<br><span class="muted">${dt(l.d)}</span>`:"لم يسمّع بعد"}</td><td class="noprint"><button class="btn o s" data-a="one">التفصيل</button></td></tr>`}).join("")}</tbody></table></div>
  <div class="hq-bar noprint"><button class="btn o s" data-a="print">اطبع</button><button class="btn o s" data-a="csv">نزّل جدول CSV لبرنامج Excel</button></div>${(W=>W.length?`<div class="hq-card"><h3 style="margin-top:0">كلمات أخطأ فيها أكثر من طالب</h3><p class="muted">اقرأها على الحلقة كلها مرة، فذلك أيسر من تصحيحها لكل طالب.</p>${W.map(([k,n])=>`<span class="muted" data-wk="${k}" data-n="${n}" data-u="st"></span>`).join(" ")}</div>`:"")(shared())}${trial()}<p class="muted noprint">لا يرتّب التقرير الطلاب من الأفضل إلى الأضعف. قارن الطالب بنفسه لا بغيره.</p>`}
/* مؤشرات تجربة الحلقة: أرقام من السجل نفسه، يُقرَّر بها التوسع أو التعديل (docs/HALAQA-PLAN.md) */
function trial(){const t=T(),rec=D.st.flatMap(x=>x.rec.map(r=>r)),days=new Set(rec.map(r=>r.d)),R30=rec.filter(r=>r.d>t-30),W=R30.filter(r=>"w"in r);if(days.size<3)return"";
  const act=D.st.filter(x=>x.rec.some(r=>r.d>t-14)).length,re=D.st.flatMap(x=>x.rec.filter((r,i)=>x.rec.slice(0,i).some(q=>q.s==r.s&&q.a<=r.b&&q.b>=r.a&&r.d-q.d>=5)&&r.d>t-30));
  const row=(a,b)=>`<tr><td>${a}</td><td><b>${b}</b></td></tr>`;
  return `<div class="hq-card hq-wrap"><h3 style="margin-top:0">مؤشرات الحلقة، آخر 30 يوماً</h3><table class="hq-t"><tbody>${row("أيام فيها تسميع",num(new Set(R30.map(r=>r.d)).size))}${row("طلاب سمّعوا في آخر أسبوعين",`${num(act)} من ${num(D.st.length)}`)}${W.length?row("سمّعوا الواجب كاملاً",`${num(W.filter(r=>r.w).length)} من ${num(W.length)}`):""}${re.length?row("ثبات ما سُمّع قبل 5 أيام أو أكثر (أتقن أو حفظ مع أخطاء)",`${num(re.filter(r=>r.g>0).length)} من ${num(re.length)}`):""}</tbody></table></div>`}
function vOne(x){const W=weak(x);return `<div class="hq-bar noprint"><button class="btn o s" data-a="back">كل الطلاب</button><button class="btn o s" data-a="print">اطبع</button><button class="btn o s" data-a="copyrep">انسخ التقرير لوليّ الأمر</button></div>
  <div class="hq-card hq-wrap"><h2 style="margin-top:0">${esc(x.n)}</h2><p style="white-space:pre-line">${esc(repText(x).split("\n").slice(1).join("\n"))}</p>
  <h3>كلمات تكرّر فيها الخطأ</h3><div id="wk">${W.length?W.map(([k,n])=>`<span class="muted" data-wk="${k}" data-n="${n}"></span>`).join(" "):'<p class="muted">لا شيء في آخر 10 تسميعات.</p>'}</div>
  <h3>سجل التسميع</h3><table class="hq-t"><thead><tr><th>اليوم</th><th>الموضع</th><th>النتيجة</th><th>الأخطاء</th><th>ملاحظة</th><th class="noprint"></th></tr></thead><tbody>${x.rec.slice().reverse().slice(0,60).map(r=>{const c=k=>r.e.filter(y=>y[2]==k).length;return `<tr data-r="${r.id}"><td>${dt(r.d)}</td><td>${rng(r)}</td><td>${GN[r.g]}</td><td>حفظ ${num(c("m"))}، تشكيل ${num(c("h"))}، تجويد ${num(c("j"))}${r.f.length?`، لم يحفظ الآيات ${r.f.map(num).join("، ")}`:""}</td><td>${esc(r.t||"")}</td><td class="noprint"><button class="btn o s" data-a="code">رمز للطالب</button></td></tr>`}).join("")||'<tr><td colspan="6">لا تسميع بعد.</td></tr>'}</tbody></table></div><div id="hqCode"></div>`}
async function fillWeak(){for(const e of document.querySelectorAll("[data-wk]")){const [s,a,w]=e.dataset.wk.split(":").map(Number);try{const d=await sura(s);e.className="";e.innerHTML=`<span style="display:inline-block;border:1px solid var(--line);border-radius:8px;padding:4px 12px;margin:4px"><span style="font-family:'KFGQPC Hafs','Amiri Quran',serif;font-size:1.3rem">${esc(QH.show(QH.words(d.v[a-1])[w]||""))}</span> <small class="muted">${sn(s)} ${num(a)}، ${e.dataset.u?QA.count(+e.dataset.n,["طالب","طالبان","طلاب","طالباً"]):QA.count(+e.dataset.n,["مرة","مرتان","مرات","مرة"])}</small></span>`}catch(_){}}}
/* ---- الطلاب والنسخ ---- */
function vSet(){return switcher()+`<div class="hq-card"><h3 style="margin-top:0">الحلقة</h3><label style="display:grid;gap:5px;font-weight:700">اسم الحلقة (اختياري)<input type="text" id="hqName" maxlength="60" value="${esc(D.name)}"></label><div class="hq-bar"><button class="btn o s" data-a="newh">أضف حلقة أخرى</button></div><p class="muted" style="margin:0">لكل حلقة طلابها وسجلها ونسختها الاحتياطية.</p></div>
  <div class="hq-card"><h3 style="margin-top:0">إضافة طلاب</h3><p class="muted">اسم في كل سطر. يكفي الاسم الأول أو لقب أو رقم.</p><textarea id="hqAdd" rows="3" aria-label="أسماء الطلاب"></textarea><div class="hq-bar"><button class="btn" data-a="add">أضف الطلاب</button></div></div>
  ${D.st.length?`<ul class="hq-list" style="margin-bottom:12px">${D.st.map(x=>`<li data-id="${x.id}"><input type="text" data-ren maxlength="30" value="${esc(x.n)}" aria-label="اسم الطالب"><div class="do"><button class="btn o s d" data-a="del">احذف الطالب وسجله</button></div></li>`).join("")}</ul>`:""}
  <div class="hq-card"><h3 style="margin-top:0">نسخة احتياطية</h3><p>نزّل نسخة واحفظها في مكان آمن، أو انقلها إلى جهاز آخر واسترجعها منه.</p><div class="hq-bar"><button class="btn o s" data-a="exp">نزّل نسخة</button><label class="btn o s" style="cursor:pointer">استرجع نسخة<input type="file" id="hqImp" accept=".json,application/json" hidden></label></div></div>${limits()}`}
function draw(){document.querySelectorAll("[data-tab2]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab2==tab));
  V.innerHTML=tab=="day"?(cur?vRec():vDay()):tab=="rep"?vRep():vSet();msg(flash);flash="";if(tab=="day"&&cur)drawQ();if(tab=="rep")fillWeak()}
const dl=(name,txt,type)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const clampR=()=>{const m=sc(L.s);L.a=Math.max(1,Math.min(m,L.a||1));L.b=Math.max(L.a,Math.min(m,L.b||L.a,L.a+59))};
document.querySelector(".hq-tabs").onclick=e=>{const b=e.target.closest("[data-tab2]");if(b){tab=b.dataset.tab2;cur=null;L=null;draw()}};
function tapW(e){const w=e.target.closest("[data-w]"),n=e.target.closest("[data-n]");if(!L)return false;
  if(w&&$("#rQ").contains(w)){const k=w.dataset.w,v={"":"m",m:"h",h:"j",j:""}[L.mk[k]||""];if(v)L.mk[k]=v;else delete L.mk[k];w.className="w"+(v?" k"+v:"");w.title=KN[v]||"";sum();return true}
  if(n&&$("#rQ").contains(n)){const i=+n.dataset.n;L.fg.has(i)?L.fg.delete(i):L.fg.add(i);n.classList.toggle("fg",L.fg.has(i));sum();return true}return false}
V.onkeydown=e=>{if((e.key=="Enter"||e.key==" ")&&e.target.matches("[data-w],[data-n]")){e.preventDefault();tapW(e)}};
V.onclick=async e=>{if(L&&$("#rQ")&&tapW(e))return;
  const li=e.target.closest("[data-id]"),x=li&&stu(li.dataset.id),at=e.target.closest("[data-at]"),g=e.target.closest("[data-g]"),b=e.target.closest("[data-a]");
  if(at&&x){const t=T();x.at=x.at||{};if(x.at[t]==at.dataset.at)delete x.at[t];else x.at[t]=at.dataset.at;for(const d in x.at)if(+d<t-400)delete x.at[d];save();draw();return}
  if(g&&L){L.g=+g.dataset.g;sum();return}
  if(!b)return;const a=b.dataset.a;
  if(a=="add"){const N=$("#hqAdd").value.split("\n").map(s=>s.trim().replace(/\s+/g," ").slice(0,30)).filter(Boolean);if(!N.length)return msg("اكتب اسماً واحداً على الأقل.",1);let k=0;N.forEach(n=>{if(D.st.length<200&&!D.st.some(y=>y.n==n)){D.st.push({id:rid(),n,at:{},rec:[]});k++}});save();flash=k?`أُضيف ${QA.count(k,["طالب واحد","طالبان","طلاب","طالباً"])}.`:"هذه الأسماء موجودة.";return draw()}
  if(a=="newh"){const L0=HL();if(L0.length>=12)return msg("أقصى عدد 12 حلقة على الجهاز.",1);L0.forEach(h=>{if(h.id==HI)h.n=D.name||h.n||"حلقة 1"});const id=rid();L0.push({id,n:`حلقة ${L0.length+1}`});QA.ls.set("qa-halaqat",JSON.stringify(L0));openH(id);D.name=L0[L0.length-1].n;save();flash="أُضيفت الحلقة. اكتب اسمها وأضف طلابها.";return draw()}
  if(a=="rec"){cur=x.id;L=null;x.at=x.at||{};if(!x.at[T()]){x.at[T()]="p";save()}draw();scrollTo(0,0);return}
  if(a=="back"){cur=null;L=null;return draw()}
  if(a=="one"){cur=x.id;return draw()}
  if(a=="print")return print();
  if(a=="saverec"){const y=stu(cur),s=+$("#wS").value,H=y.hw;const r={id:rid(),d:T(),s:L.s,a:L.a,b:L.b,g:L.g??propose(),e:Object.entries(L.mk).map(([k,v])=>[...k.split("|").map(Number),v]),f:[...L.fg],t:L.t.trim()};if(H)r.w=H.s==r.s&&r.a<=H.a&&r.b>=H.b?1:0;   // هل سمّع الواجب كاملاً؟
    y.rec.push(r);if(y.rec.length>400)y.rec=y.rec.slice(-400);
    if(s){const m=sc(s),wa=Math.max(1,Math.min(m,+$("#wA").value||1));y.hw={s,a:wa,b:Math.max(wa,Math.min(m,+$("#wB").value||wa)),t:$("#wT").value}}else delete y.hw;
    if(save()){flash=`حُفظت نتيجة ${y.n}.`;cur=null;L=null;draw();scrollTo(0,0)}return}
  if(a=="code"){const y=stu(cur),r=y.rec.find(z=>z.id==b.closest("[data-r]").dataset.r),u=codeOf(r);$("#hqCode").innerHTML=`<div class="hq-card"><h3 style="margin-top:0">رمز النتيجة</h3><p>أرسل هذا الرابط إلى الطالب أو وليّ أمره. إذا فتحه على جهازه ووافق أُضيفت نتيجة التسميع إلى سجله. ليس في الرابط اسم.</p><div class="hq-code">${esc(u)}</div><div class="hq-bar"><button class="btn s" data-a="copy">انسخ الرابط</button></div></div>`;$("#hqCode").dataset.u=u;$("#hqCode").scrollIntoView({block:"center"});return}
  if(a=="copy"||a=="copyrep"){const t=a=="copy"?$("#hqCode").dataset.u:repText(stu(cur));try{await navigator.clipboard.writeText(t);msg("نُسخ. الصقه في الرسالة.")}catch(_){msg("لم ينجح النسخ. حدّد النص وانسخه بنفسك.",1)}return}
  if(a=="csv"){const q=s=>{s=String(s??"");if(/^[=+\-@\t]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`},R=[["الطالب","التاريخ","السورة","من","إلى","النتيجة","أخطاء الحفظ","أخطاء التشكيل","ملاحظات التجويد","آيات لم تُحفظ","ملاحظة"]];
    D.st.forEach(y=>y.rec.forEach(r=>{const c=k=>r.e.filter(z=>z[2]==k).length;R.push([y.n,new Date(r.d*864e5).toISOString().slice(0,10),sn(r.s),r.a,r.b,GN[r.g],c("m"),c("h"),c("j"),r.f.join(" "),r.t])}));dl("halaqa.csv","\ufeff"+R.map(r=>r.map(q).join(",")).join("\r\n"),"text/csv;charset=utf-8");return}
  if(a=="exp"){dl("halaqa-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({app:"iqra-halaqa",data:D}),"application/json");return}
  if(a=="del"){if(!b.dataset.c){b.dataset.c=1;b.textContent="يُحذف السجل كله. اضغط للتأكيد";return}D.st=D.st.filter(y=>y!=x);save();flash="حُذف الطالب وسجله.";return draw()}};
function openH(id){HI=id;QA.ls.set("qa-halaqa-cur",id);D=QA.J(hk(id),null)||{v:1,name:"",st:[]};cur=null;L=null}
V.onchange=async e=>{const t=e.target;if(t.id=="hqSel"){openH(t.value);return draw()}
  if(L&&/^r[SAB]$/.test(t.id)){const o=JSON.stringify([L.s,L.a,L.b]);if(t.id=="rS"){L.s=+t.value;L.a=1;L.b=Math.min(5,sc(L.s))}else{L[t.id=="rA"?"a":"b"]=+t.value;if(t.id=="rA"&&L.b<L.a)L.b=L.a}clampR();if(o!=JSON.stringify([L.s,L.a,L.b])){for(const k in L.mk){const i=+k.split("|")[0];if(t.id=="rS"||i<L.a||i>L.b)delete L.mk[k]}L.fg=new Set([...L.fg].filter(i=>t.id!="rS"&&i>=L.a&&i<=L.b));L.g=undefined}
    $("#rA").value=L.a;$("#rB").value=L.b;$("#rA").max=$("#rB").max=sc(L.s);drawQ();return}
  if(t.id=="hqName"){D.name=t.value.trim();save();msg("حُفظ.");return}
  if(t.matches("[data-ren]")){const x=stu(t.closest("[data-id]").dataset.id),n=t.value.trim();if(n){x.n=n;save();msg("حُفظ.")}else t.value=x.n;return}
  if(t.id=="hqImp"&&t.files[0]){try{const o=JSON.parse(await t.files[0].text());if(o.app!="iqra-halaqa"||!o.data||!Array.isArray(o.data.st))throw 0;let k=0;
      o.data.st.forEach(y=>{if(!y||typeof y.n!="string"||!Array.isArray(y.rec))return;const rec=y.rec.filter(r=>r&&SUR[r.s-1]&&r.a>=1&&r.b>=r.a&&r.b<=sc(r.s)&&Array.isArray(r.e)&&Array.isArray(r.f)&&GN[r.g]).map(r=>({id:/^\w{1,24}$/.test(r.id)?r.id:rid(),d:+r.d||0,s:+r.s,a:+r.a,b:+r.b,g:+r.g,e:r.e.filter(z=>Array.isArray(z)&&KN[z[2]]).map(z=>[+z[0],+z[1],z[2]]),f:r.f.map(Number),t:String(r.t||"").slice(0,200)}));
        const hw=y.hw&&SUR[y.hw.s-1]?{s:+y.hw.s,a:+y.hw.a||1,b:+y.hw.b||1,t:String(y.hw.t||"").slice(0,20)}:undefined,id=/^\w{1,24}$/.test(y.id)?y.id:rid(),at={};for(const d in y.at||{})if(AN[y.at[d]]&&+d)at[+d]=y.at[d];const c=stu(id);
        if(!c)D.st.push({id,n:y.n.slice(0,30),at,rec,hw});else{const have=new Set(c.rec.map(r=>r.id));c.rec=c.rec.concat(rec.filter(r=>!have.has(r.id))).sort((p,q)=>p.d-q.d);c.at=Object.assign(at,c.at);if(!c.hw)c.hw=hw}k++});
      if(!D.name)D.name=String(o.data.name||"").slice(0,60);save();flash=`استُرجعت بيانات ${QA.count(k,["طالب واحد","طالبين","طلاب","طالباً"])}، ودُمجت مع الموجود.`;draw()}catch(_){msg("هذا الملف ليس نسخة من صفحة الحلقة.",1)}}};
draw();
