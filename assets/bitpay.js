/* תשלום ב-bit למספר הטלפון של לירון משלוחים.
   כל כפתור/קישור של bit באתר פותח חלון עם המספר, כפתור העתקה וכפתור לפתיחת אפליקציית bit. */
(function(){
if(window.LironBit)return;
var d=document,NUM='0507441996',SHOW='050-744-1996',APP='https://www.bitpay.co.il/app/';
var css='#bitSheet{position:fixed;inset:0;z-index:2147483604;display:flex;align-items:flex-end;justify-content:center;background:#000a;direction:rtl}#bitSheet[hidden]{display:none}'+
'#bitSheet .bs{width:min(460px,100%);margin:0 auto;padding:22px 20px calc(20px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:#000;color:#fff;box-shadow:0 -20px 60px #000c,0 0 0 1px #ffffff33;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Heebo,Arial,sans-serif;text-align:center}'+
'@media (min-width:601px){#bitSheet{align-items:center}#bitSheet .bs{border-radius:26px}}'+
'#bitSheet *{box-sizing:border-box;-webkit-text-fill-color:currentColor}#bitSheet h2{margin:0 0 4px;font-size:22px;font-weight:900;color:#fff}#bitSheet p{margin:0 0 14px;color:#cfcfcf;font-size:14.5px}'+
'#bitSheet .bn{display:block;margin:6px auto 14px;padding:14px;border-radius:18px;background:#121212;border:2px solid #1fd0ff;font-size:32px;font-weight:900;letter-spacing:.04em;color:#fff;direction:ltr}'+
'#bitSheet .ba{display:grid;grid-template-columns:1fr 1fr;gap:10px}#bitSheet button,#bitSheet a.bo{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:16px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;text-decoration:none}'+
'#bitSheet .bc{border:2px solid #fff;background:#fff;color:#000}#bitSheet .bo{border:0;background:linear-gradient(135deg,#1fd0ff,#0aa5e0);color:#001b29}#bitSheet .bx{margin-top:10px;width:100%;border:1px solid #ffffff40;background:transparent;color:#fff;min-height:46px}'+
'#bitSheet ol{margin:0 0 14px;padding:0 20px 0 0;text-align:right;color:#e6e6e6;font-size:14.5px}#bitSheet .bam{margin:-6px 0 12px;font-size:15px;color:#ffd12c;font-weight:800}';
var el,last;
function build(){if(el)return;var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
 el=d.createElement('div');el.id='bitSheet';el.hidden=true;el.setAttribute('data-keep','');el.setAttribute('data-rbw','');
 el.innerHTML='<div class="bs" role="dialog" aria-modal="true" aria-labelledby="bitT"><h2 id="bitT">תשלום ב-bit</h2><p>מעבירים את התשלום ב-bit למספר של לירון משלוחים:</p><b class="bn" id="bitN">'+SHOW+'</b><div class="bam" id="bitAm" hidden></div>'+
 '<ol><li>פותחים את bit ובוחרים "העברת כסף".</li><li>מקלידים או מדביקים את המספר '+SHOW+'.</li><li>מקלידים את הסכום ושולחים.</li></ol>'+
 '<div class="ba"><button type="button" class="bc" id="bitCp">העתקת המספר</button><a class="bo" id="bitGo" href="'+APP+'" target="_blank" rel="noopener noreferrer">פתיחת bit</a></div><button type="button" class="bx" id="bitX">סגירה</button></div>';
 d.body.appendChild(el);
 el.addEventListener('click',function(e){if(e.target===el)close()});d.getElementById('bitX').addEventListener('click',close);
 d.getElementById('bitCp').addEventListener('click',function(){var b=this;copy(NUM).then(function(){b.textContent='✓ המספר הועתק';setTimeout(function(){b.textContent='העתקת המספר'},2200)})});
 d.getElementById('bitGo').addEventListener('click',function(){copy(NUM)});
 d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!el.hidden)close()})}
function copy(t){try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).catch(fb)}catch(e){}return Promise.resolve(fb());function fb(){var a=d.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';d.body.appendChild(a);a.select();try{d.execCommand('copy')}catch(x){}a.remove()}}
function open(amount){build();last=d.activeElement;var am=d.getElementById('bitAm');if(amount){am.hidden=false;am.textContent='סכום לתשלום: '+amount+' ₪'}else am.hidden=true;el.hidden=false;setTimeout(function(){d.getElementById('bitCp').focus()},30)}
function close(){el.hidden=true;if(last&&last.focus)last.focus()}
function isBit(u){return /bitpay\.co\.il\/app/i.test(String(u||''))}
/* כל קישור של bit באתר פותח את החלון */
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.id==='bitGo'||!isBit(a.getAttribute('href')))return;e.preventDefault();
 var amt=a.getAttribute('data-amount')||'';if(!amt){var box=a.closest('.ord-pc');var t=box&&box.querySelector('.ord-pc-amt');if(t&&/\d/.test(t.textContent))amt=t.textContent.replace(/[^\d.]/g,'')}
 open(amt)},true);
var wo=window.open;window.open=function(u){if(isBit(u)){open('');return null}return wo.apply(window,arguments)};
window.LironBit={open:open,number:NUM};
})();
