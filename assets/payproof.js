/* צירוף צילום של אישור תשלום. נטען בכל מקום שיש בו <div data-payproof>.
   אפשר להעביר מראש: data-order, data-phone, data-name, data-amount, data-open="1" (פתוח מההתחלה) */
(function(){
if(window.LironPayProof)return;
var d=document,API='/.netlify/functions/app-api';
var css='.ppf{margin:16px auto 0;max-width:640px;border-radius:20px;background:#0b1424;border:1px solid #ffffff26;color:#e8eefb;text-align:right;font:inherit;direction:rtl}'+
'.ppf *{box-sizing:border-box}.ppf .pph{width:100%;display:flex;align-items:center;gap:12px;padding:14px 16px;border:0;background:transparent;color:#fff;-webkit-text-fill-color:#fff;font:inherit;font-weight:800;font-size:16px;text-align:right;cursor:pointer}'+
'.ppf .pph svg{width:26px;height:26px;flex:none;color:#ffd12c}.ppf .pph small{display:block;font-weight:500;font-size:13px;color:#a9b6cc;-webkit-text-fill-color:#a9b6cc;margin-top:2px}.ppf .pph .pcv{margin-inline-start:auto;width:18px;height:18px;color:#a9b6cc;transition:transform .2s}.ppf.open .pph .pcv{transform:rotate(180deg)}'+
'.ppf form{display:none;padding:0 16px 16px}.ppf.open form{display:block}'+
'.ppf .pdrop{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:130px;padding:14px;border:2px dashed #ffd12c88;border-radius:16px;background:#050b18;cursor:pointer;text-align:center;color:#cfd8ea;-webkit-text-fill-color:#cfd8ea}'+
'.ppf .pdrop:hover,.ppf .pdrop:focus-within{border-color:#ffd12c}.ppf .pdrop input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.ppf .pdrop b{color:#ffd12c;-webkit-text-fill-color:#ffd12c;font-size:15px}.ppf .pdrop span{font-size:13px}'+
'.ppf .pdrop img{max-width:100%;max-height:260px;border-radius:10px;display:block}.ppf .pdrop svg{width:34px;height:34px;color:#ffd12c}'+
'.ppf .pg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.ppf label{display:flex;flex-direction:column;gap:5px;font-size:13.5px;font-weight:700;color:#cfd8ea;-webkit-text-fill-color:#cfd8ea}'+
'.ppf input[type=text],.ppf input[type=tel],.ppf input[type=number],.ppf textarea{width:100%;min-height:46px;padding:10px 12px;border-radius:12px;border:1px solid #ffffff33;background:#050b18!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:inherit;font-size:16px}'+
'.ppf input:focus,.ppf textarea:focus{outline:2px solid #ffd12c;outline-offset:1px}.ppf .pfull{grid-column:1/-1}.ppf textarea{min-height:64px;resize:vertical}'+
'.ppf .pgo{width:100%;min-height:52px;margin-top:12px;border:0;border-radius:14px;background:#ffd12c;color:#0a0a0a;-webkit-text-fill-color:#0a0a0a;font:inherit;font-weight:900;font-size:16.5px;cursor:pointer}.ppf .pgo[disabled]{opacity:.6;cursor:wait}'+
'.ppf .perr{margin:10px 0 0;color:#ff8a8a;-webkit-text-fill-color:#ff8a8a;font-weight:700;font-size:14px}.ppf .perr:empty{display:none}'+
'.ppf .pok{padding:18px 16px;text-align:center}.ppf .pok b{display:block;font-size:18px;color:#4ade80;-webkit-text-fill-color:#4ade80;margin-bottom:6px}.ppf .pok span{color:#cfd8ea;-webkit-text-fill-color:#cfd8ea;font-size:14.5px}'+
'.ppf .hp{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);opacity:0}'+
'@media (max-width:560px){.ppf .pg{grid-template-columns:1fr}}';
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(x){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]})}
function qp(){try{var q=new URLSearchParams(location.search);return q.get('order')||q.get('Order')||''}catch(e){return ''}}
var IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2.5h9l4 4v15H6z"/><path d="M15 2.5v4h4"/><path d="M9 13l2 2 4-4"/></svg>';
var UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="12" cy="12" r="3.2"/><path d="M8 5l1.5-2h5L16 5"/></svg>';
var CV='<svg class="pcv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
var n=0;
function build(box){
 if(box.getAttribute('data-pp-done'))return;box.setAttribute('data-pp-done','1');n++;
 if(!d.getElementById('ppfCss')){var st=d.createElement('style');st.id='ppfCss';st.textContent=css;d.head.appendChild(st)}
 var o=box.getAttribute('data-order')||qp(),ph=box.getAttribute('data-phone')||'',nm=box.getAttribute('data-name')||'',am=box.getAttribute('data-amount')||'',id='pp'+n;
 box.setAttribute('data-keep','');box.setAttribute('data-rbw','');
 box.innerHTML='<div class="ppf'+(box.getAttribute('data-open')==='1'?' open':'')+'"><button type="button" class="pph" aria-expanded="false" aria-controls="'+id+'">'+IC+'<span>שילמתם? צרפו צילום של אישור התשלום<small>צילום מסך מ-bit, מהבנק או מדף התשלום. ככה נאשר את ההזמנה מהר יותר</small></span>'+CV+'</button>'+
 '<form id="'+id+'" novalidate><label class="pdrop">'+UP+'<b>בחירת תמונה או צילום</b><span>JPG, PNG או צילום מסך</span><input type="file" accept="image/*" aria-label="תמונה של אישור התשלום" required></label>'+
 '<div class="pg"><label>שם מלא<input type="text" name="name" autocomplete="name" maxlength="60" required value="'+esc(nm)+'"></label><label>נייד<input type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="20" required value="'+esc(ph)+'"></label>'+
 '<label>סכום ששולם (₪)<input type="number" name="amount" inputmode="decimal" min="0" step="0.01" value="'+esc(am)+'"></label><label>מספר הזמנה (אם יש)<input type="text" name="order" maxlength="20" dir="ltr" value="'+esc(o)+'"></label>'+
 '<label class="pfull">הערה (לא חובה)<textarea name="note" maxlength="300"></textarea></label></div><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'+
 '<div data-pv="payproof" data-pv-mkt="no"></div><button type="submit" class="pgo">שליחת אישור התשלום</button><p class="perr" role="alert"></p></form></div>';
 var root=box.firstChild,hd=root.querySelector('.pph'),f=root.querySelector('form'),file=f.querySelector('input[type=file]'),drop=f.querySelector('.pdrop'),er=f.querySelector('.perr'),go=f.querySelector('.pgo'),img=null;
 function sync(){hd.setAttribute('aria-expanded',root.classList.contains('open')?'true':'false')}sync();
 hd.addEventListener('click',function(){root.classList.toggle('open');sync()});
 file.addEventListener('change',function(){er.textContent='';var fl=file.files&&file.files[0];if(!fl)return;if(!/^image\//.test(fl.type)){er.textContent='אפשר לצרף רק תמונה';file.value='';return}
  shrink(fl).then(function(u){img=u;var pv=drop.querySelector('img');if(!pv){pv=d.createElement('img');pv.alt='תצוגה מקדימה של אישור התשלום';drop.insertBefore(pv,drop.firstChild);var s=drop.querySelector('svg');if(s)s.remove()}pv.src=u;drop.querySelector('b').textContent='התמונה מוכנה · להחלפה לחצו כאן'}).catch(function(){er.textContent='לא הצלחנו לקרוא את התמונה. נסו תמונה אחרת'})});
 f.addEventListener('submit',function(e){e.preventDefault();er.textContent='';
  var v=function(k){return (f.elements[k].value||'').trim()};
  if(!img){er.textContent='נא לצרף תמונה של אישור התשלום';return}
  if(v('name').length<2){er.textContent='נא לכתוב שם';f.elements.name.focus();return}
  if(v('phone').replace(/\D/g,'').length<9){er.textContent='נא לכתוב מספר נייד תקין';f.elements.phone.focus();return}
  go.disabled=true;go.textContent='שולחים…';
  var mk=root.querySelector('[data-mkt]');
  fetch(API+'?a=pay-proof',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:v('name'),phone:v('phone'),amount:v('amount'),orderId:v('order'),note:v('note'),img:img,website:v('website'),mkt:!!(mk&&mk.checked)})})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||'השליחה נכשלה. נסו שוב');return j})})
  .then(function(j){root.innerHTML='<div class="pok" role="status"><b>✓ קיבלנו את אישור התשלום</b><span>'+(j.linked?'הוא צורף להזמנה שלכם. ':'')+'נבדוק ונאשר בהקדם. אם יש שאלה נחזור אליכם לטלפון שכתבתם.</span></div>'})
  .catch(function(x){er.textContent=x.message;go.disabled=false;go.textContent='שליחת אישור התשלום'})});
}
/* מקטינים את התמונה בדפדפן כדי שתעלה מהר (עד 1600 פיקסלים, JPEG) */
function shrink(fl){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=rej;fr.onload=function(){var im=new Image();im.onerror=rej;im.onload=function(){
 var mx=1600,w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,mx/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
 var c=d.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
 var q=.85,u=c.toDataURL('image/jpeg',q);while(u.length>900000&&q>.35){q-=.12;u=c.toDataURL('image/jpeg',q)}
 if(u.length>900000){c.width=Math.round(w*.6);c.height=Math.round(h*.6);x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);u=c.toDataURL('image/jpeg',.7)}
 res(u)};im.src=fr.result};fr.readAsDataURL(fl)})}
function scan(){[].forEach.call(d.querySelectorAll('[data-payproof]:not([data-pp-done])'),build)}
window.LironPayProof={scan:scan};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',scan);else scan();
if(window.MutationObserver)new MutationObserver(function(){if(d.querySelector('[data-payproof]:not([data-pp-done])'))scan()}).observe(d.documentElement,{childList:true,subtree:true});
})();
