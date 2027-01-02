/* ===== اقرأ: المصحف صفحةً صفحة بأسطر مصحف المدينة (604)، أو السورة كلها متصلة. للقراءة وحدها: لا إخفاء ولا تسميع، ولا يُكتب شيء في سجل الحفظ.
   RL (mushaf_lines.json): سلسلة لكل صفحة، وحرف لكل سطر: S اسم السورة، B البسملة، وغيرهما عدد كلمات السطر بالأساس 36. النص نفسه من q/ كما هو.
   RD (qa-read، على هذا الجهاز): v طريقة العرض، وs:a آخر موضع. */
const RL=/*LINES*/[],RW=18,RDK='qa-read'+(PROF&&PROF.id?':'+PROF.id:'');
let RD={v:'page',s:0,a:1},rdPick=false,rdSeq=0,rdNow=[];
try{const o=JSON.parse(localStorage.getItem(RDK)||'null');if(o&&MI[o.s]&&o.a>=1&&o.a<=MI[o.s][2])RD={v:o.v==='flow'?'flow':'page',s:o.s,a:o.a}}catch(e){}
const rdSave=()=>{try{localStorage.setItem(RDK,JSON.stringify({...RD,p:rdP()}))}catch(e){}};
const rdOn=()=>!$('#tab-read').hidden,rdLand=matchMedia('(orientation:landscape) and (max-height:500px) and (min-width:560px)'),rdWide=()=>!rdLand.matches&&matchMedia('(min-width:1000px)').matches;
const rdP=()=>placeIn(PAGES,RD.s,RD.a),rdSpread=p=>rdWide()?(p%2?[p,p+1]:[p-1,p]):[p];
/* رسم الكلمة بترميز خط المجمع نفسه، للعرض وحده (ملفات النص كما هي): الألف الخنجرية بلا تطويل قبلها، وهمزة البقرة 72 فوق الألف الصغيرة كما في المصحف.
   بعد هذا طابق النص ملف المجمع hafs-3.0 كلمةً كلمة (2027-01-01)، إلا فصل كلمة أو وصلها وترميز همزة في 15:7 و35:43 */
const rdX=(s,a,h)=>(s===2&&a===72?h.replace('\u0640\u0670\u200C\u0654','\u0670\u0621'):h).replace(/\u0640(?=(?:<[^>]*>)*\u0670)/g,''),rdW=(s,a,i,w)=>wHtml(s,a,i,s===2&&a===72?rdX(s,a,w):w).replace(/\u0640(?=(?:<[^>]*>)*\u0670)/g,'');
/* زخرفة الصفحة (2027-01-02، طلب المستخدم): مرسومة هنا بالشيفرة لا منقولة من تطبيق، وتأخذ لونيها من --orn و--ornf فتصلح للوضع الليلي.
   oAy وردة رقم الآية، oEnd طرف الترويسة، oSur طرف لوحة اسم السورة. الترويسة واللوحة تمتدان بين طرفين ثابتي الشكل مهما كان العرض */
const ORN=(()=>{const P=(n,f)=>Array.from({length:n},(_,i)=>f(i*360/n)).join(''),f='fill="var(--ornf)"',k='fill="var(--orn)"',l='fill="none" stroke="var(--orn)"';
  /* محيط بثمانية فصوص */
  const lobe=(n,r,R)=>{const q=(a,d)=>[(50+d*Math.sin(a)).toFixed(1),(50-d*Math.cos(a)).toFixed(1)],w=Math.PI/n;let d='M'+q(-w,r);for(let i=0;i<n;i++)d+=`Q${q(i*2*w,R)} ${q((2*i+1)*w,r)}`;return d+'Z'};
  const leaf='M0 0C5 -3 7 -9 0 -16C-7 -9 -5 -3 0 0Z',tre=`<path d="${leaf}"/><path d="M1 0C8 1 13 -3 13 -10C6 -10 2 -6 1 0ZM-1 0C-8 1 -13 -3 -13 -10C-6 -10 -2 -6 -1 0Z"/>`;
  const corner=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(.62)">${tre}<circle cy="3.5" r="2.2"/></g>`;
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="oAy" viewBox="0 0 100 100"><path d="${lobe(8,37,54)}" ${f} stroke="var(--orn)" stroke-width="3"/><g ${k}><path d="M50 0C55 5 55 9 50 13C45 9 45 5 50 0ZM50 100C55 95 55 91 50 87C45 91 45 95 50 100Z"/></g></symbol>
<symbol id="oEnd" viewBox="0 0 34 40" preserveAspectRatio="xMaxYMid meet"><path d="M34 1H31C31 6 27 9 22 9C23 14 18 16 14 15C11 15 6 18 2 20C6 22 11 25 14 25C18 24 23 26 22 31C27 31 31 34 31 39H34" ${f} stroke="var(--orn)" stroke-width="1.1" vector-effect="non-scaling-stroke"/><g ${k} transform="translate(21 20) rotate(-90) scale(.62)">${tre}<circle cy="4" r="2"/></g></symbol>
<symbol id="oSur" viewBox="0 0 92 40" preserveAspectRatio="xMinYMid meet"><path d="M0 0H92L76 20L92 40H0Z" ${f}/><g ${l} stroke-width="1"><path d="M92 0L76 20L92 40"/><path d="M87 0L71 20L87 40" opacity=".55"/><path d="M0 0L16 20L0 40M5 0L21 20L5 40" opacity=".8"/></g>
<g transform="translate(46 20)"><path d="M-22 0L0 -18L22 0L0 18Z" ${l} stroke-width=".8" opacity=".7"/><g ${k}>${P(8,a=>`<path transform="rotate(${a})" d="M0 -3.5C3 -6 3.4 -10 0 -13.5C-3.4 -10 -3 -6 0 -3.5Z"/>`)}<circle r="2.2"/><circle cx="18" r="1.5"/><circle cx="-18" r="1.5"/></g></g>
<g ${k} opacity=".85">${corner(27,3,145)}${corner(27,37,35)}${corner(66,3,-145)}${corner(66,37,-35)}${corner(3,20,90)}</g></symbol></defs></svg>`})();
document.body.insertAdjacentHTML('beforeend',ORN);
const orE=(id,c)=>`<svg class="${c}" aria-hidden="true"><use href="#${id}"/></svg>`,cart=(c,h)=>`<div class="${c}">${orE('oEnd','oe l')}<div class="om">${h}</div>${orE('oEnd','oe')}</div>`;
/* الحزب: حزب أول آية في الصفحة، ومعه الربع الذي بلغته الصفحة (ربع، نصف، ثلاثة أرباع). RUB بدايات الأرباع الـ240: من علامات ۞ في نص الموقع، وما كان أول سورة فمن حزمة quran-meta */
const RUB=/*RUB*/[];
function hizbOf(p){const [s,a]=PAGES[p-1],r=placeIn(RUB,s,a),h=Math.ceil(r/4),n=PAGES[p]||[115,1];let k=r;const x=RUB[r];if(x&&r%4&&(x[0]<n[0]||x[0]===n[0]&&x[1]<n[1]))k=r+1;
  return [h,['','ربع','نصف','ثلاثة أرباع'][(k-1)%4]]}
const amI=a=>`\u06DD<svg aria-hidden="true"><use href="#oAy"/></svg><b${a>99?' class="n3"':''}>${a}</b>`,amk=a=>`<span class="amk" role="button" tabindex="0" aria-label="الآية ${a}: التفسير">${amI(a)}</span>`;
const rsh=s=>`<div class="rsh" data-sh="${s}">${orE('oSur','os')}<small>${MI[s][3]}</small><b>سورة ${esc(MI[s][1])}</b><small>${MI[s][2]} ${MI[s][2]>10?'آية':'آيات'}</small>${orE('oSur','os l')}</div>`;
/* X: صفحة في «احفظ» و«سمّع» (pgView): كلمات المقطع أماكن محجوزة <s>، وما حولها كما تحدده X */
function rdPage(p,X){const q=[],starts=[],ends=new Set();
  for(const [s,f,t] of pageParts(p)){if(f===1)starts.push(s);for(let a=f;a<=t;a++){const w=words(QD[s].v[a-1]);const k=s+':'+a,T=X&&X.has(k);w.forEach((x,i)=>{const W=T?`<s data-t="${k}:${i}"></s>`:X?esc(rdX(s,a,x)):rdW(s,a,i,x);q.push([s,a,i<w.length-1?`<span class="rw">${W}</span>`:`<span class="rw wn">${T?W:`<span>${W}</span>`}${T?`<s data-t="${k}:n"></s>`:X?`<span class="amk">${amI(a)}</span>`:amk(a)}</span>`])});if(a===cntOf(s))ends.add(q.length)}}
  let n=0,h=0;const L=[...RL[p-1]].map(c=>{
    if(c==='S')return `<div class="ln h">${rsh(starts[h++])}</div>`;if(c==='B')return `<div class="ln c"><span class="lt">${esc(BASM)}</span></div>`;
    const W=q.slice(n,n+=parseInt(c,36));let o='',k='';for(const [s,a,x] of W){const y=s+':'+a;if(y!==k){o+=(k?'</span> ':'')+(X?X.has(y)?`<span class="ay" data-a="${a}">`:`<span class="oa" data-k="${y}"${X.blank?' aria-hidden="true"':''}>`:`<span class="ra" data-k="${y}">`);k=y}else o+=' ';o+=x}
    return `<div class="ln${p<3?' c':''}"${ends.has(n)?' data-e':''}><span class="lt">${o}</span></span></div>`});
  const [s0,a0]=PAGES[p-1],[hz,hq]=hizbOf(p);
  return `<div class="rpage" data-p="${p}" role="group" aria-label="الصفحة ${p}">${cart('rhd',`<span>الجزء ${placeIn(JUZ,s0,a0)}<i></i><em>${hq?hq+' ':''}الحزب ${hz}</em></span><span>سورة ${esc(nameOf(s0))}</span>`)}<div class="rls${p<3?' mid':''}">${L.join('')}</div>${cart('rft',`<i class="ic-book" aria-hidden="true"></i>${p}`)}</div>`}
/* ضبط السطر على عرض الصفحة: كل كلمة صندوق، والفراغ بين الصناديق محسوب (--g)، فإن ضاق السطر ضُغط قليلاً.
   لا نستعمل word-spacing ولا cqw للحجم: Safari يرسم الأول في غير مكانه بين الحروف الملوّنة، ويخطئ في الثاني مع تكبير الخط (zoom)، فكان طرف السطر يخرج من الشاشة.
   القياس بوحدة em فلا يعاد عند تغيّر حجم الشاشة */
const rdEm=(el,x)=>x/el.getBoundingClientRect().width*RW,RG=.27,RGM=.13;
function rdSize(b){const B=b||$('#rdBook'),I=B.querySelector('.rdin'),P=I&&I.querySelector('.rpage');if(!P)return;const W=B.getBoundingClientRect().width;if(!W)return;
  const two=I.classList.contains('two')?2:1,at=f=>{I.style.setProperty('--wf',f+'px');I.style.setProperty('--cap','999px');return P.getBoundingClientRect().width*two},a=at(10),c=at(20);
  I.style.removeProperty('--cap');I.style.setProperty('--wf',Math.max(8,Math.floor((10+(W-1-a)/(c-a)*10)*50)/50)+'px')}
function rdFit(b){const B=b||$('#rdBook');rdSize(b);const L=[...B.querySelectorAll('.ln:not(.h)')].map(l=>[l,l.firstElementChild]);for(const [,t] of L){t.style.cssText='--g:0em'}
  for(const [l,t,e,n] of L.map(([l,t])=>[l,t,rdEm(l,t.getBoundingClientRect().width),t.querySelectorAll('.rw').length-1])){
    t.style.cssText='';if(!(e>0)||n<1)continue;
    if(l.classList.contains('c')||l.hasAttribute('data-e')&&e+RG*n<12.5){l.classList.add('c');continue}
    const g=Math.max(RGM,(RW-e)/n),x=e+g*n;t.style.setProperty('--g',(Math.floor(g*1e4)/1e4)+'em');if(x>RW+.005)t.style.transform=`scaleX(${(RW/x).toFixed(4)})`}}
/* يتغيّر العرض بالتدوير أو بفتح القوائم: الحجم وحده يُعاد */
if(window.ResizeObserver){const o=new ResizeObserver(E=>{for(const e of E){const w=Math.round(e.contentRect.width);if(w&&e.target._w!==w){e.target._w=w;rdSize(e.target)}}});o.observe($('#rdBook'));window.rdWatch=q=>o.observe(q)}
let rdFont;const rdFontReady=()=>rdFont=rdFont||Promise.race([document.fonts?document.fonts.load('20px "KFGQPC Hafs"','\u0628\u06DD').catch(()=>{}):0,new Promise(r=>setTimeout(r,4000))]);
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{if(rdOn()&&RD.v==='page'&&rdNow.length)rdFit();$$('.pgq').forEach(rdFit)});
function rdFlow(s){const P=[];for(let a=1;a<=cntOf(s);a++){const p=placeIn(PAGES,s,a);if(!P.length||P[P.length-1][0]!==p)P.push([p,[]]);P[P.length-1][1].push(`<span class="ra" data-k="${s}:${a}">${words(QD[s].v[a-1]).map((w,i)=>rdW(s,a,i,w)).join(' ')}\u00A0${amk(a)}</span>`)}
  return `<div class="rflow">${rsh(s)}${s===1||s===9?'':`<div class="rbm">${esc(BASM)}</div>`}${P.map(([p,x])=>`<div class="rpg" data-p="${p}">${x.join(' ')}</div><div class="rsep">الصفحة ${p}</div>`).join('')}</div>`}
/* o.a=آية تُبرز، o.dir=اتجاه التقليب، o.keep=لا تمرير */
async function rdOpen(s,a,o){o=o||{};const my=++rdSeq;goSeq++;$('#surah').disabled=false;const flow=RD.v==='flow',ps=flow?[]:rdSpread(placeIn(PAGES,s,a)),need=flow?[s]:[...new Set(ps.flatMap(p=>pageParts(p).map(x=>x[0])))];
  if(need.some(n=>!QD[n]))loadMsg('جارٍ تحميل سورة '+nameOf(need.find(n=>!QD[n]))+'…');
  try{await Promise.all([rdFontReady(),...need.map(ensure)])}catch(e){if(my===rdSeq&&rdOn()){loadMsg('تعذّر تحميل الصفحة. تأكّد من الاتصال بالإنترنت ثم حاول مرة أخرى.');if(RD.s)$('#surah').value=RD.s}return}
  if(my!==rdSeq||!rdOn())return;loadMsg('');RD.s=s;RD.a=a;rdSave();rdNow=ps;tfClose();
  $('#rdBook').innerHTML=flow?rdFlow(s):`<div class="rdin${ps.length>1?' two':''}${o.dir?o.dir>0?' nx':' pv':''}">${ps.map(p=>rdPage(p)).join('')}</div>`;
  if(!flow)rdFit();rdBar();
  const at=x=>{const e=document.querySelector(x);if(e)e.scrollIntoView({block:'center'});return e};
  if(!o.keep){if(flow&&a>1){at(`#rdBook [data-k="${s}:${a}"]`);requestAnimationFrame(()=>at(`#rdBook [data-k="${s}:${a}"]`))}
    else{$('#rdBook').scrollIntoView({block:'start'});if(!flow&&a===1){const e=document.querySelector(`#rdBook [data-sh="${s}"]`);if(e&&e.getBoundingClientRect().bottom>innerHeight-170)e.scrollIntoView({block:'center'})}}}
  if(o.tf)tfOpen(s,a);
  if(o.flash)$$(`#rdBook [data-k="${s}:${a}"]`).forEach((e,i)=>{if(!i&&!flow)e.scrollIntoView({block:'nearest'});e.classList.add('flash');setTimeout(()=>e.classList.remove('flash'),2200)});
  /* الصفحتان التاليتان والسابقة جاهزة قبل التقليب */
  if(!flow)for(const p of [ps[ps.length-1]+1,ps[0]-1])if(p>=1&&p<=604)pageParts(p).forEach(x=>ensure(x[0]).catch(()=>{}))}
function rdBar(){const f=RD.v==='flow',b=rdNow[0],e=rdNow[rdNow.length-1],lo=f?RD.s<=1:b<=1,hi=f?RD.s>=114:e>=604;
  $('#rdPrev').textContent=f?'السورة السابقة':'الصفحة السابقة';$('#rdNext').textContent=f?'السورة التالية':'الصفحة التالية';$('#rdPrev').disabled=lo;$('#rdNext').disabled=hi;
  $('#rdNo').textContent=f?`سورة ${nameOf(RD.s)}`:`${rdNow.length>1?`${b} و${e}`:b} من 604`;
  $('#rdN').hidden=f;$('#rdSp').disabled=RD.s<=1;$('#rdSn').disabled=RD.s>=114;
  $('#surah').value=RD.s;$$('#rdV button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.rv===RD.v));tjBar('#rdTj',()=>rdOpen(RD.s,RD.a,{keep:1}));jumpInfo()}
function rdGoPage(p){p=Math.max(1,Math.min(604,Math.round(+p)||1));rdPick=true;return rdOpen(PAGES[p-1][0],PAGES[p-1][1])}
function rdTurn(d){if(RD.v==='flow'){const s=RD.s+d;if(MI[s])rdSurah(s);return}
  if(!rdNow.length)return;const p=d>0?rdNow[rdNow.length-1]+1:rdNow[0]-1;if(p<1||p>604)return;const [s,a]=PAGES[p-1];rdPick=true;rdOpen(s,a,{dir:d})}
function rdSurah(s){rdPick=true;rdOpen(s,1)}
function rdShow(){rdPick=false;const s=RD.s||S.surah;rdOpen(s,RD.s?RD.a:1)}
/* الخروج من القراءة: من اختار سورة أو قلّب إليها ينتقل بها، ومن ألقى نظرة يعود إلى سورته كما تركها */
function rdLeave(n){const s=rdPick?RD.s:S.surah,a=rdPick?RD.a:0;rdPick=false;$('#surah').value=S.surah;loadMsg('');tfClose();rdSeq++;
  if(n==='test'&&inReview())return tab(n);if(n==='review'||n==='progress'){tab(n);if(!QD[S.surah])goSurah(S.surah);return}
  if(s===S.surah&&QD[s])return tab(n);tab(n);goSurah(s,n,a>1?a:0)}
$('#rdPrev').onclick=()=>rdTurn(-1);$('#rdNext').onclick=()=>rdTurn(1);$('#rdSp').onclick=()=>rdSurah(RD.s-1);$('#rdSn').onclick=()=>rdSurah(RD.s+1);
$('#rdV').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.rv===RD.v)return;RD.v=b.dataset.rv;rdOpen(RD.s,RD.a)};
/* ===== التفسير عند الضغط على الآية: لوح أسفل الشاشة.
   TFS قائمة الكتب: يُضاف كتاب ثانٍ بسطر هنا، فيظهر زرّا الاختيار وحدهما. get تعيد [من آية، إلى آية، النص] أو وعداً به */
const TFS=[{id:'muy',n:'التفسير الميسّر',src:'التفسير الميسّر، مجمع الملك فهد لطباعة المصحف الشريف',get:(s,a)=>ensure(s).then(q=>q.t.find(([f,t])=>a>=f&&a<=t))}];
let tfAt=null,tfId=TFS[0].id,tfSeq=0;
const tfMark=()=>$$('#rdBook .ra').forEach(e=>e.classList.toggle('sel',!!tfAt&&e.dataset.k===tfAt.join(':')));
function tfClose(back){if(!tfAt)return;const k=tfAt.join(':');tfAt=null;tfSeq++;$('#tfp').hidden=true;tfMark();if(back){const b=document.querySelector(`#rdBook [data-k="${k}"] .amk`);if(b)b.focus({preventScroll:true})}}
async function tfOpen(s,a,focus){const my=++tfSeq,B=TFS.find(x=>x.id===tfId)||TFS[0];tfAt=[s,a];tfMark();
  let g=null;try{g=await B.get(s,a)}catch(e){}if(my!==tfSeq)return;
  $('#tfH').textContent=`سورة ${nameOf(s)}، الآية ${a}`;$('#tfT').textContent=g?g[2]:'تعذّر تحميل التفسير. تأكّد من الاتصال بالإنترنت.';$('#tfT').scrollTop=0;
  $('#tfC').textContent=(g&&g[0]!==g[1]?`تفسير الآيات ${g[0]} إلى ${g[1]} معاً. `:'')+'المصدر: '+B.src+'.';
  $('#tfSrc').hidden=TFS.length<2;$('#tfSrc').innerHTML=TFS.length<2?'':TFS.map(x=>`<button type="button" data-tf="${x.id}" aria-pressed="${x===B}">${x.n}</button>`).join('');
  $('#tfP').disabled=s===1&&a===1;$('#tfN').disabled=s===114&&a===6;$('#tfp').hidden=false;if(focus)$('#tfX').focus({preventScroll:true});
  /* الآية المختارة تبقى ظاهرة فوق اللوح */
  const e=[...document.querySelectorAll(`#rdBook [data-k="${s}:${a}"]`)].pop();if(e){const over=e.getBoundingClientRect().bottom+12-$('#tfp').getBoundingClientRect().top;if(over>0)scrollBy({top:over,behavior:'auto'});else if(e.getBoundingClientRect().top<70)e.scrollIntoView({block:'center'})}}
async function tfStep(d){if(!tfAt)return;let [s,a]=tfAt;a+=d;if(a<1){s--;if(!MI[s])return;a=cntOf(s)}else if(a>cntOf(s)){s++;a=1;if(!MI[s])return}
  if(!document.querySelector(`#rdBook [data-k="${s}:${a}"]`)){rdPick=true;return rdOpen(s,a,{dir:RD.v==='page'?d:0,keep:1,tf:1})}tfOpen(s,a)}
$('#tfX').onclick=()=>tfClose(1);$('#tfP').onclick=()=>tfStep(-1);$('#tfN').onclick=()=>tfStep(1);
$('#tfSrc').onclick=e=>{const b=e.target.closest('[data-tf]');if(b&&tfAt){tfId=b.dataset.tf;tfOpen(...tfAt)}};
const tfTap=(t,f)=>{const r=t.closest('.ra');if(!r)return tfClose();const [s,a]=r.dataset.k.split(':').map(Number);if(tfAt&&tfAt[0]===s&&tfAt[1]===a)tfClose();else tfOpen(s,a,f)};
$('#rdBook').onclick=e=>{if(!String(getSelection()))tfTap(e.target)};
document.addEventListener('click',e=>{if(tfAt&&!e.target.closest('#rdBook,#tfp'))tfClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tfAt)tfClose(1);else if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#rdBook .amk')){e.preventDefault();tfTap(e.target,1)}});
/* التقليب كالمصحف: الصفحة التالية عن اليسار، فالسحب إلى اليمين يأتي بها، والسهم الأيسر كذلك */
{let x0=0,y0=0,on=false;const B=$('#rdBook');
B.addEventListener('touchstart',e=>{const t=e.touches[0];on=e.touches.length===1&&RD.v==='page'&&!(window.visualViewport&&visualViewport.scale>1.05);x0=t.clientX;y0=t.clientY},{passive:true});
B.addEventListener('touchmove',e=>{if(e.touches.length>1)on=false;const i=B.firstElementChild,d=e.touches[0].clientX-x0;if(on&&i&&Math.abs(d)>12&&Math.abs(d)>1.5*Math.abs(e.touches[0].clientY-y0))i.style.transform=`translateX(${d*.5}px)`},{passive:true});
B.addEventListener('touchend',e=>{const i=B.firstElementChild;if(i)i.style.transform='';if(!on)return;on=false;const t=e.changedTouches[0],d=t.clientX-x0;if(Math.abs(d)>45&&Math.abs(d)>1.5*Math.abs(t.clientY-y0))rdTurn(d>0?1:-1)},{passive:true});
B.addEventListener('touchcancel',()=>{on=false;const i=B.firstElementChild;if(i)i.style.transform=''})}
document.addEventListener('keydown',e=>{if(!rdOn()||RD.v!=='page'||e.ctrlKey||e.altKey||e.metaKey||!/^Arrow(Left|Right)$/.test(e.key)||e.target.closest('input,select,textarea,dialog,[role=tablist]'))return;e.preventDefault();rdTurn(e.key==='ArrowLeft'?1:-1)});
/* في السورة المتصلة: آخر آية بلغها أعلى الشاشة */
{let t=0;addEventListener('scroll',()=>{if(t||!rdOn()||RD.v!=='flow')return;t=setTimeout(()=>{t=0;if(!rdOn()||RD.v!=='flow')return;let g;for(const x of $$('#rdBook .rpg')){if(x.getBoundingClientRect().top>150)break;g=x}
  let k=g?0:1;if(g)for(const x of g.querySelectorAll('.ra')){if(x.getBoundingClientRect().top>150)break;k=+x.dataset.k.split(':')[1]}if(k&&k!==RD.a){RD.a=k;rdSave();jumpInfo()}},300)},{passive:true})}
{let w=rdWide();addEventListener('resize',()=>{if(w===rdWide())return;w=rdWide();if(rdOn()&&RD.v==='page')rdOpen(RD.s,RD.a,{keep:1})})}

/* ===== صفحة المصحف في «احفظ» و«سمّع»: كلمات المقطع نفسها (بأصنافها وإخفائها وتلوينها) تُنقل إلى أماكنها في صفحتها، فلا يتغيّر منطق التسميع ولا الإتقان.
   في «احفظ» تظهر بقية الصفحة باهتة، وضغط آية منها ينتقل إليها. وفي «سمّع» بقية الصفحة أماكن فارغة، فلا تكشف ما بعد المقطع ولا ما قبله.
   qa-pgv على هذا الجهاز: big = النص الكبير بلا صفحة. التبديل ينقل العناصر نفسها، فلا يضيع ما سُمع أو عُلّم. */
let pgTry=0;for(const t of ['touchstart','pointerdown','wheel','keydown'])addEventListener(t,()=>{pgTry++},{passive:true,capture:true});
let pgKey='',PGV='page';try{if(localStorage.getItem('qa-pgv')==='big')PGV='big'}catch(e){}
function pgView(q,rows,blank){
  const W=[...q.querySelectorAll('.w')],N=[...q.querySelectorAll('.num')];let at=0;
  const R=rows.map((c,k)=>({s:c.s,a:c.a,n:N[k],w:W.slice(at,at+=c.w.length)})),runs=[];
  R.forEach(r=>{const l=runs[runs.length-1],e=l&&l[l.length-1];if(e&&e.s===r.s&&r.a>e.a&&placeIn(PAGES,r.s,r.a)-placeIn(PAGES,e.s,e.a)<2)l.push(r);else runs.push([r])});
  if(!R.length||at!==W.length||R.some(r=>!r.n))return;
  const own=(e,h)=>{if(h===undefined){if(e._o!==undefined&&e.innerHTML===e._x)e.innerHTML=e._o;e._o=undefined}else{e._o=e.innerHTML;e.innerHTML=h;e._x=e.innerHTML}};
  const B=document.createElement('div');B.className='pgt';const nx=q.nextElementSibling;if(nx&&nx.classList.contains('pgt'))nx.remove();q.after(B);
  const my=q._pg=(q._pg||0)+1,ok=()=>q._pg===my&&q.isConnected;
  const flow=()=>{q.classList.remove('pgq');R.forEach(r=>{r.w.forEach(e=>own(e));own(r.n);r.n.classList.remove('amk')});
    const F=document.createDocumentFragment();R.forEach(r=>{const y=document.createElement('span');if(!blank){y.className='ay';y.dataset.a=r.a}r.w.forEach(e=>y.append(e,' '));y.append(r.n);F.append(y,' ')});q.replaceChildren(F)};
  const page=()=>{const H=[],M=new Map();
    for(const L of runs){const has=new Set(L.map(r=>r.s+':'+r.a)),X={has:k=>has.has(k),blank},e=L[L.length-1];L.forEach(r=>M.set(r.s+':'+r.a,r));
      for(let p=placeIn(PAGES,L[0].s,L[0].a),z=placeIn(PAGES,e.s,e.a);p<=z;p++)H.push(rdPage(p,X))}
    R.forEach(r=>{r.w.forEach(x=>own(x,rdX(r.s,r.a,x.innerHTML)));own(r.n,amI(r.a)+(r.n.querySelector('.npen')?'<i class="npen" aria-hidden="true"></i>':''));r.n.classList.add('amk')});
    q.classList.add('pgq');q.innerHTML=`<div class="rdin${blank?' blk':''}">${H.join('')}</div>`;
    q.querySelectorAll('s[data-t]').forEach(x=>{const [s,a,i]=x.dataset.t.split(':'),r=M.get(s+':'+a);x.replaceWith(i==='n'?r.n:r.w[i])});
    rdFit(q);if(window.rdWatch)rdWatch(q);
    /* المقطع في آخر الصفحة: نأتي به إلى الشاشة عند فتحه، لا مع كل رسم. ونعيد النظر مدة قصيرة لأن الخط أو سورة مجاورة قد يصلان بعده فيتغيّر الارتفاع، ونتوقف حين يلمس القارئ الشاشة */
    const k=blank+R[0].s+':'+R[0].a;if(k!==pgKey){pgKey=k;const id=q.id,n=++pgTry;rdFontReady().then(()=>{for(const t of [20,600,1400,2800])setTimeout(()=>{if(n!==pgTry||pgKey!==k)return;const e=document.querySelector('#'+id+'.pgq .w'),l=e&&e.closest('.ln').getBoundingClientRect();if(!l||!l.height)return;
      const nar=rdLand.matches||innerWidth<=860;if(l.bottom>innerHeight-(nar?rdLand.matches?80:230:60)||l.top<(rdLand.matches?0:66))e.scrollIntoView({block:nar?'start':'center'})},t)})}};
  const bar=()=>{const on=q.classList.contains('pgq');B.innerHTML=`<button type="button" class="tjbtn">${on?'كبّر النص':'صفحة المصحف'}</button>`;
    B.firstChild.onclick=()=>{PGV=on?'big':'page';try{localStorage.setItem('qa-pgv',PGV)}catch(e){}draw()}};
  const draw=()=>{if(PGV==='big'){if(q.classList.contains('pgq'))flow();return bar()}
    const need=[...new Set(runs.flatMap(L=>{const e=L[L.length-1],o=[];for(let p=placeIn(PAGES,L[0].s,L[0].a),z=placeIn(PAGES,e.s,e.a);p<=z;p++)o.push(...pageParts(p).map(x=>x[0]));return o}))].filter(n=>!QD[n]);
    if(!need.length){page();return bar()}
    /* سورة أخرى في الصفحة لم تُحمَّل: النص المعتاد إلى أن تصل، ويبقى إن تعذّرت */
    bar();Promise.all(need.map(ensure)).then(()=>{if(ok()&&PGV==='page'){page();bar()}},()=>{})};
  q.classList.remove('pgq');draw()}
/* أول المقطع ظاهر تحت رأس الصفحة حين تبدأ القراءة */
function pgSee(){const w=document.querySelector('#tBody .pgq .w');if(!w)return false;w.scrollIntoView({block:'start'});return true}
/* قلب الهاتف: يكبر السطر أو يصغر، فنعيد إلى أعلى الشاشة أول سطر كان ظاهراً */
document.body.classList.add('pgon');
{let at=null,t=0;const see=()=>{t=0;const top=(getComputedStyle($('.homebar')).position==='sticky'?$('.homebar').getBoundingClientRect().bottom:0)+4;at=null;
    for(const P of $$('.rpage,.rflow')){const b=P.getBoundingClientRect();if(!b.height||b.bottom<top||b.top>innerHeight)continue;if(b.top>=top-30)at=P;else for(const e of P.querySelectorAll('.ln,.ra'))if(e.getBoundingClientRect().bottom>top+12){at=e;break}if(at)break}};
  addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(see,250)},{passive:true});
  rdLand.addEventListener('change',()=>{clearTimeout(t);const e=at&&at.isConnected?at:rdOn()?$('#rdBook'):null;if(!e)return;setTimeout(()=>{$$('#rdBook,.pgq').forEach(b=>rdSize(b));e.scrollIntoView({block:'start'})},320)})}
