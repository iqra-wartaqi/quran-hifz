/* البستان والأهداف والثبات (src/core.js) وقاعدة النقاط (src/wallet.js) */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const H=require('../src/core.js');
const G=(x,q,t,o={})=>H.grade(x,q,{mode:'voice',t,now:t*1000,...o});
const sura=(s,c,days,o)=>{const ay={};for(let a=1;a<=c;a++){const x=ay[s+':'+a]={};for(const t of days)G(x,2,t,o)}return ay};
global.window=global;global.addEventListener=()=>{};new Function(fs.readFileSync(path.join(__dirname,'../src/wallet.js'),'utf8')).call(global);
const W=global.QAW,T=W.today();

test('الواجهة بحسب العمر: دون 8، و8 إلى 14، و15 فأكثر، ومن لم يذكر عمره كبير، والاختيار اليدوي مقدَّم',()=>{
  assert.equal(H.tier(5),'kid');assert.equal(H.tier(7),'kid');assert.equal(H.tier(8),'teen');assert.equal(H.tier(14),'teen');assert.equal(H.tier(15),'adult');assert.equal(H.tier(60),'adult');assert.equal(H.tier(null),'adult');assert.equal(H.tier(6,'adult'),'adult');assert.equal(H.tier(30,'kid'),'kid')});
test('النبتة تكبر بالإتقان في أيام متباعدة لا بكثرة الضغط في يوم',()=>{
  assert.equal(H.plant({},112,4,100),null);
  let ay=sura(112,4,[100]);assert.equal(H.plant(ay,112,4,100).st,1);
  for(let i=0;i<30;i++)for(const k in ay)G(ay[k],2,100);assert.equal(H.plant(ay,112,4,100).st,1,'ثلاثون إعادة في يوم واحد لا تزيدها');
  ay=sura(112,4,[100,101]);assert.equal(H.plant(ay,112,4,101).st,2);
  ay=sura(112,4,[100,101,103,107]);assert.equal(H.plant(ay,112,4,107).st,3);
  ay=sura(112,4,[100,101,103,107],{mode:'listener',teacher:true});assert.equal(H.plant(ay,112,4,107).st,4);
  delete ay['112:4'];assert.equal(H.plant(ay,112,4,107).st,0,'سورة ناقصة بذرة')});
test('النبتة تعطش عند المراجعة، وتصغر عند النسيان',()=>{const ay=sura(112,4,[100,101,103,107]);const due=Math.min(...Object.values(ay).map(x=>x.due));assert.equal(H.plant(ay,112,4,due-1).dry,false);assert.equal(H.plant(ay,112,4,due).dry,true);
  G(ay['112:2'],0,due);const p=H.plant(ay,112,4,due);assert.equal(p.st,0);assert.equal(p.fg,1)});
test('أهداف الأسبوع من الأحد، ولا يدخل فيها ما قبله',()=>{const sun=20820-((20820+4)%7),S={dy:{}};S.dy[sun-1]={r:5,n:5,c:5};S.dy[sun]={r:3,n:2,c:2};S.dy[sun+2]={r:4,n:1,c:4};
  const g=H.goals(S,sun+3,{goal:3,days:[1,1,1,1,1,0,0]});assert.equal(g.days,2);assert.equal(g.fresh,3);assert.equal(g.clean,6);assert.equal(g.tested,7);assert.equal(g.daysGoal,5);assert.equal(g.freshGoal,15);assert.equal(new Date(sun*864e5).getUTCDay(),0)});
test('الثبات: نسبة السليم، ولا حكم على التحسّن قبل عشر آيات في كل فترة',()=>{const S={dy:{90:{r:10,c:5},110:{r:10,c:9}}};const a=H.stability(S,112,28);assert.equal(a.all.p,70);assert.equal(a.trend,1);assert.equal(H.stability({dy:{90:{r:2,c:0},110:{r:2,c:2}}},112,28).trend,null);assert.equal(H.stability({},112,28).all.p,null)});
test('النقاط: فتح الموقع لا يعطي شيئاً',()=>{assert.equal(typeof W.touch,'undefined');const S={ay:{}};W.W(S).d[T]={v:2};assert.equal(W.calc(S).earned,0)});
test('النقاط: المراجعة أكثر من الحفظ الجديد، ولا مضاعفة مع متأخرات',()=>{
  const day=(o,n)=>{const S={ay:{},w:{d:{}}};for(let i=0;i<n;i++)S.w.d[T-i]={v:2,...o};return W.calc(S).earned};
  assert(day({r:1,z:1},1)>day({h:1,z:1},1));
  const n=W.CFG.mult.map(m=>m[0]).filter(x=>x>1).sort((a,b)=>a-b)[0];
  assert(day({r:1,z:1},n)>n*day({r:1,z:1},1),'المواظبة تضاعف حين لا متأخرات');assert.equal(day({r:1},n),n*day({r:1},1),'لا مضاعفة وفي المراجعة متأخر')});
test('النقاط: نقاط الأيام القديمة لا تنقص بالقاعدة الجديدة',()=>{const S={ay:{},w:{d:{[T-1]:{l:1,h:1}}}};assert.equal(W.calc(S).earned>=W.CFG.login+W.CFG.task,true)});
test('النقاط: الدمج بين جهازين لا يضيع المراجعة ولا يكررها',()=>{const a={d:{[T]:{v:2,g:3,r:1,z:1}},sb:{},own:{},eq:{}},b={d:{[T]:{v:2,g:5,h:1,m:2}},sb:{},own:{},eq:{}},m=W.merge(a,b).d[T];assert.equal(m.v,2);assert.equal(m.r,1);assert.equal(m.h,1);assert.equal(m.m,2);assert.deepEqual(W.merge(W.merge(a,b),b).d[T],m)});
