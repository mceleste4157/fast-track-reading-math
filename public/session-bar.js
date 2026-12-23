// session-bar.js — the timer that floats at the bottom of every activity page while a Winter Break Plan block is running.
// plan.html starts a block by writing localStorage `planActive_<readerId>` = { date, blockId, label, emoji, minutes, minSecs, secs, goal }.
// This script only ADDS ACTIVE SECONDS to that record: time counts while the page is visible AND the child has tapped or typed in the last 90 seconds (scrolling also counts on story/practice-test/library pages; mouse movement never does).
// It never decides that a block is finished. plan.html does that, from his saved results (see break-plan.js).
(function () {
  var profile = null;
  try { profile = JSON.parse(localStorage.getItem('readerProfile')); } catch (e) {}
  if (!profile || !profile.readerId) return;
  if (/(^|\/)(plan|login)\.html$/.test(location.pathname)) return;     // the plan screen shows its own timer
  if (/(^|\/)checkup\.html$/.test(location.pathname) && !/[?&]round=2(&|$)/.test(location.search)) return;   // the first check-up is not a plan block; the mid-break re-check (round=2) is
  var KEY = 'planActive_' + profile.readerId;
  // Anti-idling (math AND reading): the clock pauses after 90 seconds without a real tap, click or keypress, so he cannot sit and let the timer run.
  // Mouse movement never counts. Scrolling counts only on the pages where he really reads a long passage (story, practice test, library), not on question pages.
  var SCROLLPAGE = /(^|\/)(read|practice-test|library)\.html$/.test(location.pathname), IDLE_MS = 90000;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function localIso() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  var act = load();
  if (!act) return;
  if (act.date !== localIso()) { try { localStorage.removeItem(KEY); } catch (e) {} return; }   // yesterday's block: never carry it over

  var lastInput = Date.now(), lastTick = Date.now(), el = null, esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  (SCROLLPAGE ? ['pointerdown', 'keydown', 'scroll', 'touchstart'] : ['pointerdown', 'keydown', 'touchstart']).forEach(function (ev) { window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true, capture: true }); });

  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad(s % 60); }

  // A small pill in the corner (not a full-width bar) so it never covers the page's buttons. Tap the time to move it to the other corner.
  function build() {
    var css = document.createElement('style');
    css.textContent = '#plan-bar{position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:99999;font-family:Inter,system-ui,sans-serif;background:#1e1b4b;color:#fff;border-radius:999px;padding:5px 6px 5px 12px;box-shadow:0 3px 14px rgba(0,0,0,.3);display:flex;align-items:center;gap:8px;font-size:.78rem;line-height:1.2;opacity:.94}'
      + '#plan-bar.left{right:auto;left:10px}'
      + '#plan-bar .pb-t{font-weight:800;font-size:1rem;font-variant-numeric:tabular-nums;cursor:pointer;white-space:nowrap}'
      + '#plan-bar .pb-s{font-size:.72rem;opacity:.85;white-space:nowrap}'
      + '#plan-bar a{background:#fff;color:#4c1d95;text-decoration:none;font-weight:800;padding:5px 9px;border-radius:999px;white-space:nowrap}'
      + '#plan-bar.ok{background:#047857}#plan-bar.late{background:#78350f}#plan-bar.idle{background:#374151}'
      + 'body{padding-bottom:64px !important}html{scroll-padding-bottom:64px}';
    document.head.appendChild(css);
    el = document.createElement('div'); el.id = 'plan-bar';
    try { if (localStorage.getItem('planBarSide') === 'left') el.className = 'left'; } catch (e) {}
    el.innerHTML = '<span class="pb-t" id="pb-t" title="Tap to move this timer to the other corner">--:--</span><span class="pb-s" id="pb-s"></span><a href="plan.html" title="My plan">📋</a>';
    document.body.appendChild(el);
    document.getElementById('pb-t').addEventListener('click', function () {
      var left = el.classList.toggle('left'); try { localStorage.setItem('planBarSide', left ? 'left' : 'right'); } catch (e) {}
    });
  }

  function paint(idle) {
    if (!el) return;
    var total = act.minutes * 60, left = total - act.secs, enough = act.secs >= act.minSecs, over = act.secs >= total;
    document.getElementById('pb-t').textContent = (idle ? '⏸ ' : '⏱ ') + (over ? '+' + mmss(act.secs - total) : mmss(left));
    var st = idle ? 'Paused: tap or type' : over ? 'Goal not met yet' : enough ? 'Finish the goal' : act.emoji + ' ' + act.label;
    document.getElementById('pb-s').textContent = st;
    el.title = act.label + ' · Goal: ' + act.goal;
    var cls = idle ? 'idle' : over ? 'late' : enough ? 'ok' : '';
    el.className = (cls + (el.classList.contains('left') ? ' left' : '')).trim();
  }

  function tick() {
    var now = Date.now(), dt = Math.min(2500, now - lastTick); lastTick = now;
    var cur = load();
    if (!cur || cur.blockId !== act.blockId || cur.date !== act.date) { if (el) el.remove(); clearInterval(timer); return; }   // plan.html ended the block
    act = cur;                                     // always start from what is saved, so two tabs can never move time backwards
    var idle = document.visibilityState !== 'visible' || now - lastInput > IDLE_MS;
    if (!idle && dt > 0) {
      act.secs = (act.secs || 0) + dt / 1000;
      try { localStorage.setItem(KEY, JSON.stringify(act)); } catch (e) {}
    }
    paint(document.visibilityState === 'visible' && now - lastInput > IDLE_MS);
  }

  function start() { build(); paint(false); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  var timer = setInterval(tick, 1000);
  window.addEventListener('pagehide', function () { var cur = load(); if (cur && cur.blockId === act.blockId) { cur.secs = Math.max(cur.secs || 0, act.secs || 0); try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {} } });
})();
