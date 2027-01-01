/* بطاقتا الدعوة (invite_body.html) في «شارك» و«ثبّت التطبيق». التنزيل رابط عادي يعمل بلا شيفرة.
   زر «شاركها» يظهر فقط حيث يقبل المتصفح مشاركة صورة. الصورة الكاملة لا تُجلب إلا عند الضغط */
{const files={},url=QA.CFG.siteUrl+"install.html",msg=t=>{$("#invMsg").textContent=t};
const get=n=>files[n]=files[n]||fetch(n+".png").then(r=>{if(!r.ok)throw new Error(r.status);return r.blob()}).then(b=>new File([b],"iqra-wartaqi-"+n+".png",{type:"image/png"})).catch(e=>{delete files[n];throw e});
let can=false;try{can=!!navigator.share&&navigator.canShare({files:[new File(["x"],"x.png",{type:"image/png"})]})}catch(_){}
if(can)for(const b of document.querySelectorAll("[data-inv]")){b.hidden=false;const n=b.dataset.inv;
  b.addEventListener("pointerdown",()=>get(n).catch(()=>{}));
  b.onclick=async()=>{msg("");let f;try{f=await get(n)}catch(_){msg("تعذّر تجهيز البطاقة. تأكد من الإنترنت وأعد المحاولة.");return}
    try{await navigator.share({files:[f],text:"السلام عليكم ورحمة الله وبركاته،\nيسرّنا دعوتكم إلى «اقرأ وارتقِ»، رفيقكم في رحلة مع القرآن الكريم.\n"+url})}
    /* على شبكة بطيئة تنتهي مهلة الضغطة قبل وصول الصورة، فتكفي ضغطة ثانية */
    catch(e){if(e.name=="NotAllowedError")msg("البطاقة جاهزة. اضغط «شاركها» مرة أخرى.");else if(e.name!="AbortError")msg("تعذّرت المشاركة. حمّل البطاقة ثم أرسلها.")}}}}
