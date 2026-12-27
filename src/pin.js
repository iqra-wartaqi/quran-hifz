/* الرمز السري للأسماء على الجهاز (2026-12-08): يمنع أخاً من الدخول باسم أخيه، بلا بريد.
   الرمز وإجابات أسئلة الأمان ورمز الاسترداد تُحفظ مجزّأة (SHA-256 مع ملح) داخل قائمة الأسماء qa-locals، لا نصاً صريحاً.
   ملاحظة: البيانات على الجهاز نفسه، فالرمز يمنع الفضول لا الاختراق الجاد. */
window.QAPIN=(()=>{
const L=()=>{try{return JSON.parse(localStorage.getItem('qa-locals')||'[]')||[]}catch(e){return[]}};
const S=a=>localStorage.setItem('qa-locals',JSON.stringify(a));
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const salt=()=>hex(crypto.getRandomValues(new Uint8Array(8)));
async function hash(s,v){const t=s+':'+v;
  try{if(crypto&&crypto.subtle)return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))}catch(e){}
  let h=2166136261;for(let r=0;r<2000;r++)for(let i=0;i<t.length;i++){h^=t.charCodeAt(i)+r;h=Math.imul(h,16777619)>>>0}return 'f'+h.toString(16)}
const rec=async v=>{const s=salt();return{s,h:await hash(s,v)}};
/* أسئلة الأمان: يختار الطفل سؤالاً أو أكثر ويكتب إجابته */
const QS=["ما اسم أول سورة حفظتها من القرآن الكريم؟","ما اسم المسجد الذي اعتدت الصلاة فيه وأنت صغير؟","ما اسم الشخص الذي شجّعك على حفظ القرآن الكريم؟",
  "ما اسم أول معلّم علّمك القرآن؟","ما اسم مدرستك الأولى؟","ما اسم المدينة التي وُلدت فيها؟","ما اسم أعزّ صديق لك؟"];
/* توحيد الإجابة: بلا تشكيل ولا مسافات زائدة، والألف والتاء المربوطة والياء موحّدة */
const norm=a=>String(a||'').normalize('NFKC').replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/[^\p{L}\p{N} ]/gu,' ').toLowerCase().replace(/\s+/g,' ').trim().replace(/^(سوره|السوره|مسجد|المسجد|جامع|الجامع|المدرسه|المدينه|الشيخ|الاستاذ|الاستاذه|المعلم|المعلمه|مدرسه|مدينه) /,'');
const get=id=>L().find(x=>x.id==id)||{};
const has=id=>!!get(id).pin, hasSec=id=>!!(get(id).sec||[]).length, hasRc=id=>!!get(id).rc;
const secQs=id=>(get(id).sec||[]).map(x=>x.q);
async function upd(id,f){const a=L(),p=a.find(x=>x.id==id);if(!p)return;await f(p);S(a)}
const set=(id,pin)=>upd(id,async p=>{if(pin)p.pin=await rec(pin);else delete p.pin});
const setSec=(id,list)=>upd(id,async p=>{p.sec=[];for(const x of list)p.sec.push(Object.assign({q:x.q},await rec(norm(x.a))))});
const setRc=(id,code)=>upd(id,async p=>{p.rc=await rec(String(code).replace(/\D/g,''))});
const newRc=()=>{const n=crypto.getRandomValues(new Uint32Array(1));return String(n[0]%1e6).padStart(6,'0')};
const LK=k=>'qa-pinlock:'+k;
function wait(k){try{const x=JSON.parse(localStorage.getItem(LK(k))||'null');return x&&x.until>Date.now()?Math.ceil((x.until-Date.now())/1000):0}catch(e){return 0}}
/* محاولة: {ok:true} أو {ok:false,wait}. بعد 3 أخطاء: 30 ثانية، وتتضاعف حتى 5 دقائق (للسؤال ورمز الاسترداد: حتى 15 دقيقة) */
async function verify(k,r,v,cap){if(!r)return{ok:false};const w=wait(k);if(w)return{ok:false,wait:w};
  if(await hash(r.s,v)===r.h){localStorage.removeItem(LK(k));return{ok:true}}
  let x={n:0};try{x=JSON.parse(localStorage.getItem(LK(k))||'{"n":0}')}catch(e){}
  x.n=(x.n||0)+1;x.until=x.n>=3?Date.now()+Math.min(cap||300,30*2**(x.n-3))*1000:0;localStorage.setItem(LK(k),JSON.stringify(x));
  return{ok:false,wait:wait(k)}}
const check=(id,pin)=>get(id).pin?verify(id,get(id).pin,pin):Promise.resolve({ok:true});
const checkSec=(id,q,a)=>verify(id+':sec',(get(id).sec||[]).find(x=>x.q==q),norm(a),900);
const checkRc=(id,c)=>verify(id+':rc',get(id).rc,String(c).replace(/\D/g,''),900);
/* نهاية الجلسة: اسم له رمز يخرج تلقائياً بعد ساعتين بلا استعمال */
const IDLE=2*3600e3;
try{const ap=JSON.parse(localStorage.getItem('qa-profile')||'null'),t=+localStorage.getItem('qa-act')||0;
  if(ap&&ap.id&&has(ap.id)&&t&&Date.now()-t>IDLE)localStorage.removeItem('qa-profile');
  localStorage.setItem('qa-act',String(Date.now()));
  let last=Date.now();addEventListener('pointerdown',()=>{if(Date.now()-last>6e4){last=Date.now();localStorage.setItem('qa-act',String(last))}},{passive:true});
}catch(e){}
return{QS,norm,has,hasSec,hasRc,secQs,set,setSec,setRc,newRc,check,checkSec,checkRc,wait}})();
