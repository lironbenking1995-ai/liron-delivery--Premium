/* ממיר רקעים בהירים וטקסט כהה לגרסה הכהה של האתר (כמו בדף הבית) */
(function(){
function lum(c){var m=c&&c.match(/[\d.]+/g);if(!m||m.length<3)return null;if(/^color\(/.test(c)){m=[m[0]*255,m[1]*255,m[2]*255].concat(m.length>3?[m[3]]:[])}var a=m.length>3?+m[3]:1;return{l:(0.2126*m[0]+0.7152*m[1]+0.0722*m[2])/255,a:a,s:Math.max(m[0],m[1],m[2])-Math.min(m[0],m[1],m[2])}}
var SKIP='svg,img,video,canvas,iframe,.leaflet-container,[data-keep],[data-rbw]';
function bgOf(e){for(var n=e;n&&n.nodeType===1;n=n.parentElement){var cs=getComputedStyle(n),o=lum(cs.backgroundColor);if(o&&o.a>.5)return o;if(cs.backgroundImage&&cs.backgroundImage.indexOf('gradient')>-1){var cols=cs.backgroundImage.match(/rgba?\([^)]*\)/g)||[];if(cols.length){var t=0,k=0;cols.forEach(function(c){var x=lum(c);if(x&&x.a>.3){t+=x.l;k++}});if(k)return{l:t/k,a:1,s:0}}}}return{l:.02,a:1,s:0}}
function fix(e){if(e.closest(SKIP))return;var cs=getComputedStyle(e);
 var bg=lum(cs.backgroundColor);if(bg&&bg.a>.2&&bg.l>.7&&bg.s<75)e.style.setProperty('background-color','rgba(18,27,46,'+Math.min(.92,Math.max(.55,bg.a))+')','important');
 var bi=cs.backgroundImage;if(bi&&bi.indexOf('gradient')>-1&&cs.webkitBackgroundClip!=='text'){var cols=bi.match(/rgba?\([^)]*\)/g)||[],light=0;cols.forEach(function(c){var o=lum(c);if(o&&o.l>.75&&o.a>.3&&o.s<75)light++});if(light&&light>=cols.length/2)e.style.setProperty('background-image','linear-gradient(180deg,rgba(20,30,50,.92),rgba(16,24,41,.94))','important')}
 var bc=lum(cs.borderTopColor);if(cs.borderTopWidth!=='0px'&&bc&&((bc.l<.3&&bc.a<.35)||(bc.l>.8&&bc.s<40)))e.style.setProperty('border-color','rgba(148,163,184,0.125)','important');
 var c=lum(cs.color);if(c&&c.l<.5){var b=bgOf(e);if(b.l<.5)e.style.setProperty('color',c.s>60?'#f2c14e':(c.l<.28?'#eef2f7':'#b4bdcc'),'important')}
 var sh=cs.boxShadow;if(sh&&sh!=='none'&&/rgba?\(0, 0, 0, 0\.[0-2]/.test(sh)&&bg&&bg.l>.7)e.style.setProperty('box-shadow','0 10px 30px -12px rgba(0,0,0,.6),0 0 0 1px rgba(148,163,184,0.09)','important')}
function run(root){var all=(root||document.body).querySelectorAll('*');for(var i=0;i<all.length;i++)fix(all[i])}
var q=null,pend=[];function later(n){pend.push(n);if(q)return;q=setTimeout(function(){var p=pend;pend=[];q=null;p.forEach(function(x){if(x.nodeType===1&&document.contains(x)){fix(x);run(x)}})},120)}
function start(){run();setTimeout(run,1500);if('MutationObserver' in window)new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(later)})}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
