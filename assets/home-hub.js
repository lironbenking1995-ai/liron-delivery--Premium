/* דף הבית: מידע על העסק מסודר בקטגוריות, סגור כברירת מחדל */
(function(){
var d=document;
var CATS=[
 {k:'svc',t:'שירותים',s:'עסקים, בנק משלוחים, ליקוט, אוכל, VIP',ids:['services','business','bank','picking','food','vip'],ic:'<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>'},
 {k:'how',t:'איך זה עובד',s:'שלושה צעדים, מעקב, מסלול',ids:['how','track','route','network'],ic:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>'},
 {k:'area',t:'אזורים ומחירים',s:'ערים, שכונות ומחירון',ids:['areas'],ic:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'},
 {k:'about',t:'עלינו וביקורות',s:'למה אנחנו, גלריה, סרטון, ביקורות',ids:['highlights','about','reviews','gallery','video'],ic:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'},
 {k:'app',t:'אפליקציה ומדריכים',s:'הורדת האפליקציה ומדריכי משלוח',ids:['app','guides'],ic:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'}
];
function init(){
var main=d.querySelector('main'),anchor=d.getElementById('welcomeCode')||d.getElementById('control');if(!main||!anchor||d.getElementById('hub'))return;
var css='#hub{position:relative;padding:34px 0 26px}#hub .hw{width:min(1100px,calc(100% - 32px));margin:0 auto}'+
'#hub .hh{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 4px 14px}#hub h2{margin:0;font-size:clamp(18px,2.2vw,22px);font-weight:700;color:#cfd8ea;-webkit-text-fill-color:#cfd8ea;letter-spacing:0}#hub .hs{font-size:13px;color:#8b97b0;-webkit-text-fill-color:#8b97b0}'+
'#hub .hg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}'+
'#hub .hc{display:flex;align-items:center;gap:10px;min-height:64px;padding:10px 12px;border:1px solid #ffffff1f;border-radius:16px;background:#0b1424cc;color:#e8eefb;-webkit-text-fill-color:#e8eefb;font:inherit;text-align:right;cursor:pointer;transition:border-color .2s,background .2s,transform .15s}'+
'#hub .hc:hover{border-color:#ffd12c66;background:#101c33}#hub .hc:active{transform:scale(.98)}'+
'#hub .hc svg{width:22px;height:22px;flex:none;color:#ffd12c}#hub .hc .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#hub .hc b{font-size:15px;font-weight:700}#hub .hc small{font-size:11.5px;color:#8b97b0;-webkit-text-fill-color:#8b97b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#hub .hc .ch{width:16px;height:16px;flex:none;color:#8b97b0;transition:transform .25s}#hub .hc[aria-expanded="true"]{border-color:#ffd12c;background:#14203a}#hub .hc[aria-expanded="true"] .ch{transform:rotate(180deg);color:#ffd12c}'+
'#hub .hp{margin-top:6px;border-radius:22px;outline:none}#hub .hp[hidden]{display:none}#hub .hx{display:flex;justify-content:center;padding:6px 0 4px}'+
'#hub .hx button{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 20px;border:1px solid #ffffff33;border-radius:22px;background:#0b1424;color:#cfd8ea;-webkit-text-fill-color:#cfd8ea;font:600 14.5px inherit;font-family:inherit;cursor:pointer}#hub .hx svg{width:16px;height:16px;transform:rotate(180deg)}'+
'@media (max-width:900px){#hub .hg{grid-template-columns:repeat(2,minmax(0,1fr))}#hub .hc:last-child{grid-column:1/-1}}'+
'@media (max-width:600px){#hub{padding:24px 0 18px}#hub .hs{display:none}#hub .hc{min-height:58px;padding:9px 10px;gap:8px}#hub .hc b{font-size:14px}#hub .hc small{display:none}}'+
'@media (prefers-reduced-motion:reduce){#hub .hc,#hub .hc .ch{transition:none}}';
var st=d.createElement('style');st.id='hubCss';st.textContent=css;d.head.appendChild(st);
var CH='<svg class="ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
var hub=d.createElement('section');hub.id='hub';hub.setAttribute('aria-labelledby','hubT');
var h='<div class="hw"><div class="hh"><h2 id="hubT">עוד על לירון משלוחים</h2><span class="hs">בחרו נושא כדי לפתוח</span></div><div class="hg">';
CATS.forEach(function(c){h+='<button type="button" class="hc" id="hubB'+c.k+'" aria-expanded="false" aria-controls="hubP'+c.k+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+c.ic+'</svg><span class="tx"><b>'+c.t+'</b><small>'+c.s+'</small></span>'+CH+'</button>'});
h+='</div></div>';hub.innerHTML=h;
anchor.parentNode.insertBefore(hub,anchor.nextSibling);
var P={},owner={};
CATS.forEach(function(c){var p=d.createElement('div');p.className='hp';p.id='hubP'+c.k;p.setAttribute('role','region');p.setAttribute('aria-labelledby','hubB'+c.k);p.tabIndex=-1;p.hidden=true;
 c.ids.forEach(function(id){var e=d.getElementById(id);if(e&&e.parentNode){p.appendChild(e);owner[id]=c.k}});
 var x=d.createElement('div');x.className='hx';x.innerHTML='<button type="button">'+CH+'סגירת '+c.t+'</button>';x.firstChild.addEventListener('click',function(){show(c.k,false);var b=d.getElementById('hubB'+c.k);b.scrollIntoView({block:'center'});b.focus({preventScroll:true})});p.appendChild(x);
 hub.appendChild(p);P[c.k]=p});
var cur=null;
function show(k,on){CATS.forEach(function(c){var o=on!==false&&c.k===k;P[c.k].hidden=!o;d.getElementById('hubB'+c.k).setAttribute('aria-expanded',o?'true':'false')});cur=on===false?null:k;
 if(cur)setTimeout(function(){try{dispatchEvent(new Event('resize'))}catch(e){}},30)}
CATS.forEach(function(c){d.getElementById('hubB'+c.k).addEventListener('click',function(){if(cur===c.k){show(c.k,false);return}show(c.k);var p=P[c.k];setTimeout(function(){p.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},40)})});
/* קישורים, חיפוש וגלילה לאזור שנמצא בקטגוריה סגורה פותחים אותה קודם */
function reveal(el){if(!el||!el.closest)return;var p=el.closest('#hub .hp');if(p&&p.hidden){var k=p.id.slice(4);show(k)}}
var sv=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(){reveal(this);return sv.apply(this,arguments)};
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a)return;var hs=a.getAttribute('href'),i=hs.indexOf('#');if(i<0||(i>0&&a.pathname!==location.pathname))return;var id=decodeURIComponent(hs.slice(i+1));if(!id)return;var t=d.getElementById(id);if(t&&t.closest('#hub .hp')&&t.closest('.hp').hidden){reveal(t);e.preventDefault();setTimeout(function(){sv.call(t,{block:'start'});try{history.replaceState(null,'','#'+id)}catch(x){}},40)}},true);
function fromHash(){var id=decodeURIComponent(location.hash.slice(1));if(!id)return;var t=d.getElementById(id);if(t&&t.closest('#hub .hp')){reveal(t);setTimeout(function(){sv.call(t,{block:'start'})},60)}}
addEventListener('hashchange',fromHash);if(location.hash)setTimeout(fromHash,300);
window.lironHubOpen=function(id){var t=d.getElementById(id);reveal(t);if(t)sv.call(t,{block:'start'})};
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
