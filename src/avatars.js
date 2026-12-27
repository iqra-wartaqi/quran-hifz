/* الصور الرمزية (2026-12-08): وجوه أولاد بكندورات عربية وبنات بحجاب، رسوم SVG بلا ملفات خارجية.
   الرمز يُحفظ في الملف (av) مثل "b3" أو "g7"، والرموز القديمة (إيموجي) تبقى تعمل. */
window.QAV=(()=>{
const SK=["#f6d3b5","#e9b98f","#cf9667","#a8714a"];
const BOYS=[
 ["emirati","إماراتية",0,"#e3f1ff"],["emirati","إماراتية",2,"#fff1d6"],
 ["omani","عُمانية",1,"#e8f6ec"],["omani","عُمانية",3,"#f3e8ff"],
 ["saudi","سعودية",0,"#ffe9e6"],["saudi","سعودية",2,"#e3f1ff"],
 ["bahraini","بحرينية",1,"#fff6dd"],["bahraini","بحرينية",3,"#e6f7f5"],
 ["syrian","سورية",0,"#eef0ff"],["syrian","سورية",1,"#fff0e6",1]];
const GIRLS=[
 ["#f49ac1","#fde3ee","وردي",0,"flower"],["#a98be0","#efe7ff","بنفسجي",1,"star"],
 ["#2fb3a6","#dcf5f1","فيروزي",2,"dots"],["#2e4a7d","#e4ebf8","كحلي",0,"trim",1],
 ["#d8c3a5","#faf2e6","بيج",1,"flower"],["#8fd3b0","#e5f7ee","نعناعي",3,"pearl"],
 ["#f08a6c","#ffe8df","مرجاني",2,"star"],["#f4f4f4","#e4eefb","أبيض",0,"trim"],
 ["#8e2f4a","#f8e4ea","عنّابي",3,"pearl"],["#7cc2ec","#e3f3fc","سماوي",1,"dots",1]];
const eyes=(y,lash)=>`<ellipse cx="42" cy="${y}" rx="2.6" ry="3.2" fill="#2a2320"/><ellipse cx="58" cy="${y}" rx="2.6" ry="3.2" fill="#2a2320"/><circle cx="43" cy="${y-1.2}" r=".9" fill="#fff"/><circle cx="59" cy="${y-1.2}" r=".9" fill="#fff"/>`+
  (lash?`<path d="M38.6 ${y-2.6}l-1.8-1.6M61.4 ${y-2.6}l1.8-1.6" stroke="#2a2320" stroke-width="1.2" stroke-linecap="round"/>`:"");
const face=(s,y,lash,glass)=>`<circle cx="36" cy="${y+7}" r="3.6" fill="#f39a9a" opacity=".45"/><circle cx="64" cy="${y+7}" r="3.6" fill="#f39a9a" opacity=".45"/>${eyes(y,lash)}
<path d="M38 ${y-6}q4-2.5 8 0M54 ${y-6}q4-2.5 8 0" stroke="#5a3a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M44 ${y+9}q6 5.5 12 0" stroke="${lash?"#c2546a":"#8a4b38"}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`+
 (glass?`<circle cx="42" cy="${y}" r="6" fill="none" stroke="#3b3b4f" stroke-width="1.6"/><circle cx="58" cy="${y}" r="6" fill="none" stroke="#3b3b4f" stroke-width="1.6"/><path d="M48 ${y}h4" stroke="#3b3b4f" stroke-width="1.6"/>`:"");
function boy([k,,si,bg,gl]){
  const s=SK[si],red=k=="saudi",cloth=k=="omani"?"#dcebf7":k=="syrian"?"#a9b7c9":k=="bahraini"?"#f4ecdc":"#fbfbfb";
  let o=`<rect width="100" height="100" fill="${bg}"/>`;
  const head=`<rect x="43" y="60" width="14" height="14" fill="${s}"/><ellipse cx="50" cy="48" rx="18" ry="20" fill="${s}"/>`;
  const body=`<path d="M12 100c2-18 16-27 38-27s36 9 38 27z" fill="${cloth}" stroke="#d9d9d9" stroke-width="1"/>`;
  if(k=="omani"||k=="syrian"){
    o+=body+`<circle cx="32" cy="50" r="4.2" fill="${s}"/><circle cx="68" cy="50" r="4.2" fill="${s}"/>`+head;
    if(k=="syrian")o+=`<path d="M31 46c-1-14 8-22 19-22s20 8 19 22c-3-6-6-9-9-10-5 2-15 2-20 0-3 1-6 4-9 10z" fill="#3a2a22"/><path d="M36 30c2-7 8-10 14-10s12 3 14 10c-5-2-9-3-14-3s-9 1-14 3z" fill="#fff" stroke="#dcdcdc"/><path d="M38 27.5h24M40 24.5h20" stroke="#e2e2e2" stroke-dasharray="1.5 1.5"/>`+
      `<path d="M41 73l9 12 9-12" fill="none" stroke="#5b6b82" stroke-width="2"/><path d="M43 75l7 9 7-9" fill="none" stroke="#e0b44c" stroke-width="1.3" stroke-dasharray="1.5 2"/>`;
    else o+=`<path d="M32 43c-1-15 7-24 18-24s19 9 18 24z" fill="#fff" stroke="#d7d7d7"/><path d="M33 37h34" stroke="#2f8f6a" stroke-width="2.4" stroke-dasharray="3 2"/><path d="M35 31h30" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="1.5 2.5"/><circle cx="50" cy="24" r="1.6" fill="#2f8f6a"/><path d="M36 43c2-3 4-3.5 4-3.5M64 43c-2-3-4-3.5-4-3.5" stroke="#2a1d17" stroke-width="2.4" stroke-linecap="round"/>`+
      `<path d="M50 74c3 6 5 11 6 17" stroke="#c9b48a" stroke-width="1.6" fill="none"/><ellipse cx="56.5" cy="93" rx="2.4" ry="3.4" fill="#c9b48a"/>`;
    o+=face(s,48,0,gl);
  }else{
    const g=red?"#d8343a":"#ffffff";
    o+=`<path d="M26 46c0-18 11-28 24-28s24 10 24 28l7 42c-10-2-19-8-22-15H41c-3 7-12 13-22 15z" fill="${g}" stroke="#d6d6d6"/>`;
    if(red)o+=`<path d="M24 62l8-3M22 74l9-4M76 62l-8-3M78 74l-9-4" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2.5"/>`;
    o+=body+head+`<path d="M31 46c0-15 8-23 19-23s19 8 19 23c-4-7-10-10-19-10s-15 3-19 10z" fill="${g}" stroke="#d6d6d6"/>`;
    if(red)o+=`<path d="M35 33q15-7 30 0M33 39q17-6 34 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="2 2.5"/>`;
    o+=`<path d="M33.5 30.5Q50 23 66.5 30.5M32.5 35Q50 27.5 67.5 35" fill="none" stroke="#1f1f1f" stroke-width="3.2" stroke-linecap="round"/>`;
    if(k=="emirati")o+=`<path d="M50 74v15" stroke="#cfcfcf" stroke-width="1.6"/><path d="M48 89h4l1 7h-6z" fill="#d9d9d9"/>`;
    else o+=`<path d="M42 73l8 7 8-7" fill="none" stroke="#cfc4ad" stroke-width="1.8"/><path d="M50 80v18" stroke="#cfc4ad" stroke-width="1.2"/><circle cx="50" cy="85" r="1.1" fill="#b9ad94"/><circle cx="50" cy="91" r="1.1" fill="#b9ad94"/>`;
    o+=face(s,49,0,gl);
  }
  return o}
function girl([c,bg,,si,dec,gl]){
  const s=SK[si],dk=`color-mix(in srgb,${c} 78%,#000)`,lt=c=="#f4f4f4"?"#7cc2ec":"#fff";
  let o=`<rect width="100" height="100" fill="${bg}"/>
<path d="M10 100c2-20 18-30 40-30s38 10 40 30z" fill="${c}"/>
<path d="M22 52c0-24 13-36 28-36s28 12 28 36c0 14-4 22-10 26H32c-6-4-10-12-10-26z" fill="${c}" stroke="${dk}" stroke-width="1.2"/>
<ellipse cx="50" cy="51" rx="16.5" ry="19" fill="${s}"/>
<path d="M33.5 47c1-12 8-19 16.5-19s15.5 7 16.5 19c-3-6-9-9.5-16.5-9.5S36.5 41 33.5 47z" fill="${dk}" opacity=".55"/>
<path d="M32 60c4 12 32 12 36 0l2 8c-6 9-34 9-40 0z" fill="${c}" stroke="${dk}" stroke-width="1"/>`;
  if(dec=="flower")o+=`<g transform="translate(68 70)">${[0,72,144,216,288].map(a=>`<circle r="3.2" cx="${(4*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(4*Math.sin(a*Math.PI/180)).toFixed(1)}" fill="${lt}"/>`).join("")}<circle r="2.4" fill="#ffd24d"/></g>`;
  if(dec=="star")o+=`<path d="M68 63l2 4.4 4.8.6-3.5 3.3.9 4.7-4.2-2.3-4.2 2.3.9-4.7-3.5-3.3 4.8-.6z" fill="#ffd24d" stroke="#e0a800" stroke-width=".6"/>`;
  if(dec=="dots")o+=[[24,88],[34,82],[66,82],[76,88],[18,96],[82,96],[50,92]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#fff" opacity=".85"/>`).join("");
  if(dec=="trim")o+=`<path d="M22 52c0-24 13-36 28-36s28 12 28 36" fill="none" stroke="${c=="#f4f4f4"?"#7cc2ec":"#f2c94c"}" stroke-width="2.2"/>`;
  if(dec=="pearl")o+=[[30,66],[36,74],[44,78],[50,79],[56,78],[64,74],[70,66]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#fffbea" stroke="#d8c98f" stroke-width=".5"/>`).join("");
  return o+face(s,50,1,gl)}
/* صور المتجر (2026-12-14): تُشترى بالنقاط. الرمز bs1…bs4 وgs1…gs4: الشخصية نفسها في مشهد مع إضافة */
const SCN={
 night:`<rect width="100" height="100" fill="#1f3354"/><circle cx="79" cy="20" r="9" fill="#f5d76e"/><circle cx="83" cy="17" r="8" fill="#1f3354"/>`+[[18,16],[30,8],[60,10],[90,38],[12,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="#fff6c2"/>`).join(""),
 arch:`<rect width="100" height="100" fill="#e6f4ea"/><path d="M14 100V44a36 34 0 0 1 72 0V100" fill="#cfe9d8" stroke="#8fcaa5" stroke-width="2"/><path d="M50 6l2 4-2 4-2-4z" fill="#e0b44c"/>`,
 palm:`<rect width="100" height="100" fill="#fdf1d8"/><circle cx="80" cy="18" r="8" fill="#ffd27a"/>`+[[9,1],[91,-1]].map(([x,s])=>`<g transform="translate(${x} 0) scale(${s} 1)"><path d="M0 100c1-20 3-38 6-52" stroke="#9a6b3a" stroke-width="3.4" fill="none"/>${[-60,-25,10,40,75].map(a=>`<path d="M6 48q${(14*Math.cos(a*Math.PI/180)).toFixed(1)} ${(-10+10*Math.sin(a*Math.PI/180)).toFixed(1)} ${(20*Math.cos(a*Math.PI/180)).toFixed(1)} ${(4+14*Math.sin(a*Math.PI/180)).toFixed(1)}" stroke="#3f8f4f" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("")}</g>`).join("")};
const ACC={
 bisht:`<path d="M12 100c2-18 16-27 32-27l-4 27z" fill="#3b2a1e"/><path d="M88 100c-2-18-16-27-32-27l4 27z" fill="#3b2a1e"/><path d="M44 73l-4 27M56 73l4 27" stroke="#e0b44c" stroke-width="2.4"/>`,
 mushaf:`<g transform="translate(50 91)"><rect x="-14" y="-9" width="28" height="17" rx="2" fill="#177a41" stroke="#e0b44c" stroke-width="1.4"/><path d="M0-9v17" stroke="#e0b44c" stroke-width="1"/><circle cx="-7" r="3" fill="none" stroke="#e0b44c" stroke-width="1"/><circle cx="7" r="3" fill="none" stroke="#e0b44c" stroke-width="1"/></g>`,
 lantern:`<g transform="translate(15 66)"><circle r="12" fill="#ffd970" opacity=".25"/><path d="M0-17v5" stroke="#c9a24a" stroke-width="1.4"/><path d="M-5-12h10l2 4h-14z" fill="#c9a24a"/><path d="M-7-8h14l-2 16h-10z" fill="#ffe28a" stroke="#c9a24a" stroke-width="1.2"/><path d="M-5 8h10v3h-10z" fill="#c9a24a"/><circle r="3" fill="#fffbe0"/></g>`,
 stars:[[24,88],[76,88],[50,95]].map(([x,y])=>`<path d="M${x} ${y-3}l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" fill="#ffd24d"/>`).join("")};
const SHOP={bs1:["b",["emirati","",0,"none"],"night","bisht"],bs2:["b",["omani","",2,"none"],"arch","mushaf"],bs3:["b",["saudi","",1,"none"],"palm",""],bs4:["b",["syrian","",0,"none"],"night","lantern"],
 gs1:["g",["#c9a24a","none","",0,"trim"],"night","stars"],gs2:["g",["#2f8f5b","none","",2,"pearl"],"arch","mushaf"],gs3:["g",["#b79ad9","none","",1,"flower"],"palm",""],gs4:["g",["#7cc2ec","none","",3,"star"],"night","lantern"]};
function shop(code){const s=SHOP[code];if(!s)return null;return SCN[s[2]]+(s[0]=="b"?boy(s[1]):girl(s[1]))+(ACC[s[3]]||"")}
const LIST={b:BOYS.map((x,i)=>["b"+(i+1),x[1]]),g:GIRLS.map((x,i)=>["g"+(i+1),x[2]])};
/* صورة رفعها صاحبها من جهازه (2026-12-12): تُصغَّر إلى 160×160 وتُحفظ نصاً (data URL) مع الملف */
const isPhoto=v=>typeof v=="string"&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v);
function inner(code){if(isPhoto(code))return `<image href="${code}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>`;if(SHOP[code])return shop(code);const m=/^([bg])(\d+)$/.exec(code||"");if(!m)return null;const d=(m[1]=="b"?BOYS:GIRLS)[m[2]-1];return d?(m[1]=="b"?boy(d):girl(d)):null}
function svg(code,size){const i=inner(code);return i?`<svg class="avs" viewBox="0 0 100 100" width="${size||"1.6em"}" height="${size||"1.6em"}" aria-hidden="true" style="border-radius:50%;overflow:hidden;vertical-align:middle;flex:none">${i}</svg>`:null}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* يُرجع HTML: رسماً للرمز الجديد، أو الإيموجي القديم كما هو */
function html(av,size){return svg(av,size)||esc(av||"⭐")}
/* تصغير صورة من الجهاز: قصّ مربّع من الوسط ثم 160×160 JPEG */
function fromFile(f){return new Promise((res,rej)=>{if(!f||!/^image\//.test(f.type))return rej(new Error("type"));const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const n=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement("canvas");c.width=c.height=160;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,160,160);x.drawImage(im,(im.naturalWidth-n)/2,(im.naturalHeight-n)/2,n,n,0,0,160,160);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.82))};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("load"))};im.src=u})}
return{list:g=>g=="b"?LIST.b:g=="g"?LIST.g:LIST.b.concat(LIST.g),svg,html,inner,isPhoto,fromFile}})();
