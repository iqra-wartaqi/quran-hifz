/* أذكار الصباح والمساء: اكتمال المصادر، والآيات من نص المصحف نفسه، وصيغة المساء لا تختلف عن الصباح إلا في مواضعها */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),J=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8')),A=J('src/adhkar.json');
const B=JSON.parse(fs.readFileSync(path.join(R,'index.html'),'utf8').match(/const AZ=(\[.*?\]),\$a=/)[1]);
const bare=s=>s.replace(/[\u064B-\u0652\u0670]/g,'').replace(/[،:.]/g,'').replace(/\s+/g,' ').trim();
test('24 ذكراً بترتيب حصن المسلم (75 إلى 98)، ولكل ذكر عدد ومصدر وصفحة',()=>{assert.deepEqual(A.map(x=>x.id),Array.from({length:24},(_,i)=>75+i));
  for(const x of A){assert(x.n>=1&&x.src&&x.pg&&(x.t||x.q),x.id);assert(/^(me|m|e)$/.test(x.when));if(x.n>1)assert(x.r,x.id);if(x.e)assert(x.ev,x.id);if(x.weak)assert(x.wpg,x.id)}
  assert.equal(A.filter(x=>x.when.includes('m')).length,23);assert.equal(A.filter(x=>x.when.includes('e')).length,21)});
test('الآيات في الصفحة هي نص المصحف حرفاً بحرف',()=>{let n=0;A.forEach((x,i)=>{if(!x.q)return;assert(!x.t);x.q.forEach(([s,a,b],k)=>{const v=J(`q/${String(s).padStart(3,'0')}.json`).v;for(let j=a;j<=b;j++,n++)assert.deepEqual(B[i].q[k].v[j-a],[j,v[j-1]],s+':'+j)})});assert.equal(n,16)});
test('ما يبدأ بـ«أصبح» له صيغة مساء، وصيغ المساء كما في هوامش حصن المسلم',()=>{for(const x of A)if(x.when==='me'&&/أصبح/.test(bare(x.t||'').split(' ').slice(0,5).join(' ')))assert(x.e,x.id);
  const e=Object.fromEntries(A.filter(x=>x.e).map(x=>[x.id,bare(x.e)]));assert.deepEqual(Object.keys(e),['77','78','80','81','89','90']);
  assert(e[77].startsWith('أمسينا وأمسى الملك لله والحمد لله'));assert(e[77].includes('رب أسألك خير ما في هذه الليلة وخير ما بعدها وأعوذ بك من شر ما في هذه الليلة وشر ما بعدها'));
  assert.equal(e[78],'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير');assert(e[80].startsWith('اللهم إني أمسيت أشهدك'));assert(e[81].startsWith('اللهم ما أمسى بي من نعمة'));
  assert.equal(e[89],'أمسينا وأمسى الملك لله رب العالمين اللهم إني أسألك خير هذه الليلة فتحها ونصرها ونورها وبركتها وهداها وأعوذ بك من شر ما فيها وشر ما بعدها');assert(e[90].startsWith('أمسينا على فطرة الإسلام'));
  for(const k of [77,80,81,90]){const t=bare(A.find(x=>x.id==k).t);assert.equal(t.split(' ').length,e[k].split(' ').length,k)}});
test('الأذكار المختلف في حكمها: كل قول منسوب إلى صاحبه، والاسم وارد في المصدر',()=>{const w=A.filter(x=>x.weak);assert.deepEqual(w.map(x=>x.id),[80,81,82,83,87,89]);
  for(const x of w){assert(/وضعّفه الألباني\.$/.test(x.hk),x.id);const who=/الأرناؤوط/.test(x.hk)?'الأرناؤوط':'ابن باز';assert(x.hk.includes(who)&&x.src.includes(who),x.id);assert(x.weak.includes('الألباني'))}
  assert(A.every(x=>!x.hk||x.weak))});
