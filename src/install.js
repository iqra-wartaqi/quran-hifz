/* ثبّت التطبيق (install.html). الزر يظهر حين يسمح المتصفح بالتثبيت (beforeinstallprompt: Chrome وEdge وSamsung)، وآيفون بالخطوات فقط */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),AND=/Android/.test(UA);
const APPURL=QA.CFG.siteUrl+"install.html",inApp=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const done=t=>{$("#insGo").hidden=true;$("#insDone").textContent=t;$("#insDone").hidden=false;$("#insHow").hidden=true};
$(IOS?"#insIos":AND?"#insAnd":"#insPc").open=true;
if(inApp)done("التطبيق مثبّت، وأنت تستعمله الآن.");
else if((AND&&/; wv\)/.test(UA))||/FBAN|FBAV|Instagram|Snapchat|Line\//.test(UA)){$("#insBr").textContent=IOS?"Safari":"Chrome";$("#insApp").hidden=false}
let ask=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ask=e;if(!inApp){$("#insGo").hidden=false;$("#insDone").hidden=true}});
$("#insGo").onclick=async()=>{if(!ask)return;const a=ask;ask=null;a.prompt();const r=await a.userChoice.catch(()=>null);
  if(!r||r.outcome!="accepted"){$("#insGo").hidden=true;$("#insDone").textContent="لم يُثبَّت التطبيق. تستطيع تثبيته متى شئت من قائمة المتصفح.";$("#insDone").hidden=false}};
addEventListener("appinstalled",()=>done("ثُبّت التطبيق. افتحه من أيقونة «اقرأ وارتقِ» على جهازك."));
const say=t=>{$("#insMsg").textContent=t;setTimeout(()=>$("#insMsg").textContent="",4000)};
let card=null;const qr=()=>card=card||qrCard(APPURL,"امسح الرمز لتثبيت التطبيق").then(b=>{const u=URL.createObjectURL(b),a=$("#insQr");a.innerHTML=`<img src="${u}" alt="بطاقة QR لتثبيت التطبيق، فيها الشعار والرابط">`;a.href=u;a.target="_blank";return u})
  .catch(e=>{card=null;$("#insQr").innerHTML="<span>تعذّر تجهيز البطاقة</span>";throw e});
qr().catch(()=>{});
$("#insDl").onclick=async()=>{try{const a=document.createElement("a");a.href=await qr();a.download="iqra-wartaqi-app-qr.png";document.body.append(a);a.click();a.remove()}catch(_){say("تعذّر تجهيز البطاقة، أعد المحاولة.")}};
$("#insCp").onclick=async()=>{try{await navigator.clipboard.writeText(APPURL);say("نُسخ الرابط.")}catch(_){say(APPURL)}};
