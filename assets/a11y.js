/* תפריט נגישות – לירון מהיר לי והפצה. קובץ משותף לכל הדפים. */
(function(){
if(window.__lironA11y)return;window.__lironA11y=1;
var d=document,R=d.documentElement,K='lironA11y',S={};
try{S=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){S={}}
/* מעבר מהגרסה הקודמת של התפריט */
if(S.z!=null||S.contrast||S.invert||S.space){if(S.z)S.fs=Math.min(4,S.z);if(S.contrast)S.ct=2;if(S.invert)S.ct=3;if(S.space){S.lh=2;S.ls=1}delete S.z;delete S.contrast;delete S.invert;delete S.space}

var ICON={
hand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.6" r="1.9" fill="currentColor" stroke="none"/><path d="M5 8.6c2.3.7 4.6 1 7 1s4.7-.3 7-1"/><path d="M12 9.6v4.6M12 14.2l-3 6M12 14.2l3 6"/></svg>',
fs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6V4.5h11V6M8.5 4.5V20M6.5 20h4"/><path d="M14 12v-1h7v1M17.5 11v9M16 20h3"/></svg>',
lh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 3h14M5 21h14"/><path d="M7 7c3 2 7 2 10 0M7 17c3-2 7-2 10 0"/><path d="M6 12h12"/></svg>',
ls:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15l3.5-9 3.5 9M5.3 12h4.4M14 6v9M14 6h3a2.2 2.2 0 0 1 0 4.5h-3h3.5a2.3 2.3 0 0 1 0 4.5H14"/><path d="M3 19.5h18M3 19.5l2-1.5M3 19.5l2 1.5M21 19.5l-2-1.5M21 19.5l-2 1.5"/></svg>',
al:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h11M4 18h14"/></svg>',
font:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19L8 5l5 14M4.8 14.5h6.4"/><path d="M20.5 11v8M20.5 13.3a3 3 0 1 0 0 3.4"/></svg>',
heads:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 4v16M15 4v16M5 12h10"/><path d="M19 9l2-1v12"/></svg>',
ct:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
gray:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c3.6 4.6 6.5 8.4 6.5 12a6.5 6.5 0 0 1-13 0c0-3.6 2.9-7.4 6.5-12z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6v15a6.5 6.5 0 0 1-6.5-6.5C5.5 11.6 8 8.6 12 6z"/></svg>',
sat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="9" r="5.5"/><circle cx="15" cy="9" r="5.5"/><circle cx="12" cy="15" r="5.5"/></svg>',
noimg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.4"/><path d="M2 2l20 20"/></svg>',
still:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/><path d="M2 2l20 20"/></svg>',
cursor:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3l14 9.5-6.3 1.4L9.5 20z"/></svg>',
links:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
struct:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="4.5" rx="1.5"/><rect x="13.5" y="11" width="7" height="9.5" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
guide:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 5h18M3 19h18"/><rect x="2" y="10" width="20" height="4" rx="2" fill="currentColor" stroke="none"/></svg>',
mask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="3" width="19" height="18" rx="3"/><path d="M2.5 9.5h19M2.5 14.5h19"/><path d="M2.5 3h19v6.5h-19zM2.5 14.5h19V21h-19z" fill="currentColor" opacity=".35" stroke="none"/></svg>',
focus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="3"/></svg>',
tts:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
mega:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9.5h4l9-5v15l-9-5H3z"/><path d="M7.5 14.5l1.8 5.5h2.6l-1.6-5"/><rect x="18" y="9.5" width="3" height="5" rx="1.2"/></svg>',
sync:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.3L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.3l1.7-1.8"/><path d="M20 20v-4.5h-4.5"/></svg>',
menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h9M3 12h7M3 18h9"/><path d="M15 10h2.5l3-2.5v9l-3-2.5H15z"/></svg>',
tabT:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7V5h16v2M12 5v14M9 19h6"/></svg>',
tabV:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
tabN:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.5l7.5 18-7.5-4-7.5 4z"/></svg>',
x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
reset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>',
hide:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>',
back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
};
/* [מפתח, שם, אייקון, מספר רמות (0 = מתג), שמות הרמות] */
var GROUPS=[
['טקסט',[['fs','טקסט גדול יותר','fs',4,['110%','125%','140%','160%']],['lh','גובה שורה','lh',3,['1.6','1.9','2.2']],['ls','ריווח אותיות','ls',3,['קל','בינוני','רחב']],['al','יישור טקסט','al',3,['לימין','למרכז','לשמאל']],['font','גופן קריא','font',0],['heads','הדגשת כותרות','heads',0]]],
['תצוגה',[['ct','ניגודיות','ct',3,['כהה','בהירה','הפוכה']],['sat','רוויה','sat',2,['נמוכה','גבוהה']],['gray','גווני אפור','gray',0],['noimg','הסתר תמונות','noimg',0],['still','השהה אנימציות','still',0],['cursor','סמן גדול','cursor',0]]],
['ניווט',[['links','הדגש קישורים','links',0],['struct','מבנה עמוד','struct',-1],['focus','הדגשת מיקוד','focus',0],['guide','מדריך קריאה','guide',0],['mask','מסכת קריאה','mask',0]]],
['קול',[['rd','הקראת תפריטים','menu',0],['tts','הקראת טקסט','tts',0]]]
];
var LV={},ALL=[];GROUPS.forEach(function(g){g[1].forEach(function(r){LV[r[0]]=r;if(r[3]>=0)ALL.push(r[0])})});
if(!('speechSynthesis' in window))GROUPS[3][1]=[];

var NP=':not(#a11yPanel):not(#a11yPanel *):not(#a11yBtn):not(#a11yBtn *):not(#a11yMask *)';
var css=''+
'.a11y-skip{position:fixed;top:-80px;right:12px;z-index:100000;padding:12px 18px;border-radius:12px;background:#ffd12c;color:#000;font:800 16px Heebo,Arial,sans-serif;text-decoration:none;transition:top .15s}.a11y-skip:focus{top:12px;outline:3px solid #fff;outline-offset:2px}'+
'#a11yBtn{position:fixed;right:10px;left:auto;top:44%;z-index:2147483600;width:54px;height:54px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:linear-gradient(145deg,#4a5cf0,#2335c4);color:#fff;cursor:pointer;box-shadow:0 8px 24px #1a2bb066,0 0 0 3px #ffffffd9;transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s;-webkit-tap-highlight-color:transparent}'+
'#a11yBtn .a1ic{width:34px;height:34px;border-radius:50%;background:#fff;color:#2a3ccc;display:grid;place-items:center}#a11yBtn .a1ic svg{width:24px;height:24px}'+
'#a11yBtn:hover{transform:scale(1.07);box-shadow:0 10px 30px #1a2bb088,0 0 0 3px #fff}#a11yBtn:focus-visible{outline:3px solid #ffb300;outline-offset:3px}#a11yBtn.a1hid{display:none}'+
'#a11yBtn .a1on{position:absolute;top:-2px;left:-2px;width:16px;height:16px;border-radius:50%;background:#22c55e;border:2.5px solid #fff;display:none}#a11yBtn.a1act .a1on{display:block}'+
'#a11yScrim{position:fixed;inset:0;z-index:2147483601;background:#0a0f2a59;opacity:0;transition:opacity .25s;pointer-events:none}#a11yScrim.a1show{opacity:1;pointer-events:auto}'+
'#a11yPanel{position:fixed;left:14px;bottom:14px;z-index:2147483602;width:min(410px,calc(100vw - 28px));max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;background:#eef0fb;color:#1c1f2e;border-radius:28px;overflow:hidden;box-shadow:0 30px 80px #0b124a66,0 0 0 1px #ffffff80;font:16px/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Heebo,Arial,sans-serif;direction:rtl;text-align:right;transform:translateY(16px) scale(.98);opacity:0;transition:transform .32s cubic-bezier(.2,.8,.2,1),opacity .2s;letter-spacing:normal;word-spacing:normal}'+
'#a11yPanel.a1open{transform:none;opacity:1}#a11yPanel[hidden]{display:none}#a11yPanel *{box-sizing:border-box;line-height:1.35;letter-spacing:normal;word-spacing:normal;text-align:inherit}'+
'#a11yPanel .a1hd{position:relative;flex:none;display:flex;align-items:center;gap:12px;padding:18px 20px 30px;background:linear-gradient(100deg,#2234c0 0%,#3247e0 55%,#3a52ef 100%);color:#fff;border-radius:28px 28px 34px 34px}'+
'#a11yPanel .a1hd::after{content:"";position:absolute;left:50%;bottom:-1px;width:190px;height:16px;transform:translateX(-50%);background:#eef0fb;border-radius:16px 16px 0 0}'+
'#a11yPanel .a1hd .a1ic{width:44px;height:44px;flex:none;border-radius:50%;background:#fff;color:#2a3ccc;display:grid;place-items:center}#a11yPanel .a1hd .a1ic svg{width:28px;height:28px}'+
'#a11yPanel .a1hd h2{flex:1;margin:0;font-size:22px;font-weight:700;color:#fff;-webkit-text-fill-color:#fff}'+
'#a11yPanel .a1hx{width:44px;height:44px;flex:none;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;color:#fff;cursor:pointer}#a11yPanel .a1hx svg{width:28px;height:28px}#a11yPanel .a1hx:hover{background:#ffffff26}'+
'#a11yPanel .a1bd{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:6px 14px 14px;-webkit-overflow-scrolling:touch}'+
'#a11yPanel .a1gp{background:#fff;border-radius:26px;padding:16px 14px 14px;margin-bottom:14px;box-shadow:0 2px 10px #2a3ccc0f}'+
'#a11yPanel .a1gp h3{margin:0 6px 12px;font-size:17px;font-weight:600;color:#1c1f2e;-webkit-text-fill-color:#1c1f2e}'+
'#a11yPanel .a1rw{width:100%;display:flex;align-items:center;gap:14px;min-height:74px;margin:0 0 10px;padding:10px 12px;border:2px solid transparent;border-radius:22px;background:#f1f2f6;color:#1c1f2e;font:inherit;cursor:pointer;transition:background .18s,border-color .18s,transform .12s;-webkit-tap-highlight-color:transparent}'+
'#a11yPanel .a1rw:last-child{margin-bottom:0}#a11yPanel .a1rw:active{transform:scale(.985)}#a11yPanel .a1rw:hover{background:#e8eaf3}'+
'#a11yPanel .a1rw .a1ri{width:54px;height:54px;flex:none;border-radius:50%;background:#fff;color:#14161f;display:grid;place-items:center;box-shadow:0 1px 3px #0000000f;transition:background .18s,color .18s}#a11yPanel .a1rw .a1ri svg{width:28px;height:28px}'+
'#a11yPanel .a1rw .a1rt{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}#a11yPanel .a1rw .a1rn{font-size:17px;font-weight:500;color:#1c1f2e;-webkit-text-fill-color:#1c1f2e}#a11yPanel .a1rw .a1rs{font-size:13px;font-weight:600;color:#3145dd;-webkit-text-fill-color:#3145dd;min-height:0}#a11yPanel .a1rw .a1rs:empty{display:none}'+
'#a11yPanel .a1rw .a1lv{flex:none;display:flex;gap:3px;direction:ltr}#a11yPanel .a1rw .a1lv i{display:block;width:30px;height:20px;background:#c9cad1;transition:background .18s}#a11yPanel .a1rw .a1lv i:first-child{border-radius:10px 3px 3px 10px}#a11yPanel .a1rw .a1lv i:last-child{border-radius:3px 10px 10px 3px}'+
'#a11yPanel .a1rw .a1lv[data-n="2"] i{width:46px}#a11yPanel .a1rw .a1lv i.a1f{background:#3145dd}'+
'#a11yPanel .a1rw .a1tg{flex:none;width:50px;height:30px;border-radius:15px;background:#c9cad1;position:relative;transition:background .2s}#a11yPanel .a1rw .a1tg::after{content:"";position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #0003;transition:right .2s cubic-bezier(.2,.8,.2,1)}'+
'#a11yPanel .a1rw .a1go{flex:none;width:24px;height:24px;color:#8a8da0;transform:scaleX(-1)}'+
'#a11yPanel .a1rw.a1on{background:#e6e9ff;border-color:#3145dd}#a11yPanel .a1rw.a1on .a1ri{background:#3145dd;color:#fff}#a11yPanel .a1rw.a1on .a1tg{background:#3145dd}#a11yPanel .a1rw.a1on .a1tg::after{right:23px}'+
'#a11yPanel button:focus-visible,#a11yPanel a:focus-visible{outline:3px solid #ff9800;outline-offset:2px}'+
'#a11yPanel .a1ft{flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:16px 18px 10px;background:#05060c;color:#fff}'+
'#a11yPanel .a1fa{display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;padding:6px;border:0;border-radius:16px;background:transparent;color:#fff;-webkit-text-fill-color:#fff;font:800 17px/1.15 inherit;font-family:inherit;text-decoration:none;cursor:pointer}#a11yPanel .a1fa span{line-height:1.15;text-align:center}#a11yPanel .a1fa svg{width:28px;height:28px;flex:none}#a11yPanel .a1fa:hover{background:#ffffff14}'+
'#a11yPanel .a1mic{position:relative;width:76px;height:76px;border:0;border-radius:50%;background:#fff;color:#1e1f24;display:grid;place-items:center;cursor:pointer;box-shadow:0 0 0 4px #ffffff22;transition:transform .15s,box-shadow .2s}#a11yPanel .a1mic svg{width:40px;height:40px}#a11yPanel .a1mic:active{transform:scale(.95)}'+
'#a11yPanel .a1mic[aria-pressed="true"]{background:#ff3b5c;color:#fff;animation:a1pulse 1.4s ease-out infinite}@keyframes a1pulse{0%{box-shadow:0 0 0 0 #ff3b5c99}100%{box-shadow:0 0 0 22px #ff3b5c00}}'+
'#a11yPanel .a1mic[disabled]{opacity:.45;cursor:not-allowed}'+
'#a11yPanel .a1bt{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:6px 16px calc(14px + env(safe-area-inset-bottom));background:#05060c;color:#fff;font-size:14.5px;font-weight:600;text-align:center}'+
'#a11yPanel .a1bt b{color:#fff;-webkit-text-fill-color:#fff;border-bottom:2px dashed #fff}#a11yPanel .a1bt kbd{font:700 12px inherit;font-family:inherit;padding:1px 6px;border-radius:6px;background:#ffffff26;color:#fff}'+
'#a11yPanel .a1hh{width:40px;height:40px}#a11yPanel .a1hh svg{width:24px;height:24px}'+
'#a11yPanel .a1tabs{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:0 0 12px;padding:5px;background:#dde1f4;border-radius:18px;box-shadow:0 6px 12px -6px #eef0fb}'+
'#a11yPanel .a1tab{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px 7px;border:0;border-radius:14px;background:transparent;color:#4a4e63;-webkit-text-fill-color:#4a4e63;font:700 13.5px inherit;font-family:inherit;cursor:pointer;transition:background .18s,color .18s}#a11yPanel .a1tab svg{width:22px;height:22px}'+
'#a11yPanel .a1tab[aria-selected="true"]{background:#fff;color:#3145dd;-webkit-text-fill-color:#3145dd;box-shadow:0 2px 8px #2a3ccc26}'+
'#a11yPanel .a1tab .a1dot{display:none}#a11yPanel .a1tab{position:relative}#a11yPanel .a1tab.a1has::after{content:"";position:absolute;top:6px;left:calc(50% - 18px);width:8px;height:8px;border-radius:50%;background:#22c55e}'+
'#a11yPanel .a1gps .a1gp{display:none}#a11yPanel .a1gps .a1gp.a1cur{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px}#a11yPanel .a1gps .a1gp h3{display:none}'+
'#a11yPanel .a1gps .a1rw{position:relative;flex-direction:column;justify-content:center;gap:8px;min-height:118px;margin:0;padding:14px 8px 12px;text-align:center}'+
'#a11yPanel .a1gps .a1rw .a1ri{width:48px;height:48px}#a11yPanel .a1gps .a1rw .a1ri svg{width:25px;height:25px}'+
'#a11yPanel .a1gps .a1rw .a1rt{flex:none;align-items:center;text-align:center}#a11yPanel .a1gps .a1rw .a1rn{font-size:15px;font-weight:600;text-align:center}#a11yPanel .a1gps .a1rw .a1rs{font-size:12.5px}'+
'#a11yPanel .a1gps .a1rw .a1lv i{width:20px;height:6px}#a11yPanel .a1gps .a1rw .a1lv[data-n="2"] i{width:30px}'+
'#a11yPanel .a1gps .a1rw .a1tg{position:absolute;top:10px;left:10px;width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid #c3c5d0}'+
'#a11yPanel .a1gps .a1rw .a1tg::after{top:3px;right:6px;width:5px;height:10px;border-radius:0;background:transparent;box-shadow:none;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg);transition:none}'+
'#a11yPanel .a1gps .a1rw.a1on .a1tg{background:#3145dd;border-color:#3145dd}#a11yPanel .a1gps .a1rw.a1on .a1tg::after{right:6px}'+
'#a11yPanel .a1gps .a1rw .a1go{position:absolute;top:10px;left:10px;width:20px;height:20px}'+
'#a11yPanel .a1note{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin:2px 0 0;padding:12px 14px;border-radius:16px;background:#eef0fb;color:#3a3e52;-webkit-text-fill-color:#3a3e52;font-size:14px;line-height:1.4}#a11yPanel .a1note svg{width:22px;height:22px;flex:none;color:#3145dd}#a11yPanel .a1note b{color:#3145dd;-webkit-text-fill-color:#3145dd}'+

'#a11yPanel .a1sv{display:none}#a11yPanel.a1st .a1gps{display:none}#a11yPanel.a1st .a1sv{display:block}'+
'#a11yPanel .a1sv .a1bk{display:inline-flex;align-items:center;gap:6px;margin:4px 4px 12px;padding:8px 14px;border:0;border-radius:18px;background:#fff;color:#3145dd;-webkit-text-fill-color:#3145dd;font:700 15px inherit;font-family:inherit;cursor:pointer}#a11yPanel .a1sv .a1bk svg{width:20px;height:20px}'+
'#a11yPanel .a1sv ul{list-style:none;margin:0;padding:0}#a11yPanel .a1sv li button{width:100%;display:flex;align-items:center;gap:10px;margin:0 0 6px;padding:12px 14px;border:0;border-radius:16px;background:#f1f2f6;color:#1c1f2e;-webkit-text-fill-color:#1c1f2e;font:500 15.5px inherit;font-family:inherit;cursor:pointer;text-align:right}#a11yPanel .a1sv li button:hover{background:#e6e9ff}'+
'#a11yPanel .a1sv li b{flex:none;min-width:34px;padding:2px 6px;border-radius:8px;background:#3145dd;color:#fff;-webkit-text-fill-color:#fff;font-size:12px;text-align:center}#a11yPanel .a1sv li.l2 button{padding-right:26px}#a11yPanel .a1sv li.l3 button{padding-right:40px;font-size:14.5px}'+
'#a11yPanel .a1sv .a1em{padding:16px;color:#5b5f73;text-align:center}'+
'@media (max-width:600px){#a11yBtn{width:50px;height:50px;right:8px;left:auto;top:40%}#a11yBtn .a1ic{width:32px;height:32px}'+
'#a11yPanel{left:0;right:0;bottom:0;width:100%;max-height:90vh;max-height:90dvh;border-radius:30px 30px 0 0;transform:translateY(100%);opacity:1}#a11yPanel.a1open{transform:none}#a11yPanel .a1hd{border-radius:30px 30px 34px 34px}}'+
'@media (prefers-reduced-motion:reduce){#a11yPanel,#a11yBtn,#a11yScrim{transition:none}}'+
/* ---- ערכת צבעים: שחור עם כתב לבן ---- */
'#a11yBtn{background:#000!important;color:#fff!important;box-shadow:0 8px 24px #0009,0 0 0 3px #fff!important}#a11yBtn .a1ic{background:#fff!important;color:#000!important}'+
'#a11yPanel{background:#000!important;color:#fff!important;box-shadow:0 30px 80px #000c,0 0 0 1px #ffffff33!important}'+
'#a11yPanel,#a11yPanel *{-webkit-text-fill-color:currentColor!important}'+
'#a11yPanel .a1hd{background:#000!important;color:#fff!important;border-bottom:1px solid #ffffff26;border-radius:28px 28px 0 0!important;padding-bottom:18px!important}#a11yPanel .a1hd::after{display:none!important}'+
'#a11yPanel .a1hd .a1ic{background:#fff!important;color:#000!important}#a11yPanel .a1hd h2{color:#fff!important}#a11yPanel .a1hx{color:#fff!important;background:transparent!important}#a11yPanel .a1hx:hover{background:#ffffff1f!important}'+
'#a11yPanel .a1bd{background:#000!important;padding-top:14px!important}'+
'#a11yPanel .a1tabs{background:#141414!important;box-shadow:none!important;border:1px solid #ffffff1f}'+
'#a11yPanel .a1tab{background:transparent!important;color:#bdbdbd!important}#a11yPanel .a1tab[aria-selected="true"]{background:#fff!important;color:#000!important;box-shadow:none!important}'+
'#a11yPanel .a1gp{background:#000!important;box-shadow:none!important}#a11yPanel .a1gp h3{color:#fff!important}'+
'#a11yPanel .a1rw{background:#121212!important;color:#fff!important;border:2px solid #ffffff2e!important}#a11yPanel .a1rw:hover{background:#1c1c1c!important}'+
'#a11yPanel .a1rw .a1ri{background:#fff!important;color:#000!important;box-shadow:none!important}#a11yPanel .a1rw .a1rn{color:#fff!important}#a11yPanel .a1rw .a1rs{color:#fff!important;opacity:.85}'+
'#a11yPanel .a1rw .a1lv i{background:#4a4a4a!important}#a11yPanel .a1rw .a1lv i.a1f{background:#fff!important}'+
'#a11yPanel .a1gps .a1rw .a1tg{background:#000!important;border-color:#8a8a8a!important}#a11yPanel .a1gps .a1rw .a1tg::after{border-color:#000!important}'+
'#a11yPanel .a1rw.a1on{background:#fff!important;color:#000!important;border-color:#fff!important}#a11yPanel .a1rw.a1on .a1rn,#a11yPanel .a1rw.a1on .a1rs{color:#000!important}#a11yPanel .a1rw.a1on .a1ri{background:#000!important;color:#fff!important}'+
'#a11yPanel .a1rw.a1on .a1lv i{background:#c4c4c4!important}#a11yPanel .a1rw.a1on .a1lv i.a1f{background:#000!important}#a11yPanel .a1gps .a1rw.a1on .a1tg{background:#000!important;border-color:#000!important}#a11yPanel .a1gps .a1rw.a1on .a1tg::after{border-color:#fff!important}'+
'#a11yPanel .a1rw .a1go{color:#bdbdbd!important}#a11yPanel .a1note{background:#121212!important;color:#fff!important;border:1px solid #ffffff2e}#a11yPanel .a1note svg,#a11yPanel .a1note b{color:#fff!important}'+
'#a11yPanel .a1sv .a1bk{background:#fff!important;color:#000!important}#a11yPanel .a1sv li button{background:#121212!important;color:#fff!important;border:1px solid #ffffff2e}#a11yPanel .a1sv li button:hover{background:#1c1c1c!important}#a11yPanel .a1sv li b{background:#fff!important;color:#000!important}#a11yPanel .a1sv h3{color:#bdbdbd!important}#a11yPanel .a1sv .a1em{color:#bdbdbd!important}'+
'#a11yPanel .a1ft,#a11yPanel .a1bt{background:#000!important;color:#fff!important}#a11yPanel .a1ft{border-top:1px solid #ffffff26}#a11yPanel .a1fa{color:#fff!important;background:transparent!important}'+
'#a11yPanel .a1mic{background:#fff!important;color:#000!important}#a11yPanel .a1mic[aria-pressed="true"]{background:#ff3b5c!important;color:#fff!important}'+
'#a11yPanel button:focus-visible,#a11yPanel a:focus-visible{outline:3px solid #fff!important;outline-offset:2px}'+
'#a11ySay{background:#000!important;color:#fff!important;border:1px solid #ffffff40}'+
'#a11yGuide{position:fixed;left:0;right:0;height:14px;z-index:99980;pointer-events:none;background:#ffd12c66;border-top:3px solid #222;border-bottom:3px solid #222;display:none;top:40%}'+
'#a11yMask{position:fixed;inset:0;z-index:99979;pointer-events:none;display:none}#a11yMask i{position:absolute;left:0;right:0;background:#000000b3}#a11yMask .t{top:0}#a11yMask .b{bottom:0}'+
'#a11ySay{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));z-index:2147483603;transform:translateX(-50%);max-width:min(560px,calc(100vw - 24px));padding:10px 16px;border-radius:16px;background:#1c2a9c;color:#fff;font:600 14px Heebo,Arial,sans-serif;box-shadow:0 10px 30px #0006;display:none}'+
/* ---- התאמות ---- */
'html.a11y-lh1 body *'+NP+'{line-height:1.6!important}html.a11y-lh2 body *'+NP+'{line-height:1.9!important}html.a11y-lh3 body *'+NP+'{line-height:2.2!important}'+
'html.a11y-ls1 body *'+NP+'{letter-spacing:.05em!important;word-spacing:.1em!important}html.a11y-ls2 body *'+NP+'{letter-spacing:.1em!important;word-spacing:.16em!important}html.a11y-ls3 body *'+NP+'{letter-spacing:.16em!important;word-spacing:.24em!important}'+
'html.a11y-al1 body *'+NP+'{text-align:right!important}html.a11y-al2 body *'+NP+'{text-align:center!important}html.a11y-al3 body *'+NP+'{text-align:left!important}'+
'html.a11y-font body *'+NP+':not(svg):not(svg *){font-family:Arial,"Helvetica Neue",Helvetica,sans-serif!important;font-style:normal!important}'+
'html.a11y-heads body :is(h1,h2,h3,h4)'+NP+'{outline:3px solid #2f6bff!important;outline-offset:4px;background-color:#2f6bff1f!important}'+
'html.a11y-ct1 body,html.a11y-ct1 body *'+NP+'{background-color:#000!important;background-image:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#fff!important;text-shadow:none!important;box-shadow:none!important}'+
'html.a11y-ct1 body a'+NP+',html.a11y-ct1 body a'+NP+' *{color:#ffeb3b!important;-webkit-text-fill-color:#ffeb3b!important}html.a11y-ct1 body button'+NP+'{border:2px solid #ffeb3b!important}'+
'html.a11y-ct2 body,html.a11y-ct2 body *'+NP+'{background-color:#fff!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important;border-color:#333!important;text-shadow:none!important;box-shadow:none!important}'+
'html.a11y-ct2 body a'+NP+',html.a11y-ct2 body a'+NP+' *{color:#0000c8!important;-webkit-text-fill-color:#0000c8!important}html.a11y-ct2 body button'+NP+'{border:2px solid #000!important}'+
'html.a11y-ct1 #a11yGuide,html.a11y-ct2 #a11yGuide{background:#ffd12c66!important}'+
'html.a11y-ct3{filter:invert(1) hue-rotate(180deg)}html.a11y-ct3 :is(img,video,picture,#a11yPanel,#a11yBtn){filter:invert(1) hue-rotate(180deg)}'+
'html.a11y-sat1{filter:saturate(.45)}html.a11y-sat2{filter:saturate(1.9)}html.a11y-gray{filter:grayscale(1)}'+
'html.a11y-ct3.a11y-gray{filter:invert(1) hue-rotate(180deg) grayscale(1)}html.a11y-ct3.a11y-sat1{filter:invert(1) hue-rotate(180deg) saturate(.45)}html.a11y-ct3.a11y-sat2{filter:invert(1) hue-rotate(180deg) saturate(1.9)}'+
'html.a11y-noimg body :is(img,picture,video,canvas,svg image)'+NP+'{visibility:hidden!important}html.a11y-noimg body [style*="url("]'+NP+'{background-image:none!important}'+
'html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation-play-state:paused!important;animation:none!important;transition:none!important;scroll-behavior:auto!important}'+
'html.a11y-cursor,html.a11y-cursor *{cursor:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'48\' height=\'48\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M4 2l15 10-7 1.5L8.5 21z\' fill=\'%23000\' stroke=\'%23fff\' stroke-width=\'1.4\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") 4 2,auto!important}'+
'html.a11y-links body a'+NP+'{text-decoration:underline!important;text-underline-offset:3px;outline:2px dashed #ff9800!important;outline-offset:2px;background-color:#ffeb3b33!important}'+
'html.a11y-focus body *:focus'+NP+',html.a11y-focus body *:focus-visible{outline:4px solid #ff9800!important;outline-offset:3px!important;box-shadow:0 0 0 8px #ff980040!important}'+
'html.a11y-tts body :is(p,h1,h2,h3,h4,li,a,button,label,td,th):hover'+NP+'{outline:2px dotted #3145dd!important;outline-offset:2px;cursor:help}'+
'@media print{#a11yBtn,#a11yPanel,#a11yGuide,#a11yMask,#a11yScrim,#a11ySay,.a11y-skip{display:none!important}}';

function el(t,a,h){var e=d.createElement(t);for(var k in a)e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;return e}
function build(){
/* הסרת שאריות של התפריט הישן, אם קיימות */
['a11yBtn','a11yPanel','a11yGuide','a11yCss','a11ySkip'].forEach(function(i){var o=d.getElementById(i);if(o)o.remove()});
var st=el('style',{id:'a11yCss2'});st.textContent=css;d.head.appendChild(st);
var skip=el('a',{href:'#main',class:'a11y-skip',id:'a11ySkip'},'דילוג לתוכן הראשי');
var btn=el('button',{type:'button',id:'a11yBtn','data-keep':'','data-rbw':'','aria-label':'תפריט נגישות','aria-haspopup':'dialog','aria-expanded':'false','aria-controls':'a11yPanel',title:'נגישות (Alt+A)'},'<span class="a1ic">'+ICON.hand+'</span><span class="a1on"></span>');
var scrim=el('div',{id:'a11yScrim','aria-hidden':'true'});
var h='<div class="a1hd"><span class="a1ic" aria-hidden="true">'+ICON.hand+'</span><h2 id="a11yTitle">נגישות</h2><button type="button" class="a1hx a1hh" id="a11yHide" aria-label="הסתרת כפתור הנגישות" title="הסתר את כפתור הנגישות">'+ICON.hide+'</button><button type="button" class="a1hx" id="a11yClose" aria-label="סגירת תפריט הנגישות">'+ICON.x+'</button></div><div class="a1bd"><div class="a1gps">';
var TI=['tabT','tabV','tabN','tts'];h+='<div class="a1tabs" role="tablist" aria-label="קטגוריות נגישות">';GROUPS.forEach(function(g,gi){h+='<button type="button" class="a1tab" role="tab" id="a11yT'+gi+'" aria-controls="a11yG'+gi+'" aria-selected="false" tabindex="-1" data-g="'+gi+'">'+ICON[TI[gi]]+'<span>'+g[0]+'</span></button>'});h+='</div>';
GROUPS.forEach(function(g,gi){h+='<section class="a1gp" role="tabpanel" id="a11yG'+gi+'" aria-labelledby="a11yT'+gi+'"><h3>'+g[0]+'</h3>';if(gi===3)h+=(g[1].length?'':'<p class="a1note">הדפדפן הזה לא תומך בהקראה.</p>')+'<p class="a1note">'+ICON.mic+'<span>לפקודות קוליות לחצו על המיקרופון למטה ואמרו <b>"עזרה"</b></span></p>';g[1].forEach(function(r){var n=r[3];
 h+='<button type="button" class="a1rw" data-k="'+r[0]+'"'+(n===0?' role="switch" aria-checked="false"':'')+'><span class="a1ri" aria-hidden="true">'+ICON[r[2]]+'</span><span class="a1rt"><span class="a1rn">'+r[1]+'</span><span class="a1rs"></span></span>';
 if(n>0){h+='<span class="a1lv" data-n="'+n+'" aria-hidden="true">';for(var i=0;i<n;i++)h+='<i></i>';h+='</span>'}else if(n===0)h+='<span class="a1tg" aria-hidden="true"></span>';else h+='<span class="a1go" aria-hidden="true">'+ICON.back+'</span>';
 h+='</button>'});h+='</section>'});
h+='</div><div class="a1sv"><button type="button" class="a1bk" id="a11yBack">'+ICON.back+'חזרה להגדרות</button><section class="a1gp a1cur"><h3>מבנה העמוד</h3><div id="a11yStruct"></div></section></div></div>';
h+='<div class="a1ft"><button type="button" class="a1fa" id="a11yReset">'+ICON.sync+'<span>איפוס<br>הגדרות</span></button><button type="button" class="a1mic" id="a11yMic" aria-pressed="false" aria-label="פקודות קוליות: לחצו ואמרו פקודה, למשל הגדל טקסט או הקרא תפריט">'+ICON.mic+'</button><a class="a1fa" href="/accessibility.html">'+ICON.mega+'<span>הצהרת<br>נגישות</span></a></div>';
h+='<div class="a1bt"><span id="a11yHint">לחצו על המיקרופון ואמרו <b>"עזרה"</b></span><span aria-hidden="true">·</span><span><kbd dir="ltr">Alt+A</kbd></span></div>';
var pan=el('div',{id:'a11yPanel','data-keep':'','data-rbw':'',role:'dialog','aria-modal':'true','aria-labelledby':'a11yTitle',hidden:''},h);
var guide=el('div',{id:'a11yGuide','aria-hidden':'true'}),mask=el('div',{id:'a11yMask','aria-hidden':'true'},'<i class="t"></i><i class="b"></i>'),say=el('div',{id:'a11ySay',role:'status','aria-live':'polite'});
d.body.insertBefore(skip,d.body.firstChild);[btn,scrim,pan,guide,mask,say].forEach(function(e){d.body.appendChild(e)});
return {btn:btn,pan:pan,scrim:scrim,guide:guide,mask:mask,say:say}}

function init(){
var U=build(),btn=U.btn,pan=U.pan,scrim=U.scrim,guide=U.guide,mask=U.mask,say=U.say,last=null;
var W={a11yBtn:1,a11yPanel:1,a11yGuide:1,a11ySkip:1,a11yMask:1,a11yScrim:1,a11ySay:1},ZM=[100,110,125,140,160];
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function apply(){var any=false;
 ALL.forEach(function(k){var r=LV[k],v=S[k]|0;if(r[3]>0){for(var i=1;i<=r[3];i++)R.classList.toggle('a11y-'+k+i,v===i)}else R.classList.toggle('a11y-'+k,!!v);if(v)any=true;
  var b=pan.querySelector('[data-k="'+k+'"]');if(!b)return;b.classList.toggle('a1on',!!v);
  if(r[3]>0){[].forEach.call(b.querySelectorAll('.a1lv i'),function(x,i){x.classList.toggle('a1f',i<v)});b.querySelector('.a1rs').textContent=v?r[4][v-1]:'';b.setAttribute('aria-label',r[1]+': '+(v?r[4][v-1]:'כבוי')+'. לחיצה לשינוי רמה')}
  else b.setAttribute('aria-checked',v?'true':'false')});
 btn.classList.toggle('a1act',any);if(typeof marks==='function')marks();
 var z=ZM[S.fs|0]||100;[].forEach.call(d.body.children,function(c){if(W[c.id]||/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(c.tagName))return;c.style.zoom=z===100?'':String(z/100)});
 guide.style.display=S.guide?'block':'none';mask.style.display=S.mask?'block':'none';if(S.mask)setMask(innerHeight*.4);
 if(!S.tts&&window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}}
var tabs=[].slice.call(pan.querySelectorAll('.a1tab')),gps=[].slice.call(pan.querySelectorAll('.a1gps .a1gp')),cur=0;try{cur=+(sessionStorage.getItem('lironA11yTab')||0)||0}catch(e){}
function tab(i,f){cur=i;tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===i?'true':'false');t.tabIndex=j===i?0:-1});gps.forEach(function(g,j){g.classList.toggle('a1cur',j===i)});try{sessionStorage.setItem('lironA11yTab',i)}catch(e){}if(f)tabs[i].focus();if(S.rd&&f!==2){var g=GROUPS[i],t='קטגוריה '+g[0]+': ';g[1].forEach(function(r){t+=r[1]+', '+stateOf(r[0])+'. '});speak(t)}}
pan.querySelector('.a1tabs').addEventListener('click',function(e){var t=e.target.closest('.a1tab');if(t)tab(+t.getAttribute('data-g'))});
pan.querySelector('.a1tabs').addEventListener('keydown',function(e){var k=e.key,n=tabs.length;if(k==='ArrowLeft'){e.preventDefault();tab((cur+1)%n,1)}else if(k==='ArrowRight'){e.preventDefault();tab((cur+n-1)%n,1)}else if(k==='Home'){e.preventDefault();tab(0,1)}else if(k==='End'){e.preventDefault();tab(n-1,1)}});
tab(cur,2);
function marks(){tabs.forEach(function(t,i){t.classList.toggle('a1has',GROUPS[i][1].some(function(r){return r[3]>=0&&(S[r[0]]|0)}))})}
function setMask(y){var h=110;mask.firstChild.style.height=Math.max(0,y-h/2)+'px';mask.lastChild.style.height=Math.max(0,innerHeight-y-h/2)+'px'}
function open(){last=d.activeElement;pan.hidden=false;scrim.classList.add('a1show');btn.setAttribute('aria-expanded','true');requestAnimationFrame(function(){requestAnimationFrame(function(){pan.classList.add('a1open')})});setTimeout(function(){d.getElementById('a11yClose').focus()},60)}
function close(){pan.classList.remove('a1open');pan.classList.remove('a1st');scrim.classList.remove('a1show');btn.setAttribute('aria-expanded','false');setTimeout(function(){if(!pan.classList.contains('a1open'))pan.hidden=true},280);(btn.classList.contains('a1hid')?(last||d.body):btn).focus&&(btn.classList.contains('a1hid')?null:btn.focus())}
function toggle(){pan.hidden||!pan.classList.contains('a1open')?open():close()}
btn.addEventListener('click',toggle);d.getElementById('a11yClose').addEventListener('click',close);scrim.addEventListener('click',close);
pan.addEventListener('click',function(e){var b=e.target.closest('.a1rw');if(!b)return;var k=b.getAttribute('data-k'),r=LV[k];
 if(k==='struct'){showStruct();return}
 var v=S[k]|0;S[k]=r[3]>0?(v>=r[3]?0:v+1):(v?0:1);
 if(k==='gray'&&S.gray)S.sat=0;if(k==='sat'&&S.sat)S.gray=0;
 save();apply();if(k==='rd'&&S.rd){readMenu();return}if(k==='tts'&&S.tts)speak('הקראת טקסט פעילה. לחצו על טקסט כדי לשמוע אותו')});
d.getElementById('a11yReset').addEventListener('click',function(){S={};save();apply();var p=d.getElementById('a11yReset');p.blur();p.focus()});
d.getElementById('a11yHide').addEventListener('click',function(){try{sessionStorage.setItem('lironA11yHide','1')}catch(e){}btn.classList.add('a1hid');close();flash('כפתור הנגישות הוסתר. לפתיחה: Alt+A או הקישור "הצהרת נגישות" בתחתית')});
d.getElementById('a11yBack').addEventListener('click',function(){pan.classList.remove('a1st');var s=pan.querySelector('[data-k="struct"]');if(s)s.focus()});
try{if(sessionStorage.getItem('lironA11yHide'))btn.classList.add('a1hid')}catch(e){}
function vis(e){var r=e.getBoundingClientRect();return (r.width||r.height)&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('#a11yPanel,[hidden],[aria-hidden="true"]')}
function lbl(e){return (e.getAttribute('aria-label')||e.innerText||'').replace(/\s+/g,' ').trim().slice(0,70)}
function showStruct(){var box=d.getElementById('a11yStruct'),hs=[].filter.call(d.querySelectorAll('h1,h2,h3'),vis),lm=[].filter.call(d.querySelectorAll('header,nav,main,footer,[role=navigation],[role=main],[role=contentinfo],form'),vis),out='';
 var LN={HEADER:'כותרת עליונה',NAV:'ניווט',MAIN:'תוכן ראשי',FOOTER:'כותרת תחתונה',FORM:'טופס'};
 if(lm.length){out+='<h3 style="margin:2px 6px 8px;font-size:15px;color:#5b5f73;-webkit-text-fill-color:#5b5f73">אזורים</h3><ul>';lm.forEach(function(e,i){out+='<li><button type="button" data-t="l'+i+'"><b>'+(LN[e.tagName]||'אזור')+'</b>'+(lbl(e).slice(0,40)||'')+'</button></li>'});out+='</ul>'}
 if(hs.length){out+='<h3 style="margin:14px 6px 8px;font-size:15px;color:#5b5f73;-webkit-text-fill-color:#5b5f73">כותרות</h3><ul>';hs.forEach(function(e,i){var n=e.tagName[1];out+='<li class="l'+n+'"><button type="button" data-t="h'+i+'"><b>H'+n+'</b>'+(lbl(e)||'ללא שם')+'</button></li>'});out+='</ul>'}
 box.innerHTML=out||'<div class="a1em">לא נמצאו כותרות בעמוד</div>';
 box.onclick=function(ev){var b=ev.target.closest('button[data-t]');if(!b)return;var t=b.getAttribute('data-t'),e=(t[0]==='h'?hs:lm)[+t.slice(1)];close();setTimeout(function(){if(!e.hasAttribute('tabindex'))e.setAttribute('tabindex','-1');e.scrollIntoView({block:'start',behavior:S.still?'auto':'smooth'});e.focus({preventScroll:true})},300)};
 pan.classList.add('a1st');pan.querySelector('.a1bd').scrollTop=0;d.getElementById('a11yBack').focus()}
var ft;function flash(t){say.textContent=t;say.style.display='block';clearTimeout(ft);ft=setTimeout(function(){say.style.display='none'},4200)}
var talking=0;function speak(t,q){if(!window.speechSynthesis||!t)return;try{if(!q)speechSynthesis.cancel();var parts=String(t).match(/[^.!?\n:]{1,220}[.!?\n:]?/g)||[t],v=speechSynthesis.getVoices().filter(function(x){return /^(he|iw)/i.test(x.lang)})[0];parts.forEach(function(p){p=p.trim();if(!p)return;var u=new SpeechSynthesisUtterance(p);u.lang='he-IL';u.rate=1;if(v)u.voice=v;u.onstart=function(){talking++};u.onend=u.onerror=function(){talking=Math.max(0,talking-1)};speechSynthesis.speak(u)})}catch(e){}}
d.addEventListener('click',function(e){if(!S.tts||e.target.closest('#a11yPanel,#a11yBtn'))return;var t=e.target.closest('p,h1,h2,h3,h4,h5,li,a,button,label,td,th,figcaption,blockquote,summary')||e.target;var s=(t.getAttribute&&t.getAttribute('aria-label'))||t.innerText||t.alt||'';s=s.replace(/\s+/g,' ').trim();if(s)speak(s)},true);
d.addEventListener('focusin',function(e){if(!S.tts||e.target.closest('#a11yPanel'))return;var s=lbl(e.target);if(s)speak(s)});
d.addEventListener('keydown',function(e){if(e.altKey&&(e.code==='KeyA'||e.key==='a'||e.key==='A'||e.key==='ש')){e.preventDefault();toggle()}
 else if(e.key==='Escape'&&!pan.hidden){if(pan.classList.contains('a1st'))d.getElementById('a11yBack').click();else close()}
 else if(e.key==='Tab'&&!pan.hidden&&pan.contains(d.activeElement)){var f=[].filter.call(pan.querySelectorAll('button,a[href]'),function(x){return x.offsetParent!==null}),a=f[0],z=f[f.length-1];if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}}});
/* ---- הקראת תפריטים ---- */
function stateOf(k){var r=LV[k],v=S[k]|0;if(!r)return '';if(r[3]>0)return v?r[4][v-1]:'כבוי';if(r[3]===0)return v?'פעיל':'כבוי';return 'פתיחת רשימה'}
function readMenu(){var t='תפריט נגישות. ';GROUPS.forEach(function(g){t+=g[0]+': ';g[1].forEach(function(r){t+=r[1]+', '+stateOf(r[0])+'. '})});t+='בתחתית: איפוס הגדרות, מיקרופון לפקודות קוליות, והצהרת נגישות.';speak(t)}
function txt(e){return (e.getAttribute('aria-label')||e.innerText||e.textContent||'').replace(/\s+/g,' ').trim()}
function readNav(){var seen={},out=[];[].forEach.call(d.querySelectorAll('header nav a,nav a,[role=navigation] a,#mnav a,#mnav button,header a'),function(e){if(e.closest('#a11yPanel'))return;var t=txt(e).slice(0,40);if(t&&!seen[t]){seen[t]=1;out.push(t)}});speak(out.length?'תפריט האתר: '+out.slice(0,30).join('. ')+'.':'לא נמצא תפריט ניווט בעמוד')}
function readPage(){var m=d.querySelector('main')||d.body,out=[],n=0;[].forEach.call(m.querySelectorAll('h1,h2,h3,p,li'),function(e){if(n>2500||e.closest('#a11yPanel,nav,footer,[hidden],[aria-hidden="true"]')||!vis(e))return;var t=txt(e);if(t.length>1){out.push(t);n+=t.length}});speak(out.join('. ')||'לא נמצא טקסט לקריאה')}
function readList(el){var seen={},out=[];[].forEach.call(el.querySelectorAll('a,button,[role=menuitem]'),function(e){var t=txt(e).slice(0,40);if(t&&!seen[t]){seen[t]=1;out.push(t)}});if(out.length)speak('תפריט נפתח: '+out.slice(0,25).join('. '))}
pan.addEventListener('focusin',function(e){if(!S.rd)return;var b=e.target.closest('.a1rw');if(b){var k=b.getAttribute('data-k');speak((LV[k]?LV[k][1]:txt(b))+', '+stateOf(k))}else speak(txt(e.target))});
pan.addEventListener('click',function(e){if(!S.rd)return;var b=e.target.closest('.a1rw');if(!b)return;var k=b.getAttribute('data-k');if(k==='rd'||k==='struct')return;setTimeout(function(){speak(LV[k][1]+', '+stateOf(k))},30)});
var hovT;function sayMenuItem(e){if(!S.rd||S.tts)return;var a=e.target.closest&&e.target.closest('nav a,nav button,header a,header button,[role=menu] a,[role=menuitem],#mnav a,#mnav button');if(!a||a.closest('#a11yPanel'))return;clearTimeout(hovT);hovT=setTimeout(function(){var t=txt(a);if(t)speak(t.slice(0,80))},120)}
d.addEventListener('mouseover',sayMenuItem,{passive:true});d.addEventListener('focusin',sayMenuItem);
d.addEventListener('click',function(e){if(!S.rd)return;var t=e.target.closest&&e.target.closest('[aria-controls],[aria-expanded]');if(!t||t.closest('#a11yPanel')||t.id==='a11yBtn')return;setTimeout(function(){if(t.getAttribute('aria-expanded')!=='true')return;var c=t.getAttribute('aria-controls'),el=c&&d.getElementById(c);if(el)readList(el)},450)},true);
/* ---- פקודות קוליות ---- */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,mic=d.getElementById('a11yMic'),rec=null,listening=false;
function setLv(k,v){var r=LV[k];S[k]=Math.max(0,Math.min(r[3]>0?r[3]:1,v));if(k==='gray'&&S.gray)S.sat=0;if(k==='sat'&&S.sat)S.gray=0;save();apply()}
function flip(k){var r=LV[k],v=S[k]|0;setLv(k,r[3]>0?(v>=r[3]?0:v+1):(v?0:1));return LV[k][1]+', '+stateOf(k)}
var HELP='אפשר לומר: הגדל טקסט, הקטן טקסט, ניגודיות, גווני אפור, הדגש קישורים, הדגש כותרות, גופן קריא, הסתר תמונות, עצור אנימציות, סמן גדול, מדריך קריאה, מסכת קריאה, מבנה עמוד, הקרא תפריט, הקרא תפריט אתר, הקרא עמוד, גלול למטה, גלול למעלה, איפוס, סגור, ועצור.';
var CMDS=[[/עזר|פקוד|מה אפשר/,function(){return HELP}],[/(קרא|הקרא|השמע).*(תפריט|ניווט).*(אתר|ראשי)|תפריט האתר|ניווט/,function(){readNav();return null}],[/(קרא|הקרא|השמע).*(עמוד|דף|תוכן)/,function(){readPage();return null}],[/(קרא|הקרא|השמע).*תפריט|תפריט נגישות/,function(){readMenu();return null}],
[/הגדל|גדול יותר|טקסט גדול/,function(){setLv('fs',(S.fs|0)+1);return 'גודל טקסט '+stateOf('fs')}],[/הקטן|קטן יותר/,function(){setLv('fs',(S.fs|0)-1);return 'גודל טקסט '+((S.fs|0)?stateOf('fs'):'רגיל')}],
[/ניגוד/,function(){return flip('ct')}],[/אפור|שחור לבן/,function(){return flip('gray')}],[/רווי|צבע/,function(){return flip('sat')}],[/קישור/,function(){return flip('links')}],[/כותר/,function(){return flip('heads')}],[/גופן|פונט/,function(){return flip('font')}],[/תמונ/,function(){return flip('noimg')}],[/אנימצ|תנוע/,function(){return flip('still')}],[/סמן|עכבר/,function(){return flip('cursor')}],[/מדריך/,function(){return flip('guide')}],[/מסכ/,function(){return flip('mask')}],[/גובה שור|ריווח שור/,function(){return flip('lh')}],[/ריווח|רווח/,function(){return flip('ls')}],[/יישור|ישור/,function(){return flip('al')}],[/מיקוד|פוקוס/,function(){return flip('focus')}],[/מבנה/,function(){showStruct();return 'מבנה העמוד נפתח'}],
[/למטה|הבא/,function(){scrollBy({top:innerHeight*.75,behavior:'smooth'});return null}],[/למעלה|הקודם/,function(){scrollBy({top:-innerHeight*.75,behavior:'smooth'});return null}],[/התחלה|ראש העמוד/,function(){scrollTo({top:0,behavior:'smooth'});return null}],
[/איפוס|אפס/,function(){S={};save();apply();return 'כל ההגדרות אופסו'}],[/סגור|סגירה/,function(){close();return 'התפריט נסגר'}],[/פתח/,function(){open();return 'תפריט הנגישות פתוח'}],[/עצור|שקט|הפסק|^די$/,function(){try{speechSynthesis.cancel()}catch(e){}return null}]];
function runCmd(t){t=t.replace(/[֑-ׇ"'.,!?]/g,'').trim();flash('🎤 "'+t+'"');for(var i=0;i<CMDS.length;i++)if(CMDS[i][0].test(t)){var r=CMDS[i][1]();if(r){flash(r);speak(r)}return}speak('לא הבנתי. אמרו עזרה כדי לשמוע את הפקודות')}
function stopMic(){listening=false;mic.setAttribute('aria-pressed','false');try{rec&&rec.stop()}catch(e){}}
mic.addEventListener('click',function(){if(listening){stopMic();speak('המיקרופון כבוי');return}
 if(!SR){flash('הדפדפן הזה לא תומך בפקודות קוליות, אז אקריא את התפריט');readMenu();return}
 try{rec=new SR();rec.lang='he-IL';rec.continuous=true;rec.interimResults=false;rec.maxAlternatives=1;
  rec.onresult=function(ev){var r=ev.results[ev.results.length-1];if(!r.isFinal)return;var tr=r[0].transcript||'';if(talking&&!/עצור|שקט|הפסק/.test(tr))return;runCmd(tr)};
  rec.onerror=function(ev){if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){stopMic();flash('צריך לאשר גישה למיקרופון בדפדפן');}};
  rec.onend=function(){if(listening)try{rec.start()}catch(e){stopMic()}};
  listening=true;mic.setAttribute('aria-pressed','true');btn.classList.add('a1act');rec.start();flash('מקשיב... אמרו פקודה, למשל "הגדל טקסט" או "עזרה"')}catch(e){stopMic();readMenu()}});
function pointer(y){if(S.guide)guide.style.top=(y-7)+'px';if(S.mask)setMask(y)}
d.addEventListener('mousemove',function(e){pointer(e.clientY)},{passive:true});
d.addEventListener('touchmove',function(e){if(e.touches[0])pointer(e.touches[0].clientY-40)},{passive:true});
[].forEach.call(d.querySelectorAll('[data-a11y-open],a[href="#a11y"]'),function(a){a.addEventListener('click',function(e){e.preventDefault();open()})});
var m=d.querySelector('main')||d.querySelector('[role=main]'),sk=d.getElementById('a11ySkip');if(m&&!m.id)m.id='main';if(!m)sk.remove();else{sk.href='#'+m.id;sk.addEventListener('click',function(e){e.preventDefault();if(!m.hasAttribute('tabindex'))m.setAttribute('tabindex','-1');m.focus();m.scrollIntoView()})}
/* תוכן שנוסף מאוחר יותר מקבל את הגדלת הטקסט */
if(window.MutationObserver)new MutationObserver(function(ms){if(!(S.fs|0))return;var z=String(ZM[S.fs|0]/100);ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1&&n.parentNode===d.body&&!W[n.id]&&!/^(SCRIPT|STYLE|LINK)$/.test(n.tagName))n.style.zoom=z})})}).observe(d.body,{childList:true});
apply();window.lironA11yOpen=open}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
