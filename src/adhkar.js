/* ===== عبارة واحدة من أذكار الصباح أو المساء في أعلى الرئيسية، تتغير كل يوم (2027-01-01) =====
   الصباح من الفجر إلى الظهر، والمساء من العصر إلى الفجر، وبينهما الأقرب. الوقت من المواقيت، أو من ساعة الجهاز إن لم نعرف المدينة. */
(()=>{
const A=/*ADHKAR*/{},box=document.getElementById('adhkar');if(!box)return;
function draw(){
  const t=Date.now(),p=window.QAPray&&QAPray(),at=h=>new Date().setHours(h,0,0,0),T=p?p.T:{fajr:at(4),dhuhr:at(12),asr:at(15)};
  const k=t<T.fajr||t>=(T.dhuhr+T.asr)/2?'e':'m',d=new Date(t<T.fajr?t-864e5:t),x=p?PT.ymd(+d,p.tz):{year:d.getFullYear(),month:d.getMonth()+1,day:d.getDate()};
  box.querySelector('#azT').textContent=k==='m'?'من أذكار الصباح':'من أذكار المساء';
  box.querySelector('#azX').textContent=A[k][Date.UTC(x.year,x.month-1,x.day)/864e5%A[k].length];
}
draw();addEventListener('qa-pray',draw);
})();
