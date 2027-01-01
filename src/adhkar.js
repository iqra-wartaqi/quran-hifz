/* ===== أذكار الصباح والمساء في الرئيسية (2027-01-01) =====
   النصوص في adhkar.json من «حصن المسلم»، والآيات يضعها make.py من نص المصحف في الموقع.
   الوقت من مواقيت الصلاة (prayer.js)، أو من ساعة الجهاز إن لم نعرف المدينة.
   ما أتمّه القارئ اليوم يُحفظ على الجهاز وحده (qa-adhkar أو qa-adhkar:<id>)، ولا صلة له بالنقاط. */
(()=>{
const box=document.getElementById('adhkar');if(!box)return;
const AZ=/*AZKAR*/[],$a=s=>box.querySelector(s),H=36e5,NM={m:'أذكار الصباح',e:'أذكار المساء'};
/* m = الصباح من الفجر إلى الظهر، e = المساء من العصر إلى الفجر، وبين الظهر والعصر الأقرب منهما. واليوم يبدأ من الفجر */
function now(){
  const t=Date.now(),p=window.QAPray&&QAPray(),d=ms=>{const x=p?PT.ymd(ms,p.tz):{year:new Date(ms).getFullYear(),month:new Date(ms).getMonth()+1,day:new Date(ms).getDate()};return[x.year,x.month,x.day].join('-')};
  let f,z,a;if(p){f=p.T.fajr;z=p.T.dhuhr;a=p.T.asr}else{const at=h=>new Date().setHours(h,0,0,0);f=at(4);z=at(12);a=at(15)}
  return{k:t<f?'e':t<(z+a)/2?'m':'e',d:d(t<f?t-24*H:t),by:p?'بحسب مواقيت الصلاة في '+p.name:'بحسب ساعة جهازك'};
}
const key=()=>{const id=QA.J('qa-profile',null)?.id;return'qa-adhkar'+(id?':'+id:'')};
const load=()=>{const d=now().d,s=QA.J(key(),null);return s&&s.d===d&&s.c?s:{d,c:{}}};
/* الذكر المطلوب «في اليوم» عدّه واحد صباحاً ومساءً */
const ck=x=>x.day?'d'+x.id:cur+x.id;
const got=(x,s)=>Math.min(x.n,+(s||load()).c[ck(x)]||0);
function put(x,n){const s=load();s.c[ck(x)]=n;QA.ls.set(key(),JSON.stringify(s))}
let cur=now().k,day=now().d,manual=0,touched=0,all=0,i=0,lock=0;
const list=()=>AZ.filter(x=>x.when.includes(cur));
const first=()=>{const s=load(),L=list(),j=L.findIndex(x=>got(x,s)<x.n);return j<0?L.length:j};
function text(x){
  if(!x.q)return`<p class="azt">${QA.esc(cur==='e'&&x.e||x.t)}</p>`;
  return(x.pre?`<p class="azt">${QA.esc(x.pre)}</p>`:'')+x.q.map(q=>`<p class="ayd">${q.b?`<span class="azb">${q.b}</span>`:''}${q.v.map(([n,v])=>`${v} <span class="am">${n}</span>`).join(' ')}</p><p class="aydref">${q.r}</p>`).join('');
}
function card(x,j){
  const g=got(x),ok=g>=x.n;
  return`<article class="azc${ok?' ok':''}" data-i="${j}">${text(x)}${x.r?`<p class="azr">${x.r}</p>`:''}${x.dn?`<p class="azdn">${x.dn}</p>`:''}
  <div class="azdo"><button class="btn" type="button" data-az="go"${ok?' aria-disabled="true"':''}>${ok?(x.day?'تمّ لهذا اليوم':'تمّ'):x.n===1?'قرأته':`قرأته <b>${g} من ${x.n}</b>`}</button>${!ok&&x.n>4?'<button class="chip" type="button" data-az="fill">أتممت العدد</button>':''}${g?'<button class="chip" type="button" data-az="zero">أعد العدّ</button>':''}</div>
  <details class="azs"><summary>${x.fadl?'الفضل والمصدر':'المصدر'}</summary>${x.fadl?`<p>${QA.esc(x.fadl)}</p>`:''}${x.gl?`<p>${QA.esc(x.gl)}</p>`:''}${x.hk?`<p><b>الحكم:</b> ${QA.esc(x.hk)}</p>`:''}<p><b>التخريج:</b> ${QA.esc(x.src)}</p>${x.weak?`<p>${QA.esc(x.weak)} (شرح حصن المسلم، ص ${x.wpg})</p>`:''}${(x.nt||[]).concat(cur==='e'&&x.ev||[]).map(t=>`<p class="azp">${QA.esc(t)}</p>`).join('')}<p class="azp">حصن المسلم، سعيد بن وهف القحطاني، ص ${x.pg}</p></details></article>`;
}
function draw(){
  const L=list(),s=load(),n=L.filter(x=>got(x,s)>=x.n).length;
  $a('#azT').textContent=NM[cur];box.dataset.k=cur;
  box.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===cur)));
  $a('#azBy').textContent='تتغيّر '+now().by+'.';
  $a('#azProg').textContent=`أتممت ${n} من ${L.length}`;$a('#azBar').style.width=n/L.length*100+'%';
  const end=!all&&i>=L.length;
  $a('#azBody').innerHTML=all?L.map(card).join(''):end?`<div class="azend"><p>${n>=L.length?`أتممت ${NM[cur]} اليوم. تقبّل الله منك.`:`وصلت إلى آخر ${NM[cur]}.`}</p><button class="chip" type="button" data-az="top">${n>=L.length?'اقرأها مرة أخرى':'عد إلى أولها'}</button></div>`:card(L[i],i);
  $a('#azNav').hidden=!!all;$a('#azPos').textContent=end?'':`الذكر ${i+1} من ${L.length}`;
  $a('#azPrev').disabled=i<=0;$a('#azNext').disabled=end;
  $a('#azAll').textContent=all?'اعرضها واحداً واحداً':'اعرضها كلها';$a('#azAll').setAttribute('aria-pressed',String(!!all));
}
/* تغيّر الوقت أو المدينة: لا نقطع على القارئ ما بدأه، إلا إذا بدأ يوم جديد */
function tick(){const w=now();if(w.d!==day){day=w.d;manual=touched=0}if(!manual&&!touched&&w.k!==cur){cur=w.k;i=first()}if(!touched)draw()}
box.addEventListener('click',e=>{
  const k=e.target.closest('[data-k]'),b=e.target.closest('[data-az]');
  if(k&&k!==box){cur=k.dataset.k;manual=1;touched=0;i=first();draw();return}
  if(!b||b.getAttribute('aria-disabled')==='true')return;
  const a=b.dataset.az;touched=1;
  if(a==='all'){all=!all;if(!all)i=first()}
  else if(a==='prev')i=Math.max(0,i-1);else if(a==='next')i++;else if(a==='top')i=0;
  else{const j=+b.closest('.azc').dataset.i,x=list()[j];
    if(a==='go'&&Date.now()<lock)return;
    const n=a==='zero'?0:a==='fill'?x.n:got(x)+1;put(x,n);
    /* عند تمام العدد ننتقل إلى الذي بعده، ولا نحسب ضغطة زائدة وقعت بعد التمام */
    if(n>=x.n&&!all){i=j+1;lock=Date.now()+500}
    draw();(box.querySelector(`.azc[data-i="${all?j:i}"] [data-az=go]`)||$a('#azPrev')).focus({preventScroll:true});return}
  draw();if(b.isConnected&&b.disabled)$a(a==='prev'?'#azNext':'#azPrev').focus({preventScroll:true});
});
i=first();draw();
addEventListener('qa-pray',tick);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
})();
