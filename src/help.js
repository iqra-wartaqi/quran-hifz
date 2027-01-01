/* المساعدة الاختيارية (2026-12-28): جملة واحدة تقول ما الخطوة التالية، وزر يقرؤها بصوت الجهاز.
   تظهر لمن لم يحفظ شيئاً بعد، أياً كان عمره، ويخفيها أو يعيدها متى شاء من قائمة «العرض والمساعدة» (qa-help: 1 أو 0).
   الصوت للتعليمات وحدها. لا تُقرأ به آية أبداً. */
window.QAHelp=(()=>{
const K="qa-help",get=()=>{try{return localStorage.getItem(K)}catch(e){return null}},box=()=>document.getElementById("helpBar");
let text="",beginner=false;
const on=()=>get()==="1"||(get()!=="0"&&beginner);
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
function say(){const S=window.speechSynthesis,v=S?S.getVoices().filter(v=>/^ar/i.test(v.lang))[0]:null,m=box().querySelector("small");
  if(!v){m.textContent="لا يوجد صوت عربي في هذا الجهاز.";return}
  m.textContent="";S.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=v.lang;u.voice=v;u.rate=.85;S.speak(u)}
function draw(){const b=box();if(!b)return;b.hidden=!(on()&&text);if(b.hidden){b.textContent="";return}
  b.innerHTML=`<span role="status"></span><small></small><button class="saybtn" type="button" aria-label="استمع إلى التلميح">${SPK}</button><button class="helpx" type="button">إخفاء</button>`;
  b.firstElementChild.textContent=text;b.querySelector(".saybtn").onclick=say;b.querySelector(".helpx").onclick=()=>set(false)}
function set(v){try{localStorage.setItem(K,v?"1":"0")}catch(e){}if(!v&&window.speechSynthesis)speechSynthesis.cancel();draw();document.dispatchEvent(new Event("qa-help"))}
/* t: نص التلميح لهذه الصفحة، وb: لم يحفظ شيئاً بعد */
function show(t,b){text=t||"";beginner=!!b;draw();document.dispatchEvent(new Event("qa-help"))}
return{show,set,on}})();
