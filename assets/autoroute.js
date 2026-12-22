/* סידור קו אוטומטי לשליח: לוקח את המשלוחים הפעילים שלו מהאפליקציה, מסדר מסלול אופטימלי
   (איסוף לפני מסירה), מציג מפה עם עצירות ממוספרות, מאפשר לצייר אזור, לשנות סדר, לנווט ולעדכן סטטוס.
   נטען ב-app.html. פותחים מכפתור "סידור קו אוטומטי" בלשונית המסלול או בכל [data-autoroute]. */
(function () {
  'use strict';
  var d = document, API = '/.netlify/functions/app-api';
  var SPEED = 30, ROAD = 1.35, SERVICE = 4, FAILK = 'arFail:' + new Date().toISOString().slice(0, 10), ORDK = 'arOrder';
  var curTab = 'map', q = '', orders = [], me = null, stops = [], route = [], pos = null, endMode = 'none', endPt = null, map = null, lay = null, area = null, drawing = false, cur = 0, ov = null, busy = false;

  function tok() { try { return JSON.parse(localStorage.getItem('ctok') || 'null'); } catch (e) { return null; } }
  function api(q, b) {
    var h = { 'content-type': 'application/json' }, t = tok(); if (t) h['x-courier-token'] = t;
    return fetch(API + '?a=' + q, { method: b ? 'POST' : 'GET', headers: h, body: b ? JSON.stringify(b) : undefined, cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || 'שגיאה'); e.status = r.status; throw e; } return j; }); });
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function km(a, b) { var R = 6371, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dn = (b.lng - a.lng) * t, x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(x)) * ROAD; }
  function fails() { try { return JSON.parse(localStorage.getItem(FAILK) || '{}'); } catch (e) { return {}; } }
  function setFail(k, v) { var f = fails(); if (v) f[k] = v; else delete f[k]; try { localStorage.setItem(FAILK, JSON.stringify(f)); } catch (e) {} }
  function addr(p) { return [p && p.street, p && p.city].filter(Boolean).join(', '); }
  function has(p) { return p && typeof p.lat === 'number' && typeof p.lng === 'number'; }
  function toast(m) { var t = d.getElementById('arToast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2600); }

  var css = '#arOv{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#06122a;color:#e9eefb;direction:rtl;font-family:Heebo,Arial,sans-serif}' +
    '#arOv *{box-sizing:border-box}#arMap{position:absolute;inset:0}' +
    '.ar-top{position:absolute;top:calc(10px + env(safe-area-inset-top));right:10px;left:10px;z-index:500;display:flex;flex-direction:column;gap:8px;pointer-events:none}' +
    '.ar-bar{pointer-events:auto;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:999px;background:#0d1633f2;border:1px solid #ffffff1f;box-shadow:0 10px 30px #0008}' +
    '.ar-bar b{flex:1;font-size:16px;font-weight:900}.ar-x{width:40px;height:40px;border-radius:50%;border:0;background:#ffffff14;color:#fff;font-size:20px;cursor:pointer}' +
    '.ar-ch{pointer-events:auto;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.ar-ch::-webkit-scrollbar{display:none}' +
    '.ar-ch button{flex:none;display:flex;align-items:center;gap:6px;min-height:38px;padding:0 14px;border-radius:999px;border:1.5px solid #ffffff26;background:#0d1633f2;color:#dfe6ff;font:800 14px Heebo,Arial,sans-serif;cursor:pointer;box-shadow:0 6px 16px #0006}' +
    '.ar-ch button[aria-pressed=true]{border-color:#5b8cff;color:#fff;background:#1b3a8a}' +
    '.ar-fab{position:absolute;z-index:500;left:12px;display:flex;flex-direction:column;gap:10px;bottom:calc(var(--sheet,170px) + 84px + env(safe-area-inset-bottom))}' +
    '.ar-fab button{display:flex;align-items:center;gap:8px;min-height:50px;padding:0 18px;border-radius:999px;border:0;font:900 15px Heebo,Arial,sans-serif;cursor:pointer;box-shadow:0 10px 26px #0009}' +
    '.ar-fab .pri{background:linear-gradient(135deg,#3b6cf6,#2457e6);color:#fff}.ar-fab .sec{background:#fff;color:#2457e6}.ar-fab .sec[aria-pressed=true]{background:#2457e6;color:#fff}' +
    '.ar-sh{position:absolute;right:0;left:0;bottom:calc(70px + env(safe-area-inset-bottom));z-index:600;max-height:40vh;display:flex;flex-direction:column;border-radius:24px 24px 0 0;background:#0d1633;border-top:1px solid #ffffff1f;box-shadow:0 -14px 40px #000a;padding:8px 14px calc(12px + env(safe-area-inset-bottom))}' +
    '.ar-grip{width:44px;height:5px;border-radius:3px;background:#ffffff33;margin:2px auto 10px;cursor:pointer}' +
    '.ar-sum{display:flex;align-items:center;gap:10px}.ar-sum .t{flex:1;min-width:0}.ar-sum b{display:block;font-size:18px}.ar-sum small{display:block;color:#9fb0d6;font-size:13px}' +
    '.ar-go{min-height:52px;padding:0 20px;border-radius:999px;border:0;background:linear-gradient(135deg,#3b6cf6,#2457e6);color:#fff;font:900 16px Heebo,Arial,sans-serif;cursor:pointer;white-space:nowrap}.ar-go[disabled]{opacity:.5}' +
    '.ar-opts{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}.ar-opts label{display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:12px;background:#ffffff0d;font-size:13px;cursor:pointer}' +
    '.ar-list{list-style:none;margin:8px 0 0;padding:0;overflow-y:auto;flex:1}.ar-list li{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid #ffffff12}' +
    '.ar-n{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#2457e6;color:#fff;font-weight:900;font-size:14px}.ar-n.pk{background:#e08a1e}.ar-n.dn{background:#1fae5b}.ar-n.fl{background:#d93c56}' +
    '.ar-li{flex:1;min-width:0}.ar-li b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ar-li small{display:block;color:#9fb0d6;font-size:12.5px}' +
    '.ar-mv{display:flex;flex-direction:column;gap:2px}.ar-mv button{width:34px;height:26px;border-radius:8px;border:1px solid #ffffff26;background:#ffffff0d;color:#fff;cursor:pointer;font-size:13px}' +
    '.ar-empty{padding:16px 6px;text-align:center;color:#c3cdea;line-height:1.7}' +
    '.ar-cur{padding:4px 0}.ar-cur .k{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;background:#2457e633;color:#9cc0ff}.ar-cur .k.pk{background:#e08a1e33;color:#ffc074}' +
    '.ar-cur h3{margin:8px 0 2px;font-size:19px}.ar-cur p{margin:0;color:#c3cdea;font-size:14px}.ar-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.ar-g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px}' +
    '.ar-b{min-height:50px;border-radius:16px;border:1px solid #ffffff26;background:#ffffff0d;color:#fff;font:800 14.5px Heebo,Arial,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;text-decoration:none}' +
    '.ar-b.ok{background:#1fae5b;border-color:#1fae5b}.ar-b.pk{background:#e08a1e;border-color:#e08a1e}.ar-b.bad{background:#d93c5622;border-color:#d93c56;color:#ffb3c0}.ar-b.blue{background:#2457e6;border-color:#2457e6}' +
    '#arToast{position:absolute;top:120px;left:50%;transform:translate(-50%,-10px);z-index:900;padding:10px 16px;border-radius:14px;background:#000d;color:#fff;font-weight:700;opacity:0;pointer-events:none;transition:all .25s}#arToast.on{opacity:1;transform:translate(-50%,0)}' +
    '.ar-pin{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#2457e6;color:#fff;font:900 14px Heebo,Arial,sans-serif;border:3px solid #fff;box-shadow:0 4px 12px #0008}.ar-pin.pk{background:#e08a1e}.ar-pin.dn{background:#1fae5b}.ar-pin.fl{background:#d93c56}.ar-pin.on{transform:scale(1.25);box-shadow:0 0 0 6px #5b8cff66}' +
    '.ar-pin.st{background:#1f6b3a;width:40px;height:40px}.ar-pin.en{background:#e0701e;width:40px;height:40px}' +
    '#arScan{position:absolute;inset:0;z-index:950;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}#arScan video{width:100%;max-height:70vh;object-fit:cover}#arScan .fr{position:absolute;width:70vw;max-width:320px;aspect-ratio:1.6;border:3px solid #5b8cff;border-radius:18px;box-shadow:0 0 0 2000px #0007}' +
    '#arScan form{display:flex;gap:8px;width:min(92vw,420px)}#arScan input{flex:1;min-height:48px;padding:0 12px;border-radius:12px;border:1px solid #ffffff40;background:#111a33;color:#fff;font:600 16px Heebo,Arial,sans-serif;direction:ltr;text-align:center}' +
    '.ar-srch{pointer-events:auto;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 6px;border-radius:999px;background:#fff;box-shadow:0 10px 30px #0006}.ar-srch input{flex:1;min-width:0;border:0!important;outline:0;background:transparent!important;font:600 16px Heebo,Arial,sans-serif;color:#1b2540!important;-webkit-text-fill-color:#1b2540!important;padding:8px 6px;box-shadow:none!important}.ar-srch input::placeholder{color:#6b7591!important;-webkit-text-fill-color:#6b7591!important}.ar-srch .ic{width:36px;height:36px;display:grid;place-items:center;color:#2457e6;font-size:18px}.ar-av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#2457e6;color:#fff;font-weight:900;font-size:14px;border:0;cursor:pointer}' +
    '.ar-nav{position:absolute;right:0;left:0;bottom:0;z-index:700;display:grid;grid-template-columns:repeat(5,1fr);align-items:end;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -8px 24px #0005}' +
    '.ar-nav button{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:58px;justify-content:center;border:0;background:transparent;color:#2a3350;font:700 12.5px Heebo,Arial,sans-serif;cursor:pointer;border-radius:16px}.ar-nav button .i{font-size:22px;line-height:1;padding:4px 16px;border-radius:999px}.ar-nav button[aria-current=page]{color:#2457e6}.ar-nav button[aria-current=page] .i{background:#e3ebff}' +
    '.ar-nav .sc .i{width:64px;height:64px;margin-top:-34px;display:grid;place-items:center;border-radius:50%;background:#2457e6;color:#fff;font-size:28px;box-shadow:0 0 0 6px #fff,0 10px 24px #2457e688;padding:0}.ar-nav .bd{position:absolute;top:2px;right:calc(50% - 26px);min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#c2283f;color:#fff;font:800 11px/20px Heebo,Arial,sans-serif}' +
    '.ar-prof{padding:6px 2px}.ar-prof .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}.ar-prof .hd .ar-av{width:54px;height:54px;font-size:18px}.ar-prof .hd b{display:block;font-size:19px}.ar-prof .hd small{color:#9fb0d6}.ar-stt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.ar-stt div{padding:12px 6px;border-radius:16px;background:#ffffff0d;text-align:center}.ar-stt b{display:block;font-size:22px}.ar-stt small{color:#9fb0d6;font-size:12px}' +
    'body.ar-open #a11yBtn,body.ar-open #langBtn,body.ar-open #a11yPanel,body.ar-open #lia{display:none!important}.ar-btn-open{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;min-height:60px;margin:0 0 12px;border-radius:20px;border:0;background:linear-gradient(135deg,#3b6cf6,#7c5cf0);color:#fff;font:900 17px Heebo,Arial,sans-serif;cursor:pointer;box-shadow:0 14px 30px #3b6cf655}.ar-btn-open small{display:block;font-size:12px;font-weight:700;opacity:.85}';

  /* ---------- נתונים ---------- */
  function buildStops() {
    var f = fails(), out = [], noLoc = 0;
    orders.forEach(function (o) {
      var mine = o.assignedTo === me.id || (!o.assignedTo && me.id === 'main' && o.status !== 'new');
      if (!mine || ['assigned', 'picked', 'transit'].indexOf(o.status) < 0) return;
      var who = (o.customer && o.customer.name) || '', ph = (o.customer && o.customer.phone) || '';
      if (o.status === 'assigned') {
        if (has(o.from)) out.push({ k: o.id + ':p', id: o.id, t: 'p', lat: o.from.lat, lng: o.from.lng, addr: addr(o.from), who: (o.customer && o.customer.sender) || who, ph: ph, o: o, fail: f[o.id + ':p'] }); else noLoc++;
      }
      if (has(o.to)) out.push({ k: o.id + ':d', id: o.id, t: 'd', lat: o.to.lat, lng: o.to.lng, addr: addr(o.to), who: (o.customer && o.customer.receiver) || who, ph: (o.customer && o.customer.receiverPhone) || ph, o: o, fail: f[o.id + ':d'], dep: o.status === 'assigned' ? o.id + ':p' : null });
      else noLoc++;
    });
    stops = out; buildStops.noLoc = noLoc;
  }
  function inArea(s) {
    if (!area || area.length < 3) return true;
    var x = s.lng, y = s.lat, inside = false;
    for (var i = 0, j = area.length - 1; i < area.length; j = i++) { var xi = area[i].lng, yi = area[i].lat, xj = area[j].lng, yj = area[j].lat; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside; }
    return inside;
  }
  function valid(seq) { var seen = {}; for (var i = 0; i < seq.length; i++) { var s = seq[i]; if (s.dep && seqHas(seq, s.dep) && !seen[s.dep]) return false; seen[s.k] = 1; } return true; }
  function seqHas(seq, k) { for (var i = 0; i < seq.length; i++) if (seq[i].k === k) return true; return false; }
  function total(seq, from, to) { var L = 0, p = from; seq.forEach(function (s) { if (p) L += km(p, s); p = s; }); if (to && p) L += km(p, to); return L; }
  function optimize(list, from, to) {
    // שכן קרוב עם חובת איסוף לפני מסירה, ואז שיפור 2-opt ששומר על הסדר הזה
    var left = list.slice(), seq = [], p = from || (list[0] || null), done = {};
    while (left.length) {
      var bi = -1, bd = 1e9;
      for (var i = 0; i < left.length; i++) { var s = left[i]; if (s.dep && seqHas(list, s.dep) && !done[s.dep]) continue; var dd = p ? km(p, s) : 0; if (dd < bd) { bd = dd; bi = i; } }
      if (bi < 0) bi = 0; var n = left.splice(bi, 1)[0]; seq.push(n); done[n.k] = 1; p = n;
    }
    var improved = true, guard = 0;
    while (improved && guard++ < 60) {
      improved = false;
      for (var a = 0; a < seq.length - 1; a++) for (var b = a + 1; b < seq.length; b++) {
        var cand = seq.slice(0, a).concat(seq.slice(a, b + 1).reverse(), seq.slice(b + 1));
        if (valid(cand) && total(cand, from, to) + 0.001 < total(seq, from, to)) { seq = cand; improved = true; }
      }
    }
    return seq;
  }
  function endPoint() { return endMode === 'start' ? pos : endMode === 'pin' ? endPt : null; }
  function saveOrder() { try { localStorage.setItem(ORDK, JSON.stringify({ day: FAILK, keys: route.map(function (s) { return s.k; }) })); } catch (e) {} }
  function restoreOrder(list) {
    try { var o = JSON.parse(localStorage.getItem(ORDK) || 'null'); if (!o || o.day !== FAILK) return null; var m = {}; list.forEach(function (s) { m[s.k] = s; });
      var r = o.keys.map(function (k) { return m[k]; }).filter(Boolean); if (r.length !== list.length) { list.forEach(function (s) { if (r.indexOf(s) < 0) r.push(s); }); } return valid(r) ? r : null; } catch (e) { return null; }
  }

  /* ---------- תצוגה ---------- */
  function open() {
    if (ov) return; if (!tok()) { alert('צריך להתחבר כשליח קודם'); return; }
    if (!d.getElementById('arCss')) { var st = d.createElement('style'); st.id = 'arCss'; st.textContent = css; d.head.appendChild(st); }
    ov = d.createElement('div'); ov.id = 'arOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'סידור קו אוטומטי'); ov.setAttribute('data-keep', '');
    ov.innerHTML = '<div id="arMap" role="application" aria-label="מפת המסלול"></div><div class="ar-top"><div class="ar-srch"><button class="ar-x" id="arX" type="button" aria-label="חזרה לאפליקציה" style="background:#eef2ff;color:#2457e6">✕</button><input id="arQ" type="search" placeholder="חיפוש משלוחים" aria-label="חיפוש משלוחים לפי כתובת, שם או מספר"><span class="ic" aria-hidden="true">⇄</span><button class="ar-av" id="arAv" type="button" aria-label="פרופיל"></button></div><div class="ar-ch" id="arCh"></div></div>' +
      '<div class="ar-fab" id="arFab"><button class="sec" type="button" id="arMine">☰ המסלול שלי</button><button class="pri" type="button" id="arAll">⚡ מסלול מהכל</button><button class="sec" type="button" id="arDraw" aria-pressed="false">✏️ ציור אזור</button></div>' +
      '<div class="ar-sh" id="arSh"><div class="ar-grip" id="arGrip" role="button" aria-label="הגדלה או הקטנה"></div><div id="arBody"></div></div>' +
      '<nav class="ar-nav" aria-label="ניווט באפליקציה"><button type="button" data-tab="tasks"><span class="i" aria-hidden="true">☰</span>משימות<span class="bd" id="arBd" hidden></span></button><button type="button" data-tab="map" aria-current="page"><span class="i" aria-hidden="true">🗺️</span>מפה</button><button type="button" class="sc" data-tab="scan" aria-label="סורק"><span class="i" aria-hidden="true">▦</span>סורק</button><button type="button" data-tab="stop"><span class="i" aria-hidden="true">📍</span>עצירה</button><button type="button" data-tab="me"><span class="i" aria-hidden="true">👤</span>פרופיל</button></nav>' +
      '<div id="arToast" role="status" aria-live="polite"></div>';
    d.body.appendChild(ov); d.body.style.overflow = 'hidden'; d.body.classList.add('ar-open');
    d.getElementById('arX').onclick = close;
    d.getElementById('arAll').onclick = function () { area = null; if (lay && lay.area) { map.removeLayer(lay.area); lay.area = null; } tab('map'); plan(true); };
    d.getElementById('arDraw').onclick = toggleDraw;
    d.getElementById('arMine').onclick = function () { tab('tasks'); };
    d.getElementById('arAv').onclick = function () { tab('me'); };
    d.getElementById('arQ').oninput = function () { q = this.value.trim(); if (curTab !== 'tasks') tab('tasks'); else render(); };
    d.getElementById('arGrip').onclick = function () { var sh = d.getElementById('arSh'); sh.style.maxHeight = sh.style.maxHeight === '75vh' ? '28vh' : '75vh'; setSheet(); };
    ov.querySelector('.ar-nav').onclick = function (e) { var b = e.target.closest('button[data-tab]'); if (b) tab(b.getAttribute('data-tab')); };
    d.addEventListener('keydown', onKey);
    initMap(); locate(); load();
  }
  function tab(t) {
    if (t === 'scan') { scan(); return; }
    curTab = t; [].forEach.call(ov.querySelectorAll('.ar-nav button[data-tab]'), function (b) { if (b.getAttribute('data-tab') === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var sh = d.getElementById('arSh'); d.getElementById('arFab').style.display = t === 'map' ? '' : 'none';
    sh.style.maxHeight = t === 'tasks' || t === 'me' ? '75vh' : t === 'stop' ? '60vh' : '40vh';
    if (t === 'stop') { if (route.length) nav(); else { d.getElementById('arBody').innerHTML = '<p class="ar-empty">אין עצירה פעילה. סדרו מסלול במסך המפה.</p>'; setSheet(); } }
    else if (t === 'me') profile(); else render();
  }
  function profile() {
    var dn = doneToday(), f = Object.keys(fails()).length, nm = (me && me.name) || 'שליח';
    d.getElementById('arBody').innerHTML = '<div class="ar-prof"><div class="hd"><span class="ar-av">' + esc(ini(nm)) + '</span><div><b>' + esc(nm) + '</b><small>' + (pos ? 'המיקום שלך פעיל' : 'המיקום לא זמין') + '</small></div></div>' +
      '<div class="ar-stt"><div><b>' + route.length + '</b><small>במסלול</small></div><div><b>' + dn + '</b><small>נמסרו היום</small></div><div><b>' + f + '</b><small>נכשלו היום</small></div></div>' +
      '<div class="ar-g2"><button class="ar-b blue" type="button" id="arRe">↻ רענון משלוחים</button><button class="ar-b" type="button" id="arBk">חזרה לאפליקציה</button></div>' +
      '<div class="ar-g2"><button class="ar-b" type="button" id="arLoc">📍 עדכון מיקום</button><button class="ar-b bad" type="button" id="arClr">איפוס סדר המסלול</button></div>' +
      '<p class="ar-empty" style="font-size:13px">רווחים, תשלומים ועזרה נמצאים בפרופיל באפליקציה הרגילה.</p></div>';
    d.getElementById('arRe').onclick = function () { load(); tab('map'); };
    d.getElementById('arBk').onclick = close;
    d.getElementById('arLoc').onclick = function () { locate(); toast('מעדכנים מיקום…'); };
    d.getElementById('arClr').onclick = function () { try { localStorage.removeItem(ORDK); } catch (e) {} plan(true); tab('map'); };
    setSheet();
  }
  function ini(n) { var p = String(n).trim().split(/\s+/); return (p[0] ? p[0][0] : '') + (p[1] ? p[1][0] : ''); }
  function doneToday() { return orders.filter(function (o) { return o.status === 'delivered' && (o.assignedTo === me.id || (me.id === 'main' && !o.assignedTo)) && (o.history || []).some(function (h) { return h.s === 'delivered' && new Date(h.at).toDateString() === new Date().toDateString(); }); }).length; }
  function close() { if (!ov) return; stopScan(); d.removeEventListener('keydown', onKey); try { map && map.remove(); } catch (e) {} map = null; lay = null; ov.remove(); ov = null; d.body.style.overflow = ''; d.body.classList.remove('ar-open'); }
  function onKey(e) { if (e.key === 'Escape') { if (d.getElementById('arScan')) stopScan(); else close(); } }
  function initMap() {
    if (!window.L) { d.getElementById('arMap').innerHTML = '<p class="ar-empty" style="padding-top:140px">המפה לא נטענה. אפשר עדיין לסדר את המסלול ברשימה למטה.</p>'; return; }
    map = L.map('arMap', { zoomControl: false, attributionControl: true }).setView([31.668, 34.574], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    lay = { g: L.layerGroup().addTo(map) };
  }
  function locate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (p) { pos = { lat: p.coords.latitude, lng: p.coords.longitude }; if (stops.length && !route.length) plan(false); else draw(); }, function () {}, { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 });
  }
  function load() {
    d.getElementById('arBody').innerHTML = '<p class="ar-empty">טוענים את המשלוחים שלך…</p>';
    api('list&n=300').then(function (j) {
      orders = j.orders || []; me = j.me || { id: 'main' }; if (!pos && j.loc && j.loc.lat) pos = { lat: j.loc.lat, lng: j.loc.lng };
      buildStops(); var r = restoreOrder(stops); if (r) { route = r; render(); draw(true); } else plan(true);
    }).catch(function (e) { d.getElementById('arBody').innerHTML = '<p class="ar-empty">' + esc(e.status === 401 ? 'צריך להתחבר מחדש לאפליקציה.' : e.message) + '</p>'; });
  }
  function chips() {
    var all = stops.length, inR = route.length, f = fails(), failed = Object.keys(f).length;
    var dn = doneToday(); var av = d.getElementById('arAv'); if (av) av.textContent = ini((me && me.name) || 'ש'); var bd = d.getElementById('arBd'); if (bd) { bd.textContent = route.length; bd.hidden = !route.length; }
    d.getElementById('arCh').innerHTML = '<button type="button" aria-pressed="' + !area + '" data-c="all">📍 פעילים · ' + all + '</button><button type="button" aria-pressed="false" data-c="route">➤ במסלול · ' + inR + '</button><button type="button" aria-pressed="false" data-c="fail">⊗ נכשלו · ' + failed + '</button><button type="button" aria-pressed="false" data-c="done">✓ נמסרו היום · ' + dn + '</button>';
    
    d.getElementById('arCh').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-c'); if (c === 'all') { area = null; if (lay && lay.area) { map.removeLayer(lay.area); lay.area = null; } plan(true); } else if (c === 'fail') listFails(); else if (c === 'route') { tab('map'); fit(); } else toast('נמסרו היום: ' + dn); };
  }
  function plan(reset) {
    var list = stops.filter(function (s) { return !s.fail && inArea(s); });
    // אם באזור יש מסירה בלי האיסוף שלה – מוסיפים את האיסוף
    list.slice().forEach(function (s) { if (s.dep && !seqHas(list, s.dep)) { var p = stops.filter(function (x) { return x.k === s.dep; })[0]; if (p && !p.fail) list.push(p); } });
    route = optimize(list, pos, endPoint()); cur = 0; saveOrder(); render(); draw(true);
    if (reset && route.length) toast('המסלול סודר: ' + route.length + ' עצירות');
  }
  function sumTxt() {
    var L = total(route, pos, null), toEnd = endPoint() && route.length ? km(route[route.length - 1], endPoint()) : 0, mins = Math.round((L + toEnd) / SPEED * 60 + route.length * SERVICE);
    return { L: L, toEnd: toEnd, t: Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0') };
  }
  function render() {
    chips();
    var b = d.getElementById('arBody'); if (!b) return;
    if (!route.length) {
      b.innerHTML = '<div class="ar-empty">' + (stops.length ? 'אין עצירות באזור שבחרת. לחצו "מסלול מהכל".' : 'אין לך כרגע משלוחים פעילים עם מיקום.<br>משלוחים שלקחת (שובצו, נאספו, בדרך) יופיעו כאן אוטומטית.') + (buildStops.noLoc ? '<br><small>' + buildStops.noLoc + ' עצירות בלי מיקום במפה, ולכן לא נכנסו.</small>' : '') + '</div>';
      setSheet(); return;
    }
    var s = sumTxt();
    b.innerHTML = '<div class="ar-sum"><div class="t"><b>' + route.length + ' עצירות · ' + s.L.toFixed(1) + ' ק"מ · ' + s.t + '</b><small>' + (pos ? 'מתחילים מהמיקום שלך' : 'בלי מיקום: מתחילים מהעצירה הראשונה') + (s.toEnd ? ' · +' + s.toEnd.toFixed(1) + ' ק"מ עד נקודת הסיום' : '') + '</small></div><button class="ar-go" id="arGo" type="button">➤ התחלת מסלול</button></div>' +
      '<div class="ar-opts" role="radiogroup" aria-label="נקודת סיום"><label><input type="radio" name="arEnd" value="none"' + (endMode === 'none' ? ' checked' : '') + '> סיום בעצירה האחרונה</label><label><input type="radio" name="arEnd" value="start"' + (endMode === 'start' ? ' checked' : '') + '> חזרה לנקודת ההתחלה</label><label><input type="radio" name="arEnd" value="pin"' + (endMode === 'pin' ? ' checked' : '') + '> נקודת סיום במפה</label></div>' +
      '<ol class="ar-list" id="arList">' + route.map(function (x, i) {
        if (q && (x.addr + ' ' + x.who + ' ' + x.id).toLowerCase().indexOf(q.toLowerCase()) < 0) return '';
        return '<li data-i="' + i + '"><span class="ar-n' + (x.t === 'p' ? ' pk' : '') + '">' + (i + 1) + '</span><div class="ar-li"><b>' + (x.t === 'p' ? 'איסוף · ' : 'מסירה · ') + esc(x.addr) + '</b><small>' + esc(x.who) + ' · ' + esc(x.id) + (x.o.pkg && x.o.pkg.kind ? ' · ' + esc(x.o.pkg.kind) : '') + '</small></div><div class="ar-mv"><button type="button" data-up="' + i + '" aria-label="להקדים">▲</button><button type="button" data-dn="' + i + '" aria-label="לדחות">▼</button></div></li>';
      }).join('') + '</ol>';
    d.getElementById('arGo').onclick = function () { cur = 0; tab('stop'); };
    [].forEach.call(b.querySelectorAll('input[name=arEnd]'), function (r) { r.onchange = function () { endMode = r.value; if (endMode === 'pin') { toast('לחצו על המפה כדי לבחור נקודת סיום'); pickEnd(); } else plan(false); }; });
    d.getElementById('arList').onclick = function (e) {
      var u = e.target.getAttribute('data-up'), dn = e.target.getAttribute('data-dn');
      if (u != null || dn != null) { var i = +(u != null ? u : dn), j = u != null ? i - 1 : i + 1; if (j < 0 || j >= route.length) return; var c = route.slice(), t = c[i]; c[i] = c[j]; c[j] = t; if (!valid(c)) { toast('אי אפשר: האיסוף צריך להיות לפני המסירה'); return; } route = c; saveOrder(); render(); draw(); return; }
      var li = e.target.closest('li'); if (li) { cur = +li.getAttribute('data-i'); tab('stop'); }
    };
    setSheet();
  }
  function setSheet() { setTimeout(function () { var sh = d.getElementById('arSh'); if (sh && ov) ov.style.setProperty('--sheet', Math.min(sh.offsetHeight, innerHeight * .5) + 'px'); }, 30); }
  function pin(cls, txt) { return L.divIcon({ className: '', html: '<div class="ar-pin ' + cls + '">' + txt + '</div>', iconSize: [40, 40], iconAnchor: [20, 20] }); }
  function draw(fitIt) {
    if (!map) return; lay.g.clearLayers();
    var pts = []; if (pos) { L.marker([pos.lat, pos.lng], { icon: pin('st', '▶'), zIndexOffset: 900 }).addTo(lay.g).bindTooltip('התחלה'); pts.push([pos.lat, pos.lng]); }
    route.forEach(function (s, i) { var m = L.marker([s.lat, s.lng], { icon: pin((s.t === 'p' ? 'pk' : '') + (i === cur && d.getElementById('arCur') ? ' on' : ''), i + 1) }).addTo(lay.g); m.bindTooltip((s.t === 'p' ? 'איסוף: ' : 'מסירה: ') + s.addr); m.on('click', function () { cur = i; tab('stop'); }); pts.push([s.lat, s.lng]); });
    var ep = endPoint(); if (ep && route.length) { L.marker([ep.lat, ep.lng], { icon: pin('en', '⚑') }).addTo(lay.g).bindTooltip('נקודת סיום'); pts.push([ep.lat, ep.lng]); }
    if (pts.length > 1) L.polyline(pts, { color: '#2f6bff', weight: 5, opacity: .85 }).addTo(lay.g);
    if (fitIt && pts.length) fit(pts);
  }
  function fit(pts) { if (!map) return; pts = pts || route.map(function (s) { return [s.lat, s.lng]; }); if (pos) pts.push([pos.lat, pos.lng]); if (pts.length) map.fitBounds(pts, { padding: [60, 60], paddingBottomRight: [20, (innerHeight * .4) | 0], maxZoom: 16 }); }
  function pickEnd() { if (!map) return; map.once('click', function (e) { endPt = { lat: e.latlng.lat, lng: e.latlng.lng }; plan(false); }); }

  /* ---------- ציור אזור ---------- */
  function toggleDraw() {
    if (!map) return; var b = d.getElementById('arDraw');
    if (drawing) { drawing = false; b.setAttribute('aria-pressed', 'false'); map.dragging.enable(); return; }
    drawing = true; b.setAttribute('aria-pressed', 'true'); toast('ציירו באצבע מסביב לעצירות שרוצים'); map.dragging.disable();
    var pts = [], line = null, el = map.getContainer();
    function ll(ev) { var t = ev.touches ? ev.touches[0] : ev, r = el.getBoundingClientRect(); return map.containerPointToLatLng([t.clientX - r.left, t.clientY - r.top]); }
    function down(ev) { pts = [ll(ev)]; if (line) map.removeLayer(line); line = L.polyline(pts, { color: '#ffb020', weight: 4 }).addTo(map); ev.preventDefault(); el.addEventListener('pointermove', move); el.addEventListener('touchmove', move, { passive: false }); }
    function move(ev) { pts.push(ll(ev)); line.setLatLngs(pts); ev.preventDefault(); }
    function up() {
      el.removeEventListener('pointermove', move); el.removeEventListener('touchmove', move); el.removeEventListener('pointerdown', down); el.removeEventListener('touchstart', down); d.removeEventListener('pointerup', up); d.removeEventListener('touchend', up);
      drawing = false; b.setAttribute('aria-pressed', 'false'); map.dragging.enable(); if (line) map.removeLayer(line);
      if (pts.length < 6) { toast('האזור קטן מדי. נסו שוב'); return; }
      area = pts.map(function (p) { return { lat: p.lat, lng: p.lng }; }); if (lay.area) map.removeLayer(lay.area); lay.area = L.polygon(pts, { color: '#ffb020', weight: 2, fillOpacity: .08 }).addTo(map);
      plan(true);
    }
    el.addEventListener('pointerdown', down); el.addEventListener('touchstart', down, { passive: false }); d.addEventListener('pointerup', up); d.addEventListener('touchend', up);
  }

  /* ---------- ניווט עצירה אחר עצירה ---------- */
  function nav() {
    var s = route[cur]; if (!s) { render(); draw(true); toast('🎉 סיימת את כל העצירות במסלול'); return; }
    var b = d.getElementById('arBody'), g = s.lat + ',' + s.lng, ph = String(s.ph || '').replace(/\D/g, '');
    b.innerHTML = '<div class="ar-cur" id="arCur"><span class="k' + (s.t === 'p' ? ' pk' : '') + '">עצירה ' + (cur + 1) + ' מתוך ' + route.length + ' · ' + (s.t === 'p' ? 'איסוף' : 'מסירה') + '</span><h3>' + esc(s.addr) + '</h3><p>' + esc(s.who) + ' · ' + esc(s.id) + (s.o.from && s.t === 'd' && s.o.to.floor ? ' · קומה ' + esc(s.o.to.floor) : '') + (s.o.to && s.t === 'd' && s.o.to.apt ? ' · דירה ' + esc(s.o.to.apt) : '') + '</p>' +
      '<div class="ar-g3"><a class="ar-b blue" href="https://waze.com/ul?ll=' + g + '&navigate=yes" target="_blank" rel="noopener">Waze</a><a class="ar-b blue" href="https://www.google.com/maps/dir/?api=1&destination=' + g + '&travelmode=driving" target="_blank" rel="noopener">Google</a>' + (ph ? '<a class="ar-b" href="tel:' + ph + '">📞 חיוג</a>' : '<span class="ar-b" aria-disabled="true">אין טלפון</span>') + '</div>' +
      '<div class="ar-g2">' + (s.t === 'p' ? '<button class="ar-b pk" type="button" id="arDone">✓ נאסף</button>' : '<button class="ar-b ok" type="button" id="arDone">✓ נמסר</button>') + '<button class="ar-b bad" type="button" id="arFail">✕ לא הצלחתי</button></div>' +
      '<div class="ar-g3"><button class="ar-b" type="button" id="arPrev"' + (cur ? '' : ' disabled') + '>‹ הקודמת</button><button class="ar-b" type="button" id="arList2">☰ הרשימה</button><button class="ar-b" type="button" id="arNext">הבאה ›</button></div>' +
      (route.length > 1 ? '<a class="ar-b" style="margin-top:8px" href="' + gAll() + '" target="_blank" rel="noopener">🗺️ כל המסלול ב-Google Maps</a>' : '') + '</div>';
    d.getElementById('arDone').onclick = function () { mark(s, s.t === 'p' ? 'picked' : 'delivered'); };
    d.getElementById('arFail').onclick = function () { var why = prompt('מה קרה? (לא היה בבית / כתובת שגויה / אחר)', 'לא היה בבית'); if (why == null) return; setFail(s.k, why || 'לא הצליח'); s.fail = why; route.splice(cur, 1); if (s.t === 'p') route = route.filter(function (x) { return x.dep !== s.k; }); saveOrder(); toast('סומן: לא הצליח · ' + (why || '')); nav(); };
    d.getElementById('arPrev').onclick = function () { if (cur) { cur--; nav(); } };
    d.getElementById('arNext').onclick = function () { cur++; nav(); };
    d.getElementById('arList2').onclick = function () { tab('tasks'); draw(true); };
    draw(); if (map) map.setView([s.lat, s.lng], Math.max(map.getZoom(), 15)); setSheet();
  }
  function gAll() {
    var r = route.slice(cur, cur + 10); if (!r.length) return '#';
    var dest = r[r.length - 1], wp = r.slice(0, -1).map(function (s) { return s.lat + ',' + s.lng; }).join('|');
    return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + dest.lat + ',' + dest.lng + (wp ? '&waypoints=' + encodeURIComponent(wp) : '');
  }
  function mark(s, st) {
    if (busy) return; busy = true;
    api('status', { id: s.id, status: st }).then(function (j) {
      var o = j.order; orders = orders.map(function (x) { return x.id === o.id ? o : x; }); s.o = o;
      route.splice(cur, 1); if (st === 'picked') route.forEach(function (x) { if (x.dep === s.k) x.dep = null; });
      stops = stops.filter(function (x) { return x.k !== s.k; }); saveOrder(); toast(st === 'picked' ? '✓ סומן נאסף' : '✓ סומן נמסר'); nav();
    }).catch(function (e) { toast(e.message || 'לא הצלחנו לעדכן'); }).then(function () { busy = false; });
  }
  function listFails() {
    var f = fails(), ks = Object.keys(f), b = d.getElementById('arBody');
    if (!ks.length) { toast('אין עצירות שנכשלו היום'); return; }
    b.innerHTML = '<div class="ar-sum"><div class="t"><b>נכשלו היום · ' + ks.length + '</b><small>אפשר להחזיר למסלול לניסיון נוסף</small></div><button class="ar-go" type="button" id="arBack">חזרה</button></div><ol class="ar-list">' + ks.map(function (k) { var s = stops.filter(function (x) { return x.k === k; })[0]; return '<li><span class="ar-n fl">!</span><div class="ar-li"><b>' + esc(s ? s.addr : k) + '</b><small>' + esc(f[k]) + '</small></div><button class="ar-b" style="min-height:38px;padding:0 12px" type="button" data-rt="' + esc(k) + '">↺ להחזיר</button></li>'; }).join('') + '</ol>';
    d.getElementById('arBack').onclick = function () { render(); };
    b.querySelector('.ar-list').onclick = function (e) { var k = e.target.getAttribute('data-rt'); if (!k) return; setFail(k, null); stops.forEach(function (s) { if (s.k === k) s.fail = null; }); plan(false); };
    setSheet();
  }

  /* ---------- סורק ברקוד / QR ---------- */
  var stream = null, scanT = null;
  function scan() {
    var w = d.createElement('div'); w.id = 'arScan';
    w.innerHTML = '<video playsinline muted></video><div class="fr" aria-hidden="true"></div><p style="margin:0;color:#fff;font-weight:700">סרקו את הברקוד או ה-QR שעל המשלוח</p><form id="arScanF"><input id="arScanIn" placeholder="או הקלידו מספר הזמנה" autocomplete="off"><button class="ar-go" type="submit">חיפוש</button></form><button class="ar-b" type="button" id="arScanX" style="width:min(92vw,420px)">סגירה</button>';
    ov.appendChild(w);
    d.getElementById('arScanX').onclick = stopScan;
    d.getElementById('arScanF').onsubmit = function (e) { e.preventDefault(); found(d.getElementById('arScanIn').value); };
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices) { w.querySelector('video').remove(); w.querySelector('.fr').remove(); w.querySelector('p').textContent = 'הסורק לא נתמך בדפדפן הזה. הקלידו את מספר ההזמנה:'; d.getElementById('arScanIn').focus(); return; }
    var det; try { det = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'code_39', 'ean_13', 'data_matrix'] }); } catch (e) { det = new BarcodeDetector(); }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
      stream = s; var v = w.querySelector('video'); v.srcObject = s; v.play();
      scanT = setInterval(function () { if (v.readyState < 2) return; det.detect(v).then(function (r) { if (r && r[0]) found(r[0].rawValue); }).catch(function () {}); }, 350);
    }).catch(function () { w.querySelector('p').textContent = 'אין גישה למצלמה. הקלידו את מספר ההזמנה:'; });
  }
  function stopScan() { clearInterval(scanT); scanT = null; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; var w = d.getElementById('arScan'); if (w) w.remove(); }
  function found(raw) {
    var m = String(raw || '').toUpperCase().match(/L[A-Z0-9]{6,14}/); var id = m ? m[0] : String(raw || '').trim().toUpperCase();
    if (!id) return; stopScan();
    var i = -1; route.forEach(function (s, j) { if (i < 0 && s.id === id) i = j; });
    if (i >= 0) { cur = i; tab('stop'); if (navigator.vibrate) navigator.vibrate(60); return; }
    var o = orders.filter(function (x) { return x.id === id; })[0];
    if (!o) { toast('המשלוח ' + id + ' לא נמצא אצלך'); return; }
    if (o.status === 'new') { toast(id + ': משלוח פנוי. קודם לוקחים אותו ברשימת המשלוחים'); return; }
    toast(id + ': ' + ({ delivered: 'כבר נמסר', cancelled: 'בוטל' }[o.status] || 'לא במסלול'));
  }

  /* ---------- כפתור פתיחה בלשונית המסלול ---------- */
  function addBtn() {
    if (!d.getElementById('arCss')) { var st = d.createElement('style'); st.id = 'arCss'; st.textContent = css; d.head.appendChild(st); }
    [d.getElementById('cxRoute'), d.querySelector('.cx-pane[data-p="active"]')].forEach(function (r) {
      if (!r || r.querySelector(':scope > .ar-btn-open')) return;
      var b = d.createElement('button'); b.type = 'button'; b.className = 'ar-btn-open'; b.setAttribute('data-autoroute', '');
      b.innerHTML = '<span style="font-size:24px" aria-hidden="true">🗺️</span><span>מצב מפה · סידור קו אוטומטי<small>כל המשלוחים שלך במסלול אחד, עם מפה, סורק וניווט</small></span>';
      r.insertBefore(b, r.firstChild);
    });
  }
  d.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-autoroute]'); if (t) { e.preventDefault(); open(); } });
  function watch() { var r = d.getElementById('cxRoute'); if (!r) return setTimeout(watch, 800); var mo = new MutationObserver(function () { addBtn(); }); [r, d.querySelector('.cx-pane[data-p="active"]')].forEach(function (x) { if (x) mo.observe(x, { childList: true }); }); addBtn(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', watch); else watch();
  window.LironAutoRoute = { open: open, close: close };
})();
