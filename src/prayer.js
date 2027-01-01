/* ===== مواقيت الصلاة: تُحسب على جهاز الزائر، بلا خدمة خارجية ولا مفتاح =====
   الطريقة الفلكية المعروفة (موقع الشمس وزاوية انخفاضها)، مع طرق الهيئات الرسمية المشهورة.
   الموقع: مدينة يختارها الزائر، أو موقعه الفعلي إن أذن، وإلا مدينة تُخمَّن من المنطقة الزمنية لجهازه. */
const PT=(()=>{
const R=Math.PI/180,sin=d=>Math.sin(d*R),cos=d=>Math.cos(d*R),tan=d=>Math.tan(d*R),
  asin=x=>Math.asin(x)/R,acos=x=>Math.acos(x)/R,atan2=(y,x)=>Math.atan2(y,x)/R,acot=x=>Math.atan(1/x)/R,
  fix=(a,b)=>{a-=b*Math.floor(a/b);return a<0?a+b:a},fixH=a=>fix(a,24);
/* f: زاوية الفجر، i: زاوية العشاء، im: العشاء بعد المغرب بدقائق، adj: تعديل بالدقائق كما تنشره الهيئة */
const METHODS={
  mwl:{n:'رابطة العالم الإسلامي',f:18,i:17},
  makkah:{n:'أم القرى، مكة المكرمة',f:18.5,im:90},
  uae:{n:'الهيئة العامة للشؤون الإسلامية، الإمارات',f:18.2,i:18.2,adj:{sunrise:-3,dhuhr:3,asr:3,maghrib:3}},
  egypt:{n:'الهيئة المصرية العامة للمساحة',f:19.5,i:17.5},
  kuwait:{n:'وزارة الأوقاف، الكويت',f:18,i:17.5},
  qatar:{n:'وزارة الأوقاف، قطر',f:18,im:90},
  jordan:{n:'وزارة الأوقاف، الأردن',f:18,i:18},
  algeria:{n:'وزارة الشؤون الدينية، الجزائر',f:18,i:17},
  tunisia:{n:'وزارة الشؤون الدينية، تونس',f:18,i:18},
  morocco:{n:'وزارة الأوقاف، المغرب',f:19,i:17,adj:{dhuhr:5,maghrib:5}},
  turkey:{n:'رئاسة الشؤون الدينية، تركيا',f:18,i:17,adj:{sunrise:-7,dhuhr:5,asr:4,maghrib:7}},
  karachi:{n:'جامعة العلوم الإسلامية، كراتشي',f:18,i:18},
  sea:{n:'ماليزيا وإندونيسيا وسنغافورة',f:20,i:18,adj:{dhuhr:1}},
  isna:{n:'الجمعية الإسلامية لأمريكا الشمالية',f:15,i:15}
};
/* [الاسم، البلد، خط العرض، خط الطول، المنطقة الزمنية، الطريقة، العصر (2 = الحنفي)] */
const CITIES=[
  ['أبوظبي','الإمارات',24.4539,54.3773,'Asia/Dubai','uae'],['دبي','الإمارات',25.2048,55.2708,'Asia/Dubai','uae'],
  ['الشارقة','الإمارات',25.3463,55.4209,'Asia/Dubai','uae'],['العين','الإمارات',24.2075,55.7447,'Asia/Dubai','uae'],
  ['عجمان','الإمارات',25.4052,55.5136,'Asia/Dubai','uae'],['رأس الخيمة','الإمارات',25.8007,55.9762,'Asia/Dubai','uae'],
  ['الفجيرة','الإمارات',25.1288,56.3265,'Asia/Dubai','uae'],
  ['مكة المكرمة','السعودية',21.4225,39.8262,'Asia/Riyadh','makkah'],['المدينة المنورة','السعودية',24.4672,39.6111,'Asia/Riyadh','makkah'],
  ['الرياض','السعودية',24.7136,46.6753,'Asia/Riyadh','makkah'],['جدة','السعودية',21.4858,39.1925,'Asia/Riyadh','makkah'],
  ['الدمام','السعودية',26.4207,50.0888,'Asia/Riyadh','makkah'],
  ['الكويت','الكويت',29.3759,47.9774,'Asia/Kuwait','kuwait'],['الدوحة','قطر',25.2854,51.531,'Asia/Qatar','qatar'],
  ['المنامة','البحرين',26.2285,50.586,'Asia/Bahrain','makkah'],['مسقط','عُمان',23.588,58.3829,'Asia/Muscat','mwl'],
  ['صنعاء','اليمن',15.3694,44.191,'Asia/Aden','makkah'],['عدن','اليمن',12.7855,45.0187,'Asia/Aden','makkah'],
  ['القاهرة','مصر',30.0444,31.2357,'Africa/Cairo','egypt'],['الإسكندرية','مصر',31.2001,29.9187,'Africa/Cairo','egypt'],
  ['عمّان','الأردن',31.9539,35.9106,'Asia/Amman','jordan'],['القدس','فلسطين',31.7767,35.2345,'Asia/Hebron','jordan'],
  ['غزة','فلسطين',31.5017,34.4668,'Asia/Gaza','jordan'],['دمشق','سوريا',33.5138,36.2765,'Asia/Damascus','mwl'],
  ['حلب','سوريا',36.2021,37.1343,'Asia/Damascus','mwl'],['حمص','سوريا',34.7324,36.7137,'Asia/Damascus','mwl'],
  ['بيروت','لبنان',33.8938,35.5018,'Asia/Beirut','mwl'],['بغداد','العراق',33.3152,44.3661,'Asia/Baghdad','mwl'],
  ['البصرة','العراق',30.5085,47.7804,'Asia/Baghdad','mwl'],['أربيل','العراق',36.1911,44.0092,'Asia/Baghdad','mwl'],
  ['الخرطوم','السودان',15.5007,32.5599,'Africa/Khartoum','egypt'],['طرابلس','ليبيا',32.8872,13.1913,'Africa/Tripoli','egypt'],
  ['تونس','تونس',36.8065,10.1815,'Africa/Tunis','tunisia'],['الجزائر','الجزائر',36.7538,3.0588,'Africa/Algiers','algeria'],
  ['الرباط','المغرب',34.0209,-6.8416,'Africa/Casablanca','morocco'],['الدار البيضاء','المغرب',33.5731,-7.5898,'Africa/Casablanca','morocco'],
  ['نواكشوط','موريتانيا',18.0735,-15.9582,'Africa/Nouakchott','mwl'],['مقديشو','الصومال',2.0469,45.3182,'Africa/Mogadishu','mwl'],
  ['جيبوتي','جيبوتي',11.5721,43.1456,'Africa/Djibouti','mwl'],
  ['إسطنبول','تركيا',41.0082,28.9784,'Europe/Istanbul','turkey'],['أنقرة','تركيا',39.9334,32.8597,'Europe/Istanbul','turkey'],
  ['غازي عنتاب','تركيا',37.0662,37.3833,'Europe/Istanbul','turkey'],
  ['كراتشي','باكستان',24.8607,67.0011,'Asia/Karachi','karachi',2],['لاهور','باكستان',31.5204,74.3587,'Asia/Karachi','karachi',2],
  ['دلهي','الهند',28.6139,77.209,'Asia/Kolkata','karachi',2],['دكا','بنغلاديش',23.8103,90.4125,'Asia/Dhaka','karachi',2],
  ['كابل','أفغانستان',34.5553,69.2075,'Asia/Kabul','karachi',2],
  ['جاكرتا','إندونيسيا',-6.2088,106.8456,'Asia/Jakarta','sea'],['كوالالمبور','ماليزيا',3.139,101.6869,'Asia/Kuala_Lumpur','sea'],
  ['سنغافورة','سنغافورة',1.3521,103.8198,'Asia/Singapore','sea'],
  ['لندن','بريطانيا',51.5074,-0.1278,'Europe/London','mwl'],['باريس','فرنسا',48.8566,2.3522,'Europe/Paris','mwl'],
  ['برلين','ألمانيا',52.52,13.405,'Europe/Berlin','mwl'],['ستوكهولم','السويد',59.3293,18.0686,'Europe/Stockholm','mwl'],
  ['نيويورك','الولايات المتحدة',40.7128,-74.006,'America/New_York','isna'],['تورنتو','كندا',43.6532,-79.3832,'America/Toronto','isna'],
  ['سيدني','أستراليا',-33.8688,151.2093,'Australia/Sydney','mwl'],
  /* عواصم المحافظات والمدن الرئيسية في البلاد العربية (2026-12-12). تُضاف في آخر القائمة لأن الاختيار يُحفظ برقمه */
  ['حماة','سوريا',35.131,36.757,'Asia/Damascus','mwl'],
  ['اللاذقية','سوريا',35.523,35.791,'Asia/Damascus','mwl'],
  ['طرطوس','سوريا',34.889,35.887,'Asia/Damascus','mwl'],
  ['إدلب','سوريا',35.93,36.633,'Asia/Damascus','mwl'],
  ['الرقة','سوريا',35.95,39.009,'Asia/Damascus','mwl'],
  ['دير الزور','سوريا',35.336,40.14,'Asia/Damascus','mwl'],
  ['الحسكة','سوريا',36.502,40.747,'Asia/Damascus','mwl'],
  ['القامشلي','سوريا',37.052,41.231,'Asia/Damascus','mwl'],
  ['درعا','سوريا',32.625,36.106,'Asia/Damascus','mwl'],
  ['السويداء','سوريا',32.709,36.569,'Asia/Damascus','mwl'],
  ['القنيطرة','سوريا',33.126,35.824,'Asia/Damascus','mwl'],
  ['منبج','سوريا',36.528,37.955,'Asia/Damascus','mwl'],
  ['تدمر','سوريا',34.56,38.268,'Asia/Damascus','mwl'],
  ['جبلة','سوريا',35.362,35.926,'Asia/Damascus','mwl'],
  ['بانياس','سوريا',35.183,35.95,'Asia/Damascus','mwl'],
  ['دوما','سوريا',33.572,36.402,'Asia/Damascus','mwl'],
  ['التل','سوريا',33.61,36.31,'Asia/Damascus','mwl'],
  ['سلمية','سوريا',35.011,37.053,'Asia/Damascus','mwl'],
  ['البوكمال','سوريا',34.453,40.918,'Asia/Damascus','mwl'],
  ['الميادين','سوريا',35.019,40.452,'Asia/Damascus','mwl'],
  ['أم القيوين','الإمارات',25.565,55.555,'Asia/Dubai','uae'],
  ['خورفكان','الإمارات',25.339,56.356,'Asia/Dubai','uae'],
  ['كلباء','الإمارات',25.074,56.355,'Asia/Dubai','uae'],
  ['دبا الفجيرة','الإمارات',25.592,56.261,'Asia/Dubai','uae'],
  ['الذيد','الإمارات',25.288,55.881,'Asia/Dubai','uae'],
  ['مدينة زايد','الإمارات',23.652,53.704,'Asia/Dubai','uae'],
  ['الرويس','الإمارات',24.11,52.73,'Asia/Dubai','uae'],
  ['الطائف','السعودية',21.27,40.416,'Asia/Riyadh','makkah'],
  ['تبوك','السعودية',28.383,36.567,'Asia/Riyadh','makkah'],
  ['أبها','السعودية',18.216,42.505,'Asia/Riyadh','makkah'],
  ['خميس مشيط','السعودية',18.3,42.729,'Asia/Riyadh','makkah'],
  ['جازان','السعودية',16.889,42.551,'Asia/Riyadh','makkah'],
  ['نجران','السعودية',17.493,44.128,'Asia/Riyadh','makkah'],
  ['حائل','السعودية',27.511,41.691,'Asia/Riyadh','makkah'],
  ['بريدة','السعودية',26.326,43.975,'Asia/Riyadh','makkah'],
  ['عنيزة','السعودية',26.084,43.994,'Asia/Riyadh','makkah'],
  ['الهفوف (الأحساء)','السعودية',25.383,49.586,'Asia/Riyadh','makkah'],
  ['الخبر','السعودية',26.217,50.197,'Asia/Riyadh','makkah'],
  ['الجبيل','السعودية',27.011,49.658,'Asia/Riyadh','makkah'],
  ['القطيف','السعودية',26.565,50.012,'Asia/Riyadh','makkah'],
  ['الباحة','السعودية',20.012,41.467,'Asia/Riyadh','makkah'],
  ['سكاكا','السعودية',29.97,40.206,'Asia/Riyadh','makkah'],
  ['عرعر','السعودية',30.975,41.038,'Asia/Riyadh','makkah'],
  ['ينبع','السعودية',24.089,38.064,'Asia/Riyadh','makkah'],
  ['حفر الباطن','السعودية',28.432,45.971,'Asia/Riyadh','makkah'],
  ['القريات','السعودية',31.332,37.343,'Asia/Riyadh','makkah'],
  ['بيشة','السعودية',19.984,42.59,'Asia/Riyadh','makkah'],
  ['الجهراء','الكويت',29.337,47.658,'Asia/Kuwait','kuwait'],
  ['الأحمدي','الكويت',29.077,48.084,'Asia/Kuwait','kuwait'],
  ['الفروانية','الكويت',29.278,47.958,'Asia/Kuwait','kuwait'],
  ['الوكرة','قطر',25.171,51.603,'Asia/Qatar','qatar'],
  ['الخور','قطر',25.684,51.506,'Asia/Qatar','qatar'],
  ['الريان','قطر',25.292,51.424,'Asia/Qatar','qatar'],
  ['المحرق','البحرين',26.257,50.612,'Asia/Bahrain','makkah'],
  ['مدينة عيسى','البحرين',26.174,50.548,'Asia/Bahrain','makkah'],
  ['صلالة','عُمان',17.019,54.089,'Asia/Muscat','mwl'],
  ['صحار','عُمان',24.347,56.709,'Asia/Muscat','mwl'],
  ['نزوى','عُمان',22.933,57.533,'Asia/Muscat','mwl'],
  ['صور','عُمان',22.567,59.529,'Asia/Muscat','mwl'],
  ['البريمي','عُمان',24.25,55.793,'Asia/Muscat','mwl'],
  ['عبري','عُمان',23.226,56.516,'Asia/Muscat','mwl'],
  ['الرستاق','عُمان',23.391,57.424,'Asia/Muscat','mwl'],
  ['خصب','عُمان',26.18,56.248,'Asia/Muscat','mwl'],
  ['إبراء','عُمان',22.69,58.533,'Asia/Muscat','mwl'],
  ['هيماء','عُمان',19.958,56.276,'Asia/Muscat','mwl'],
  ['تعز','اليمن',13.579,44.021,'Asia/Aden','makkah'],
  ['الحديدة','اليمن',14.798,42.954,'Asia/Aden','makkah'],
  ['المكلا','اليمن',14.542,49.124,'Asia/Aden','makkah'],
  ['إب','اليمن',13.967,44.183,'Asia/Aden','makkah'],
  ['ذمار','اليمن',14.543,44.405,'Asia/Aden','makkah'],
  ['سيئون','اليمن',15.943,48.789,'Asia/Aden','makkah'],
  ['مأرب','اليمن',15.463,45.325,'Asia/Aden','makkah'],
  ['صعدة','اليمن',16.94,43.764,'Asia/Aden','makkah'],
  ['عتق','اليمن',14.535,46.832,'Asia/Aden','makkah'],
  ['حجة','اليمن',15.694,43.605,'Asia/Aden','makkah'],
  ['الغيضة','اليمن',16.208,52.176,'Asia/Aden','makkah'],
  ['البيضاء','اليمن',13.985,45.573,'Asia/Aden','makkah'],
  ['الجيزة','مصر',30.013,31.209,'Africa/Cairo','egypt'],
  ['بورسعيد','مصر',31.265,32.302,'Africa/Cairo','egypt'],
  ['السويس','مصر',29.967,32.55,'Africa/Cairo','egypt'],
  ['الإسماعيلية','مصر',30.597,32.272,'Africa/Cairo','egypt'],
  ['المنصورة','مصر',31.041,31.379,'Africa/Cairo','egypt'],
  ['طنطا','مصر',30.787,31.001,'Africa/Cairo','egypt'],
  ['الزقازيق','مصر',30.587,31.502,'Africa/Cairo','egypt'],
  ['دمياط','مصر',31.417,31.814,'Africa/Cairo','egypt'],
  ['شبين الكوم','مصر',30.553,31.009,'Africa/Cairo','egypt'],
  ['بنها','مصر',30.466,31.185,'Africa/Cairo','egypt'],
  ['كفر الشيخ','مصر',31.111,30.94,'Africa/Cairo','egypt'],
  ['دمنهور','مصر',31.034,30.468,'Africa/Cairo','egypt'],
  ['الفيوم','مصر',29.308,30.842,'Africa/Cairo','egypt'],
  ['بني سويف','مصر',29.074,31.098,'Africa/Cairo','egypt'],
  ['المنيا','مصر',28.109,30.75,'Africa/Cairo','egypt'],
  ['أسيوط','مصر',27.181,31.183,'Africa/Cairo','egypt'],
  ['سوهاج','مصر',26.557,31.695,'Africa/Cairo','egypt'],
  ['قنا','مصر',26.164,32.727,'Africa/Cairo','egypt'],
  ['الأقصر','مصر',25.687,32.64,'Africa/Cairo','egypt'],
  ['أسوان','مصر',24.089,32.899,'Africa/Cairo','egypt'],
  ['الغردقة','مصر',27.258,33.812,'Africa/Cairo','egypt'],
  ['مرسى مطروح','مصر',31.354,27.237,'Africa/Cairo','egypt'],
  ['العريش','مصر',31.132,33.803,'Africa/Cairo','egypt'],
  ['الطور','مصر',28.241,33.622,'Africa/Cairo','egypt'],
  ['الخارجة','مصر',25.451,30.546,'Africa/Cairo','egypt'],
  ['شرم الشيخ','مصر',27.916,34.33,'Africa/Cairo','egypt'],
  ['المحلة الكبرى','مصر',30.97,31.167,'Africa/Cairo','egypt'],
  ['الزرقاء','الأردن',32.072,36.088,'Asia/Amman','jordan'],
  ['إربد','الأردن',32.556,35.85,'Asia/Amman','jordan'],
  ['العقبة','الأردن',29.532,35.006,'Asia/Amman','jordan'],
  ['السلط','الأردن',32.039,35.727,'Asia/Amman','jordan'],
  ['المفرق','الأردن',32.343,36.208,'Asia/Amman','jordan'],
  ['جرش','الأردن',32.281,35.899,'Asia/Amman','jordan'],
  ['عجلون','الأردن',32.333,35.752,'Asia/Amman','jordan'],
  ['مادبا','الأردن',31.718,35.794,'Asia/Amman','jordan'],
  ['الكرك','الأردن',31.185,35.705,'Asia/Amman','jordan'],
  ['الطفيلة','الأردن',30.837,35.604,'Asia/Amman','jordan'],
  ['معان','الأردن',30.196,35.734,'Asia/Amman','jordan'],
  ['الرمثا','الأردن',32.559,36.007,'Asia/Amman','jordan'],
  ['الخليل','فلسطين',31.532,35.099,'Asia/Hebron','jordan'],
  ['نابلس','فلسطين',32.222,35.262,'Asia/Hebron','jordan'],
  ['رام الله','فلسطين',31.903,35.204,'Asia/Hebron','jordan'],
  ['جنين','فلسطين',32.461,35.3,'Asia/Hebron','jordan'],
  ['بيت لحم','فلسطين',31.705,35.203,'Asia/Hebron','jordan'],
  ['طولكرم','فلسطين',32.311,35.028,'Asia/Hebron','jordan'],
  ['قلقيلية','فلسطين',32.19,34.97,'Asia/Hebron','jordan'],
  ['أريحا','فلسطين',31.857,35.444,'Asia/Hebron','jordan'],
  ['سلفيت','فلسطين',32.085,35.181,'Asia/Hebron','jordan'],
  ['طوباس','فلسطين',32.321,35.369,'Asia/Hebron','jordan'],
  ['خان يونس','فلسطين',31.346,34.306,'Asia/Gaza','jordan'],
  ['رفح','فلسطين',31.297,34.245,'Asia/Gaza','jordan'],
  ['دير البلح','فلسطين',31.418,34.35,'Asia/Gaza','jordan'],
  ['جباليا','فلسطين',31.528,34.483,'Asia/Gaza','jordan'],
  ['الناصرة','فلسطين',32.7,35.297,'Asia/Jerusalem','jordan'],
  ['حيفا','فلسطين',32.794,34.99,'Asia/Jerusalem','jordan'],
  ['عكا','فلسطين',32.928,35.076,'Asia/Jerusalem','jordan'],
  ['يافا','فلسطين',32.05,34.752,'Asia/Jerusalem','jordan'],
  ['أم الفحم','فلسطين',32.519,35.153,'Asia/Jerusalem','jordan'],
  ['بئر السبع','فلسطين',31.252,34.791,'Asia/Jerusalem','jordan'],
  ['طرابلس','لبنان',34.437,35.85,'Asia/Beirut','mwl'],
  ['صيدا','لبنان',33.563,35.369,'Asia/Beirut','mwl'],
  ['صور','لبنان',33.27,35.204,'Asia/Beirut','mwl'],
  ['زحلة','لبنان',33.846,35.902,'Asia/Beirut','mwl'],
  ['بعلبك','لبنان',34.006,36.211,'Asia/Beirut','mwl'],
  ['النبطية','لبنان',33.378,35.484,'Asia/Beirut','mwl'],
  ['جونية','لبنان',33.981,35.618,'Asia/Beirut','mwl'],
  ['حلبا','لبنان',34.547,36.08,'Asia/Beirut','mwl'],
  ['الموصل','العراق',36.34,43.13,'Asia/Baghdad','mwl'],
  ['كركوك','العراق',35.468,44.392,'Asia/Baghdad','mwl'],
  ['السليمانية','العراق',35.557,45.435,'Asia/Baghdad','mwl'],
  ['دهوك','العراق',36.867,42.988,'Asia/Baghdad','mwl'],
  ['النجف','العراق',32.026,44.346,'Asia/Baghdad','mwl'],
  ['كربلاء','العراق',32.616,44.025,'Asia/Baghdad','mwl'],
  ['الحلة','العراق',32.483,44.433,'Asia/Baghdad','mwl'],
  ['الديوانية','العراق',31.99,44.925,'Asia/Baghdad','mwl'],
  ['الكوت','العراق',32.512,45.818,'Asia/Baghdad','mwl'],
  ['العمارة','العراق',31.836,47.145,'Asia/Baghdad','mwl'],
  ['الناصرية','العراق',31.046,46.257,'Asia/Baghdad','mwl'],
  ['السماوة','العراق',31.318,45.28,'Asia/Baghdad','mwl'],
  ['الرمادي','العراق',33.426,43.299,'Asia/Baghdad','mwl'],
  ['الفلوجة','العراق',33.349,43.784,'Asia/Baghdad','mwl'],
  ['بعقوبة','العراق',33.746,44.643,'Asia/Baghdad','mwl'],
  ['تكريت','العراق',34.597,43.677,'Asia/Baghdad','mwl'],
  ['سامراء','العراق',34.198,43.874,'Asia/Baghdad','mwl'],
  ['الزبير','العراق',30.389,47.708,'Asia/Baghdad','mwl'],
  ['أم درمان','السودان',15.645,32.478,'Africa/Khartoum','egypt'],
  ['بحري','السودان',15.641,32.55,'Africa/Khartoum','egypt'],
  ['بورتسودان','السودان',19.616,37.216,'Africa/Khartoum','egypt'],
  ['كسلا','السودان',15.451,36.4,'Africa/Khartoum','egypt'],
  ['ود مدني','السودان',14.402,33.519,'Africa/Khartoum','egypt'],
  ['الأبيض','السودان',13.184,30.217,'Africa/Khartoum','egypt'],
  ['نيالا','السودان',12.05,24.881,'Africa/Khartoum','egypt'],
  ['الفاشر','السودان',13.629,25.35,'Africa/Khartoum','egypt'],
  ['القضارف','السودان',14.035,35.384,'Africa/Khartoum','egypt'],
  ['عطبرة','السودان',17.702,33.986,'Africa/Khartoum','egypt'],
  ['كوستي','السودان',13.163,32.664,'Africa/Khartoum','egypt'],
  ['دنقلا','السودان',19.175,30.476,'Africa/Khartoum','egypt'],
  ['كادقلي','السودان',11.011,29.718,'Africa/Khartoum','egypt'],
  ['الجنينة','السودان',13.452,22.447,'Africa/Khartoum','egypt'],
  ['سنار','السودان',13.551,33.616,'Africa/Khartoum','egypt'],
  ['الدمازين','السودان',11.789,34.359,'Africa/Khartoum','egypt'],
  ['بنغازي','ليبيا',32.117,20.067,'Africa/Tripoli','egypt'],
  ['مصراتة','ليبيا',32.375,15.092,'Africa/Tripoli','egypt'],
  ['سبها','ليبيا',27.038,14.426,'Africa/Tripoli','egypt'],
  ['البيضاء','ليبيا',32.763,21.755,'Africa/Tripoli','egypt'],
  ['درنة','ليبيا',32.767,22.639,'Africa/Tripoli','egypt'],
  ['طبرق','ليبيا',32.083,23.976,'Africa/Tripoli','egypt'],
  ['الزاوية','ليبيا',32.757,12.728,'Africa/Tripoli','egypt'],
  ['سرت','ليبيا',31.205,16.588,'Africa/Tripoli','egypt'],
  ['زليتن','ليبيا',32.467,14.567,'Africa/Tripoli','egypt'],
  ['غريان','ليبيا',32.172,13.02,'Africa/Tripoli','egypt'],
  ['الخمس','ليبيا',32.649,14.264,'Africa/Tripoli','egypt'],
  ['أجدابيا','ليبيا',30.755,20.226,'Africa/Tripoli','egypt'],
  ['المرج','ليبيا',32.493,20.833,'Africa/Tripoli','egypt'],
  ['غدامس','ليبيا',30.133,9.5,'Africa/Tripoli','egypt'],
  ['صفاقس','تونس',34.74,10.76,'Africa/Tunis','tunisia'],
  ['سوسة','تونس',35.826,10.637,'Africa/Tunis','tunisia'],
  ['القيروان','تونس',35.678,10.096,'Africa/Tunis','tunisia'],
  ['بنزرت','تونس',37.274,9.874,'Africa/Tunis','tunisia'],
  ['قابس','تونس',33.882,10.098,'Africa/Tunis','tunisia'],
  ['المنستير','تونس',35.778,10.826,'Africa/Tunis','tunisia'],
  ['نابل','تونس',36.456,10.735,'Africa/Tunis','tunisia'],
  ['قفصة','تونس',34.425,8.784,'Africa/Tunis','tunisia'],
  ['مدنين','تونس',33.355,10.505,'Africa/Tunis','tunisia'],
  ['جربة','تونس',33.875,10.857,'Africa/Tunis','tunisia'],
  ['توزر','تونس',33.919,8.134,'Africa/Tunis','tunisia'],
  ['الكاف','تونس',36.175,8.705,'Africa/Tunis','tunisia'],
  ['باجة','تونس',36.726,9.182,'Africa/Tunis','tunisia'],
  ['جندوبة','تونس',36.501,8.78,'Africa/Tunis','tunisia'],
  ['سيدي بوزيد','تونس',35.038,9.485,'Africa/Tunis','tunisia'],
  ['القصرين','تونس',35.167,8.836,'Africa/Tunis','tunisia'],
  ['المهدية','تونس',35.504,11.062,'Africa/Tunis','tunisia'],
  ['تطاوين','تونس',32.93,10.451,'Africa/Tunis','tunisia'],
  ['قبلي','تونس',33.705,8.969,'Africa/Tunis','tunisia'],
  ['زغوان','تونس',36.403,10.143,'Africa/Tunis','tunisia'],
  ['سليانة','تونس',36.085,9.371,'Africa/Tunis','tunisia'],
  ['أريانة','تونس',36.862,10.195,'Africa/Tunis','tunisia'],
  ['بن عروس','تونس',36.754,10.218,'Africa/Tunis','tunisia'],
  ['منوبة','تونس',36.808,10.097,'Africa/Tunis','tunisia'],
  ['وهران','الجزائر',35.697,-0.633,'Africa/Algiers','algeria'],
  ['قسنطينة','الجزائر',36.365,6.615,'Africa/Algiers','algeria'],
  ['عنابة','الجزائر',36.9,7.766,'Africa/Algiers','algeria'],
  ['سطيف','الجزائر',36.191,5.414,'Africa/Algiers','algeria'],
  ['باتنة','الجزائر',35.556,6.174,'Africa/Algiers','algeria'],
  ['البليدة','الجزائر',36.47,2.827,'Africa/Algiers','algeria'],
  ['تلمسان','الجزائر',34.878,-1.315,'Africa/Algiers','algeria'],
  ['بجاية','الجزائر',36.751,5.056,'Africa/Algiers','algeria'],
  ['تيزي وزو','الجزائر',36.712,4.046,'Africa/Algiers','algeria'],
  ['بسكرة','الجزائر',34.85,5.728,'Africa/Algiers','algeria'],
  ['الجلفة','الجزائر',34.673,3.263,'Africa/Algiers','algeria'],
  ['ورقلة','الجزائر',31.949,5.325,'Africa/Algiers','algeria'],
  ['غرداية','الجزائر',32.49,3.674,'Africa/Algiers','algeria'],
  ['بشار','الجزائر',31.617,-2.215,'Africa/Algiers','algeria'],
  ['تمنراست','الجزائر',22.785,5.523,'Africa/Algiers','algeria'],
  ['الشلف','الجزائر',36.165,1.334,'Africa/Algiers','algeria'],
  ['سيدي بلعباس','الجزائر',35.19,-0.641,'Africa/Algiers','algeria'],
  ['مستغانم','الجزائر',35.931,0.089,'Africa/Algiers','algeria'],
  ['سكيكدة','الجزائر',36.876,6.906,'Africa/Algiers','algeria'],
  ['تبسة','الجزائر',35.404,8.124,'Africa/Algiers','algeria'],
  ['الوادي','الجزائر',33.368,6.868,'Africa/Algiers','algeria'],
  ['الأغواط','الجزائر',33.8,2.883,'Africa/Algiers','algeria'],
  ['المسيلة','الجزائر',35.706,4.542,'Africa/Algiers','algeria'],
  ['أدرار','الجزائر',27.874,-0.294,'Africa/Algiers','algeria'],
  ['تيارت','الجزائر',35.371,1.317,'Africa/Algiers','algeria'],
  ['المدية','الجزائر',36.264,2.754,'Africa/Algiers','algeria'],
  ['جيجل','الجزائر',36.821,5.766,'Africa/Algiers','algeria'],
  ['خنشلة','الجزائر',35.436,7.143,'Africa/Algiers','algeria'],
  ['سوق أهراس','الجزائر',36.286,7.951,'Africa/Algiers','algeria'],
  ['بومرداس','الجزائر',36.766,3.477,'Africa/Algiers','algeria'],
  ['فاس','المغرب',34.033,-5.0,'Africa/Casablanca','morocco'],
  ['مراكش','المغرب',31.63,-7.99,'Africa/Casablanca','morocco'],
  ['طنجة','المغرب',35.759,-5.834,'Africa/Casablanca','morocco'],
  ['مكناس','المغرب',33.895,-5.555,'Africa/Casablanca','morocco'],
  ['أكادير','المغرب',30.427,-9.598,'Africa/Casablanca','morocco'],
  ['وجدة','المغرب',34.681,-1.908,'Africa/Casablanca','morocco'],
  ['تطوان','المغرب',35.578,-5.368,'Africa/Casablanca','morocco'],
  ['القنيطرة','المغرب',34.261,-6.58,'Africa/Casablanca','morocco'],
  ['سلا','المغرب',34.053,-6.798,'Africa/Casablanca','morocco'],
  ['العيون','المغرب',27.154,-13.203,'Africa/Casablanca','morocco'],
  ['الحسيمة','المغرب',35.251,-3.937,'Africa/Casablanca','morocco'],
  ['بني ملال','المغرب',32.337,-6.349,'Africa/Casablanca','morocco'],
  ['الجديدة','المغرب',33.255,-8.508,'Africa/Casablanca','morocco'],
  ['آسفي','المغرب',32.299,-9.237,'Africa/Casablanca','morocco'],
  ['الناظور','المغرب',35.168,-2.933,'Africa/Casablanca','morocco'],
  ['الداخلة','المغرب',23.684,-15.958,'Africa/Casablanca','morocco'],
  ['ورزازات','المغرب',30.919,-6.893,'Africa/Casablanca','morocco'],
  ['الرشيدية','المغرب',31.931,-4.424,'Africa/Casablanca','morocco'],
  ['خريبكة','المغرب',32.881,-6.906,'Africa/Casablanca','morocco'],
  ['كلميم','المغرب',28.987,-10.057,'Africa/Casablanca','morocco'],
  ['تازة','المغرب',34.21,-4.01,'Africa/Casablanca','morocco'],
  ['سطات','المغرب',33.001,-7.616,'Africa/Casablanca','morocco'],
  ['نواذيبو','موريتانيا',20.942,-17.038,'Africa/Nouakchott','mwl'],
  ['كيفة','موريتانيا',16.62,-11.404,'Africa/Nouakchott','mwl'],
  ['أطار','موريتانيا',20.517,-13.049,'Africa/Nouakchott','mwl'],
  ['روصو','موريتانيا',16.513,-15.805,'Africa/Nouakchott','mwl'],
  ['النعمة','موريتانيا',16.617,-7.257,'Africa/Nouakchott','mwl'],
  ['كيهيدي','موريتانيا',16.155,-13.504,'Africa/Nouakchott','mwl'],
  ['الزويرات','موريتانيا',22.735,-12.471,'Africa/Nouakchott','mwl'],
  ['العيون (موريتانيا)','موريتانيا',16.661,-9.614,'Africa/Nouakchott','mwl'],
  ['هرجيسا','الصومال',9.56,44.065,'Africa/Mogadishu','mwl'],
  ['بوصاصو','الصومال',11.284,49.182,'Africa/Mogadishu','mwl'],
  ['كسمايو','الصومال',-0.358,42.545,'Africa/Mogadishu','mwl'],
  ['بيدوا','الصومال',3.114,43.65,'Africa/Mogadishu','mwl'],
  ['جالكعيو','الصومال',6.769,47.431,'Africa/Mogadishu','mwl'],
  ['بربرة','الصومال',10.439,45.014,'Africa/Mogadishu','mwl'],
  ['غروي','الصومال',8.407,48.482,'Africa/Mogadishu','mwl'],
  ['موروني','جزر القمر',-11.702,43.255,'Indian/Comoro','mwl']
];
function julian(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sun(jd){const D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sin(g)+.02*sin(2*g),360),e=23.439-.00000036*D;
  return{decl:asin(sin(e)*sin(L)),eqt:q/15-fixH(atan2(cos(e)*sin(L),cos(L))/15)}}
/* المواقيت بالساعات بتوقيت غرينتش، ابتداءً من منتصف ليل اليوم المطلوب (قد تكون سالبة أو فوق 24) */
function times(y,mo,d,lat,lng,mk,asrF,ramadan){
  const M=METHODS[mk]||METHODS.mwl,jd=julian(y,mo,d)-lng/360;
  const noon=t=>fixH(12-sun(jd+t/24).eqt);
  const ang=(a,t,ccw)=>{const s=sun(jd+t/24),v=acos((-sin(a)-sin(s.decl)*sin(lat))/(cos(s.decl)*cos(lat)))/15;return noon(t)+(ccw?-v:v)};
  const asr=(f,t)=>{const s=sun(jd+t/24);return ang(-acot(f+tan(Math.abs(lat-s.decl))),t)};
  let T={fajr:5,sunrise:6,dhuhr:12,asr:13,maghrib:18,isha:18};
  for(let k=0;k<2;k++)T={fajr:ang(M.f,T.fajr,1),sunrise:ang(.833,T.sunrise,1),dhuhr:noon(T.dhuhr),asr:asr(asrF||1,T.asr),maghrib:ang(.833,T.maghrib),isha:M.im?0:ang(M.i,T.isha)};
  if(M.im)T.isha=T.maghrib+(M.im+(ramadan?30:0))/60;
  /* خطوط العرض العالية: إن لم تبلغ الشمس الزاوية، يُؤخذ جزء من الليل بنسبة الزاوية */
  const night=fixH(T.sunrise-T.maghrib);
  if(isNaN(T.fajr)||fixH(T.sunrise-T.fajr)>M.f/60*night)T.fajr=T.sunrise-M.f/60*night;
  if(!M.im&&(isNaN(T.isha)||fixH(T.isha-T.maghrib)>M.i/60*night))T.isha=T.maghrib+M.i/60*night;
  const out={};for(const k in T)out[k]=T[k]-lng/15+((M.adj||{})[k]||0)/60;
  return out;
}
/* التاريخ المحلي في منطقة زمنية */
function ymd(ms,tz){const p={};for(const x of new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(ms))p[x.type]=+x.value||x.value;return p}
/* مواقيت يوم ما (off أيام من اليوم) كأختام زمنية */
function day(L,off){
  const now=Date.now(),p=ymd(now,L.tz),base=Date.UTC(p.year,p.month-1,p.day+(off||0)),q=new Date(base);
  let ram=false;try{ram=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',timeZone:'UTC'}).format(base+432e5).replace(/\D/g,'')==='9'}catch(e){}
  const h=times(q.getUTCFullYear(),q.getUTCMonth()+1,q.getUTCDate(),L.lat,L.lng,L.m,L.a,ram),o={};
  for(const k in h)o[k]=Math.round((base+h[k]*36e5)/6e4)*6e4;
  return o;
}
return{METHODS,CITIES,times,day,ymd};
})();

/* ===== بطاقة المواقيت في الرئيسية ===== */
(()=>{
const box=document.getElementById('pray');if(!box)return;
const $p=s=>box.querySelector(s),KEY='qa-prayer',NAMES={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
const myTz=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return''}})();
const C=PT.CITIES;
const dist=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const nearest=(lat,lng)=>{let b=0,bd=1e9;C.forEach((c,i)=>{const d=dist(lat,lng,c[2],c[3]);if(d<bd){bd=d;b=i}});return{i:b,d:bd}};
function load(){
  const s=QA.J(KEY,null)||{};let L;
  if(s.geo){const n=nearest(s.geo.lat,s.geo.lng),c=C[n.i];
    L={lat:s.geo.lat,lng:s.geo.lng,tz:s.geo.tz||myTz||c[4],name:n.d<40?'قرب '+c[0]:'موقعك الحالي',m:c[5],a:c[6]||1,geo:1}}
  else{let i=C[s.c]?s.c:C.findIndex(c=>c[4]===myTz);const guess=i<0||s.c==null;if(i<0)i=7;const c=C[i];
    L={lat:c[2],lng:c[3],tz:c[4],name:c[0],m:c[5],a:c[6]||1,ci:i,guess}}
  if(s.m&&PT.METHODS[s.m])L.m=s.m;if(s.a)L.a=s.a;
  return L;
}
const save=o=>QA.ls.set(KEY,JSON.stringify(Object.assign(QA.J(KEY,null)||{},o)));
let L=load(),T,T2,timer;
const hm=(ms)=>{const p=PT.ymd(ms,L.tz),h=p.hour%24;return`<bdi dir="ltr">${h%12||12}:${String(p.minute).padStart(2,'0')}</bdi><small>${h<12?'ص':'م'}</small>`};
function dates(){
  const o={timeZone:L.tz};let g='',hj='';
  try{g=new Intl.DateTimeFormat('ar-u-nu-latn',{...o,weekday:'long',day:'numeric',month:'long'}).format(Date.now())}catch(e){}
  try{hj=new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura-nu-latn',{...o,day:'numeric',month:'long',year:'numeric'}).format(Date.now())}catch(e){}
  return [g,hj].filter(Boolean).join('، ');
}
const left=ms=>{const m=Math.max(0,Math.round(ms/6e4)),h=Math.floor(m/60),mm=m%60;
  if(!m)return'الآن';return'بعد '+[h?QA.count(h,['ساعة','ساعتين','ساعات','ساعة']):'',mm?QA.count(mm,['دقيقة','دقيقتين','دقائق','دقيقة']):''].filter(Boolean).join(' و');};
function draw(){
  T=PT.day(L,0);T2=PT.day(L,1);
  const now=Date.now(),dp=PT.ymd(now,L.tz),wd=new Date(Date.UTC(dp.year,dp.month-1,dp.day)).getUTCDay();
  const order=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
  let next=order.find(k=>k!=='sunrise'&&T[k]>now-6e4),tmr=!next;if(tmr){T=T2;next='fajr'}const nextAt=T[next],fri=(wd+(tmr?1:0))%7===5;
  $p('#pTimes').innerHTML=order.map(k=>{const nm=k==='dhuhr'&&fri?'الجمعة':NAMES[k],on=k===next;
    return`<li class="${k==='sunrise'?'sr':''}${on?' on':''}"${on?' aria-current="time"':''}><span>${nm}</span><b>${hm(T[k])}</b>${on?`<em>${left(nextAt-now)}</em>`:''}</li>`}).join('');
  const nn=tmr?'الفجر':(next==='dhuhr'&&fri?'الجمعة':NAMES[next]);
  $p('#pNext').innerHTML=(tmr?'<span class="ptm">انتهت صلوات اليوم، وهذه مواقيت الغد. </span>':'')+`<span class="pnl">الصلاة القادمة: </span><b>${nn}</b> ${left(nextAt-now)}، عند ${hm(nextAt).replace(/<[^>]*>/g,' ').replace(/ +/g,' ').trim()}`;
  $p('#pPlace').textContent=L.name;
  $p('#pDate').textContent=dates();
  $p('#pGuess').hidden=!L.guess;
  $p('#pHow').textContent=`طريقة الحساب: ${PT.METHODS[L.m].n}${L.a==2?'، والعصر على المذهب الحنفي':''}.`;
  dispatchEvent(new Event('qa-pray'));
  clearTimeout(timer);timer=setTimeout(draw,(60-new Date().getSeconds())*1000+200);
}
/* الإعدادات */
const sel=$p('#pCity'),ms=$p('#pMethod'),as=$p('#pAsr');
let groups={};C.forEach((c,i)=>(groups[c[1]]=groups[c[1]]||[]).push(i));
sel.innerHTML=(L.geo?'<option value="geo">موقعي الحالي</option>':'')+Object.entries(groups).map(([g,ix])=>`<optgroup label="${g}">${[ix[0],...ix.slice(1).sort((x,y)=>C[x][0].replace(/^ال/,'').localeCompare(C[y][0].replace(/^ال/,''),'ar'))].map(i=>`<option value="${i}">${C[i][0]}</option>`).join('')}</optgroup>`).join('');
ms.innerHTML=Object.entries(PT.METHODS).map(([k,m])=>`<option value="${k}">${m.n}</option>`).join('');
function syncForm(){sel.value=L.geo?'geo':String(L.ci);ms.value=L.m;as.value=String(L.a)}
syncForm();
sel.onchange=()=>{if(sel.value==='geo')return;const s=QA.J(KEY,null)||{};delete s.geo;delete s.m;delete s.a;s.c=+sel.value;QA.ls.set(KEY,JSON.stringify(s));
  [...sel.options].forEach(o=>{if(o.value==='geo')o.remove()});L=load();syncForm();draw()};
ms.onchange=()=>{save({m:ms.value});L=load();draw()};
as.onchange=()=>{save({a:+as.value});L=load();draw()};
const setBtn=$p('#pSet'),box2=$p('#pSetBox');
setBtn.onclick=()=>{const o=box2.hidden;box2.hidden=!o;setBtn.setAttribute('aria-expanded',String(o))};
const locBtn=$p('#pLoc'),msg=$p('#pMsg');
if(!navigator.geolocation)locBtn.hidden=true;
locBtn.onclick=()=>{
  msg.textContent='نطلب موقعك من المتصفح…';
  navigator.geolocation.getCurrentPosition(p=>{
    const s=QA.J(KEY,null)||{};delete s.c;delete s.m;delete s.a;s.geo={lat:+p.coords.latitude.toFixed(3),lng:+p.coords.longitude.toFixed(3),tz:myTz};QA.ls.set(KEY,JSON.stringify(s));
    L=load();if(![...sel.options].some(o=>o.value==='geo'))sel.insertAdjacentHTML('afterbegin','<option value="geo">موقعي الحالي</option>');
    syncForm();msg.textContent='';draw();
  },e=>{msg.textContent=e.code===1?'لم تسمح بمعرفة موقعك. اختر مدينتك من «تغيير المدينة».':'تعذّر تحديد الموقع الآن. اختر مدينتك من «تغيير المدينة».';box2.hidden=false;setBtn.setAttribute('aria-expanded','true')},{timeout:15000,maximumAge:6e5});
};
/* لعبارة الأذكار: مواقيت اليوم، أو لا شيء إن كانت المدينة تخميناً لا يطابق توقيت الجهاز */
window.QAPray=()=>L.guess&&L.tz!==myTz?null:{T:PT.day(L,0),tz:L.tz};
draw();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
})();
