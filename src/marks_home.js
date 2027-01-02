/* ===== «علاماتي» في صفحة تقدّمي (2026-12-14): العلامات والملاحظات التي وضعها في المصحف ===== */
const MKS={r:["للمراجعة","#d39b1f"],h:["صعبة","#d0453a"],f:["مفضّلة","#2e8f5b"]};
let mkFilter="all";
function drawMarks(W){
  const box=$("#marksBody");if(!box)return;
  if(!W){box.innerHTML=`<div class="card"><h3>سجّل باسمك لتحفظ علاماتك</h3><p class="dsub">في المصحف اضغط رقم أي آية لتضع عليها علامة (للمراجعة، صعبة، مفضّلة) أو تكتب ملاحظة، فتجدها كلها هنا.</p><button class="btn" type="button" data-who>سجّل وابدأ</button></div>`;return}
  const S=QA.J(QA.progKey(W.pid),{}),nt=S.nt||{};
  const all=Object.entries(nt).filter(([,v])=>v&&!v.d&&(v.m||v.t)).map(([k,v])=>{const [s,a]=k.split(":").map(Number);return{s,a,...v}}).sort((x,y)=>x.s-y.s||x.a-y.a);
  const cnt={all:all.length,r:0,h:0,f:0,t:0};all.forEach(x=>{if(x.m)cnt[x.m]++;if(x.t)cnt.t++});
  const list=all.filter(x=>mkFilter=="all"||(mkFilter=="t"?x.t:x.m==mkFilter));
  const chips=[["all","الكل"],["r","للمراجعة"],["h","صعبة"],["f","مفضّلة"],["t","فيها ملاحظة"]].map(([k,l])=>`<button type="button" class="chip" data-mkf="${k}" aria-pressed="${mkFilter==k}">${k!="all"&&k!="t"?`<i class="mkdot" style="--mk:${MKS[k][1]}"></i>`:""}${l} <small>${QA.num(cnt[k])}</small></button>`).join("");
  box.innerHTML=!all.length?`<div class="card mkempty"><h3>لا علامات بعد</h3><p class="dsub">في المصحف اضغط رقم أي آية ﴿٥﴾ لتضع عليها علامة ملوّنة أو تكتب ملاحظة قصيرة، فتجدها هنا مرتّبة بالسور.</p><a class="btn" href="hifz.html#learn">افتح المصحف</a></div>`:
  `<div class="mkchips">${chips}</div><ul class="mklist">${list.map(x=>{const nm=(QA.SUR[x.s-1]||[])[1]||"";const m=MKS[x.m];
    return `<li${m?` style="--mk:${m[1]}"`:""}><a href="hifz.html?s=${x.s}&a=${x.a}#learn"><span class="mkh"><b>سورة ${QA.esc(nm)}، الآية ${QA.num(x.a)}</b>${m?`<span class="mktag"><i class="mkdot"></i>${m[0]}</span>`:""}</span>${x.x?`<span class="mkq">${QA.esc(QH.show(x.x))}…</span>`:""}${x.t?`<span class="mkt">${QA.esc(x.t)}</span>`:""}</a></li>`}).join("")||`<li class="mknone">لا شيء في هذا التصنيف.</li>`}</ul>`;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-mkf]");if(!b)return;mkFilter=b.dataset.mkf;drawMarks(QA.who())});
