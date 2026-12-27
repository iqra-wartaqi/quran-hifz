/* يكشف أي تغيير غير مقصود في نص المصحف: يقارن كل آية في كل ملف بنص مجمع الملك فهد (بصمات في quran-ref.json) */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const R=path.join(__dirname,'..'),J=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
const REF=J('tests/quran-ref.json').ayat;
/* الموقع المبني يستعمل رموز التنوين المفتوح في يونيكود، والمصدر ترميز المجمع */
const TAN={'\u08F0':'\u0657','\u08F1':'\u065E','\u08F2':'\u0656'};
const nz=s=>s.replace(/[\u08F0-\u08F2]/g,c=>TAN[c]).replace(/[ـ۞۩]/g,'').replace(/\s+/g,' ').trim();
const h=s=>crypto.createHash('sha256').update(nz(s)).digest('hex').slice(0,10);
const META=J('src/q/meta.json').surahs;
function check(name,get){const bad=[];let n=0;for(const [s,,c] of META)for(let a=1;a<=c;a++){n++;const t=get(s,a);if(t==null||h(t)!==REF[s+':'+a])bad.push(s+':'+a)}
  assert.equal(n,6236);assert.deepEqual(bad.slice(0,20),[],name)}
const full=J('src/data-full.json'),FULL=Object.fromEntries(full.map(x=>[x.n,x])),TJ=J('src/tj.json');
const cache={};const site=(dir,s)=>cache[dir+s]||(cache[dir+s]=J(dir+String(s).padStart(3,'0')+'.json'));
const has=(dir,s)=>fs.existsSync(path.join(R,dir+String(s).padStart(3,'0')+'.json'));
test('نص المصدر: الملفات المتفرقة وجزء عمّ',()=>check('src',(s,a)=>(FULL[s]||site('src/q/',s)).v[a-1]));
test('نص الموقع المبني q/',()=>check('q',(s,a)=>(has('q/',s)?site('q/',s):FULL[s]).v[a-1]));
test('نص البحث quran.json',()=>{const Q=J('quran.json');check('quran.json',(s,a)=>Q[s-1][1][a-1][0])});
test('السور المضمّنة في hifz.html',()=>{const t=fs.readFileSync(path.join(R,'hifz.html'),'utf8'),m=t.match(/const DATA=(\[.*?\]);\n/);const D=JSON.parse(m[1]);
  for(const x of D)x.v.forEach((v,i)=>assert.equal(h(v),REF[x.n+':'+(i+1)],x.n+':'+(i+1)))});
test('ألوان التجويد مرتبطة بكل كلمة في مكانها',()=>{for(const [s] of META){const v=(FULL[s]||site('src/q/',s)).v,t=FULL[s]?TJ[s]:site('src/q/',s).tj;
  v.forEach((x,i)=>{const w=x.split(/\s+/);assert.equal(w.length,t[i].length,`${s}:${i+1}`);t[i].forEach((r,k)=>r.forEach(q=>assert.ok(q[1]<=[...w[k]].length&&q[0]<q[1],`${s}:${i+1} ${w[k]}`)))})}});
test('أسماء السور',()=>{const N=Object.fromEntries(META.map(m=>[m[0],m[1]]));assert.equal(N[14],'إبراهيم');assert.equal(N[76],'الإنسان');assert.equal(N[82],'الانفطار');assert.equal(N[84],'الانشقاق');
  for(const f of ['index.html','hifz.html','account.html','search.html','quran.json'])assert.ok(!/"(ابراهيم|الإنفطار|الإنشقاق|الانسان)"/.test(fs.readFileSync(path.join(R,f),'utf8')),f)});
test('المتشابهات تشير إلى آيات موجودة',()=>{const C=Object.fromEntries(META.map(m=>[m[0],m[2]])),M=J('q/mut.json');for(const k in M)for(const o of [k,...M[k]]){const [s,a]=o.split(':').map(Number);assert.ok(a>=1&&a<=C[s],o)}});

test('صفحات مصحف المدينة: 604 صفحة متتابعة تطابق أول صفحة في فهرس السور، والأجزاء 30',()=>{
  const M=J('src/q/meta.json'),P=M.pages;assert.equal(P.length,604);assert.equal(M.juz.length,30);assert.deepEqual(P[0],[1,1]);
  for(let i=1;i<604;i++)assert(P[i][0]>P[i-1][0]||(P[i][0]===P[i-1][0]&&P[i][1]>P[i-1][1]),'صفحة '+(i+1));
  for(const s of M.surahs){assert.equal(P.filter(x=>x[0]<s[0]||(x[0]===s[0]&&x[1]===1)).length,s[5],s[1]);for(const x of P)if(x[0]===s[0])assert(x[1]<=s[2])}
});
