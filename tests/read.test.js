/* أسطر صفحات المصحف (src/mushaf_lines.json): كل سطر بعدد كلماته، فلا تسقط كلمة ولا تتكرر، واسم السورة والبسملة في أماكنهما */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),J=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
const L=J('src/mushaf_lines.json'),M=J('src/q/meta.json'),cnt=Object.fromEntries(M.surahs.map(s=>[s[0],s[2]])),T={};
const words=(s,a)=>(T[s]=T[s]||J('q/'+String(s).padStart(3,'0')+'.json').v)[a-1].split(/\s+/).length;
test('604 صفحة: 15 سطراً لكل صفحة، و8 للفاتحة وأول البقرة، وكلمات الأسطر هي كلمات الصفحة نفسها',()=>{assert.equal(L.length,604);
  L.forEach((l,i)=>{assert.equal(l.length,i<2?8:15,'صفحة '+(i+1));const [s0,a0]=M.pages[i],[s1,a1]=M.pages[i+1]||[115,1];let want='',n=0;
    for(let s=s0;s<=Math.min(s1,114);s++){const f=s===s0?a0:1,t=s===s1?a1-1:cnt[s];if(t<f)continue;if(f===1)want+=s===1||s===9?'S':'SB';for(let a=f;a<=t;a++)n+=words(s,a)}
    assert.equal(l.replace(/[^SB]/g,''),want,'رؤوس السور في صفحة '+(i+1));assert.equal([...l.replace(/[SB]/g,'')].reduce((x,c)=>x+parseInt(c,36),0),n,'كلمات صفحة '+(i+1))})});
test('سطر كل سورة يبدأ بعد اسمها وبسملتها، لا في وسط سطر',()=>{L.forEach((l,i)=>{const [s0,a0]=M.pages[i];let s=s0,a=a0,w=0;
  for(const c of l){if(c==='S'){assert.deepEqual([a,w],[1,0],'صفحة '+(i+1));continue}if(c==='B')continue;let n=parseInt(c,36);while(n--){if(++w===words(s,a)){w=0;if(++a>cnt[s]){s++;a=1;if(n)assert.fail('صفحة '+(i+1))}}}}})});
test('خط المجمع كما أصدره، ورخصته معه',()=>{const h=require('crypto').createHash('sha256').update(fs.readFileSync(path.join(R,'fonts/kfgqpc-hafs-v3.ttf'))).digest('hex');
  assert.equal(h,'c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a');assert.match(fs.readFileSync(path.join(R,'fonts/kfgqpc-hafs-v3-LICENSE.txt'),'utf8'),/Free of Cost[^]*Use, Copy, Distribute/)});
test('العرض بخط المجمع: يتغيّر الترميز وحده في الألف الصغيرة والبقرة 72، ولا تتغيّر كلمة عند التصحيح',()=>{const QH=require('../src/core.js');let n=0;
  for(let s=1;s<=114;s++)J('q/'+String(s).padStart(3,'0')+'.json').v.forEach((v,i)=>{const o=QH.show(v);assert(!/\u0640\u0670|\u200C/.test(o),s+':'+(i+1));if(s===2&&i===71){assert(o.includes('\u0670\u0631\u064E\u0670\u0621\u06E1'));return}
    assert.equal(o,v.replace(/\u0640\u0670/g,'\u0670'));n++});assert.equal(n,6235)});
test('كل آية بخط المجمع: لا يبقى Amiri أول خط إلا للأرقام والعناوين',()=>{for(const f of ['index','hifz','search','halaqa']){const h=fs.readFileSync(path.join(R,f+'.html'),'utf8');
  for(const c of ['.qt','.chip','.q1','.ayd','.qq','.qopts button','.ay','.hq-q','.basm','.mkq','.ritem .t'])assert(!h.includes(c+'{font-family:"Amiri Quran"'),f+' '+c)}assert.match(fs.readFileSync(path.join(R,'fonts.css'),'utf8'),/KFGQPC Hafs/)});
