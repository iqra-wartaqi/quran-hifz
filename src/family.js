/* ===== تحدّي العائلة، ورسالة وليّ الأمر (2026-12-28) =====
   التحدّي تعاوني: هدف واحد يجتمع عليه الجميع، بلا ترتيب ولا مقارنة بين الأفراد. يُحسب من أيام الحفظ والمراجعة في السجل (dy.r).
   الرسالة صوت وليّ الأمر نفسه أو كلمة منه، تبقى في متصفح هذا الجهاز (IndexedDB) ولا تُرسل إلى أي خادم. */
const FAMC=["#176b50","#c6a45c","#82966a","#78634c","#3a86b7","#a5573f","#7a5c99","#4b8f8c"];
function famMembers(){const s=QA.session(),a=[];if(s)a.push({id:"",name:String(s.user.name||"").split(" ")[0]});for(const k of QA.kids())a.push({id:k.id,name:k.name});for(const p of QA.locals())a.push({id:p.id,name:p.name});
  const t=QA.today();return a.slice(0,8).map((m,i)=>Object.assign(m,{c:FAMC[i],d:QH.goals(QA.J(QA.progKey(m.id),{}),t,{}).days}))}
function drawFamily(){
  const b=$("#famGoal");if(!b)return;const M=famMembers(),per=Math.min(6,Math.max(2,+QA.ls.get("qa-family-goal")||4)),tot=M.length*per,sum=M.reduce((n,m)=>n+m.d,0),dn=["يوم واحد","يومين","أيام","يوماً"];
  if(M.length<2){b.innerHTML=`<h3>تحدّي العائلة</h3><p class="dsub">هدف واحد في الأسبوع يجتمع عليه أفراد البيت: كل يوم يحفظ فيه أحدكم أو يراجع يُضاف إلى مجموعكم. لا ترتيب ولا فائز، فالعائلة تنجح معاً.</p><p class="dsub">يبدأ حين يكون على هذا الجهاز اسمان أو أكثر.</p><div class="go"><a class="btn o" href="#who">أضف اسماً</a></div>`;return}
  const ok=sum>=tot;
  b.innerHTML=`<h3>تحدّي العائلة هذا الأسبوع</h3><p style="margin:0">${ok?`أتممتم هدف الأسبوع معاً: ${QA.count(sum,["يوم واحد","يومان","أيام","يوماً"])} مع القرآن. بارك الله في بيتكم.`:sum?`جمعتم ${QA.count(sum,["يوماً واحداً","يومين","أيام","يوماً"])} من ${QA.count(tot,dn)} مع القرآن.`:`هدفكم ${QA.count(tot,["يوم واحد","يومان","أيام","يوماً"])} مع القرآن. ابدؤوا اليوم.`}</p>
  <div class="fbar" role="img" aria-label="${QA.num(sum)} من ${QA.num(tot)}">${M.map(m=>m.d?`<i style="width:${100*m.d/Math.max(tot,sum)}%;background:${m.c}"></i>`:"").join("")}</div>
  <ul class="fmem">${M.map(m=>`<li><i style="background:${m.c}"></i><b>${QA.esc(m.name)}</b><span class="dsub" style="margin:0">${m.d?"شارك هذا الأسبوع":"لم يبدأ هذا الأسبوع، شجّعوه"}</span></li>`).join("")}</ul>
  <p class="dsub">${ok?"اختموا الأسبوع بجلسة: يقرأ كل واحد ما حفظه على الآخرين.":"اقتراح اليوم: ليستمع أحدكم إلى الآخر من «سمّع»، ثم «يستمع إليّ شخص»."}</p>
  <label class="dsub">أيام كل فرد في الأسبوع <select id="famPer">${[2,3,4,5,6].map(n=>`<option${n==per?" selected":""}>${n}</option>`).join("")}</select></label>`;
  $("#famPer").onchange=e=>{QA.ls.set("qa-family-goal",e.target.value);drawFamily()}}

/* --- الرسائل --- */
const VDB={open(){return new Promise((res,rej)=>{const r=indexedDB.open("qa-voice",1);r.onupgradeneeded=()=>r.result.createObjectStore("m",{keyPath:"id"});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})},
  async tx(mode,f){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction("m",mode),q=f(t.objectStore("m"));t.oncomplete=()=>{d.close();res(q&&q.result)};t.onerror=t.onabort=()=>{d.close();rej(t.error)}})},
  all(){return this.tx("readonly",s=>s.getAll())},put(x){return this.tx("readwrite",s=>s.put(x))},remove(id){return this.tx("readwrite",s=>s.delete(id))}};
const VMAX=30;let vPlay=null;
function playBlob(b){if(vPlay)vPlay.pause();const u=URL.createObjectURL(b),a=vPlay=new Audio(u);a.onended=()=>URL.revokeObjectURL(u);a.play().catch(()=>wToast("تعذّر تشغيل الرسالة"))}
async function drawMsgs(){
  const b=$("#famMsg");if(!b)return;const M=famMembers().filter(m=>m.id);
  if(!M.length){b.innerHTML=`<h3>رسالة تشجيع بصوتك</h3><p class="dsub">سجّل لابنك أو ابنتك كلمة قصيرة، فيسمعها حين يفتح صفحته على هذا الجهاز. أضف اسمه أولاً.</p><div class="go"><a class="btn o" href="#who">أضف اسماً</a></div>`;return}
  const can=!!(navigator.mediaDevices&&window.MediaRecorder);
  b.innerHTML=`<h3>رسالة تشجيع بصوتك</h3><p class="dsub">كلمة قصيرة لابنك أو ابنتك، تظهر حين يفتح صفحته على هذا الجهاز. تبقى الرسالة في هذا المتصفح ولا تُرسل إلى الخادم.</p>
  <div class="vf"><label>إلى <select id="vmTo">${M.map(m=>`<option value="${m.id}">${QA.esc(m.name)}</option>`).join("")}</select></label>
  <label>كلمة مكتوبة <input type="text" id="vmTx" maxlength="120" placeholder="مثل: فرحتُ بتسميعك أمس، أحسنت"></label>
  <div class="go">${can?`<button class="btn" type="button" id="vmRec">سجّل بصوتك</button>`:""}<button class="btn o" type="button" id="vmSave">أضف الرسالة</button></div><p class="dsub" id="vmSt" role="status"></p></div><ul class="vlist" id="vmL"></ul>`;
  let blob=null,rec=null;const st=$("#vmSt"),nm=id=>(M.find(m=>m.id==id)||{}).name||"اسم محذوف";
  const list=async()=>{let L=[];try{L=(await VDB.all())||[]}catch(e){st.textContent="هذا المتصفح لا يحفظ الرسائل في التصفح الخاص.";return}
    if(!$("#vmL"))return;
    $("#vmL").innerHTML=L.sort((x,y)=>y.at-x.at).map(m=>`<li><b>إلى ${QA.esc(nm(m.to))}${m.tx?`: ${QA.esc(m.tx)}`:""}</b><span class="dsub" style="margin:0">${m.seen?"وصلت إليه":"لم تُفتح بعد"}</span>${m.b?`<button class="btn o s" type="button" data-vp="${m.id}">استمع</button>`:""}<button class="btn o s" type="button" data-vd="${m.id}">احذف</button></li>`).join("");
    document.querySelectorAll("#vmL [data-vp]").forEach(x=>x.onclick=()=>playBlob(L.find(m=>m.id==x.dataset.vp).b));document.querySelectorAll("#vmL [data-vd]").forEach(x=>x.onclick=async()=>{await VDB.remove(x.dataset.vd);list()})};
  if(can)$("#vmRec").onclick=async()=>{const bt=$("#vmRec");if(rec){rec.stop();return}
    try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),ch=[];rec=new MediaRecorder(s);let n=0;const tick=setInterval(()=>{n++;bt.textContent=`أوقف التسجيل (${VMAX-n})`;if(n>=VMAX&&rec)rec.stop()},1000);
      rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};rec.onstop=()=>{clearInterval(tick);s.getTracks().forEach(t=>t.stop());blob=new Blob(ch,{type:rec.mimeType});rec=null;bt.textContent="أعد التسجيل";st.innerHTML=`سُجّلت الرسالة. <button class="btn o s" type="button" id="vmTry">استمع إليها</button>`;$("#vmTry").onclick=()=>playBlob(blob)};
      rec.start();bt.textContent=`أوقف التسجيل (${VMAX})`;st.textContent="تكلّم الآن."}catch(e){rec=null;st.textContent="لم يُسمح باستعمال الميكروفون. اكتب الرسالة بدلاً من ذلك."}};
  $("#vmSave").onclick=async()=>{const tx=$("#vmTx").value.trim();if(!tx&&!blob){st.textContent="سجّل رسالة أو اكتبها أولاً.";return}
    try{await VDB.put({id:"v"+Date.now().toString(36),to:$("#vmTo").value,tx,b:blob||null,at:Date.now(),seen:0});blob=null;$("#vmTx").value="";if(can)$("#vmRec").textContent="سجّل بصوتك";st.textContent="أُضيفت. تظهر له حين يفتح صفحته."}catch(e){st.textContent="تعذّر حفظ الرسالة على هذا الجهاز."}list()};
  list()}
/* عند الابن: أحدث رسالة لم تُفتح، أو آخر رسالة فُتحت خلال أسبوع */
async function kidVoice(W){["#kVoice","#tVoice"].forEach(q=>{if($(q))$(q).innerHTML=""});if(!W||!W.pid)return;
  let L;try{L=await VDB.all()}catch(e){return}
  L=(L||[]).filter(m=>m.to==W.pid&&(!m.seen||Date.now()-m.seen<7*864e5)).sort((a,b)=>(!!a.seen-!!b.seen)||b.at-a.at);
  const m=L[0],box=document.documentElement.dataset.tier=="kid"?$("#kVoice"):$("#tVoice");if(!m||!box)return;
  box.innerHTML=`<div class="kvoice"><span>${m.tx?`من أهلك: ${QA.esc(m.tx)}`:"لك رسالة من أهلك"}</span>${m.b?`<button class="btn" type="button">استمع</button>`:""}</div>`;
  const seen=()=>{if(!m.seen){m.seen=Date.now();VDB.put(m).catch(()=>{})}},bt=box.querySelector("button");if(bt)bt.onclick=()=>{playBlob(m.b);seen()};else seen()}

/* تقرير الأسبوع لوليّ الأمر: من السجل وحده، ومعه خطوة واحدة مقترحة بقاعدة ثابتة (QH.advice) لا بنموذج ذكاء اصطناعي */
const ADV={forgot:n=>`يبدأ بإعادة حفظ ${QA.count(n,["آية نسيها","آيتين نسيهما","آيات نسيها","آية نسيها"])}.`,slow:()=>"المراجعة المتأخرة كثيرة. أوقفوا الحفظ الجديد أياماً حتى تقلّ.",near:n=>`يراجع ${QA.count(n,["آية حفظها","آيتين حفظهما","آيات حفظها","آية حفظها"])} حديثاً، قبل أي حفظ جديد.`,
  weak:(n,a)=>{const [s]=a.split(":").map(Number);return `يتكرر خطؤه في ${QA.count(n,["آية واحدة","آيتين","آيات","آية"])}، منها في سورة ${(QA.SUR.find(x=>x[0]==s)||[])[1]}. اقرأها عليه من المصحف ثم يعيدها.`},ready:()=>"اسمع منه ما اقترب من الإتقان، فهو يحتاج إلى تسميع في يوم جديد.",prior:()=>"يسمّع محفوظه السابق حتى نعرف ما بقي ثابتاً.",start:()=>"يبدأ بآية واحدة اليوم.",new:()=>"لا متأخرات عليه، فليحفظ آيات جديدة."};
function weekReport(k){const S=QA.J(QA.progKey(k.id),{}),t=QA.today(),G=QH.goals(S,t,{}),B=QH.stability(S,t,28),A=QH.advice(S,t)[0],L=[];
  L.push(`أيام الحفظ والمراجعة هذا الأسبوع: ${QA.num(G.days)} (الهدف ${QA.num(G.daysGoal)}).`,`آيات جديدة: ${QA.num(G.fresh)}.`,G.tested?`التسميع: ${QA.num(G.clean)} بلا خطأ من ${QA.num(G.tested)}.`:"لم يسمّع هذا الأسبوع.");
  if(B.all.r>=10)L.push(`الثبات في 4 أسابيع: ${QA.num(B.all.p)}%${B.trend==1?"، وهو يتحسّن":B.trend==-1?"، وهو أقل من الأسبوعين السابقين":""}.`);
  if(G.due)L.push(`حان موعد مراجعة ${QA.count(G.due,["آية واحدة","آيتين","آيات","آية"])}.`);
  return{L,next:ADV[A.k](A.n,A.a)}}
function drawWeek(k){const b=$("#repWeek");if(!b)return;const R=weekReport(k);b.innerHTML=`<h3>هذا الأسبوع</h3><ul>${R.L.map(x=>`<li>${x}</li>`).join("")}</ul><p><b>الخطوة المقترحة:</b> ${R.next}</p><button class="btn o s" type="button" id="repCopy">انسخ التقرير</button>`;
  $("#repCopy").onclick=async()=>{try{await navigator.clipboard.writeText(`تقرير ${k.name} هذا الأسبوع\n${R.L.join("\n")}\nالخطوة المقترحة: ${R.next}`);$("#repCopy").textContent="نُسخ"}catch(e){$("#repCopy").textContent="لم ينجح النسخ"}}}
