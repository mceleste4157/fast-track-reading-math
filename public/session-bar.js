// session-bar.js — the timer that floats at the bottom of every activity page while a Winter Break Plan block is running.
// plan.html starts a block by writing localStorage `planActive_<readerId>` = { date, blockId, label, emoji, minutes, minSecs, secs, goal }.
// This script only ADDS ACTIVE SECONDS to that record: time counts while the page is visible AND the child has tapped or typed in the last 90 seconds on math pages (3 minutes elsewhere; scrolling counts only on reading pages, mouse movement never does).
// It never decides that a block is finished. plan.html does that, from his saved results (see break-plan.js).
(function () {
  var profile = null;
  try { profile = JSON.parse(localStorage.getItem('readerProfile')); } catch (e) {}
  if (!profile || !profile.readerId) return;
  if (/(^|\/)(plan|login)\.html$/.test(location.pathname)) return;     // the plan screen shows its own timer
  if (/(^|\/)checkup\.html$/.test(location.pathname) && !/[?&]round=2(&|$)/.test(location.search)) return;   // the first check-up is not a plan block; the mid-break re-check (round=2) is
  var KEY = 'planActive_' + profile.readerId;
  // Anti-idling: on math pages only a real tap/click/keypress counts (not mouse movement or scrolling) and the clock pauses after 90 seconds without one,
  // so he cannot just sit and let the timer run. Reading/skills pages allow 3 minutes (reading a passage) and scrolling counts there, but mouse movement never does.
  var MATHPAGE = /(^|\/)(math|math-quiz|math-course|math-results)\.html$/.test(location.pathname), IDLE_MS = MATHPAGE ? 90000 : 180000;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function localIso() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  var act = load();
  if (!act) return;
  if (act.date !== localIso()) { try { localStorage.removeItem(KEY); } catch (e) {} return; }   // yesterday's block: never carry it over

  var lastInput = Date.now(), lastTick = Date.now(), el = null, esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  (MATHPAGE ? ['pointerdown', 'keydown', 'touchstart'] : ['pointerdown', 'keydown', 'scroll', 'touchstart']).forEach(function (ev) { window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true, capture: true }); });

  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad(s % 60); }

  function build() {
    var css = document.createElement('style');
    css.textContent = '#plan-bar{position:fixed;left:0;right:0;bottom:0;z-index:99999;font-family:Inter,system-ui,sans-serif;background:#1e1b4b;color:#fff;padding:8px 12px calc(8px + env(safe-area-inset-bottom));box-shadow:0 -4px 18px rgba(0,0,0,.25);display:flex;align-items:center;gap:12px;font-size:.86rem;line-height:1.3}'
      + '#plan-bar .pb-t{font-weight:800;font-size:1.15rem;min-width:62px;text-align:center;font-variant-numeric:tabular-nums}#plan-bar .pb-m{flex:1;min-width:0}#plan-bar .pb-l{font-weight:800}#plan-bar .pb-g{opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '#plan-bar .pb-bar{height:5px;background:rgba(255,255,255,.2);border-radius:9px;margin-top:5px;overflow:hidden}#plan-bar .pb-bar>i{display:block;height:100%;background:#a78bfa;width:0}'
      + '#plan-bar a{background:#fff;color:#4c1d95;text-decoration:none;font-weight:800;padding:8px 12px;border-radius:10px;white-space:nowrap}'
      + '#plan-bar.ok .pb-bar>i{background:#34d399}#plan-bar.late{background:#78350f}#plan-bar.late .pb-bar>i{background:#fbbf24}#plan-bar.idle{background:#374151}'
      + 'body{padding-bottom:130px !important}html{scroll-padding-bottom:130px}';
    document.head.appendChild(css);
    el = document.createElement('div'); el.id = 'plan-bar';
    el.innerHTML = '<div class="pb-t" id="pb-t">--:--</div><div class="pb-m"><div class="pb-l" id="pb-l"></div><div class="pb-g" id="pb-g"></div><div class="pb-bar"><i id="pb-i"></i></div></div><a href="plan.html">📋 My plan</a>';
    document.body.appendChild(el);
  }

  function paint(idle) {
    if (!el) return;
    var total = act.minutes * 60, left = total - act.secs, enough = act.secs >= act.minSecs, over = act.secs >= total;
    document.getElementById('pb-t').textContent = over ? '+' + mmss(act.secs - total) : mmss(left);
    document.getElementById('pb-i').style.width = Math.min(100, Math.round(100 * act.secs / total)) + '%';
    var l, g;
    if (idle) { l = '⏸ Paused. Tap an answer or type to keep the timer going'; g = act.emoji + ' ' + act.label; }
    else if (over) { l = '⏰ Time is up, but your goal is not met yet'; g = 'Keep going. This block stays open until you meet it: ' + act.goal; }
    else if (enough) { l = act.emoji + ' ' + act.label + ': you can finish once your goal is met'; g = 'Goal: ' + act.goal; }
    else { l = act.emoji + ' ' + act.label; g = 'Goal: ' + act.goal; }
    document.getElementById('pb-l').textContent = l; document.getElementById('pb-g').textContent = g;
    el.className = idle ? 'idle' : over ? 'late' : enough ? 'ok' : '';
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
