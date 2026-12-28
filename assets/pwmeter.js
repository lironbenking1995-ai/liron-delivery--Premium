/* מד חוזק סיסמה: 4 פסים, מצב במילים ורשימת דרישות. שימוש: <input data-pwmeter> */
(function(){
var css='.pwm{margin:10px 0 4px;direction:rtl;text-align:right}.pwm-b{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.pwm-b i{height:5px;border-radius:9px;background:#ffffff1f;transition:background .25s}'+
'.pwm-s{display:block;margin:8px 0 8px;font:600 .86rem Heebo,Arial,sans-serif;color:#a9b7da}.pwm ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}'+
'.pwm li{display:flex;align-items:center;gap:10px;font:500 .86rem Heebo,Arial,sans-serif;color:#a9b7da;transition:color .2s}.pwm li b{flex:0 0 auto;width:18px;height:18px;border-radius:5px;border:1.5px solid #ffffff40;display:grid;place-items:center;transition:background .2s,border-color .2s}'+
'.pwm li b svg{width:12px;height:12px;opacity:0;transform:scale(.4);transition:opacity .2s,transform .2s}.pwm li.on{color:#eaf3ff}.pwm li.on b{background:#34c38f;border-color:#34c38f}.pwm li.on b svg{opacity:1;transform:none}'+
'@media(prefers-reduced-motion:reduce){.pwm *{transition:none!important}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var R=[['12 תווים או יותר',function(v){return v.length>=12}],['אותיות באנגלית: גדולה וקטנה',function(v){return /[a-z]/.test(v)&&/[A-Z]/.test(v)}],['ספרה',function(v){return /\d/.test(v)}],['סימן (כמו ! @ # ?)',function(v){return /[^A-Za-z0-9\s\u0590-\u05FF]/.test(v)}]];
var L=['ריקה','חלשה','בינונית','טובה','חזקה'],C=['#ff6b6b','#ff6b6b','#f6b84a','#5fa8ff','#34c38f'];
var ck='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function attach(inp){if(inp.__pwm)return;inp.__pwm=1;var w=document.createElement('div');w.className='pwm';w.setAttribute('data-keep','');
 w.innerHTML='<div class="pwm-b" aria-hidden="true"><i></i><i></i><i></i><i></i></div><span class="pwm-s" aria-live="polite"></span><ul></ul>';
 var ul=w.querySelector('ul');R.forEach(function(r){var li=document.createElement('li');li.innerHTML='<b aria-hidden="true">'+ck+'</b><span></span>';li.lastChild.textContent=r[0];ul.appendChild(li)});
 var host=inp.closest('label')||inp;host.parentNode.insertBefore(w,host.nextSibling);
 var bars=w.querySelectorAll('.pwm-b i'),lis=ul.children,s=w.querySelector('.pwm-s');
 function upd(){var v=inp.value,n=0;R.forEach(function(r,i){var ok=v&&r[1](v);lis[i].classList.toggle('on',!!ok);if(ok)n++});
  var sc=!v?0:Math.max(1,n);if(v&&v.length<8)sc=1;
  for(var i=0;i<4;i++)bars[i].style.background=i<sc?C[sc]:'';s.textContent='חוזק הסיסמה: '+L[sc];s.style.color=v?C[sc]:''}
 inp.addEventListener('input',upd);upd()}
function scan(){[].forEach.call(document.querySelectorAll('input[data-pwmeter]'),attach)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
window.LironPwMeter={scan:scan};
})();
