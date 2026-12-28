/* ===== نقاطي ومتجري في الرئيسية (2026-12-14) ===== wallet.js يحسب، وهنا العرض والشراء */
const COIN='<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#e0b44c"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/><path d="M12 7.5l1.3 2.7 3 .4-2.2 2 .6 2.9-2.7-1.5-2.7 1.5.6-2.9-2.2-2 3-.4z" fill="#fff"/></svg>';
const WCNT=(()=>{const o={};QA.SUR.forEach(([n,,c])=>o[n]=c);return o})();
const wPts=n=>QA.num(n)+" "+(n>=3&&n<=10?"نقاط":"نقطة");
function wLoad(W){return QA.J(QA.progKey(W.pid),{})}
function wSave(W,S){QA.ls.set(QA.progKey(W.pid),JSON.stringify(S));if(window.QA_CLOUD)QA_CLOUD.push(W.pid||"")}
function wToast(m){let t=document.getElementById("wToast");if(!t){t=document.createElement("div");t.id="wToast";t.className="wtoast";t.setAttribute("role","status");document.body.appendChild(t)}
  t.innerHTML=COIN+"<span>"+m+"</span>";t.hidden=false;clearTimeout(wToast.t);wToast.t=setTimeout(()=>t.hidden=true,3200)}
function wStatus(c){
  if(c.frozen)return `<p class="wfz"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg><span>نقاطك مجمّدة لأنك غبت يوماً. احفظ أو راجع ${c.need==1?"يوماً واحداً بعد":c.need==2?"يومين متتاليين":QA.num(c.need)+" أيام متتالية"} لتعود إليك.</span></p>`;
  if(c.mult>1)return `<p class="wok">مكافأة المواظبة: نقاطك اليوم <b>×${QA.num(c.mult)}</b>${c.actToday?"":" إن أنهيت مراجعتك"}.${c.nextMult?` ومن اليوم ${QA.num(c.nextMult[0])} تصير ×${QA.num(c.nextMult[1])}.`:""}</p>`;
  return `<p class="wok">${c.nextMult?`إن واظبت حتى اليوم ${QA.num(c.nextMult[0])} تصير نقاطك ×${QA.num(c.nextMult[1])}.`:""}</p>`}
/* الشريط في «خطة اليوم» */
function drawWallet(W){
  const bar=$("#walBar");if(bar)bar.hidden=!W;
  drawShop(W);if(!W||!window.QAW)return;
  const S=wLoad(W);
  const c=QAW.calc(S,WCNT);
  bar.innerHTML=`<div class="wb">${COIN}<b>${QA.num(c.bal)}</b><span>نقطة في رصيدك${c.todayPts?` · اليوم +${QA.num(c.todayPts)}`:""}</span></div>${wStatus(c)}<p class="wh">إنهاء المراجعة +${QA.num(QAW.CFG.review)}، والحفظ الجديد +${QA.num(QAW.CFG.task)}.</p><a class="btn o sm" href="#shop">المتجر</a>`;
  bar.classList.toggle("frozen",c.frozen);
  try{QAW.badge()}catch(_){}
}
/* «نقاطي ومتجري» في صفحة تقدّمي */
function drawShop(W){
  const box=$("#shopBody");if(!box)return;
  if(!W||!window.QAW){box.innerHTML=`<div class="card wguest"><h3>سجّل باسمك لتجمع النقاط</h3><p class="dsub">تجمع النقاط بالمراجعة والحفظ والإتقان، وتشتري بها هنا صوراً جديدة وألواناً لصفحة مصحفك.</p><button class="btn" type="button" data-who>سجّل وابدأ</button></div>`;return}
  const S=wLoad(W),c=QAW.calc(S,WCNT),own=(S.w&&S.w.own)||{},eqBg=(S.w&&S.w.eq&&S.w.eq.bg)||"",cfg=QAW.CFG;
  const g=W.g||"";const avs=QAW.ITEMS.filter(x=>x.k=="av"&&(!g||x.g==g)),bgs=QAW.ITEMS.filter(x=>x.k=="bg");
  const btn=it=>{const on=it.k=="av"?W.av==it.id:eqBg==it.id;
    if(own[it.id])return on?`<span class="won">تستعمله الآن</span>`:`<button class="btn o sm" type="button" data-wuse="${it.id}">استعمله</button>`;
    const why=c.frozen?"مجمّدة":c.bal<it.p?`ينقصك ${QA.num(it.p-c.bal)}`:"";
    return `<button class="btn sm" type="button" data-wbuy="${it.id}"${why?" disabled":""}>${COIN}${QA.num(it.p)}</button>${why?`<small class="wwhy">${why}</small>`:""}`};
  const DN=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],t=QA.today();
  const hist=c.hist.slice(-7).reverse().map(h=>{const x=h.x||{},parts=[x.l?"دخول":"",x.h?"حفظ اليوم":"",x.n?"مراجعة قريبة":"",x.r?"مراجعة بعيدة":"",x.f?"افهم":"",x.m?`إتقان ${QA.num(x.m)}`:"",h.sur?"إتمام سورة":""].filter(Boolean);
    return `<li><span>${h.d==t?"اليوم":h.d==t-1?"أمس":DN[new Date(h.d*864e5).getUTCDay()]}</span><small>${parts.join("، ")||"—"}${h.m>1?` · ×${QA.num(h.m)}`:""}</small><b>+${QA.num(h.pts+(h.sur||0))}</b></li>`}).join("");
  box.innerHTML=`<div class="wgrid">
  <div class="card wcard ${c.frozen?"frozen":""}">
    <div class="wb big">${COIN}<b>${QA.num(c.bal)}</b><span>نقطة في رصيدك</span></div>
    ${wStatus(c)}
    <h3>كيف تجمع النقاط</h3>
    <ul class="wrules">
      <li><span>إنهاء المراجعة القريبة، ومثلها البعيدة</span><b>+${QA.num(cfg.review)}</b></li>
      <li><span>حفظ اليوم الجديد، وقراءة التفسير</span><b>+${QA.num(cfg.task)}</b></li>
      <li><span>كل آية تبلغ الإتقان، مرة واحدة</span><b>+${QA.num(cfg.master)}</b></li>
      <li><span>إتمام سورة حفظاً</span><b>+${QA.num(cfg.surah)} وعدد آياتها</b></li>
      <li><span>مواظبة ${QA.num(cfg.mult[1][0])} أيام متتالية</span><b>×${QA.num(cfg.mult[1][1])}</b></li>
      <li><span>مواظبة ${QA.num(cfg.mult[0][0])} أيام متتالية</span><b>×${QA.num(cfg.mult[0][1])}</b></li>
    </ul>
    <p class="dsub">لا نقاط لمجرد فتح الموقع. ومكافأة المواظبة لا تُحسب في يوم بقيت فيه مراجعة حان موعدها. النقاط للتشجيع، ولا تدل على مستوى الحفظ.</p><p class="dsub">يُحسب لك اليوم إذا حفظت فيه أو راجعت أو أتممت «افهم». إن غبت يوماً تُجمَّد نقاطك، فلا تستطيع صرفها حتى تواظب ${QA.num(cfg.unfreeze)} أيام متتالية.${cfg.restDay||(S.w&&S.w.rest)?" ولك يوم راحة في الأسبوع لا يُحسب غياباً.":""}</p>
    ${hist?`<h3>آخر أيامك</h3><ol class="whist">${hist}</ol>`:""}
  </div>
  <div class="card wstore">
    <h3>صور رمزية جديدة</h3><p class="dsub">تظهر صورتك في أعلى كل صفحة وفي شجرتك.</p>
    <div class="wavs2">${avs.map(it=>`<div class="witem${own[it.id]?" owned":""}"><span class="wpic">${QAV.svg(it.id,"76px")}</span><small>${it.n}</small>${btn(it)}</div>`).join("")}</div>
    <h3>لون صفحة مصحفك</h3><p class="dsub">يظهر لك وحدك، ويخفت في الوضع الليلي.</p>
    <div class="wbgs">${bgs.map(it=>`<div class="witem${own[it.id]?" owned":""}"><span class="wpage${it.tex?" tex":""}" style="--pg:${it.c[0]};--pgd:${it.c[1]}"><i></i><i></i><i></i></span><small>${it.n}</small>${btn(it)}</div>`).join("")}
      ${eqBg?`<div class="witem"><span class="wpage" style="--pg:#fffdf6;--pgd:#121c18"><i></i><i></i><i></i></span><small>اللون الأصلي</small><button class="btn o sm" type="button" data-wuse="">استعمله</button></div>`:""}</div>
    <p class="wfree">الملاحظات والعلامات على المصحف مجانية دائماً، والمتجر للزينة فقط.</p>
  </div></div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-wbuy],[data-wuse]");if(!b||!window.QAW)return;
  const W=QA.who();if(!W)return;const S=wLoad(W);
  if(b.dataset.wbuy!=null){const id=b.dataset.wbuy,it=QAW.item(id),r=QAW.buy(S,id,WCNT);
    if(r!="ok"){wToast(r=="frozen"?"نقاطك مجمّدة حتى تواظب":r=="poor"?"رصيدك لا يكفي بعد":"اشتريته من قبل");return}
    use(it,S);wSave(W,S);wToast(`مبارك! ${it.k=="av"?"صورتك الجديدة جاهزة":"لون صفحتك الجديد جاهز"}`)}
  else{const id=b.dataset.wuse;use(id?QAVitem(id):{k:"bg",id:""},S);wSave(W,S)}
  homeRefresh();try{QAW.badge()}catch(_){}
  function QAVitem(id){return QAW.item(id)}
  function use(it,S){QAW.W(S);
    if(it.k=="bg"){S.w.eq.bg=it.id;return}
    if(W.local){QA.editLocal(W.pid,{av:it.id})}else if(W.acct){QA.ls.set("qa-acct-av",it.id);S.av=it.id}}
});
