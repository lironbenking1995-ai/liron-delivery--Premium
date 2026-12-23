/* ליה – נציגת ה-AI של לירון מהיר לי והפצה: צ'אט, הקלטה קולית, הקראת תשובות, שיחה קולית רציפה והעברה לוואטסאפ */
(function () {
  'use strict';
  if (window.__lia) return; window.__lia = 1;
  var API = '/.netlify/functions/app-api?a=chat', WA = '972525068475', KEY = 'liaChat', MAX = 30;
  var d = document, msgs = [], busy = false, speakOn = false, voiceMode = false, rec = null, listening = false;
  try { msgs = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch (e) { msgs = []; }
  try { speakOn = localStorage.getItem('liaSpk') === '1'; } catch (e) {}
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var TTS = 'speechSynthesis' in window;

  var css = '#lia{position:fixed;left:14px;bottom:18px;z-index:86;font-family:Heebo,Arial,sans-serif;direction:rtl}' +
    'body.mopen #lia,.no-float #lia,body:has(#plistFull:not([hidden])) #lia{display:none!important}' +
    'body:has(.lck.on) #lia{bottom:calc(var(--lckH,230px) + 24px)}body.lia-open #a11yBtn,body.lia-open #langBtn,body.lia-open #waw,body.lia-open #lpill{visibility:hidden!important}' +
    '#liaBtn{position:relative;width:64px;height:64px;border-radius:50%;border:0;padding:0;cursor:pointer;display:grid;place-items:center;background:radial-gradient(circle at 32% 26%,#2a2370,#120d3a 62%,#08061f);box-shadow:0 10px 28px #0008,0 0 22px #7b5cff55,inset 0 1px 0 #ffffff22;isolation:isolate;-webkit-tap-highlight-color:transparent;transition:transform .2s}' +
    '#liaBtn:hover{transform:translateY(-2px) scale(1.04)}' +
    '#liaBtn::before{content:"";position:absolute;inset:-3px;border-radius:50%;padding:3px;background:conic-gradient(from var(--la,0deg),#7b5cff,#4fc3ff,#ff6ad5,#7b5cff);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:liaSpin 4s linear infinite}' +
    '#liaBtn svg{width:46px;height:46px}#liaBtn{animation:liaFloat 3.2s ease-in-out infinite}@keyframes liaFloat{50%{transform:translateY(-5px)}}' +
    '#liaBtn .ai{position:absolute;bottom:-4px;right:-4px;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#7b5cff,#4fc3ff);color:#fff;font:900 10px/1.2 Heebo,Arial,sans-serif;border:2px solid #0a1633;letter-spacing:.5px}' +
    '#liaBtn .dot{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#34c37a;border:2px solid #0a1633;box-shadow:0 0 8px #34c37a}' +
    '#liaTip{position:absolute;left:74px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:8px 14px;border-radius:999px;background:#120d3ae8;color:#e6ddff;border:1.5px solid #7b5cff80;font:800 13.5px Heebo,Arial,sans-serif;box-shadow:0 8px 22px #0007;backdrop-filter:blur(8px);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .35s}' +
    '#liaTip.on{opacity:1;pointer-events:auto}@media(max-width:599px){#liaTip{display:none}}' +
    '@property --la{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes liaSpin{to{--la:360deg}}' +
    '#liaP{position:fixed;left:16px;bottom:16px;width:min(400px,calc(100vw - 24px));height:min(640px,calc(100dvh - 32px));display:none;flex-direction:column;border-radius:22px;overflow:hidden;background:linear-gradient(170deg,#121a3a,#0a1029 55%,#070b1d);border:1px solid #7b5cff55;box-shadow:0 30px 80px #000c,0 0 0 1px #ffffff10,0 0 40px #7b5cff30;z-index:2147483500;color:#e8eeff;font-family:Heebo,Arial,sans-serif;direction:rtl}' +
    '#liaP.on{display:flex;animation:liaIn .28s cubic-bezier(.2,.8,.2,1)}@keyframes liaIn{from{opacity:0;transform:translateY(18px) scale(.98)}}' +
    '@media(max-width:560px){#liaP{right:0;left:0;bottom:0;width:100%;height:min(88dvh,720px);border-radius:22px 22px 0 0}}' +
    '.lia-h{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#2a1f7a,#173c86);border-bottom:1px solid #ffffff18}' +
    '.lia-av{position:relative;flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 32% 26%,#2a2370,#120d3a);box-shadow:0 0 0 2px #7b5cff,0 0 14px #7b5cff88}.lia-av svg{width:32px;height:32px}' +
    '.lia-av.talk{animation:liaTalk .6s ease-in-out infinite alternate}@keyframes liaTalk{to{box-shadow:0 0 0 3px #4fc3ff,0 0 26px #4fc3ffcc}}' +
    '.lia-t{flex:1;min-width:0}.lia-t b{display:block;font-size:16px;font-weight:900;color:#fff}.lia-t small{display:block;font-size:12px;color:#bcd0ff}.lia-t small i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#34c37a;margin-left:5px;vertical-align:1px}' +
    '.lia-ib{flex:none;width:36px;height:36px;border-radius:50%;border:1px solid #ffffff26;background:#ffffff12;color:#fff;cursor:pointer;display:grid;place-items:center;font-size:16px}.lia-ib:hover{background:#ffffff24}.lia-ib[aria-pressed=true]{background:#4fc3ff;color:#06122a;border-color:#4fc3ff}.lia-ib svg{width:18px;height:18px}' +
    '.lia-b{flex:1;overflow-y:auto;padding:14px 12px 6px;display:flex;flex-direction:column;gap:9px;overscroll-behavior:contain}' +
    '.lia-m{max-width:86%;padding:10px 13px;border-radius:16px;font-size:15px;line-height:1.55;white-space:pre-wrap;word-wrap:break-word}' +
    '.lia-m.a{align-self:flex-start;background:#1b2550;border:1px solid #ffffff14;border-bottom-right-radius:5px}' +
    '.lia-m.u{align-self:flex-end;background:linear-gradient(135deg,#4f8dff,#7b5cff);color:#fff;border-bottom-left-radius:5px}' +
    '.lia-m.e{align-self:center;background:#3a1420;border:1px solid #ff5a7a66;color:#ffd6de;font-size:13.5px}' +
    '.lia-m a{color:#8fdcff;font-weight:800;text-decoration:underline;word-break:break-all}.lia-m.u a{color:#fff}' +
    '.lia-m a.wa{display:inline-block;margin-top:6px;padding:7px 12px;border-radius:999px;background:#1fae5b;color:#fff;text-decoration:none;word-break:normal}' +
    '.lia-ty{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;border-radius:16px;background:#1b2550}.lia-ty i{width:7px;height:7px;border-radius:50%;background:#8fb4ff;animation:liaDot 1s infinite}.lia-ty i:nth-child(2){animation-delay:.15s}.lia-ty i:nth-child(3){animation-delay:.3s}@keyframes liaDot{50%{opacity:.25;transform:translateY(-3px)}}' +
    '.lia-ch{display:flex;gap:7px;flex-wrap:wrap;padding:4px 12px 8px}.lia-ch button{padding:7px 12px;border-radius:999px;border:1px solid #7b5cff70;background:#7b5cff1c;color:#e6ddff;font:700 13px Heebo,Arial,sans-serif;cursor:pointer}.lia-ch button:hover{background:#7b5cff40}' +
    '.lia-f{display:flex;align-items:flex-end;gap:7px;padding:10px 10px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #ffffff14;background:#0a1029}' +
    '.lia-f textarea{flex:1;resize:none;max-height:110px;min-height:44px;padding:11px 13px;border-radius:14px;border:1px solid #ffffff26;background:#141d42;color:#fff;font:500 15px/1.4 Heebo,Arial,sans-serif;outline:none}.lia-f textarea:focus{border-color:#4fc3ff}' +
    '.lia-go,.lia-mic{flex:none;width:44px;height:44px;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;color:#fff}.lia-go{background:linear-gradient(135deg,#4fc3ff,#7b5cff)}.lia-go:disabled{opacity:.45}.lia-go svg,.lia-mic svg{width:20px;height:20px}' +
    '.lia-mic{background:#ffffff14;border:1px solid #ffffff26}.lia-mic.on{background:#ff3b5c;border-color:#ff3b5c;animation:liaRec 1s ease-in-out infinite}@keyframes liaRec{50%{box-shadow:0 0 0 8px #ff3b5c33}}' +
    '.lia-n{padding:0 12px 6px;font-size:11px;color:#8d9cc7;text-align:center}.lia-n a{color:#8fdcff}' +
    '.lia-vm{display:none;align-items:center;justify-content:center;gap:10px;padding:8px 12px;background:#4fc3ff1a;border-top:1px solid #4fc3ff40;font:800 13.5px Heebo,Arial,sans-serif;color:#bfe9ff}.lia-vm.on{display:flex}.lia-vm button{padding:5px 12px;border-radius:999px;border:0;background:#ff3b5c;color:#fff;font:800 12.5px Heebo,Arial,sans-serif;cursor:pointer}' +
    '@media(prefers-reduced-motion:reduce){#liaBtn,#liaBtn::before,.lia-av.talk,.lia-mic.on,.lia-ty i{animation:none}}';
  var st = d.createElement('style'); st.id = 'liaCss'; st.textContent = css; d.head.appendChild(st);

  var AV = '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="liaG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ae6"/><stop offset=".5" stop-color="#a98bff"/><stop offset="1" stop-color="#4fc3ff"/></linearGradient></defs>' +
    '<path d="M20 7c-6 0-10 4.6-10 10.4 0 3 .8 5.6 2.3 7.6-1.6 1.4-3 3.6-3.6 6.2h22.6c-.6-2.6-2-4.8-3.6-6.2 1.5-2 2.3-4.6 2.3-7.6C30 11.6 26 7 20 7z" fill="url(#liaG)" opacity=".28"/>' +
    '<circle cx="20" cy="18" r="7" fill="none" stroke="url(#liaG)" stroke-width="2.2"/><path d="M9.5 34c1.4-5 5.4-8 10.5-8s9.1 3 10.5 8" fill="none" stroke="url(#liaG)" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M11.5 19.5v-2a8.5 8.5 0 0117 0v2" fill="none" stroke="#4fc3ff" stroke-width="2" stroke-linecap="round"/><rect x="9.6" y="18" width="3.4" height="5.6" rx="1.6" fill="#4fc3ff"/><rect x="27" y="18" width="3.4" height="5.6" rx="1.6" fill="#4fc3ff"/><path d="M28.7 23.6c0 2.6-2.6 4-5.6 4.2" fill="none" stroke="#4fc3ff" stroke-width="1.6" stroke-linecap="round"/>' +
    '<circle cx="17.4" cy="18.2" r="1.1" fill="#fff"/><circle cx="22.6" cy="18.2" r="1.1" fill="#fff"/><path d="M17.6 21.2q2.4 1.8 4.8 0" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></svg>';
  var I = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
    new: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5L2.8 10.6c-.8.3-.8 1.4 0 1.7l6.4 2.4 2.4 6.4c.3.8 1.4.8 1.7 0L20.5 3.5z" transform="scale(-1,1) translate(-24,0)"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/></svg>'
  };

  var root = d.createElement('div'); root.id = 'lia';
  root.innerHTML = '<span id="liaTip" role="button" tabindex="-1">✨ ליה · נציגת AI</span><button id="liaBtn" type="button" aria-label="צ\'אט עם ליה, נציגת ה-AI של לירון מהיר לי והפצה" aria-haspopup="dialog">' + AV + '<span class="ai">AI</span><span class="dot"></span></button>';
  var P = d.createElement('div'); P.id = 'liaP'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'צ\'אט עם ליה, נציגת AI'); P.setAttribute('data-keep', '');
  P.innerHTML = '<div class="lia-h"><span class="lia-av" id="liaAv">' + AV + '</span><div class="lia-t"><b>ליה · נציגת AI</b><small><i></i>לירון מהיר לי והפצה · זמינה 24/7</small></div>' +
    (SR && TTS ? '<button class="lia-ib" id="liaCall" type="button" aria-label="שיחה קולית עם ליה" title="שיחה קולית">' + I.call + '</button>' : '') +
    (TTS ? '<button class="lia-ib" id="liaSpk" type="button" aria-pressed="' + speakOn + '" aria-label="הקראת התשובות בקול" title="הקראה בקול">' + I.spk + '</button>' : '') +
    '<button class="lia-ib" id="liaNew" type="button" aria-label="שיחה חדשה" title="שיחה חדשה">' + I.new + '</button><button class="lia-ib" id="liaX" type="button" aria-label="סגירה">' + I.x + '</button></div>' +
    '<div class="lia-b" id="liaB" aria-live="polite"></div><div class="lia-ch" id="liaCh"></div>' +
    '<div class="lia-vm" id="liaVm"><span id="liaVmT">🎙️ שיחה קולית פעילה</span><button type="button" id="liaVmX">סיום שיחה</button></div>' +
    '<div class="lia-f"><textarea id="liaIn" rows="1" maxlength="500" placeholder="כתבו לליה…" aria-label="הודעה לליה"></textarea>' +
    (SR ? '<button class="lia-mic" id="liaMic" type="button" aria-label="הקלטה קולית">' + I.mic + '</button>' : '') +
    '<button class="lia-go" id="liaGo" type="button" aria-label="שליחה">' + I.send + '</button></div>' +
    '<div class="lia-n">ליה היא בינה מלאכותית ועלולה לטעות. המחיר הסופי בטופס ההזמנה. אל תשתפו פרטי אשראי. <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">לדבר עם לירון</a></div>';
  function mount() { d.body.appendChild(root); d.body.appendChild(P); init(); }
  if (d.body) mount(); else d.addEventListener('DOMContentLoaded', mount);

  var B, In, Go, Ch, Mic, Av;
  var CHIPS = [['💰 כמה עולה משלוח?', 'כמה עולה משלוח?'], ['📦 איפה המשלוח שלי?', 'אני רוצה לבדוק איפה המשלוח שלי'], ['🏦 בנק משלוחים ומבצעים', 'מה יש בבנק המשלוחים ומה המבצע?'], ['🚚 איך מזמינים?', 'איך מזמינים משלוח?'], ['📞 שיחזרו אליי', 'אני רוצה שלירון יחזור אליי']];
  var HELLO = 'היי! אני ליה, הנציגה הדיגיטלית (AI) של לירון מהיר לי והפצה 💜\nאפשר לשאול אותי על מחירים, אזורי חלוקה, מעקב אחרי משלוח, בנק משלוחים ואיך מזמינים. אפשר גם לדבר איתי בקול 🎙️';

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(t) {
    t = esc(String(t).replace(/\*\*(.+?)\*\*/g, '$1'));
    return t.replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g, function (u) {
      var raw = u.replace(/&amp;/g, '&'), wa = /wa\.me\//.test(raw), lbl = wa ? '💬 וואטסאפ ללירון' : /order\.html/.test(raw) ? '📝 לטופס ההזמנה' : /app\.html#t=/.test(raw) ? '📍 מעקב חי' : /#bank/.test(raw) ? '🏦 לבנק המשלוחים' : u;
      var same = /^https:\/\/(www\.)?liron-delivery\.com/.test(raw);
      return '<a' + (wa ? ' class="wa"' : '') + ' href="' + u + '"' + (same ? '' : ' target="_blank" rel="noopener"') + '>' + lbl + '</a>';
    });
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-MAX))); } catch (e) {} }
  function add(role, text, keep) {
    var el = d.createElement('div'); el.className = 'lia-m ' + (role === 'user' ? 'u' : role === 'err' ? 'e' : 'a'); el.innerHTML = fmt(text); B.appendChild(el); B.scrollTop = B.scrollHeight;
    if (keep !== false && role !== 'err') { msgs.push({ role: role, text: text }); save(); }
    return el;
  }
  function chips() { Ch.innerHTML = ''; if (msgs.some(function (m) { return m.role === 'user'; })) return; CHIPS.forEach(function (c) { var b = d.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.onclick = function () { send(c[1]); }; Ch.appendChild(b); }); }
  function render() { B.innerHTML = ''; add('assistant', HELLO, false); msgs.forEach(function (m) { add(m.role, m.text, false); }); chips(); }

  function open() {
    P.classList.add('on'); d.body.classList.add('lia-open'); root.style.visibility = 'hidden'; tip(false);
    if (!B.children.length) render(); setTimeout(function () { if (!voiceMode && matchMedia('(min-width:561px)').matches) In.focus(); B.scrollTop = B.scrollHeight; }, 60);
    try { sessionStorage.setItem('liaSeen', '1'); } catch (e) {}
  }
  function close() { P.classList.remove('on'); d.body.classList.remove('lia-open'); root.style.visibility = ''; stopVoice(); }
  function tip(on) { var t = d.getElementById('liaTip'); if (t) t.classList.toggle('on', on); }

  function speak(text, done) {
    if (!TTS || !(speakOn || voiceMode)) { if (done) done(); return; }
    try {
      speechSynthesis.cancel();
      var clean = String(text).replace(/https?:\/\/\S+/g, '').replace(/[*_#>]/g, '').replace(/₪/g, ' שקלים ').slice(0, 600);
      var u = new SpeechSynthesisUtterance(clean), vs = speechSynthesis.getVoices();
      var v = vs.filter(function (x) { return /^he|^iw/i.test(x.lang); }); var fem = v.filter(function (x) { return /female|carmit|hila|avri?|google/i.test(x.name); });
      u.lang = 'he-IL'; if (fem[0] || v[0]) u.voice = fem[0] || v[0]; u.rate = 1.03; u.pitch = 1.08;
      u.onstart = function () { Av.classList.add('talk'); }; u.onend = u.onerror = function () { Av.classList.remove('talk'); if (done) done(); };
      speechSynthesis.speak(u);
    } catch (e) { if (done) done(); }
  }

  function send(text) {
    text = String(text || In.value || '').trim(); if (!text || busy) return;
    In.value = ''; grow(); Ch.innerHTML = ''; add('user', text); busy = true; Go.disabled = true;
    var ty = d.createElement('div'); ty.className = 'lia-ty'; ty.innerHTML = '<i></i><i></i><i></i>'; B.appendChild(ty); B.scrollTop = B.scrollHeight;
    var body = msgs.slice(-12).map(function (m) { return { role: m.role, text: m.text }; });
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: body, page: location.pathname }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        ty.remove();
        if (x.ok && x.j.reply) { add('assistant', x.j.reply); speak(x.j.reply, function () { if (voiceMode) listen(); }); }
        else { add('err', x.j.error || 'משהו השתבש. אפשר לכתוב ללירון בוואטסאפ: https://wa.me/' + WA); if (voiceMode) stopVoice(); }
      })
      .catch(function () { ty.remove(); add('err', 'אין חיבור כרגע. נסו שוב, או כתבו ללירון: https://wa.me/' + WA); if (voiceMode) stopVoice(); })
      .then(function () { busy = false; Go.disabled = false; });
  }

  function listen() {
    if (!SR || listening) return;
    try { if (TTS) speechSynthesis.cancel(); } catch (e) {}
    rec = new SR(); rec.lang = 'he-IL'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
    var finalT = '';
    rec.onresult = function (e) { var t = ''; for (var i = e.resultIndex; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) finalT += e.results[i][0].transcript; } In.value = finalT || t; grow(); };
    rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { add('err', 'צריך לאשר גישה למיקרופון בדפדפן כדי לדבר עם ליה.'); stopVoice(); } };
    rec.onend = function () { listening = false; if (Mic) Mic.classList.remove('on'); var t = (finalT || In.value).trim(); if (t) send(t); else if (voiceMode) setTimeout(function () { if (voiceMode && !busy) listen(); }, 400); };
    try { rec.start(); listening = true; if (Mic) Mic.classList.add('on'); d.getElementById('liaVmT').textContent = '🎙️ ליה מקשיבה… דברו עכשיו'; } catch (e) { listening = false; }
  }
  function stopListen() { try { rec && rec.abort(); } catch (e) {} listening = false; if (Mic) Mic.classList.remove('on'); }
  function startVoice() { voiceMode = true; d.getElementById('liaVm').classList.add('on'); var c = d.getElementById('liaCall'); if (c) c.setAttribute('aria-pressed', 'true'); listen(); }
  function stopVoice() { voiceMode = false; stopListen(); try { TTS && speechSynthesis.cancel(); } catch (e) {} var v = d.getElementById('liaVm'); if (v) v.classList.remove('on'); var c = d.getElementById('liaCall'); if (c) c.setAttribute('aria-pressed', 'false'); if (Av) Av.classList.remove('talk'); }
  function grow() { In.style.height = 'auto'; In.style.height = Math.min(110, In.scrollHeight) + 'px'; }

  function init() {
    B = d.getElementById('liaB'); In = d.getElementById('liaIn'); Go = d.getElementById('liaGo'); Ch = d.getElementById('liaCh'); Mic = d.getElementById('liaMic'); Av = d.getElementById('liaAv');
    d.getElementById('liaBtn').onclick = open; d.getElementById('liaTip').onclick = open; d.getElementById('liaX').onclick = close;
    d.getElementById('liaNew').onclick = function () { stopVoice(); msgs = []; save(); render(); };
    Go.onclick = function () { send(); };
    In.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    In.addEventListener('input', grow);
    if (Mic) Mic.onclick = function () { if (listening) stopListen(); else listen(); };
    var sp = d.getElementById('liaSpk'); if (sp) sp.onclick = function () { speakOn = !speakOn; sp.setAttribute('aria-pressed', speakOn); try { localStorage.setItem('liaSpk', speakOn ? '1' : '0'); } catch (e) {} if (!speakOn && TTS) speechSynthesis.cancel(); };
    var cl = d.getElementById('liaCall'); if (cl) cl.onclick = function () { if (voiceMode) stopVoice(); else startVoice(); };
    d.getElementById('liaVmX').onclick = stopVoice;
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && P.classList.contains('on')) close(); });
    if (TTS) try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () {}; } catch (e) {}
    // פתיחה מקישור: #lia או כל כפתור עם data-lia-open
    d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-lia-open],a[href="#lia"]'); if (a) { e.preventDefault(); open(); } });
    if (location.hash === '#lia') setTimeout(open, 400);
    var seen = false; try { seen = sessionStorage.getItem('liaSeen') === '1'; } catch (e) {}
    setTimeout(function () { if (!P.classList.contains('on')) { tip(true); if (!matchMedia('(min-width:900px)').matches) setTimeout(function () { tip(false); }, seen ? 6000 : 12000); } }, seen ? 1500 : 2500);
    window.LironAI = { open: open, close: close, ask: function (t) { open(); send(t); } };
  }
})();
