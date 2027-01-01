/* اختبار تحديد المستوى (src/core.js: level*): التكيّف، وما تُبنى عليه الخطة */
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../src/core.js');
const C=require('../src/q/meta.json').surahs.map(s=>s[2]);
const mem=(...L)=>{const ay={};for(const [s,f,t] of L)for(let a=f;a<=(t||C[s-1]);a++)ay[s+':'+a]={mem:1,b:4,due:200,prior:1};return ay};
const all=()=>mem(...C.map((_,i)=>[i+1,1]));
/* يجيب من يعرف المواضع التي تحقق f */
const run=(R,f)=>{const h=[];for(let i;(i=H.levelNext(R,h))!=null;){assert(i>=0&&i<R&&!h.some(x=>x[0]===i),'موضع صالح لم يُسأل عنه');h.push([i,f(i)]);assert(h.length<=6)}return h};

test('المواضع: بداية المحفوظ ونهايته، ومن محفوظه وحده',()=>{
  assert.deepEqual(H.levelRungs({},C),[]);
  assert.deepEqual(H.levelRungs(mem([67,1]),C).map(x=>x[1]),[1,8,16,23,30]);
  assert.deepEqual(H.levelRungs(mem([112,1]),C),[[112,1],[112,3],[112,4]]);
  const two=H.levelRungs(mem([114,1],[78,1]),C);assert.deepEqual([two[0],two.at(-1)],[[114,1],[78,40]]);
  const R=H.levelRungs(all(),C);assert.equal(R.length,11);assert.equal(R[0][0],114);assert.equal(R[10][0],1);
  assert.deepEqual(H.levelRungs(all(),C,true)[0],[1,1]);assert.equal(H.levelRungs(mem([1,1,1]),C).length,1);
  const ay=mem([2,1]);ay['2:5'].mem=0;for(const [s,a] of H.levelRungs(ay,C))assert(ay[s+':'+a].mem)});
test('التكيّف: يقفز عند النجاح حتى النهاية، وينزل عند الإخفاق، ولا يزيد على 6',()=>{
  assert.deepEqual(run(11,()=>2).map(x=>x[0]),[0,2,4,6,8,10]);
  assert.deepEqual(run(3,()=>2).map(x=>x[0]),[0,1,2]);
  assert.deepEqual(run(5,()=>2).map(x=>x[0]),[0,2,4]);
  assert.deepEqual(run(11,()=>1).map(x=>x[0]),[0,1,2,3,4,5]);
  assert.deepEqual(run(11,i=>i<=4?2:0).map(x=>x[0]),[0,2,4,6,5],'ينزل إلى ما بين آخر نجاح والإخفاق');
  assert.deepEqual(run(11,()=>0),[[0,0],[1,0]],'إخفاقان متتاليان ينهيان الاختبار');
  assert.deepEqual(run(11,i=>i?2:0).map(x=>x[0]),[0,1,3,5,7,9],'زلّة أولى لا تنهيه');
  assert.equal(H.levelNext(0,[]),null);
  for(let R=1;R<=11;R++)for(let m=0;m<243;m++){let k=m;run(R,()=>{const q=k%3;k=Math.floor(k/3);return q})}});
test('اختيار الآية: أقرب آية يناسب طولها',()=>{
  const W=[0,2,30,8,40],len=x=>W[x]||0;assert.equal(H.levelPick(len,1,3,25),3);assert.equal(H.levelPick(len,3,3,25),3);
  assert.equal(H.levelPick(x=>[0,2,30][x]||0,1,3,25),1,'لا مناسب: الأقرب طولاً');assert.equal(H.levelPick(()=>0,5,3,25),0)});
test('نتيجة الموضع والطلاقة',()=>{
  assert.deepEqual([H.levelQ(10,10),H.levelQ(9,10),H.levelQ(7,10),H.levelQ(5,10),H.levelQ(0,0)],[2,2,1,0,0]);
  assert.equal(H.fluency(20,20,20),2);assert.equal(H.fluency(20,20,45),1,'الترتيل المتأني لا يُعدّ ضعفاً');
  assert.equal(H.fluency(20,20,100),0);assert.equal(H.fluency(8,20,10),0);assert.equal(H.fluency(20,20,0),0)});
test('الخطة: تزيد للمتقن السلس وحده، وتقلّ وتقصر دورتها لمن تعثّر',()=>{
  const b={new:5,cycle:30},q=(...a)=>a.map((x,i)=>[78,i+1,x]),o={mem:200,age:20};
  assert.deepEqual(H.levelPlan(b,{q:q(2,2,2),flu:2},o),{new:7,cycle:30});
  assert.deepEqual(H.levelPlan(b,{q:q(2,2,2),flu:null},o),{new:5,cycle:30},'بلا قراءة بصوته لا زيادة');
  assert.deepEqual(H.levelPlan(b,{q:q(2,2,2),flu:0},o),{new:4,cycle:30});
  assert.deepEqual(H.levelPlan(b,{q:q(2,1,1),flu:2},o),{new:4,cycle:14});
  assert.deepEqual(H.levelPlan(b,{q:q(0,0),flu:2},o),{new:3,cycle:7});
  assert.deepEqual(H.levelPlan(b,{q:[],flu:2},{mem:0}),{new:7,cycle:30});assert.deepEqual(H.levelPlan(b,{q:[],flu:null},{mem:0}),b);
  assert.equal(H.levelPlan({new:2,cycle:60},{q:q(0,0),flu:0},{mem:30,age:6}).new,1,'لا ينزل عن آية');
  assert.equal(H.levelPlan({new:0,cycle:30},{q:q(0,0),flu:null},{mem:6236}).new,0);
  assert.equal(H.levelPlan({new:0,cycle:30},{q:q(0,0),flu:null},{mem:6236}).cycle,30,'المحفوظ الكثير لا تُثقل مراجعته');
  assert.equal(H.levelPlan({new:3,cycle:60},{q:q(0,0),flu:1},{mem:300,age:9}).cycle,30)});
test('اعتماد الخطة: المتعثَّر فيه يُراجَع اليوم، ولا يتغيّر مستوى آية',()=>{
  const ay=mem([78,1]),was=JSON.parse(JSON.stringify(ay)),n=H.levelReview(ay,{q:[[78,10,0],[78,30,2],[78,39,0]]},100,7);assert.equal(n,7);
  for(const k in ay){const a=+k.split(':')[1],hit=(a>=10&&a<15)||a>=39;assert.equal(ay[k].due,hit?100:200);assert.equal(H.level(ay[k]),H.level(was[k]));assert(H.untested(ay[k]))}
  assert.equal(H.betterAyah(ay['78:10'],was['78:10']).due,100,'لا يعيده الدمج مع نسخة أقدم')});
