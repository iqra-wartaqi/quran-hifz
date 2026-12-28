/* ===== بستاني، وصفحة الصغار، وأهداف الأسبوع (2026-12-28) =====
   كل ما هنا عرض لما في السجل (core.js: plant، goals، stability). لا شيء يكبر بفتح الموقع ولا بالنقاط. */
const PLANTS=(()=>{
  const G='var(--gp-g,#3d8a5f)',G2='var(--gp-g2,#5fa678)',O='#82966a',B='#78634c',Y='#c6a45c';
  const leaf=(x,y,a,s,f)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C6-7 6-17 0-24C-6-17-6-7 0 0Z" fill="${f}"/>`;
  const soil='<ellipse cx="40" cy="80" rx="27" ry="6.5" fill="#78634c" opacity=".28"/><path d="M17 80c4-8 12-10 23-10s19 2 23 10z" fill="#8f7659"/><path d="M26 76c4-2 8-3 13-3" stroke="#fff" opacity=".25" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  const blob=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const fl=(x,y)=>[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-3.4}" rx="2.3" ry="3.4" transform="rotate(${a} ${x} ${y})" fill="#fffdf7"/>`).join("")+`<circle cx="${x}" cy="${y}" r="2.1" fill="${Y}"/>`;
  const fr=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="${Y}"/><circle cx="${x-1.2}" cy="${y-1.3}" r="1.1" fill="#fff" opacity=".7"/>`;
  const drop='<g transform="translate(66 20)"><circle r="11" fill="#fffdf7" stroke="#c6a45c" stroke-width="1.5"/><path d="M0-6.5C3.4-2 5 .4 5 2.6a5 5 0 0 1-10 0C-5 .4-3.4-2 0-6.5z" fill="#3a86b7"/></g>';
  const crown=`${blob(26,40,13,G)}${blob(54,40,13,G)}${blob(40,28,16,G2)}${blob(40,43,13,G)}`,trunk=`<path d="M37 72c1-9 1-16 0-24h6c-1 8-1 15 0 24z" fill="${B}"/><path d="M40 58l-8-9M41 54l8-8" stroke="${B}" stroke-width="2.6" stroke-linecap="round"/>`;
  const S=[
    `<path d="M40 70v-7" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>${leaf(40,64,-38,.42,O)}`,
    `<path d="M40 71V48" stroke="${G}" stroke-width="3" stroke-linecap="round"/>${leaf(40,62,-62,.78,G)}${leaf(40,58,60,.78,G2)}${leaf(40,50,-8,.8,G)}`,
    `<path d="M40 72V44M40 64l-11-11M40 60l11-11" stroke="${B}" stroke-width="3" stroke-linecap="round" fill="none"/>${[[-58,29,54],[-20,29,53],[-90,31,56],[58,51,50],[20,51,49],[90,49,52],[-28,40,46],[28,40,46],[0,40,44]].map(([a,x,y],i)=>leaf(x,y,a,.8,i%2?G:G2)).join("")}`,
    trunk+crown+fl(28,36)+fl(52,37)+fl(40,24)+fl(40,45)+fl(48,27),
    trunk+crown+fr(27,38)+fr(53,38)+fr(40,24)+fr(40,46)+fr(49,29)+fr(31,28)];
  return{svg:(st,dry,cls)=>`<svg viewBox="0 0 80 90" aria-hidden="true"${dry?' style="--gp-g:#8b8a55;--gp-g2:#a5a06a"':""}>${soil}<g class="${cls||""}">${S[st]}</g>${dry?drop:""}</svg>`}})();
const plantsOf=S=>{const ay=S.ay||{},t=QA.today(),on=new Set(Object.keys(ay).map(k=>+k.split(":")[0]));return QA.SUR.filter(x=>on.has(x[0])).map(([n,nm,c])=>{const p=QH.plant(ay,n,c,t);return p&&Object.assign(p,{nm})}).filter(Boolean)};
const plantText=p=>p.fg?`نُسي منها ${QA.num(p.fg)}، أعد حفظها`:p.due?`عطشى: راجع ${QA.count(p.due,["آية","آيتين","آيات","آية"])}`:p.ut?"من محفوظك السابق، سمّعها":p.st==0?`${QA.num(p.mem)} من ${QA.num(p.c)}`:QH.PLANT[p.st];
const plantLink=p=>`<a class="gp${p.dry?" dry":""}" href="hifz.html${p.dry?"#review":`?s=${p.s}#${p.st==0?"learn":"test"}`}" aria-label="سورة ${p.nm}: ${QH.PLANT[p.st]}، ${plantText(p)}">${PLANTS.svg(p.st,p.dry)}<b>${p.nm}</b><small>${plantText(p)}</small></a>`;
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
/* تعليمات للصغار بصوت الجهاز نفسه. ليست آيات، ولا تُولَّد بها تلاوة أبداً */
function sayAr(tx){try{const v=speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang));speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(tx);u.lang="ar-SA";if(v[0])u.voice=v[0];u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
const hasAr=()=>{try{return speechSynthesis.getVoices().some(v=>/^ar/i.test(v.lang))}catch(e){return false}};
function drawGarden(W,P){
  const S=P.S,L=plantsOf(S).sort((a,b)=>(b.dry-a.dry)||b.st-a.st||a.s-b.s),t=QA.today(),pl=W?QA.planOf(W.pid):null,G=QH.goals(S,t,{goal:P.goal,days:pl&&pl.days&&pl.days.h});
  const b=$("#gardenBody");
  if(b){const more=L.length>24;b.innerHTML=L.length?`<div class="garden">${L.slice(0,24).map(plantLink).join("")}</div>${more?`<details class="pmore gmore"><summary>بقية البستان (${QA.num(L.length-24)})</summary><div class="garden">${L.slice(24).map(plantLink).join("")}</div></details>`:""}`:`<div class="card"><p style="margin:0 0 10px">بستانك ينتظر أول نبتة. احفظ آية وسمّعها، فتنبت.</p><a class="btn" href="hifz.html#learn">احفظ أول آية</a></div>`;
    b.innerHTML+=`<ul class="gkey">${[["بذرة","بدأت السورة"],["نبتة","سمّعتها كلها من حفظك"],["شجيرة","ثبتت في يومين"],["شجرة مزهرة","أتقنتها في أسبوع أو أكثر"],["شجرة مثمرة","اعتمدها معلّمك"]].map(([n,d],i)=>`<li>${PLANTS.svg(i)}<span><b>${n}</b>: ${d}</span></li>`).join("")}</ul>`}
  /* أهداف الأسبوع */
  const g=$("#goalsBox");
  if(g){g.hidden=!P.any&&!W;const row=(c,l,v,m,tx)=>`<div class="g ${c}"><span>${l}</span><i><b style="width:${Math.round(100*Math.min(1,m?v/m:0))}%"></b></i><em>${tx||`${QA.num(v)}/${QA.num(m)}`}</em></div>`;
    g.innerHTML=`<h3>أهداف هذا الأسبوع<small>من الأحد إلى السبت</small></h3>${row("o","أيام الحفظ والمراجعة",G.days,G.daysGoal)}${row("","آيات جديدة",G.fresh,G.freshGoal)}${row("y","تسميع بلا خطأ",G.clean,G.tested,G.tested?`${QA.num(G.clean)} من ${QA.num(G.tested)}`:"لم تسمّع بعد")}<p>${G.due?`حان موعد ${QA.count(G.due,["آية واحدة","آيتين","آيات","آية"])}. المراجعة قبل الجديد.`:P.mem?"لا متأخرات عليك. أحسنت.":"ابدأ بآية واحدة."}</p><p>في هذا الشهر: ${QA.num(G.monthDays)} ${G.monthDays>=3&&G.monthDays<=10?"أيام":"يوماً"} مع القرآن، و${QA.count(G.monthNew,["آية جديدة","آيتان جديدتان","آيات جديدة","آية جديدة"])}${G.mastered?`، وبلغ الإتقان ${QA.count(G.mastered,["آية واحدة","آيتان","آيات","آية"])}`:""}.</p>`}
  drawKid(W,P,L,G);kidVoice(W);drawFamily();drawMsgs();
}
/* صفحة الصغار (دون الثامنة): ثلاثة أفعال مصوّرة وبستان، بلا نقاط ولا قوائم */
function drawKid(W,P,L,G){
  const k=$("#kidHome");if(!k)return;if(document.documentElement.dataset.tier!="kid"){k.innerHTML="";return}
  const nx=QA.nextSurah(W?W.pid:""),doneN=Math.min(P.doneToday,P.goal),full=doneN>=P.goal,due=G.due,g=W&&W.g=="g",F=(b,x)=>g?x:b;
  const pic={learn:`<svg viewBox="0 0 112 104" aria-hidden="true"><path d="M56 88C44 79 29 77 12 80V37c17-3 32-1 44 8z" fill="#176b50"/><path d="M56 88c12-9 27-11 44-8V37c-17-3-32-1-44 8z" fill="#1f7c5e"/><path d="M56 45v43" stroke="#f8f5eb" stroke-width="2.5"/><path d="M21 48c10-1 19 0 27 4M21 58c10-1 19 0 27 4M21 68c10-1 19 0 27 4M91 48c-10-1-19 0-27 4M91 58c-10-1-19 0-27 4M91 68c-10-1-19 0-27 4" stroke="#f8f5eb" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".75"/><g class="sway"><path d="M56 45V20" stroke="#82966a" stroke-width="4.5" stroke-linecap="round"/><path d="M56 37C53 26 44 20 31 21c2 12 12 18 25 16z" fill="#82966a"/><path d="M56 30c3-12 12-18 25-17-2 12-12 19-25 17z" fill="#9db083"/></g></svg>`,
    say:`<svg viewBox="0 0 112 104" aria-hidden="true"><circle cx="56" cy="50" r="40" fill="#f5ebd0"/><rect x="43" y="17" width="26" height="44" rx="13" fill="#c6a45c"/><path d="M50 27h12M50 34h12M50 41h12" stroke="#fffdf7" stroke-width="2.6" stroke-linecap="round"/><path d="M33 49a23 23 0 0 0 46 0M56 72v13M43 86h26" stroke="#78634c" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M19 40c-3 6-3 13 0 19M93 40c3 6 3 13 0 19" stroke="#c6a45c" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
    water:`<svg viewBox="0 0 112 104" aria-hidden="true"><path d="M50 40h38l-5 36H55z" fill="#82966a"/><path d="M52 50L22 30l-6 4 34 32z" fill="#6f8259"/><path d="M12 28l10-6 6 10-9 6z" fill="#51623a"/><path d="M86 46c14 0 16 22-2 22" stroke="#6f8259" stroke-width="5.5" fill="none"/><path d="M58 40c2-9 20-9 22 0" stroke="#6f8259" stroke-width="5" fill="none"/><g fill="#3a86b7"><path d="M14 46c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8zM24 56c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8zM12 66c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z"/></g><g class="sway"><path d="M24 98V84" stroke="#176b50" stroke-width="3.5" stroke-linecap="round"/><path d="M24 90c-2-7-7-10-14-9 1 7 7 10 14 9zM24 87c2-7 7-10 14-9-1 7-7 10-14 9z" fill="#3d8a5f"/></g></svg>`};
  const s0=nx?nx.n:P.surah,nm=(QA.SUR.find(x=>x[0]==s0)||[])[1],url=`hifz.html?s=${s0}${nx?`&a=${nx.from}`:""}`;
  const say=due?`${F("ابدأ","ابدئي")} باللون الأخضر الفاتح. ${F("اسقِ","اسقي")} نباتاتك بالمراجعة، ثم ${F("احفظ","احفظي")} آية جديدة.`:full?`${F("أحسنت","أحسنتِ")}! أكملت حفظ اليوم. ${F("سمّع","سمّعي")} سورتك لأبيك أو أمك.`:`${F("اضغط","اضغطي")} على صورة المصحف. ${F("استمع","استمعي")} إلى الآية وردّدها، ثم ${F("سمّع","سمّعي")} من حفظك.`;
  k.innerHTML=`<div class="hills" aria-hidden="true"><i></i><i></i><i></i></div><div class="in"><div class="hi">${W?`<span class="av" aria-hidden="true">${QAV.html(W.av)}</span>`:""}<h1>${W?`أهلاً ${QA.esc(W.name)}`:"أهلاً بك"}<small>${due?"بستانك عطشان، اسقه بالمراجعة":full?"أكملت حفظ اليوم، بارك الله فيك":"هيّا نحفظ آية جديدة"}</small></h1><button class="saybtn" type="button" id="kSay" aria-label="اسمع ماذا تفعل">${SPK}</button></div><div id="kVoice"></div>
  <div class="kbs"><a class="kb a" href="${url}#learn">${pic.learn}<b>${F("احفظ","احفظي")}</b><span>${full?"أكملت حفظ اليوم":`سورة ${nm}`}</span></a><a class="kb b" href="${url}#test">${pic.say}<b>${F("سمّع","سمّعي")}</b><span>من حفظك</span></a><a class="kb c" href="hifz.html#review">${pic.water}<b>${F("راجع","راجعي")}</b><span>${due?QA.count(due,["آية واحدة","آيتان","آيات","آية"])+" تنتظرك":"لا شيء اليوم"}</span></a></div>
  <div class="kscene"><a class="kpalm" href="#progress" aria-label="نخلتي">${$("#treeSvg").outerHTML.replace('id="treeSvg"','')}</a>${L.slice(0,5).map(plantLink).join("")}</div></div>`;
  $("#kSay").onclick=()=>{if(hasAr())sayAr(say);else wToast(say)};
}
