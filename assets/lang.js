/* בחירת שפה לכל האתר. המקור בעברית; כשבוחרים שפה אחרת כל הטקסטים בדף מתורגמים
   דרך שרת האתר (מנוע תרגום + מטמון במסד הנתונים), וכל דף שנפתח אחר כך מתורגם אוטומטית. */
(function(){
if(window.__lironLang)return;window.__lironLang=1;
var d=document,R=d.documentElement;
/* [קוד, שם בשפה עצמה, שם בעברית] */
var L=[['he','עברית','עברית (המקור)'],['en','English','אנגלית'],['ar','العربية','ערבית'],['ru','Русский','רוסית'],['am','አማርኛ','אמהרית'],['fr','Français','צרפתית'],['es','Español','ספרדית'],['de','Deutsch','גרמנית'],['it','Italiano','איטלקית'],['pt','Português','פורטוגזית'],['uk','Українська','אוקראינית'],['yi','ייִדיש','יידיש'],['ro','Română','רומנית'],['pl','Polski','פולנית'],['tr','Türkçe','טורקית'],['fa','فارسی','פרסית'],['zh-CN','中文 (简体)','סינית מפושטת'],['zh-TW','中文 (繁體)','סינית מסורתית'],['ja','日本語','יפנית'],['ko','한국어','קוריאנית'],['hi','हिन्दी','הינדי'],['th','ไทย','תאית'],['vi','Tiếng Việt','וייטנאמית'],['id','Bahasa Indonesia','אינדונזית'],['ms','Bahasa Melayu','מלאית'],['tl','Filipino','פיליפינית'],['nl','Nederlands','הולנדית'],['sv','Svenska','שוודית'],['no','Norsk','נורווגית'],['da','Dansk','דנית'],['fi','Suomi','פינית'],['is','Íslenska','איסלנדית'],['el','Ελληνικά','יוונית'],['cs','Čeština','צ׳כית'],['sk','Slovenčina','סלובקית'],['hu','Magyar','הונגרית'],['bg','Български','בולגרית'],['sr','Српски','סרבית'],['hr','Hrvatski','קרואטית'],['bs','Bosanski','בוסנית'],['sl','Slovenščina','סלובנית'],['mk','Македонски','מקדונית'],['sq','Shqip','אלבנית'],['lt','Lietuvių','ליטאית'],['lv','Latviešu','לטבית'],['et','Eesti','אסטונית'],['be','Беларуская','בלארוסית'],['ka','ქართული','גאורגית'],['hy','Հայերեն','ארמנית'],['az','Azərbaycan','אזרית'],['kk','Қазақ','קזחית'],['uz','Oʻzbek','אוזבקית'],['ky','Кыргызча','קירגיזית'],['tg','Тоҷикӣ','טג׳יקית'],['tk','Türkmen','טורקמנית'],['mn','Монгол','מונגולית'],['ur','اردو','אורדו'],['ps','پښتو','פשטו'],['ku','Kurdî','כורדית'],['ckb','کوردیی ناوەندی','כורדית סוראנית'],['ug','ئۇيغۇرچە','אויגורית'],['sd','سنڌي','סינדהית'],['bn','বাংলা','בנגלית'],['pa','ਪੰਜਾਬੀ','פנג׳אבית'],['gu','ગુજરાતી','גוג׳ראטית'],['mr','मराठी','מראטהית'],['ne','नेपाली','נפאלית'],['si','සිංහල','סינהלית'],['ta','தமிழ்','טמילית'],['te','తెలుగు','טלוגו'],['kn','ಕನ್ನಡ','קנאדה'],['ml','മലയാളം','מלאיאלאם'],['or','ଓଡ଼ିଆ','אודיה'],['as','অসমীয়া','אסאמית'],['my','မြန်မာ','בורמזית'],['km','ខ្មែរ','חמרית'],['lo','ລາວ','לאית'],['jw','Basa Jawa','ג׳אווה'],['su','Basa Sunda','סונדה'],['ceb','Cebuano','סבואנו'],['haw','ʻŌlelo Hawaiʻi','הוואית'],['mi','Māori','מאורית'],['sm','Gagana Samoa','סמואית'],['sw','Kiswahili','סווהילי'],['ha','Hausa','האוסה'],['yo','Yorùbá','יורובה'],['ig','Igbo','איגבו'],['zu','isiZulu','זולו'],['xh','isiXhosa','קוסה'],['af','Afrikaans','אפריקאנס'],['so','Soomaali','סומלית'],['ti','ትግርኛ','טיגריניה'],['om','Afaan Oromoo','אורומו'],['rw','Kinyarwanda','קיניארואנדה'],['mg','Malagasy','מלגשית'],['ny','Chichewa','צ׳יצ׳ווה'],['sn','chiShona','שונה'],['st','Sesotho','סותו'],['ln','Lingála','לינגלה'],['lg','Luganda','לוגנדה'],['ak','Akan','אקאן'],['ee','Eʋegbe','אווה'],['ga','Gaeilge','אירית'],['cy','Cymraeg','וולשית'],['gd','Gàidhlig','גאלית סקוטית'],['eu','Euskara','בסקית'],['ca','Català','קטלאנית'],['gl','Galego','גליציאנית'],['co','Corsu','קורסיקאית'],['lb','Lëtzebuergesch','לוקסמבורגית'],['fy','Frysk','פריזית'],['mt','Malti','מלטית'],['eo','Esperanto','אספרנטו'],['la','Latina','לטינית'],['ht','Kreyòl ayisyen','קריאולית האיטית'],['qu','Runasimi','קצ׳ואה'],['ay','Aymar aru','איימרה'],['gn','Avañeʼẽ','גוארני'],['hmn','Hmoob','המונג'],['tt','Татар','טטרית'],['ba','Башҡорт','בשקירית'],['cv','Чӑваш','צ׳ובשית'],['sa','संस्कृतम्','סנסקריט'],['bho','भोजपुरी','בהוג׳פורי'],['mai','मैथिली','מאיתילי'],['doi','डोगरी','דוגרי'],['gom','कोंकणी','קונקאני'],['dv','ދިވެހި','דיבהי'],['bm','Bamanankan','במבארה'],['kri','Krio','קריו'],['ilo','Ilokano','אילוקנו'],['lus','Mizo','מיזו'],['mni-Mtei','ꯃꯤꯇꯩꯂꯣꯟ','מניפורית'],['nso','Sepedi','ספדי'],['ts','Xitsonga','טסונגה'],['fil','Wikang Filipino','פיליפינית (Filipino)'],['iw','עברית (Google)','עברית']].filter(function(x){return x[0]!=='iw'&&x[0]!=='fil'});
var RTL={he:1,ar:1,fa:1,ur:1,yi:1,ps:1,sd:1,ug:1,dv:1,ckb:1};
function cur(){try{var l=localStorage.getItem('lironLang')||'he';return l==='he'||L.some(function(x){return x[0]===l})?l:'he'}catch(e){return 'he'}}
function setLang(l){try{if(l==='he')localStorage.removeItem('lironLang');else localStorage.setItem('lironLang',l)}catch(e){}
 d.cookie='googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'}
var css='#langBtn{position:fixed;right:10px;left:auto;top:calc(44% + 64px);z-index:2147483599;width:54px;height:54px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:#000;color:#fff;cursor:pointer;box-shadow:0 8px 24px #0009,0 0 0 3px #fff;-webkit-tap-highlight-color:transparent;font:800 11px/1 system-ui,Arial,sans-serif}'+
'#langBtn svg{width:26px;height:26px}#langBtn .lc{position:absolute;bottom:-4px;left:-6px;min-width:24px;padding:3px 5px;border-radius:9px;background:#ffd12c;color:#000;font-size:10.5px;text-transform:uppercase;box-shadow:0 0 0 2px #000}#langBtn:focus-visible{outline:3px solid #ffd12c;outline-offset:3px}'+
'@media (max-width:600px){#langBtn{width:50px;height:50px;right:8px;left:auto;top:calc(40% + 60px)}}'+
'#langPan{position:fixed;left:14px;bottom:14px;z-index:2147483602;width:min(420px,calc(100vw - 28px));max-height:calc(100dvh - 28px);max-height:calc(100vh - 28px);display:flex;flex-direction:column;background:#000;color:#fff;border-radius:26px;box-shadow:0 30px 80px #000c,0 0 0 1px #ffffff33;font:16px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Heebo,Arial,sans-serif;direction:rtl;text-align:right;overflow:hidden}'+
'#langPan[hidden]{display:none}#langPan *{box-sizing:border-box;-webkit-text-fill-color:currentColor}'+
'#langPan .lh{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid #ffffff26}#langPan .lh h2{flex:1;margin:0;font-size:21px;font-weight:800;color:#fff}#langPan .lh svg{width:28px;height:28px}'+
'#langPan .lx{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center}#langPan .lx:hover{background:#ffffff1f}#langPan .lx svg{width:26px;height:26px}'+
'#langPan .ls{padding:12px 14px 6px}#langPan .ls input{width:100%;min-height:48px;padding:10px 14px;border-radius:14px;border:1px solid #ffffff40;background:#121212;color:#fff;font:inherit;font-size:16px}#langPan .ls input:focus{outline:2px solid #fff;outline-offset:1px}'+
'#langPan ul{list-style:none;margin:0;padding:6px 14px 14px;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:1fr 1fr;gap:8px}'+
'#langPan li button{width:100%;min-height:58px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;padding:8px 12px;border:2px solid #ffffff2e;border-radius:14px;background:#121212;color:#fff;font:inherit;cursor:pointer;text-align:start}'+
'#langPan li button:hover{background:#1c1c1c}#langPan li button b{font-size:15.5px;font-weight:700}#langPan li button small{font-size:12px;color:#bdbdbd}'+
'#langPan li button[aria-current="true"]{background:#fff;color:#000;border-color:#fff}#langPan li button[aria-current="true"] small{color:#333}'+
'#langPan .lf{padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #ffffff26;font-size:12.5px;color:#bdbdbd}'+
'@media (max-width:600px){#langPan{left:0;right:0;bottom:0;width:100%;max-height:88dvh;border-radius:26px 26px 0 0}}'+
'#langSt{position:fixed;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2147483603;display:flex;align-items:center;gap:10px;padding:9px 16px;border-radius:999px;background:#000;color:#fff;font:700 14px system-ui,Arial,sans-serif;box-shadow:0 10px 30px #0009,0 0 0 1px #ffffff40;direction:ltr}'+
'#langSt i{width:14px;height:14px;border-radius:50%;border:2px solid #ffffff55;border-top-color:#ffd12c;animation:lsp .8s linear infinite}@keyframes lsp{to{transform:rotate(360deg)}}#langSt[hidden]{display:none}';
var G='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
var X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
/* ---- מנוע התרגום בדף ---- */
var HEB=/[֐-׿]/,SKIPSEL='script,style,noscript,textarea,code,pre,[translate="no"],.notranslate,#langPan,#langBtn,#langSt',ATTRS=['placeholder','aria-label','title','alt'];
var tLang=null,cache={},orig=new WeakMap(),pend={},fly={},fail={},busy=0,stEl=null,queued=false,stopAt=0;
function loadCache(l){try{cache=JSON.parse(localStorage.getItem('ltr:'+l)||'{}')||{}}catch(e){cache={}}}
var saveT;function saveCache(){clearTimeout(saveT);saveT=setTimeout(function(){try{localStorage.setItem('ltr:'+tLang,JSON.stringify(cache))}catch(e){try{for(var k in localStorage)if(k.indexOf('ltr:')===0&&k!=='ltr:'+tLang)localStorage.removeItem(k);localStorage.setItem('ltr:'+tLang,JSON.stringify(cache))}catch(x){}}},600)}
function status(on,t){if(!stEl){stEl=d.createElement('div');stEl.id='langSt';stEl.className='notranslate';stEl.setAttribute('role','status');stEl.hidden=true;d.body.appendChild(stEl)}stEl.hidden=!on;if(on)stEl.innerHTML='<i></i><span>'+(t||'Translating…')+'</span>'}
function skip(el){return !el||(el.closest&&el.closest(SKIPSEL))}
/* אוסף את כל הטקסטים בעברית בדף: צמתי טקסט ותכונות כמו placeholder */
function collect(root){var items=[],w=d.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
 while((n=w.nextNode())){var v=n.nodeValue;if(!v||!HEB.test(v)||skip(n.parentElement))continue;var t=v.trim();if(t)items.push({n:n,t:t,a:null})}
 var els=root.querySelectorAll?root.querySelectorAll('[placeholder],[aria-label],[title],[alt],input[type=button],input[type=submit]'):[];
 [].forEach.call(els,function(el){if(skip(el))return;ATTRS.concat(el.tagName==='INPUT'&&(el.type==='button'||el.type==='submit')?['value']:[]).forEach(function(a){var v=el.getAttribute(a);if(v&&HEB.test(v))items.push({n:el,t:v.trim(),a:a})})});
 return items}
function apply(it,tr){if(!tr)return;if(it.a){var o=orig.get(it.n)||{};if(!(it.a in o))o[it.a]=it.n.getAttribute(it.a);orig.set(it.n,o);it.n.setAttribute(it.a,tr);return}
 var v=it.n.nodeValue;if(!orig.has(it.n))orig.set(it.n,v);var m=/^(\s*)[\s\S]*?(\s*)$/.exec(v);it.n.nodeValue=m[1]+tr+m[2]}
function inView(it){if(!it.n)return true;var el=it.a?it.n:it.n.parentElement;if(!el||!el.getBoundingClientRect)return false;var r=el.getBoundingClientRect();return r.bottom>-50&&r.top<innerHeight+300&&(r.width||r.height)}
function run(root){if(!tLang)return;var items=collect(root||d.body),need=[],seen={};
 var now=Date.now();if(now<stopAt)return;
 items.forEach(function(it){var c=cache[it.t];if(c){apply(it,c);return}(pend[it.t]=pend[it.t]||[]).push(it);if(fly[it.t]||seen[it.t]||(fail[it.t]&&(fail[it.t].n>=3||now<fail[it.t].at)))return;seen[it.t]=1;need.push(it)});
 if(document.title&&HEB.test(document.title)){var tt=document.title.trim();if(cache[tt])document.title=cache[tt];else if(!seen[tt]&&!fly[tt]&&!fail[tt]){seen[tt]=1;need.push({t:tt,title:1});(pend[tt]=pend[tt]||[]).push({title:1})}}
 if(!need.length)return;
 need.sort(function(a,b){return (inView(b)?1:0)-(inView(a)?1:0)});
 var batches=[],cur=[],n=0;need.forEach(function(it){if(cur.length&&(cur.length>=50||n+it.t.length>6000)){batches.push(cur);cur=[];n=0}cur.push(it.t);n+=it.t.length});if(cur.length)batches.push(cur);
 batches.forEach(function(bt){bt.forEach(function(t){fly[t]=1})});
 var i=0,par=Math.min(4,batches.length);busy+=batches.length;status(true);
 function next(){if(i>=batches.length)return;var bt=batches[i++];
  fetch('/.netlify/functions/translate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lang:tLang,texts:bt})})
  .then(function(r){if(r.status===429)stopAt=Date.now()+60000;return r.ok?r.json():{out:[]}}).catch(function(){return{out:[]}}).then(function(j){var out=j.out||[];
   bt.forEach(function(t,k){delete fly[t];var tr=out[k];if(!tr){var f=fail[t]||{n:0};f.n++;f.at=Date.now()+15000*f.n;fail[t]=f;return}var list=pend[t]||[];delete pend[t];cache[t]=tr;list.forEach(function(it){if(it.title)document.title=tr;else apply(it,tr)})});saveCache();
   busy--;if(busy<=0){busy=0;status(false)}next()})}
 for(var p=0;p<par;p++)next()}
function translatePage(l){tLang=l;loadCache(l);R.setAttribute('lang',l);run(d.body);
 if(window.MutationObserver)new MutationObserver(function(ms){if(queued)return;var hit=false;for(var i=0;i<ms.length&&!hit;i++){var m=ms[i];if(m.type==='characterData'){if(HEB.test(m.target.nodeValue||''))hit=true}else if(m.type==='attributes'){var v=m.target.getAttribute(m.attributeName);if(v&&HEB.test(v))hit=true}else{for(var j=0;j<m.addedNodes.length;j++){var a=m.addedNodes[j];var hh=a.nodeType===3?HEB.test(a.nodeValue):(a.nodeType===1&&!(a.id&&/^lang/.test(a.id))&&HEB.test(a.textContent+' '+((a.getAttribute&&(a.getAttribute('placeholder')||a.getAttribute('aria-label')))||'')));if(hh){hit=true;break}}}}
  if(!hit)return;queued=true;setTimeout(function(){queued=false;run(d.body)},250)}).observe(d.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS})}
function applyDir(c){var rtl=!!RTL[c.split('-')[0]];R.setAttribute('dir',rtl?'rtl':'ltr');R.classList.toggle('lang-ltr',!rtl)}
function init(){
 var st=d.createElement('style');st.id='langCss';st.textContent=css;d.head.appendChild(st);
 var c=cur(),btn=d.createElement('button');btn.type='button';btn.id='langBtn';btn.className='notranslate';btn.setAttribute('translate','no');btn.setAttribute('data-keep','');btn.setAttribute('data-rbw','');btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','langPan');btn.setAttribute('aria-label','שפה / Language');btn.title='שפה · Language';
 btn.innerHTML=G+'<span class="lc">'+(c==='he'?'עב':c.split('-')[0])+'</span>';
 var p=d.createElement('div');p.id='langPan';p.hidden=true;p.className='notranslate';p.setAttribute('translate','no');p.setAttribute('data-keep','');p.setAttribute('data-rbw','');p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-labelledby','langT');
 var h='<div class="lh">'+G+'<h2 id="langT">שפה · Language</h2><button type="button" class="lx" aria-label="סגירה / Close">'+X+'</button></div><div class="ls"><input type="search" placeholder="חיפוש שפה · Search language" aria-label="חיפוש שפה / Search language" autocomplete="off"></div><ul>';
 L.forEach(function(l){h+='<li data-s="'+(l[0]+' '+l[1]+' '+l[2]).toLowerCase()+'"><button type="button" lang="'+l[0]+'" data-l="'+l[0]+'"'+(l[0]===c?' aria-current="true"':'')+'><b>'+l[1]+'</b><small>'+l[2]+'</small></button></li>'});
 h+='</ul><div class="lf">התרגום לשפות שאינן עברית הוא תרגום אוטומטי ועלול לכלול טעויות. המחירים, התנאים והמדיניות המחייבים הם בנוסח העברי. · Automatic translation; the Hebrew version is binding.</div>';
 p.innerHTML=h;d.body.appendChild(btn);d.body.appendChild(p);
 var q=p.querySelector('input'),last=null;
 function open(){last=d.activeElement;p.hidden=false;btn.setAttribute('aria-expanded','true');setTimeout(function(){var a=p.querySelector('[aria-current="true"]')||p.querySelector('li button');a.scrollIntoView({block:'nearest'});q.focus()},30)}
 function close(){p.hidden=true;btn.setAttribute('aria-expanded','false');(last&&last.focus?last:btn).focus()}
 btn.addEventListener('click',function(){p.hidden?open():close()});p.querySelector('.lx').addEventListener('click',close);
 d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden)close()});
 d.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target)&&!btn.contains(e.target))close()});
 q.addEventListener('input',function(){var v=q.value.trim().toLowerCase();[].forEach.call(p.querySelectorAll('li'),function(li){li.hidden=!!v&&li.getAttribute('data-s').indexOf(v)<0})});
 p.querySelector('ul').addEventListener('click',function(e){var b=e.target.closest('button[data-l]');if(!b)return;var l=b.getAttribute('data-l');
  if(l===cur()){close();return}
  setLang(l);location.reload()});
 if(c!=='he'){applyDir(c);translatePage(c)}
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
