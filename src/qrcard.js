/* بطاقة QR (2026-12-13): تُرسم في المتصفح بمكتبة qrcode-generator المحلية (qr.js، تُحمَّل عند الحاجة)،
   بتصحيح خطأ عالٍ H والشعار في الوسط. تستعملها صفحة «شارك» وصفحة «ثبّت التطبيق». تردّ صورة PNG */
async function qrCard(url,act="امسح الرمز بكاميرا هاتفك"){
  if(!window.qrcode)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="qr.js";s.onload=ok;s.onerror=no;document.head.append(s)});
  const nm=QA.name()[0],W=1080,H=1350,G="#177a41",INK="#1a1d16",c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  try{await Promise.all([document.fonts.load('800 80px "Baloo Bhaijaan 2"',nm),document.fonts.load('500 34px "IBM Plex Sans Arabic"',"رفيقكم امسح"),document.fonts.load('700 34px "IBM Plex Sans Arabic"',"iqra")])}catch(_){}
  const lg=document.querySelector(".logo .qa-logo"),img=new Image();
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(lg.outerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ').replace(/ class="[^"]*"/g,""));
  await img.decode().catch(()=>{});
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)};
  x.fillStyle="#fff";x.fillRect(0,0,W,H);
  x.strokeStyle=G;x.lineWidth=6;rr(24,24,W-48,H-48,44);x.stroke();
  x.direction="rtl";x.textAlign="center";x.textBaseline="alphabetic";
  /* الرأس: الشعار والاسم */
  x.font='800 84px "Baloo Bhaijaan 2","IBM Plex Sans Arabic",sans-serif';const tw=x.measureText(nm).width,ls=104,gap=22,hx=(W-(tw+ls+gap))/2;
  if(img.complete&&img.naturalWidth)x.drawImage(img,hx+tw+gap,78,ls,ls);
  x.fillStyle=G;x.textAlign="right";x.fillText(nm,hx+tw,160);x.textAlign="center";
  x.fillStyle="#4d5547";x.font='500 34px "IBM Plex Sans Arabic",sans-serif';x.fillText("رفيقكم في رحلة مع القرآن الكريم",W/2,228);
  /* الرمز */
  const q=qrcode(0,"H");q.addData(url);q.make();const N=q.getModuleCount(),S=720,m=Math.floor(S/(N+2)),Q=m*N,ox=Math.round((W-Q)/2),oy=290+Math.round((S-Q)/2);
  const eye=(r,cc)=>(r<7&&cc<7)||(r<7&&cc>=N-7)||(r>=N-7&&cc<7);
  x.fillStyle=INK;for(let r=0;r<N;r++)for(let cc=0;cc<N;cc++)if(q.isDark(r,cc)&&!eye(r,cc))x.fillRect(ox+cc*m,oy+r*m,m,m);
  /* عيون الرمز بلون الشعار، بالشكل القياسي نفسه حتى يقرأها كل ماسح */
  for(const[r,cc]of[[0,0],[0,N-7],[N-7,0]]){const X=ox+cc*m,Y=oy+r*m;x.fillStyle=G;rr(X,Y,7*m,7*m,m*1.6);x.fill();x.fillStyle="#fff";rr(X+m,Y+m,5*m,5*m,m*1.1);x.fill();x.fillStyle=G;rr(X+2*m,Y+2*m,3*m,3*m,m*.8);x.fill()}
  /* الشعار في الوسط: يغطي نحو 6% من الرمز، وتصحيح H يحتمل 30% */
  const L=m*9,lx=W/2-L/2,ly=oy+Q/2-L/2;x.fillStyle="#fff";rr(lx,ly,L,L,m*2);x.fill();
  if(img.complete&&img.naturalWidth)x.drawImage(img,lx+m*.9,ly+m*.7,L-m*1.8,L-m*1.8);
  /* التذييل: التعليمات والرابط */
  x.fillStyle=INK;x.font='700 40px "IBM Plex Sans Arabic",sans-serif';x.fillText(act,W/2,1110);
  x.direction="ltr";x.fillStyle=G;x.font='700 34px "IBM Plex Sans Arabic",sans-serif';x.fillText(url.replace(/^https?:\/\//,"").replace(/\/$/,""),W/2,1170);
  x.direction="rtl";x.fillStyle="#4d5547";x.font='500 30px "IBM Plex Sans Arabic",sans-serif';x.fillText("مجاني للصغار والكبار: حفظ، تسميع، فهم",W/2,1250);
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("toBlob")),"image/png"))}
