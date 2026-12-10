(function () {
  'use strict';

  /* ---------- תפריט ניווט במובייל ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var mq = window.matchMedia('(max-width: 47.99rem)');

  function setOpen(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('.visually-hidden').textContent = open ? 'סגירת תפריט' : 'פתיחת תפריט';
    nav.setAttribute('data-open', open ? 'true' : 'false');
  }

  if (toggle && nav) {
    setOpen(false);
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && mq.matches) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- פתוחים עכשיו? (לפי שעון ישראל) ----------
     שעות לפי דפי זהב – לאשר מול בעל העסק.
     א'-ה' 10:00-23:59 | ו' 10:00 עד כניסת שבת | שבת: ממוצאי שבת עד 23:59 */
  var statusEl = document.querySelector('[data-open-status]');
  if (statusEl) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Jerusalem',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(new Date());
      var get = function (t) { for (var i = 0; i < parts.length; i++) { if (parts[i].type === t) return parts[i].value; } return ''; };
      var day = get('weekday');
      var mins = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
      var OPEN = 10 * 60;
      var CLOSE = 23 * 60 + 59;
      var text, state;

      if (day === 'Sat') {
        state = 'closed'; text = 'שבת שלום · פותחים במוצאי שבת';
      } else if (day === 'Fri') {
        if (mins < OPEN) { state = 'closed'; text = 'סגורים כרגע · פותחים היום ב-10:00'; }
        else { state = 'open'; text = 'היום פתוחים עד כניסת שבת'; }
      } else {
        if (mins < OPEN) { state = 'closed'; text = 'סגורים כרגע · פותחים היום ב-10:00'; }
        else if (mins < CLOSE) { state = 'open'; text = 'פתוחים עכשיו עד 23:59'; }
        else { state = 'closed'; text = 'סגורים כרגע · פותחים מחר ב-10:00'; }
      }
      statusEl.setAttribute('data-state', state);
      statusEl.querySelector('[data-open-text]').textContent = text;
    } catch (err) { /* משאירים את הטקסט הקבוע */ }
  }

  /* ---------- תפריט נגישות ----------
     נבנה כאן כדי שיופיע בכל העמודים. ההעדפות נשמרות בדפדפן בלבד (localStorage).
     האנימציות תמיד פועלות בכניסה לאתר; "עצירת אנימציות" חלה רק על הביקור הנוכחי
     (נדרש לפי WCAG 2.2.2, כי הקישוטים זזים יותר מ-5 שניות). */
  (function () {
    var root = document.documentElement;
    var KEY = 'danielos-a11y';
    var SIZES = [100, 115, 130, 150];
    var state = { size: 0, contrast: false, links: false, font: false };
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) for (var k in state) if (k in saved) state[k] = saved[k];
    } catch (e) {}
    var motionPaused = false;

    var ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4" r="2"/><path d="M4 7.5 12 9l8-1.5.4 2L15 10.8V14l2 7.2-1.9.5L12.8 15h-1.6l-2.3 6.7-1.9-.5L9 14v-3.2L3.6 9.5z"/></svg>';

    var wrap = document.createElement('div');
    wrap.className = 'a11y';
    wrap.innerHTML =
      '<button class="a11y__toggle" type="button" aria-expanded="false" aria-controls="a11y-panel">' + ICON +
        '<span class="visually-hidden">תפריט נגישות</span></button>' +
      '<div class="a11y__panel" id="a11y-panel" role="dialog" aria-modal="false" aria-labelledby="a11y-title" hidden>' +
        '<div class="a11y__head"><h2 id="a11y-title">נגישות</h2>' +
          '<button type="button" class="a11y__close" data-a11y="close"><span aria-hidden="true">✕</span><span class="visually-hidden">סגירת תפריט נגישות</span></button></div>' +
        '<div class="a11y__size" role="group" aria-labelledby="a11y-size-label">' +
          '<span id="a11y-size-label">גודל טקסט: <output data-a11y-size-out>100%</output></span>' +
          '<div><button type="button" data-a11y="smaller" aria-label="הקטנת טקסט">א-</button>' +
          '<button type="button" data-a11y="bigger" aria-label="הגדלת טקסט">א+</button></div></div>' +
        '<button type="button" class="a11y__opt" data-a11y="contrast" aria-pressed="false">ניגודיות גבוהה</button>' +
        '<button type="button" class="a11y__opt" data-a11y="links" aria-pressed="false">הדגשת קישורים</button>' +
        '<button type="button" class="a11y__opt" data-a11y="font" aria-pressed="false">גופן קריא</button>' +
        '<button type="button" class="a11y__opt" data-a11y="motion" aria-pressed="false">עצירת אנימציות</button>' +
        '<button type="button" class="a11y__reset" data-a11y="reset">איפוס הגדרות</button>' +
        '<a class="a11y__link" href="accessibility.html">הצהרת נגישות</a>' +
      '</div>';
    document.body.appendChild(wrap);

    var btn = wrap.querySelector('.a11y__toggle');
    var panel = wrap.querySelector('.a11y__panel');
    var sizeOut = wrap.querySelector('[data-a11y-size-out]');
    var pick = function (n) { return wrap.querySelector('[data-a11y="' + n + '"]'); };

    function apply() {
      root.style.fontSize = state.size ? SIZES[state.size] + '%' : '';
      sizeOut.textContent = SIZES[state.size] + '%';
      pick('smaller').disabled = state.size === 0;
      pick('bigger').disabled = state.size === SIZES.length - 1;
      ['contrast', 'links', 'font'].forEach(function (k) {
        root.classList.toggle('a11y-' + k, !!state[k]);
        pick(k).setAttribute('aria-pressed', state[k] ? 'true' : 'false');
      });
      if (motionPaused) root.setAttribute('data-motion', 'paused');
      else root.removeAttribute('data-motion');
      pick('motion').setAttribute('aria-pressed', motionPaused ? 'true' : 'false');
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }

    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) panel.querySelector('button').focus();
    }

    btn.addEventListener('click', function () { setOpen(panel.hidden); });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a11y]');
      if (!b) return;
      var a = b.getAttribute('data-a11y');
      if (a === 'close') { setOpen(false); btn.focus(); return; }
      if (a === 'bigger') state.size = Math.min(state.size + 1, SIZES.length - 1);
      else if (a === 'smaller') state.size = Math.max(state.size - 1, 0);
      else if (a === 'motion') motionPaused = !motionPaused;
      else if (a === 'reset') { state = { size: 0, contrast: false, links: false, font: false }; motionPaused = false; }
      else state[a] = !state[a];
      apply();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !wrap.contains(e.target)) setOpen(false);
    });
    apply();
  })();
})();
