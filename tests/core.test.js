/* قواعد الحفظ والمراجعة ومطابقة التسميع (src/core.js) */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const H=require('../src/core.js'),Q=require('../src/quran_search.json');
const G=(x,q,t,o={})=>H.grade(x,q,{mode:'voice',t,now:t*1000,...o});
const T=(s,a)=>H.words(Q[s-1][1][a-1][0].replace(/[۞۩]/g,' ')),E=(s,a)=>Q[s-1][1][a-1][1].replace(/_/g,' ');

test('ترتيب الكلمات وإكمال الفراغ لا يثبتان الحفظ ولا يغيّران المراجعة',()=>{for(const m of ['order','blank']){const x={};for(let i=0;i<10;i++){const r=G(x,2,100+i,{mode:m});assert.equal(r.counted,false)}assert.deepEqual(x,{});assert.equal(H.level(x),0)}});
test('الآية محفوظة بعد تسميع سليم من الذاكرة، لا قبله',()=>{const x={};G(x,1,100);assert.ok(!x.mem);assert.equal(H.level(x),1);G(x,2,101);assert.equal(x.mem,1);assert.equal(H.level(x),2)});
test('موعد المراجعة لا يتقدم بالإعادة في اليوم نفسه',()=>{const x={};G(x,2,100);const due=x.due,b=x.b;for(let i=0;i<20;i++)G(x,2,100);assert.equal(x.due,due);assert.equal(x.b,b);assert.equal(due,101);assert.deepEqual(x.cd,[100])});
test('التثبيت يحتاج إلى يومين مختلفين، والإتقان إلى ثلاثة أيام خلال أسبوع أو أكثر',()=>{const x={};G(x,2,100);assert.equal(H.level(x),2);G(x,2,101);assert.equal(H.level(x),3);G(x,2,103);assert.equal(H.level(x),3,'ثلاثة أيام في 3 أيام لا تكفي');G(x,2,107);assert.equal(H.level(x),4)});
test('جدول المراجعة: 1 ثم 2 و4 و7 و15 و30',()=>{const x={};let t=100;const gaps=[];for(let i=0;i<7;i++){G(x,2,t);gaps.push(x.due-t);t=x.due}assert.deepEqual(gaps,[1,2,4,7,15,30,30])});
test('المراجعة قبل الموعد لا تقفز بالمرحلة ولا تقرّب الموعد',()=>{const x={};G(x,2,100);G(x,2,101);G(x,2,103);const b=x.b,d=x.due;G(x,2,104);assert.equal(x.b,b);assert.ok(x.due>=d)});
test('النسيان يظهر في الحالة والإتقان وتعود الآية غداً',()=>{const x={};for(const t of [100,101,103,107])G(x,2,t);assert.equal(H.level(x),4);const r=G(x,0,114);assert.equal(r.from,4);assert.equal(r.to,1);assert.equal(x.mem,0);assert.equal(x.fg,1);assert.equal(x.due,115);assert.equal(x.err,1);
  G(x,2,114);assert.equal(x.mem,1);assert.deepEqual(x.cd,[],'يوم النسيان لا يُحتسب');assert.equal(H.level(x),2);G(x,2,115);G(x,2,116);assert.equal(H.level(x),3)});
test('نسيان بعد نجاح في اليوم نفسه يُحتسب',()=>{const x={};G(x,2,100);G(x,2,101);G(x,0,101);assert.equal(x.mem,0);assert.equal(x.due,102)});
test('التردد لا يرفع المستوى ويقرّب الموعد، وينزل من الإتقان إلى التثبيت',()=>{const x={};for(const t of [100,101,103,107])G(x,2,t);const b=x.b;G(x,1,114);assert.equal(x.b,b);assert.equal(H.level(x),3);assert.ok(x.due-114<=H.IV[b])});
test('الأخطاء تُحفظ على مستوى الكلمة، وتزول بتسميع سليم في يوم آخر',()=>{const x={};G(x,1,100,{errs:[3]});G(x,1,100,{errs:[3,5]});assert.deepEqual(H.weakWords(x).map(w=>[w.i,w.n]),[[3,2],[5,1]]);G(x,2,100);assert.equal(H.weakWords(x).length,2,'لا تزول في اليوم نفسه');G(x,2,101);assert.deepEqual(H.weakWords(x).map(w=>[w.i,w.n]),[[3,1]]);G(x,2,103);assert.equal(H.weakWords(x).length,0);assert.equal(x.we,undefined)});
test('كثرة الخطأ تقصّر الفاصل',()=>{assert.equal(H.interval(5,{}),15);assert.equal(H.interval(5,{we:{1:[4,9]}}),8)});
test('اعتماد المعلّم يُسجَّل ولا يوضع مع وليّ الأمر، ويزول بالنسيان أمامه',()=>{const x={};G(x,2,100,{mode:'listener'});assert.equal(x.tc,undefined);G(x,2,101,{mode:'listener',teacher:true});assert.equal(x.tc,101);G(x,0,102,{mode:'listener',teacher:true});assert.equal(x.tc,undefined)});
test('محفوظ سابق لم يُختبر يبقى مميزاً حتى يُسمَّع',()=>{const x={mem:1,b:4,due:100,prior:1};assert.ok(H.untested(x));G(x,2,100);assert.ok(!H.untested(x));assert.equal(H.level(x),2)});
test('البيانات القديمة تبقى محفوظة ولا تُمنح إتقاناً بلا دليل',()=>{const x={b:6,due:200,err:0,mem:1};assert.equal(H.level(x),2);assert.equal(x.mem,1);G(x,2,200);assert.equal(x.due,230)});
test('الدمج: نسيان أحدث لا يُلغى بنسخة قديمة، ولا يضيع يوم تسميع من جهاز آخر',()=>{
  const old={b:5,due:130,mem:1,cd:[100,101],at:101000},ne={b:1,due:111,mem:0,fg:1,cd:[],no:110,at:110000,err:1};
  assert.equal(H.betterAyah(old,ne).mem,0);assert.equal(H.betterAyah(ne,old).mem,0);
  const a={b:2,due:104,mem:1,cd:[100,102],at:102000},b={b:2,due:103,mem:1,cd:[100,101],at:101000};assert.deepEqual(H.betterAyah(a,b).cd,[100,101,102]);
  assert.deepEqual(H.betterAyah(undefined,a),a);
  assert.equal(H.betterAyah({mem:1,b:2,due:5},{mem:0,b:1,due:9}).mem,1,'السجلات القديمة بلا وقت تُدمج كما كانت');
  const again={b:1,due:112,mem:1,cd:[111],no:110,at:111000};assert.deepEqual(H.betterAyah(again,old).cd,[111],'أيام ما قبل النسيان لا تعود')});
test('سجل الأخطاء يُدمج بلا تكرار',()=>{const e=[1,'2:5',3,'m',''];assert.equal(H.mergeLog([e],[e,[2,'2:5',4,'s','x']]).length,2)});
test('ترتيب المراجعة: المنسي ثم المتأخر',()=>{const f={b:1,due:100,fg:1},l={b:1,due:90,mem:1,cd:[89]},n={b:5,due:100,mem:1,cd:[80,85,90]};assert.ok(H.priority(f,100)>H.priority(l,100)&&H.priority(l,100)>H.priority(n,100))});
test('النصيحة قواعد صريحة',()=>{assert.equal(H.advice({ay:{}},1)[0].k,'start');assert.equal(H.advice({ay:{'1:1':{fg:1,b:1,due:1}}},1)[0].k,'forgot')});

test('تردّد في محفوظه ثم إعادته سليماً في اليوم نفسه: لا يصير اليوم يوم إتقان',()=>{const x={};for(const t of [100,101])G(x,2,t);G(x,1,107);G(x,2,107);assert.deepEqual(x.cd,[100,101]);assert.equal(H.level(x),3);G(x,2,108);assert.equal(H.level(x),4);
  const n={};G(n,1,100);G(n,2,100);assert.deepEqual(n.cd,[100],'الحفظ الجديد في يومه يُحتسب')});
test('محفوظ سابق تردّد فيه صار مختبَراً',()=>{const x={mem:1,b:4,due:100,prior:1};G(x,1,100);assert.ok(!H.untested(x));assert.equal(H.level(x),2)});
test('بعد مسح التقدم لا يعود القديم من جهاز آخر، ويبقى ما سُمّع بعده',()=>{const D=864e5,rs=20000*D+36e5*9,S={pts:50,streak:4,last:19999,badges:{first:1},ay:{'1:1':{mem:1,at:rs-9},'1:2':{mem:1,at:rs+9},'1:3':{mem:1,prior:1}},al:[[rs-9,'1:1',2,'v'],[rs+9,'1:2',2,'v']],el:[],dy:{19990:{r:1},20001:{r:2}}};
  const M=H.afterReset(S,rs);assert.deepEqual(Object.keys(M.ay),['1:2']);assert.equal(M.al.length,1);assert.deepEqual(Object.keys(M.dy),['20001']);assert.equal(M.pts,0);assert.equal(M.streak,0);assert.equal(S.pts,50,'الأصل لا يتغيّر');assert.equal(H.afterReset(M,rs),M);assert.equal(H.afterReset(S,0),S)});

// ---- المطابقة
const an=(s,a,h)=>{const t=T(s,a),r=H.analyze(t,h);return{...r,n:t.length,okn:r.ok.filter(Boolean).length,d:r.doubt.map((x,i)=>x&&t[i]).filter(Boolean)}};
test('كل آيات المصحف: القراءة الصحيحة بالرسم الإملائي لا يُرصد فيها خطأ',{timeout:120000},()=>{const bad=[];let n=0;Q.forEach(([,V],s)=>V.forEach((_,a)=>{n++;const r=an(s+1,a+1,E(s+1,a+1));if(r.okn!==r.n||r.extra.length)bad.push(`${s+1}:${a+1}`)}));assert.equal(n,6236);assert.deepEqual(bad,[])});
test('كلمة ساقطة',()=>{const r=an(114,1,'أعوذ برب الناس');assert.equal(r.okn,3);assert.equal(r.ok[0],false)});
test('كلمة زائدة تُرصد ولا يُحكم بالسلامة',()=>{const r=an(103,2,'إن الإنسان لفي كبير خسر');assert.deepEqual(r.extra.map(e=>e.w),['كبير']);assert.equal(H.verdict({n:r.n,ok:r.okn,extra:1}),1);assert.deepEqual(an(1,2,'الحمد لله رب العالمين الكريم').extra.map(e=>e.w),['الكريم'])});
test('الاستعاذة والبسملة والتأمين والتصديق ليست زيادة',()=>{for(const h of ['أعوذ بالله من الشيطان الرجيم بسم الله الرحمن الرحيم قل هو الله أحد','قل هو الله أحد صدق الله العظيم']){const r=an(112,1,h);assert.equal(r.okn,4);assert.equal(r.extra.length,0)}assert.equal(an(1,7,E(1,7)+' آمين').extra.length,0);assert.equal(an(1,1,'بسم الله الرحمن الرحيم').okn,4)});
test('إعادة الكلمات للتذكر ليست زيادة',()=>{const r=an(112,1,'قل هو قل هو الله أحد');assert.equal(r.extra.length,0);assert.equal(r.okn,4)});
test('حرف متقارب يُعرض للتأكيد ولا يُقبل صامتاً',()=>{const r=an(1,7,'صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الظالين');assert.equal(r.doubt[8],'letter');assert.equal(H.verdict({n:9,ok:9,doubts:1}),1)});
test('كلمة متشابهة: يعملون وتعملون، تعبدون ويعبدون',()=>{assert.equal(an(109,2,'لا أعبد ما يعبدون').d.length,1);assert.equal(an(2,144,E(2,144).replace('يعملون','تعملون')).d.length,1)});
test('الحروف المقطعة',()=>{for(const [s,a,h] of [[2,1,'ألف لام ميم'],[19,1,'كاف ها يا عين صاد'],[42,2,'عين سين قاف'],[20,1,'طه'],[36,1,'يس'],[68,1,'نون والقلم وما يسطرون'],[7,1,'ألف لام ميم صاد']]){const r=an(s,a,h);assert.equal(r.okn,r.n,s+':'+a);assert.equal(r.extra.length,0,s+':'+a)}});
test('الصمت أو كلام آخر لا يُقبل',()=>{assert.equal(an(112,1,'').okn,0);assert.ok(an(112,1,'السلام عليكم ورحمة').okn<=1)});
test('الحكم: لا يُعدّ سليماً مع تلميح أو تصحيح ذاتي',()=>{assert.equal(H.verdict({n:4,ok:4}),2);assert.equal(H.verdict({n:4,ok:4,hint:true}),1);assert.equal(H.verdict({n:4,ok:4,fixed:true}),1);assert.equal(H.verdict({n:10,ok:5}),0)});

test('أرباع الأحزاب: 240، وبداية كل جزء بداية حزب، وكل علامة ۞ في النص بداية ربع، وما لا علامة له أول سورة',()=>{const R=require('../src/rub.json'),J=require('../src/q/meta.json').juz,K=new Set(R.map(String)),M=new Set();
  for(let s=1;s<=114;s++)require(`../src/q/${String(s).padStart(3,'0')}.json`).v.forEach((t,i)=>{if(String(t).includes('۞'))M.add(s+','+(i+1))});
  assert.equal(K.size,240);assert.ok(R.every((x,i)=>!i||x[0]>R[i-1][0]||x[0]===R[i-1][0]&&x[1]>R[i-1][1]));J.forEach((j,i)=>assert.deepEqual(R[i*8],j));for(const m of M)assert.ok(K.has(m),m);for(const [s,a] of R)assert.ok(a===1||M.has(s+','+a),s+':'+a)});
