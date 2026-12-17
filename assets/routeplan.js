/* מתכנן מסלול לשליחים: מסדר עד 25 עצירות למסלול אחד, עם מרחק, זמני הגעה משוערים, מפה וניווט.
   נטען באפליקציה (app.html) לתוך <div id="cxRoute">. */
(function(){
var d=document,API='/.netlify/functions/app-api',root,st=null,stops=[],startPt=null,result=null,map=null,layer=null,sel='h';
var MAX=25,SPEED=32,ROAD=1.35,SERVICE=4; /* קמ"ש ממוצע, מקדם כבישים, דקות לכל עצירה */
function tok(){try{return JSON.parse(localStorage.getItem('ctok')||'null')}catch(e){return null}}
function api(q,b){var h={'content-type':'application/json'},t=tok();if(t)h['x-courier-token']=t;
 return fetch(API+'?a='+q,{method:b?'POST':'GET',headers:h,body:b?JSON.stringify(b):undefined,cache:'no-store'}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok){var e=new Error(j.error||'שגיאה');e.status=r.status;throw e}return j})})}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(n){return Number(n).toLocaleString('he-IL',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₪'}
function km(a,b){var R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lng-a.lng)*t,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x))}
var I={bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',route:'<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/>',doc:'<path d="M6 2.5h9l4 4v15H6z"/><path d="M15 2.5v4h4M9 12h6M9 16h6"/>',map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',save:'<path d="M6 3h12v18l-6-4-6 4z"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 3v3M17.5 4.5h3"/>',nav:'<path d="M3 11l18-8-8 18-2-8z"/>',cam:'<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2.5h5L16 6"/>',gps:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.4"/>'};
function ic(n,c){return '<svg class="'+(c||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[n]+'</svg>'}
var css='#cxRoute{padding:8px 14px 110px;color:#e9eefb;direction:rtl;font-family:inherit}#cxRoute *{box-sizing:border-box}'+
'.rp{max-width:640px;margin:0 auto;background:radial-gradient(120% 60% at 50% 0,#1d2f6b 0,#0b1430 55%,#070d22 100%);border-radius:28px;padding:22px 16px 18px;box-shadow:0 30px 60px -30px #000c}'+
'.rp-hd{text-align:center;margin-bottom:16px}.rp-lg{width:78px;height:78px;margin:0 auto 10px;border-radius:24px;display:grid;place-items:center;background:#0d1633;border:2px solid transparent;background-image:linear-gradient(#0d1633,#0d1633),linear-gradient(135deg,#f08a5d,#7c6cf0,#40c9ff);background-origin:border-box;background-clip:padding-box,border-box;color:#8f86ff}.rp-lg svg{width:38px;height:38px}'+
'.rp h2{margin:0;font-size:26px;font-weight:900;color:#fff}.rp-sub{margin:6px 0 0;color:#9fb0d6;font-size:14.5px}'+
'.rp-box{margin:14px 0;padding:16px;border-radius:24px;background:#0c1531cc;border:1.5px solid #2b5f86;box-shadow:inset 0 0 0 1px #ffffff08}'+
'.rp-bh{display:flex;align-items:center;gap:12px;margin-bottom:10px}.rp-bh i{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;border:1.5px solid #2b5f86;color:#5cc8ff;font-style:normal}.rp-bh i svg{width:22px;height:22px}.rp-bh b{font-size:17px}'+
'.rp-f{display:flex;align-items:flex-start;gap:12px;padding:8px 2px;font-size:15px;line-height:1.5;color:#e1e8f8}.rp-f svg{width:22px;height:22px;flex:none;margin-top:1px}.rp-f:nth-child(2) svg{color:#5cc8ff}.rp-f:nth-child(3) svg{color:#8f86ff}.rp-f:nth-child(4) svg{color:#5cc8ff}.rp-f:nth-child(5) svg{color:#f08a5d}'+
'.rp-pl{width:100%;display:flex;align-items:center;gap:14px;margin:12px 0 0;padding:18px 16px;border-radius:24px;border:1.5px solid #2b4a6b;background:#121b36;color:#fff;font:inherit;text-align:right;cursor:pointer;transition:border-color .2s,background .2s,box-shadow .2s}'+
'.rp-pl .rd{width:26px;height:26px;flex:none;border-radius:50%;border:2.5px solid #5cc8ff;display:grid;place-items:center}.rp-pl[aria-checked="true"]{border-color:#8f86ff;background:#1f2457;box-shadow:0 0 0 1px #8f86ff66,0 12px 30px -12px #8f86ff88}.rp-pl[aria-checked="true"] .rd{border-color:#a29bff}.rp-pl[aria-checked="true"] .rd::after{content:"";width:13px;height:13px;border-radius:50%;background:#a29bff}'+
'.rp-pl .tx{flex:1;min-width:0}.rp-pl .tx b{display:block;font-size:17px}.rp-pl .tx small{display:block;color:#9fb0d6;font-size:13px;margin-top:2px}.rp-pl .bd{display:inline-block;margin-inline-start:8px;padding:2px 10px;border-radius:999px;border:1.5px solid #f08a5d;color:#f6a27f;font-size:12px;font-weight:800;vertical-align:2px}'+
'.rp-pl .pr{text-align:left;flex:none}.rp-pl .pr b{display:block;font-size:26px;font-weight:900;color:#ffd77a;direction:ltr;text-align:right}.rp-pl .pr small{display:block;color:#9fb0d6;font-size:12.5px;text-align:center}'+
'.rp-go{width:100%;margin:16px 0 0;min-height:64px;display:flex;align-items:center;justify-content:center;gap:12px;border-radius:22px;border:2px solid transparent;background:linear-gradient(90deg,#6d5ff0,#5b6df0) padding-box,linear-gradient(90deg,#f08a5d,#40c9ff) border-box;color:#fff;font:inherit;font-weight:900;font-size:17px;cursor:pointer;box-shadow:0 14px 36px -14px #6d5ff0}'+
'.rp-go svg{width:28px;height:28px}.rp-go small{display:block;font-size:12.5px;font-weight:700;opacity:.85}.rp-go[disabled]{opacity:.6}'+
'.rp-note{margin:12px 4px 0;text-align:center;color:#c9d3ea;font-size:13px;line-height:1.6}'+
'.rp-2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.rp-b2{min-height:52px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:18px;border:1.5px solid #2b4a6b;background:#0f1a35;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer;text-decoration:none}.rp-b2 svg{width:20px;height:20px;color:#5cc8ff}'+
'.rp-pay{margin-top:14px;padding:14px;border-radius:20px;background:#0f1a35;border:1.5px solid #f08a5d88;text-align:center}.rp-pay b{display:block;font-size:16px;margin-bottom:6px}.rp-pay p{margin:0 0 10px;color:#c9d3ea;font-size:13.5px}'+
'.rp-ta{width:100%;min-height:150px;padding:12px 14px;border-radius:16px;border:1.5px solid #2b4a6b;background:#081127;color:#fff;font:inherit;font-size:15.5px;line-height:1.6;resize:vertical}.rp-ta:focus,.rp-in:focus{outline:2px solid #8f86ff;outline-offset:1px}'+
'.rp-in{width:100%;min-height:48px;padding:10px 14px;border-radius:14px;border:1.5px solid #2b4a6b;background:#081127;color:#fff;font:inherit;font-size:15.5px}.rp-lbl{display:block;margin:12px 4px 6px;font-weight:800;font-size:14px;color:#c9d3ea}'+
'.rp-row{display:flex;gap:8px}.rp-row .rp-in{flex:1}.rp-sm{flex:none;min-width:48px;min-height:48px;padding:0 12px;border-radius:14px;border:1.5px solid #2b4a6b;background:#0f1a35;color:#5cc8ff;display:grid;place-items:center;cursor:pointer;font:inherit;font-weight:800}.rp-sm svg{width:22px;height:22px}'+
'.rp-err{margin:10px 4px 0;color:#ff9a9a;font-weight:700;font-size:14px}.rp-err:empty{display:none}.rp-cnt{margin:6px 4px 0;color:#9fb0d6;font-size:13px}'+
'.rp-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.rp-sum div{padding:12px 8px;border-radius:16px;background:#0f1a35;border:1.5px solid #2b4a6b;text-align:center}.rp-sum b{display:block;font-size:20px;color:#ffd77a}.rp-sum span{font-size:12px;color:#9fb0d6}'+
'#rpMap{height:300px;border-radius:20px;overflow:hidden;margin:12px 0;border:1.5px solid #2b4a6b;background:#0b1430}'+
'.rp-st{list-style:none;margin:0;padding:0}.rp-st li{display:flex;gap:12px;align-items:flex-start;padding:12px;margin-bottom:8px;border-radius:18px;background:#0f1a35;border:1.5px solid #2b4a6b}.rp-st li.dn{opacity:.5}'+
'.rp-st .n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#6d5ff0,#40c9ff);font-weight:900;color:#fff}.rp-st .t{flex:1;min-width:0}.rp-st .t b{display:block;font-size:15px;word-break:break-word}.rp-st .t small{display:block;color:#9fb0d6;font-size:12.5px;margin-top:2px}'+
'.rp-st .a{display:flex;flex-direction:column;gap:6px}.rp-st .a a,.rp-st .a button{min-height:36px;padding:0 12px;border-radius:12px;border:1.5px solid #2b4a6b;background:#081127;color:#fff;font:inherit;font-size:13px;font-weight:800;text-decoration:none;display:flex;align-items:center;justify-content:center;cursor:pointer}.rp-st .a .wz{border-color:#33ccff88;color:#7fe0ff}'+
'.rp-bad{padding:10px 12px;border-radius:14px;background:#3a1420;border:1px solid #ff9a9a55;color:#ffc1c1;font-size:13.5px;margin-top:10px}'+
'.rp-sv{list-style:none;margin:8px 0 0;padding:0}.rp-sv li{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:#0f1a35;border:1px solid #2b4a6b;margin-bottom:6px;font-size:14px}.rp-sv li span{flex:1}.rp-sv button{min-height:34px;padding:0 10px;border-radius:10px;border:1px solid #2b4a6b;background:#081127;color:#fff;font:inherit;font-size:13px;cursor:pointer}'+
'.rp-free{display:inline-block;margin-top:8px;padding:4px 12px;border-radius:999px;background:#163a2a;color:#7ff0b0;font-size:12.5px;font-weight:800}';
function features(){return '<div class="rp-box"><div class="rp-bh"><i>'+ic('bolt')+'</i><b>מה מקבלים</b></div>'+
 '<div class="rp-f">'+ic('route')+'<span>סידור אוטומטי של עד 25 עצירות במסלול, עם מרחק וזמני הגעה משוערים</span></div>'+
 '<div class="rp-f">'+ic('doc')+'<span>רשימה חכמה: הדבקת כתובות, או קריאת כתובות מתמונה או מ-PDF</span></div>'+
 '<div class="rp-f">'+ic('map')+'<span>המסלול על המפה, עם מספר לכל עצירה ופתיחת ניווט ב-Waze או ב-Google Maps</span></div>'+
 '<div class="rp-f">'+ic('save')+'<span>מסלולים שמורים והיסטוריה במכשיר</span></div></div>'}
function head(){return '<div class="rp-hd"><div class="rp-lg">'+ic('spark')+'</div><h2>מסלול לשליחים</h2><p class="rp-sub">כל העצירות של היום במסלול אחד מסודר, מחושב לפי המיקומים שלהן.</p></div>'}
/* ---------- מסך מנוי ---------- */
function renderPlans(){var P=st.plans||{},o=[['m','לחודש',''],['h','לשישה חודשים',''],['y','לשנה','המחיר הנמוך לחודש']];
 var h=head()+features();
 o.forEach(function(x){var p=P[x[0]];if(!p)return;var mo=p.months>1?' · יוצא '+money(p.price/p.months)+' לחודש':'';h+='<button type="button" class="rp-pl" role="radio" aria-checked="'+(sel===x[0])+'" data-pl="'+x[0]+'"><span class="rd" aria-hidden="true"></span><span class="tx"><b>'+esc(p.name)+(x[2]?'<span class="bd">'+x[2]+'</span>':'')+'</b><small>תקף ל'+(p.months===1?'חודש':p.months===6?'שישה חודשים':'שנה')+mo+'</small></span><span class="pr"><b>'+money(p.price)+'</b><small>'+x[1]+'</small></span></button>'});
 var p=P[sel]||{};
 if(st.pending){h+='<div class="rp-pay"><b>הבקשה למנוי נקלטה · '+esc(st.pending.id)+'</b><p>נשאר לשלם '+money(st.pending.price)+'. מיד אחרי שהתשלום מתקבל נפעיל את המנוי, והמסלול ייפתח כאן.</p><div class="rp-2"><a class="rp-b2" href="https://pay.hyp.co.il/p3/?Masof=5604214327&action=QrSimple&signature=2f0dc3f6e4ca8735f6ab620e329f5182cb31a2b1fd82558f28c97cab2820a5a3" target="_blank" rel="noopener">'+ic('doc')+'תשלום באשראי</a><a class="rp-b2" href="https://www.bitpay.co.il/app/me/2ED1CA70-A6BD-C40F-8D68-84DD3604E9C2D6CD" target="_blank" rel="noopener" data-amount="'+st.pending.price+'">'+ic('bolt')+'תשלום ב-bit</a></div><div data-payproof data-order="'+esc(st.pending.id)+'" data-amount="'+st.pending.price+'"></div></div>'}
 h+='<button type="button" class="rp-go" id="rpJoin">'+ic('spark')+'<span>הצטרף · '+money(p.price||0)+' '+(sel==='m'?'לחודש':sel==='h'?'לשישה חודשים':'לשנה')+'<small>התשלום באשראי או ב-bit · המנוי מופעל אחרי אישור התשלום</small></span></button>';
 h+='<p class="rp-note">'+money(p.price||0)+' כולל מע"מ. המנוי לא מתחדש לבד: לפני שהוא נגמר נזכיר לכם, ואפשר לחדש מכאן. אפשר לבטל בכל רגע לפי <a href="/terms.html#cancel" style="color:#7fe0ff">תנאי הביטול</a>. אין תקופת ניסיון.</p>';
 root.innerHTML='<div class="rp" data-keep data-rbw>'+h+'</div>';if(window.LironPayProof)LironPayProof.scan()}
/* ---------- מתכנן ---------- */
function saved(){try{return JSON.parse(localStorage.getItem('rpSaved')||'[]')}catch(e){return []}}
function setSaved(a){try{localStorage.setItem('rpSaved',JSON.stringify(a.slice(0,15)))}catch(e){}}
function renderPlanner(){var sv=saved();
 var h=head()+(st.free?'<div style="text-align:center"><span class="rp-free">✓ פתוח לך ללא תשלום</span></div>':(st.until?'<p class="rp-sub" style="text-align:center">המנוי פעיל עד '+new Date(st.until).toLocaleDateString('he-IL')+'</p>':''));
 h+='<div class="rp-box"><label class="rp-lbl" for="rpTa" style="margin-top:0">כתובות העצירות (כל כתובת בשורה, עם עיר)</label><textarea class="rp-ta" id="rpTa" placeholder="הרצל 12, אשקלון&#10;בן גוריון 5, אשדוד&#10;…"></textarea><p class="rp-cnt" id="rpCnt"></p>'+
  '<div class="rp-2"><label class="rp-b2" style="position:relative">'+ic('cam')+'קריאה מתמונה / PDF<input type="file" id="rpFile" accept="image/*,application/pdf" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><button type="button" class="rp-b2" id="rpClr">'+ic('x')+'ניקוי</button></div>'+
  '<label class="rp-lbl" for="rpStart">נקודת התחלה</label><div class="rp-row"><input class="rp-in" id="rpStart" placeholder="המיקום שלי עכשיו"><button type="button" class="rp-sm" id="rpGps" aria-label="להשתמש במיקום שלי">'+ic('gps')+'</button></div>'+
  '<label class="rp-lbl" style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="rpBack"> לחזור לנקודת ההתחלה בסוף</label>'+
  '<button type="button" class="rp-go" id="rpRun">'+ic('route')+'<span>סדר לי מסלול</span></button><p class="rp-err" id="rpErr" role="alert"></p></div>'+
  '<div id="rpRes"></div>'+(sv.length?'<div class="rp-box"><div class="rp-bh"><i>'+ic('save')+'</i><b>מסלולים שמורים</b></div><ul class="rp-sv">'+sv.map(function(x,i){return '<li><span>'+esc(x.name)+' · '+x.stops.length+' עצירות</span><button type="button" data-ld="'+i+'">טעינה</button><button type="button" data-rm="'+i+'" aria-label="מחיקה">✕</button></li>'}).join('')+'</ul></div>':'');
 root.innerHTML='<div class="rp" data-keep data-rbw>'+h+'</div>';
 var ta=d.getElementById('rpTa');try{ta.value=localStorage.getItem('rpDraft')||''}catch(e){}cnt();
 ta.addEventListener('input',function(){cnt();try{localStorage.setItem('rpDraft',ta.value)}catch(e){}});
 if(result)drawResult()}
function lines(){return d.getElementById('rpTa').value.split(/\n+/).map(function(x){return x.replace(/^\s*\d+[.)]\s*/,'').trim()}).filter(function(x){return x.length>2})}
function cnt(){var n=lines().length;d.getElementById('rpCnt').textContent=n?n+' כתובות'+(n>MAX?' · עד '+MAX+' במסלול אחד':''):''}
function err(t){var e=d.getElementById('rpErr');if(e)e.textContent=t||''}
function geoAll(list){var out=[],i=0;function step(){if(i>=list.length)return Promise.resolve(out);var b=list.slice(i,i+5);i+=5;err('');d.getElementById('rpRun').querySelector('span').textContent='מאתר כתובות… '+Math.min(i,list.length)+'/'+list.length;
  return api('rp-geo',{q:b}).then(function(j){out=out.concat(j.out||[]);return step()})}return step()}
function myPos(){return new Promise(function(res){if(!navigator.geolocation)return res(null);navigator.geolocation.getCurrentPosition(function(p){res({lat:p.coords.latitude,lng:p.coords.longitude,label:'המיקום שלי'})},function(){res(null)},{enableHighAccuracy:true,timeout:8000,maximumAge:60000})})}
/* סידור: השכן הקרוב ואז שיפור 2-opt */
function order(start,pts,back){var n=pts.length,left=pts.map(function(_,i){return i}),seq=[],cur=start;
 while(left.length){var bi=0,bd=1e9;left.forEach(function(k,j){var dd=km(cur,pts[k]);if(dd<bd){bd=dd;bi=j}});var k=left.splice(bi,1)[0];seq.push(k);cur=pts[k]}
 function len(s){var t=0,c=start;s.forEach(function(k){t+=km(c,pts[k]);c=pts[k]});if(back)t+=km(c,start);return t}
 var best=len(seq),imp=true,guard=0;while(imp&&guard++<60){imp=false;for(var i=0;i<n-1;i++)for(var j=i+1;j<n;j++){var s2=seq.slice(0,i).concat(seq.slice(i,j+1).reverse(),seq.slice(j+1)),l=len(s2);if(l+1e-9<best){seq=s2;best=l;imp=true}}}
 return seq}
function run(){var L=lines();if(!L.length){err('הדביקו כתובות, כל כתובת בשורה');return}if(L.length>MAX){err('אפשר עד '+MAX+' עצירות במסלול אחד. הסירו '+(L.length-MAX)+' כתובות.');return}
 var bt=d.getElementById('rpRun');bt.disabled=true;var sv=d.getElementById('rpStart').value.trim();
 var startP=sv?api('rp-geo',{q:[sv]}).then(function(j){return j.out&&j.out[0]?Object.assign(j.out[0],{label:sv}):null}):myPos();
 Promise.all([startP,geoAll(L)]).then(function(r){var s0=r[0],g=r[1],ok=[],bad=[];L.forEach(function(l,i){if(g[i])ok.push({q:l,lat:g[i].lat,lng:g[i].lng});else bad.push(l)});
  if(!ok.length)throw new Error('לא מצאנו אף אחת מהכתובות. בדקו שכתבתם רחוב, מספר ועיר.');
  if(!s0){s0={lat:ok[0].lat,lng:ok[0].lng,label:ok[0].q}}
  var back=d.getElementById('rpBack').checked,seq=order(s0,ok,back),c=s0,t=0,dist=0,now=Date.now(),out=[];
  seq.forEach(function(k,i){var p=ok[k],dd=km(c,p)*ROAD;dist+=dd;t+=dd/SPEED*60+(i?SERVICE:0);out.push({q:p.q,lat:p.lat,lng:p.lng,leg:dd,eta:now+t*60e3});c=p});
  var backLeg=back?km(c,s0)*ROAD:0;dist+=backLeg;t+=backLeg/SPEED*60+SERVICE;
  result={start:s0,stops:out,bad:bad,dist:dist,min:t,back:back,at:now};try{localStorage.setItem('rpLast',JSON.stringify(result))}catch(e){}drawResult();
  setTimeout(function(){var r=d.getElementById('rpRes');r&&r.scrollIntoView({behavior:'smooth',block:'start'})},60)})
 .catch(function(e){if(e.status===402){load();return}err(e.message||'משהו השתבש')}).then(function(){bt.disabled=false;bt.querySelector('span').textContent='סדר לי מסלול'})}
function gmapsAll(r){var a=r.stops,ch=[],url;for(var i=0;i<a.length;i+=9){var part=a.slice(i,i+10);ch.push(part)}
 return ch.map(function(p,ci){var o=ci===0?r.start:a[ci*9-1];var dst=p[p.length-1];var w=p.slice(0,-1).map(function(x){return x.lat+','+x.lng}).join('|');return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+o.lat+','+o.lng+'&destination='+dst.lat+','+dst.lng+(w?'&waypoints='+encodeURIComponent(w):'')})}
function fmtT(m){m=Math.round(m);return m<60?m+' דק\'':Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' שע\''}
function drawResult(){var r=result,box=d.getElementById('rpRes');if(!box||!r)return;var done={};try{done=JSON.parse(localStorage.getItem('rpDone')||'{}')}catch(e){}
 var links=gmapsAll(r);
 var h='<div class="rp-box"><div class="rp-bh"><i>'+ic('route')+'</i><b>המסלול שלך</b></div><div class="rp-sum"><div><b>'+r.stops.length+'</b><span>עצירות</span></div><div><b>'+r.dist.toFixed(1)+'</b><span>ק"מ (משוער)</span></div><div><b>'+fmtT(r.min)+'</b><span>זמן (משוער)</span></div></div><div id="rpMap" role="img" aria-label="מפת המסלול"></div>'+
 (r.bad.length?'<div class="rp-bad">לא מצאנו '+r.bad.length+' כתובות, והן לא נכנסו למסלול: '+r.bad.map(esc).join(' · ')+'</div>':'')+
 '<ol class="rp-st">'+r.stops.map(function(s,i){var k=r.at+':'+i;return '<li class="'+(done[k]?'dn':'')+'"><span class="n">'+(i+1)+'</span><span class="t"><b>'+esc(s.q)+'</b><small>'+s.leg.toFixed(1)+' ק"מ · הגעה בערך '+new Date(s.eta).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})+'</small></span><span class="a"><a class="wz" href="https://waze.com/ul?ll='+s.lat+','+s.lng+'&navigate=yes" target="_blank" rel="noopener">Waze</a><a href="https://www.google.com/maps/dir/?api=1&destination='+s.lat+','+s.lng+'&travelmode=driving" target="_blank" rel="noopener">Maps</a><button type="button" data-dn="'+k+'">'+(done[k]?'↺':'✓ בוצע')+'</button></span></li>'}).join('')+'</ol>'+
 '<div class="rp-2">'+links.map(function(u,i){return '<a class="rp-b2" href="'+u+'" target="_blank" rel="noopener">'+ic('nav')+'כל המסלול ב-Google Maps'+(links.length>1?' ('+(i+1)+'/'+links.length+')':'')+'</a>'}).join('')+'<button type="button" class="rp-b2" id="rpSave">'+ic('save')+'שמירת המסלול</button></div>'+
 '<p class="rp-note">המרחקים והזמנים משוערים לפי קו אווירי ומהירות ממוצעת בעיר. הניווט עצמו ב-Waze או ב-Google Maps מחשב את הדרך המדויקת.</p></div>';
 box.innerHTML=h;
 setTimeout(function(){if(!window.L)return;var el=d.getElementById('rpMap');if(!el)return;if(map){try{map.remove()}catch(e){}}map=L.map(el,{zoomControl:true,attributionControl:true});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  var pts=[[r.start.lat,r.start.lng]].concat(r.stops.map(function(s){return [s.lat,s.lng]}));if(r.back)pts.push([r.start.lat,r.start.lng]);
  L.polyline(pts,{color:'#8f86ff',weight:4,opacity:.9}).addTo(map);
  L.circleMarker([r.start.lat,r.start.lng],{radius:9,color:'#fff',weight:2,fillColor:'#22c55e',fillOpacity:1}).bindTooltip('התחלה').addTo(map);
  r.stops.forEach(function(s,i){L.marker([s.lat,s.lng],{icon:L.divIcon({className:'',html:'<div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#6d5ff0,#40c9ff);color:#fff;font:900 13px/28px system-ui;text-align:center;border:2px solid #fff;box-shadow:0 2px 6px #0008">'+(i+1)+'</div>',iconSize:[28,28],iconAnchor:[14,14]})}).bindTooltip(esc(s.q)).addTo(map)});
  map.fitBounds(pts,{padding:[30,30]})},50)}
function ocr(f){if(!f)return;if(f.size>4.2e6){err('הקובץ גדול מדי (עד 4MB)');return}err('');var lb=d.getElementById('rpFile').parentNode,old=lb.innerHTML;
 var fr=new FileReader();fr.onload=function(){lb.firstChild&&(lb.style.opacity=.6);api('rp-ocr',{file:fr.result}).then(function(j){var ta=d.getElementById('rpTa'),cur=ta.value.trim();if(!j.lines.length){err('לא מצאנו כתובות בקובץ');return}ta.value=(cur?cur+'\n':'')+j.lines.join('\n');ta.dispatchEvent(new Event('input'))}).catch(function(e){err(e.message)}).then(function(){lb.style.opacity=1;d.getElementById('rpFile').value=''})};fr.readAsDataURL(f)}
function bind(){root.addEventListener('click',function(e){var t=e.target.closest('button,[data-pl]');if(!t)return;
 if(t.hasAttribute('data-pl')){sel=t.getAttribute('data-pl');renderPlans();return}
 if(t.id==='rpJoin'){t.disabled=true;api('rp-buy',{plan:sel}).then(load).catch(function(x){alert(x.message);t.disabled=false});return}
 if(t.id==='rpRun'){run();return}
 if(t.id==='rpClr'){var ta=d.getElementById('rpTa');ta.value='';ta.dispatchEvent(new Event('input'));result=null;d.getElementById('rpRes').innerHTML='';return}
 if(t.id==='rpGps'){myPos().then(function(p){var i=d.getElementById('rpStart');i.value='';i.placeholder=p?'המיקום שלי עכשיו ✓':'לא הצלחנו לקבל מיקום. כתבו כתובת'})}
 if(t.id==='rpSave'&&result){var nm=prompt('שם למסלול',new Date().toLocaleDateString('he-IL')+' · '+result.stops.length+' עצירות');if(!nm)return;var a=saved();a.unshift({name:nm.slice(0,40),stops:result.stops.map(function(s){return s.q}),start:d.getElementById('rpStart').value});setSaved(a);renderPlanner();return}
 if(t.hasAttribute('data-ld')){var x=saved()[+t.getAttribute('data-ld')];if(!x)return;var ta2=d.getElementById('rpTa');ta2.value=x.stops.join('\n');d.getElementById('rpStart').value=x.start||'';ta2.dispatchEvent(new Event('input'));ta2.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(t.hasAttribute('data-rm')){var a2=saved();a2.splice(+t.getAttribute('data-rm'),1);setSaved(a2);renderPlanner();return}
 if(t.hasAttribute('data-dn')){var k=t.getAttribute('data-dn'),dn={};try{dn=JSON.parse(localStorage.getItem('rpDone')||'{}')}catch(x){}if(dn[k])delete dn[k];else dn[k]=1;try{localStorage.setItem('rpDone',JSON.stringify(dn))}catch(x){}var li=t.closest('li');li.classList.toggle('dn',!!dn[k]);t.textContent=dn[k]?'↺':'✓ בוצע';return}
 });
 root.addEventListener('change',function(e){if(e.target.id==='rpFile')ocr(e.target.files[0])})}
function load(){if(!root)return;root.innerHTML='<div class="rp" data-keep data-rbw><p class="rp-sub" style="text-align:center">טוען…</p></div>';
 api('rp-status').then(function(j){st=j;if(j.active){if(!result){try{var l=JSON.parse(localStorage.getItem('rpLast')||'null');if(l&&Date.now()-l.at<18*3600e3)result=l}catch(e){}}renderPlanner()}else renderPlans()})
 .catch(function(e){root.innerHTML='<div class="rp" data-keep data-rbw><p class="rp-err" style="text-align:center">'+esc(e.message)+'</p></div>'})}
function init(){root=d.getElementById('cxRoute');if(!root)return;var s=d.createElement('style');s.textContent=css;d.head.appendChild(s);bind();
 var shown=false;function chk(){var vis=!root.hidden&&!root.closest('[hidden]');if(vis&&!shown)load();shown=vis}
 if(window.MutationObserver)new MutationObserver(chk).observe(root,{attributes:true,attributeFilter:['hidden']});chk()}
window.LironRoute={load:load};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
