/* לירון מהיר לי והפצה · הודעת פרטיות ליד כל טופס + הסכמה נפרדת לדיוור שיווקי
   חוק הגנת הפרטיות (סעיף 11, תיקון 13) · חוק התקשורת (סעיף 30א) */
(function () {
  'use strict';
  var BIZ = { name: 'לירון מהיר לי והפצה', id: 'ח.פ 206085441', city: 'אשקלון', phone: '052-5068475', email: 'lironbenking1995@gmail.com' };
  var API = '/.netlify/functions/app-api';
  var KINDS = {
    order: ['כדי לבצע את המשלוח, לחשב מחיר, לגבות תשלום ולעדכן אתכם ואת הנמען', 'לשליח שמבצע את המשלוח, לספק הסליקה HYP (אם משלמים באשראי) ולשירותי האחסון של האתר'],
    payproof: ['כדי לבדוק את התשלום ולשייך אותו להזמנה שלכם. הצילום נשמר כרשומה חשבונאית', 'רק לצוות לירון מהיר לי והפצה, דרך וואטסאפ ושירותי האחסון של האתר'],
    lead: ['כדי לחזור אליכם עם הצעה ומענה לפנייה', 'רק לצוות לירון מהיר לי והפצה, דרך וואטסאפ ושירותי האחסון של האתר'],
    biz: ['כדי לחזור אליכם עם הצעה לעסק ולפתוח כרטיס לקוח אם תבחרו', 'רק לצוות לירון מהיר לי והפצה, דרך וואטסאפ ושירותי האחסון של האתר'],
    review: ['כדי לפרסם את הביקורת באתר (שם, עיר, דירוג ותוכן). הטלפון משמש רק לאימות ולא מתפרסם', 'הביקורת מתפרסמת באתר אחרי אישור. הטלפון לא מועבר לאף אחד'],
    account: ['כדי לפתוח ולנהל את חשבון הלקוח, הזמנות, חיובים ונציגים', 'לשליחים שמבצעים את המשלוחים שלכם, לספק הסליקה ולשירותי האחסון של האתר'],
    courier: ['כדי לבדוק את המועמדות ולנהל את העבודה כשליח, כולל מיקום בזמן משלוח פעיל', 'רק לצוות הניהול של לירון מהיר לי והפצה ולשירותי האחסון של האתר'],
    sites: ['כדי להכין לכם הצעת מחיר לבניית אתר', 'ההודעה נפתחת אצלכם בוואטסאפ ונשלחת רק ללירון'],
    shop: ['כדי לבצע את ההזמנה, את המשלוח ואת התשלום', 'לעסק שממנו הזמנתם, לשליח ולספק הסליקה'],
    cancel: ['כדי לטפל בבקשת הביטול ולשלוח לכם אישור', 'רק לצוות לירון מהיר לי והפצה']
  };
  var MKT = 'אני מסכים/ה לקבל מלירון מהיר לי והפצה עדכונים, מבצעים והטבות (דברי פרסומת) בוואטסאפ, SMS ומייל. לא חובה, ואפשר להסיר בכל רגע.';

  function css() {
    if (document.getElementById('pvCss')) return;
    var st = document.createElement('style'); st.id = 'pvCss';
    st.textContent = '.pv-box{margin:12px 0 6px;font-size:.84rem;line-height:1.55;text-align:right}' +
      '.pv-note{margin:0 0 8px;padding:9px 12px;border-radius:10px;background:rgba(127,127,127,.09);border:1px solid rgba(127,127,127,.22);color:inherit;opacity:.92}' +
      '.pv-note b{font-weight:800}.pv-note a{color:inherit;text-decoration:underline;font-weight:700}' +
      '.pv-mkt{display:flex!important;gap:9px;align-items:flex-start;cursor:pointer;margin:0!important;font-weight:500!important;font-size:.86rem!important;color:inherit!important}' +
      '.pv-mkt input{width:19px!important;height:19px!important;min-width:19px;margin:2px 0 0!important;flex:none;accent-color:#16a34a}';
    document.head.appendChild(st);
  }

  function render(box) {
    if (box.getAttribute('data-pv-done')) return; box.setAttribute('data-pv-done', '1');
    var k = KINDS[box.getAttribute('data-pv')] || KINDS.lead;
    box.classList.add('pv-box');
    var html = '<p class="pv-note"><b>למה אנחנו מבקשים את הפרטים:</b> ' + k[0] + '. ' +
      '<b>למי הם מועברים:</b> ' + k[1] + '. לא מוכרים מידע לאף אחד. ' +
      'מסירת הפרטים לא חובה לפי חוק, אבל בלעדיהם לא נוכל לטפל בבקשה. ' +
      '<b>לעיון, תיקון או מחיקה:</b> <a href="mailto:' + BIZ.email + '">' + BIZ.email + '</a> או וואטסאפ ' + BIZ.phone + '. ' +
      '<a href="/privacy.html" target="_blank" rel="noopener">מדיניות הפרטיות</a></p>';
    if (box.getAttribute('data-pv-mkt') !== 'no') html += '<label class="pv-mkt"><input type="checkbox" data-mkt><span>' + MKT + '</span></label>';
    box.innerHTML = html;
  }

  function scopeOf(box) { return box.closest('[data-pv-scope]') || box.closest('form') || box.parentNode; }
  function val(scope, sel) { var el = scope.querySelector(sel); return el && el.value ? String(el.value).trim() : ''; }
  var sent = {};
  function optin(box) {
    var cb = box.querySelector('input[data-mkt]'); if (!cb || !cb.checked) return;
    var sc = scopeOf(box), f = (box.getAttribute('data-pv-fields') || '').split(','), D = document;
    var phone = f[1] ? val(D, f[1]) : (val(sc, '[data-pv-phone]') || val(sc, 'input[type=tel]'));
    var email = f[2] ? val(D, f[2]) : (val(sc, '[data-pv-email]') || val(sc, 'input[type=email]'));
    var name = f[0] ? val(D, f[0]) : (val(sc, '[data-pv-name]') || val(sc, 'input[autocomplete=name]') || val(sc, 'input[name=name]'));
    var d = phone.replace(/\D/g, '');
    if (!/^(0|972)5\d{8}$/.test(d) && !/@/.test(email)) return;
    var key = d + '|' + email; if (sent[key]) return; sent[key] = 1;
    try {
      fetch(API + '?a=mkt-optin', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: name, phone: phone, email: email, src: box.getAttribute('data-pv') + ':' + location.pathname, text: MKT }) }).catch(function () {});
    } catch (e) {}
  }

  function trigger(target) {
    var boxes = document.querySelectorAll('[data-pv]');
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i], sc = scopeOf(b), ps = b.closest('[data-pv-scope]'), sel = ps ? ps.getAttribute('data-pv-submit') : '';
      var own = b.getAttribute('data-pv-submit');
      if (own) { if (target.tagName !== 'FORM' && target.matches(own)) optin(b); continue; }
      if (target.tagName === 'FORM') { if (target.contains(b)) optin(b); }
      else if (sel && ps.contains(target) && target.matches(sel)) optin(b);
    }
  }

  function init() { css(); var b = document.querySelectorAll('[data-pv]'); for (var i = 0; i < b.length; i++) render(b[i]); }
  document.addEventListener('submit', function (e) { trigger(e.target); }, true);
  document.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target.closest('button,a') : null; if (t) trigger(t); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  /* טפסים שנבנים אחרי הטעינה (אפליקציה) */
  if ('MutationObserver' in window) new MutationObserver(function () { var b = document.querySelectorAll('[data-pv]:not([data-pv-done])'); if (b.length) init(); }).observe(document.documentElement, { childList: true, subtree: true });
  window.LironConsent = { BIZ: BIZ, init: init };
})();
