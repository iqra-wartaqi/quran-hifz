"""نخلة الحفظ (2026-12-14): تحلّ محل شجرة جزء عمّ في الرئيسية وصفحة تقدّمي.
الجذع يطول بعدد الآيات المحفوظة، وسبع سعفات لأيام الأسبوع (خضراء إن أتمّ ورد اليوم، يابسة إن فاته)،
وعذق تمر لكل سورة مكتملة. يُستدعى بعد البناء: python3 palm_patch.py <مجلد الموقع>
ويسجّل المصحف عدد الآيات الجديدة لكل يوم في S.wd ليُعرف يوم الورد المكتمل."""
import sys, re
SITE = sys.argv[1] if len(sys.argv) > 1 else '../'

PALM_JS = r'''/* مراحل نموّ النخلة بعدد الآيات المحفوظة */
const STAGES=[[0,"نواة"],[1,"فسيلة"],[20,"نخلة صغيرة"],[100,"نخلة"],[300,"نخلة باسقة"]];
const stageOf=m=>STAGES.filter(s=>m>=s[0]).pop();
/* نخلة الحفظ: الجذع بالآيات، سعفة لكل يوم من الأسبوع، عذق لكل سورة مكتملة */
const PALM={
 rr:v=>Math.round(v*10)/10,
 frond(x0,y0,deg,L,droop,G){const r=PALM.rr,a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const P1=[x0+c*L*.55,y0+s*L*.55-L*.3*(1-droop*.5)],P2=[x0+c*L,y0+s*L*(1-droop)+droop*L*.75];
  const col=G?['#2e8b4a','#46a862','#257a3e']:['#c9a560','#b08945','#d8bb7a'];
  let o=`<path d="M${r(x0)} ${r(y0)}Q${r(P1[0])} ${r(P1[1])} ${r(P2[0])} ${r(P2[1])}" stroke="${G?'#6b8a34':'#9a7a45'}" stroke-width="${G?2:1.6}" fill="none" stroke-linecap="round"/>`;
  const N=Math.max(8,Math.round(L/3.3));
  for(let k=1;k<=N;k++){const t=.1+.88*k/N,u=1-t,px=u*u*x0+2*u*t*P1[0]+t*t*P2[0],py=u*u*y0+2*u*t*P1[1]+t*t*P2[1];
   let tx=2*u*(P1[0]-x0)+2*t*(P2[0]-P1[0]),ty=2*u*(P1[1]-y0)+2*t*(P2[1]-P1[1]);const m=Math.hypot(tx,ty)||1;tx/=m;ty/=m;
   const ll=L*.27*(1-.55*t)*(G?1:.85)*(t<.2?.7+t*1.5:1);
   for(const sd of [1,-1]){let dx=tx*.55-sd*ty*.84,dy=ty*.55+sd*tx*.84+(G?.45:.95);const mm=Math.hypot(dx,dy);dx/=mm;dy/=mm;
    o+=`<path d="M${r(px)} ${r(py)}Q${r(px+dx*ll*.5)} ${r(py+dy*ll*.5-ll*.12)} ${r(px+dx*ll)} ${r(py+dy*ll)}" stroke="${col[(k+(sd>0?0:1))%3]}" stroke-width="${G?1.7:1.3}" fill="none" stroke-linecap="round"/>`}}
  return o},
 spear(x,y,deg,L){const r=PALM.rr,a=deg*Math.PI/180;return `<path d="M${r(x)} ${r(y)}L${r(x+Math.cos(a)*L)} ${r(y+Math.sin(a)*L)}" stroke="#9fcf7f" stroke-width="2.4" stroke-linecap="round"/><path d="M${r(x)} ${r(y)}L${r(x+Math.cos(a)*L*.8)} ${r(y+Math.sin(a)*L*.8)}" stroke="#c4e4a8" stroke-width="1" stroke-linecap="round"/>`},
 bunch(tx,ty,k,sc){const r=PALM.rr,side=k%2?1:-1,lv=Math.floor(k/2),ex=tx+side*(11+lv*5)*sc,ey=ty+(14+lv*6)*sc;
  let o=`<path d="M${r(tx+side*2)} ${r(ty+2)}Q${r(tx+side*12*sc)} ${r(ty+2)} ${r(ex)} ${r(ey)}" stroke="#d6922e" stroke-width="${r(1.8*sc)}" fill="none" stroke-linecap="round"/>`;
  [2,3,3,3,2,2,1].forEach((n,ri)=>{for(let j=0;j<n;j++)o+=`<ellipse cx="${r(ex+(j-(n-1)/2)*3.7*sc+side*ri*.5*sc)}" cy="${r(ey+2.5*sc+ri*4.2*sc)}" rx="${r(1.9*sc)}" ry="${r(2.7*sc)}" fill="${["#b4541b","#cf7a24","#9a4313"][(j+ri)%3]}"/>`});
  return o},
 /* o: {mem: الآيات المحفوظة, d: [7] لكل يوم من الأحد 1 أتمّ، 0 فاته، null لم يأتِ, n: عدد السور المكتملة} */
 svg(o){const mem=o.mem,f=Math.min(1,Math.sqrt(mem/300)),sc=.55+.45*f,H=4+132*Math.min(1,Math.pow(Math.max(0,mem-1)/400,.4)),base=236,lean=Math.min(6,mem*.25);
  const tx=120+lean,ty=base-H,L=64*sc,wb=Math.min(9*sc+3,5+H*.09),wt=Math.min(5.5*sc+1.5,3.5+H*.05),young=mem<8;
  let g="";
  g+=`<ellipse cx="120" cy="${base+6}" rx="78" ry="12" fill="color-mix(in srgb,#e3cc93 70%,var(--bg))"/><ellipse cx="120" cy="${base+4}" rx="40" ry="6" fill="color-mix(in srgb,#d2b677 70%,var(--bg))"/>`;
  if(mem>0){g+=`<path d="M${120-wb-3} ${base+2}Q${120-wb} ${base-H*.5} ${tx-wt} ${ty+2}L${tx+wt} ${ty+2}Q${120+wb} ${base-H*.5} ${120+wb+3} ${base+2}Z" fill="#8a6337"/><path d="M${120-wb*.2} ${base}Q${120-wb*.1} ${base-H*.5} ${tx-wt*.1} ${ty+3}L${tx+wt*.45} ${ty+3}Q${120+wb*.5} ${base-H*.5} ${120+wb*.6} ${base}Z" fill="#a57c4c" opacity=".7"/>`;
   const n=Math.max(2,Math.round(H/6.5));for(let i=0;i<n;i++){const q=(i+.5)/n,y=base-4-q*(H-8),cx=120+lean*q*q,w=(wb+(wt-wb)*q)*.95;g+=`<path d="M${PALM.rr(cx-w)} ${PALM.rr(y)}l${PALM.rr(w)} 3.4l${PALM.rr(w)} -3.4" stroke="#3e2712" stroke-width="1" fill="none" opacity=".6"/>`}}
  else{g+=`<ellipse cx="120" cy="${base}" rx="6" ry="4" fill="#7a5530"/>`}
  const AN=[-178,-2,-150,-30,-125,-55,-92],dry=[],green=[],fut=[];
  for(let i=0;i<7;i++){const v=o.d[i];(v===1?green:v===0?dry:fut).push(i)}
  if(mem>0){dry.forEach(i=>g+=PALM.frond(tx,ty,AN[i],L*.95,1,0));
   for(let k=0;k<Math.min(o.n,8);k++)g+=PALM.bunch(tx,ty+3,k,sc);
   green.forEach(i=>g+=PALM.frond(tx,ty,young?(AN[i]*.6-36):AN[i],L*1.05,i==6?.12:(young?.3:.62),1));}
  fut.forEach((i,j)=>g+=PALM.spear(tx,ty,-90+(j-(fut.length-1)/2)*8,L*(.3-j*.02)));
  if(!fut.length)g+=PALM.spear(tx,ty,-90,L*.3);
  return {g,top:Math.max(0,Math.floor(ty-L*1.15-8))}},
 /* أيام هذا الأسبوع لملف: الورد مكتمل إن بلغت الآيات الجديدة هدف اليوم، أو كان يوم راحة في الخطة،
    أو قرأ فيه قبل أن يُسجَّل عدد آيات اليوم */
 week(P){const t=QA.today(),dow=new Date().getDay(),S=P.S||{},wd=S.wd||{},goal=Math.max(1,P.goal||5),pid=(QA.J('qa-profile',null)||{}).id||'';
  let act={};try{act=JSON.parse(localStorage.getItem('qa-days'+(pid?':'+pid:'')))||{}}catch(e){}
  if(P.streak)for(let d=P.last-P.streak+1;d<=P.last;d++)act[d]=1;
  let rest=[0,0,0,0,0,0,0];try{const h=QA.planOf(pid).days.h;if(S.plan&&h)rest=h.map(x=>x?0:1)}catch(e){}
  /* ما قبل أول يوم عمل فيه المتعلّم ليس يوماً فائتاً */
  const all=[...Object.keys(wd),...Object.keys(act),...Object.keys(S.dy||{})].map(Number).filter(d=>d>0),first=all.length?Math.min(...all):t+1;
  return [0,1,2,3,4,5,6].map(i=>{const d=t-dow+i;if(d>t||d<first)return null;
   if((wd[d]||0)>=goal)return 1;if(d==t)return null;if(rest[i])return 1;if(!(d in wd)&&act[d])return 1;return 0})}
};
function drawTree(P){
  const W=QA.who(),sv=$("#treeSvg");let ex=false,o;
  /* عنوان النخلة: باسم صاحبها ومرحلة نموّها */
  const H=$("#treeH");
  if(W||P.any){const sg=stageOf(P.mem),nx=STAGES[STAGES.indexOf(sg)+1];
    H.innerHTML=`<b>${W?`<span class="av" aria-hidden="true">${QAV.html(W.av)}</span>نخلة ${QA.esc(W.name)}`:"نخلتك"}</b><small>${sg[1]}${!P.mem?" · تنبت حين تحفظ أول آية":nx?` · تكبر بعد ${QA.count(nx[0]-P.mem,["آية واحدة","آيتين","آيات","آية"])} أخرى`:" · ما شاء الله"}</small>`;H.hidden=false}
  else H.hidden=true;
  if(P.any||W)o={mem:P.mem,d:PALM.week(P),n:P.full.length};
  else{ex=true;o={mem:160,d:[1,1,0,1,1,null,null],n:3}}   // زائر جديد: مثال توضيحي
  const {g,top}=PALM.svg(o);sv.innerHTML=g;sv.setAttribute("viewBox",`0 ${top} 240 ${262-top}`);
  const nG=o.d.filter(x=>x===1).length,nD=o.d.filter(x=>x===0).length,cur=P.started&&P.started.slice().sort((a,b)=>b.m/b.c-a.m/a.c)[0];
  sv.setAttribute("aria-label",(ex?"مثال لنخلة الحفظ: ":"نخلة حفظك: ")+QA.count(o.mem,["آية واحدة","آيتان","آيات","آية"])+"، و"+QA.num(nG)+" سعفة خضراء هذا الأسبوع، و"+QA.num(o.n)+" عذق");
  const full=ex?["الفاتحة","الناس","الفلق"]:P.full.map(s=>s.name);
  $("#treeKey").innerHTML=`<span><i style="background:#2e8b4a"></i>سعفة خضراء: يوم أتممت وردك (${QA.num(nG)})</span><span><i style="background:#c9a560"></i>سعفة يابسة: يوم فاتك (${QA.num(nD)})</span><span><i style="background:#b4541b"></i>عذق تمر: سورة أتممتها (${QA.num(o.n)})</span>`
   +(o.n&&o.n<=6?`<span style="flex-basis:100%;text-align:center">${full.map(QA.esc).join(" · ")}</span>`:"")
   +(ex?`<span style="flex-basis:100%;text-align:center">هذا مثال. <button class="lnk" data-who>ابدأ باسمك</button> لتكون لك نخلة تكبر مع كل آية تحفظها.</span>`
     :!P.mem?`<span style="flex-basis:100%;text-align:center">احفظ أول آية لتنبت نخلتك.</span><a class="btn" href="hifz.html?s=${(QA.nextSurah(W?W.pid:"")||{n:1}).n}#learn">احفظ أول آية</a>`
     :cur?`<span style="flex-basis:100%;text-align:center"><a class="lnk" href="hifz.html?s=${cur.n}#learn">أكمل سورة ${QA.esc(cur.name)}</a>: بقيت ${QA.count(cur.c-cur.m,["آية واحدة","آيتان","آيات","آية"])} ليظهر عذقها</span>`:"");
}
function drawSeed(){drawTree(P0)}
'''

def patch_index(p):
    t = open(p, encoding='utf-8').read()
    i = t.index('/* مراحل نموّ الشجرة بعدد الآيات المحفوظة */')
    j = t.index('/* ===== التسجيل باسمك')
    assert 'function drawTree(P){' in t[i:j] and 'function drawSeed(W){' in t[i:j]
    t = t[:i] + PALM_JS + t[j:]
    R = [('aria-label="شجرتي"', 'aria-label="نخلتي"'),
         ('"شجرتي كاملة":"هكذا تنمو شجرتك"', '"نخلتي كاملة":"هكذا تنمو نخلتك"'),
         ('>شجرتي كاملة<', '>نخلتي كاملة<'),
         ('>شجرتي وخطتي<', '>نخلتي وخطتي<'),
         ('<h2>شجرتك وخطتك</h2>', '<h2>نخلتك وخطتك</h2>'),
         ('فتظهر شجرتك', 'فتظهر نخلتك'),
         ('نضعه في شجرتك', 'نضعه في نخلتك'),
         ('آيات جديدة تُنضج ثمار شجرتك', 'آيات جديدة تُعلي نخلتك'),
         ('كل آية تحفظها تُنبت شجرتك، وكل سورة تتقنها من جزء عمّ تُنضج فيها ثمرة.', 'كل آية تحفظها تُعلي نخلتك، وكل يوم تُتمّ فيه وردك تخضرّ سعفته، وكل سورة تتمّها يتدلّى منها عذق تمر.')]
    for a, b in R:
        n = t.count(a)
        if n: t = t.replace(a, b)
        print('  ', n, a[:40])
    open(p, 'w', encoding='utf-8').write(t)

if __name__ == '__main__':
    patch_index(SITE + 'index.html')
    print('palm applied')
