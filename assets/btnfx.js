/* מוסיף מטוס נייר לכפתורי הפעולה הראשיים (אם אין להם כבר חץ או אייקון) */
(function(){
var SEL='.btn.primary,.fx-b1,.bz-cta,.btn.pri,.ct-go,main .go:not(.ord-opt),#ldGo,.bk-go:not(.ghost),.lq-btn.gold,.vbtn.g';
var SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 2.4 2.8 10.1c-.8.3-.7 1.4.1 1.6l7 1.9 1.9 7c.2.8 1.3.9 1.6.1L21.6 2.4z" fill="currentColor" opacity=".95"/><path d="M21.6 2.4 9.9 13.6" stroke="rgba(0,0,0,.28)" stroke-width="1.4" stroke-linecap="round"/></svg>';
function add(root){var els=(root||document).querySelectorAll(SEL);for(var i=0;i<els.length;i++){var b=els[i];if(b.querySelector('.bx-pl,svg,img'))continue;var t=(b.textContent||'').trim();if(!t||/[←→↗↙⬅➜✓✔📞💬📦🔒]/.test(t)||t.length>34)continue;var s=document.createElement('span');s.className='bx-pl';s.innerHTML=SVG;b.appendChild(s)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){add()});else add();
setTimeout(add,1500);
})();
