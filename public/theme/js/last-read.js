/* 归档页「已读 / 刚才读到这里」：记录阅读进度，回到列表标记进度（行为同原站 last-read.js） */
(function () {
  'use strict';

  var KEY = 'mulk_last_read_v1';
  var HISTORY = 'mulk_last_read_history_v1';
  var RESTORE = 'mulk_last_read_restore_v1';
  var suppressSaveUntil = 0;

  function normalize(path) {
    try {
      var u = new URL(path, location.href);
      path = u.pathname;
    } catch (e) {}
    path = String(path || '/').split('#')[0].split('?')[0];
    if (path.length > 1) path = path.replace(/\/+$/, '');
    return path || '/';
  }

  function readRecord() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); }
    catch (e) { return null; }
  }
  function writeRecord(rec) {
    try { localStorage.setItem(KEY, JSON.stringify(rec)); }
    catch (e) {}
  }

  function readHistory() {
    try {
      var list = JSON.parse(localStorage.getItem(HISTORY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function touchHistory(rec) {
    var path = normalize(rec.path);
    var list = readHistory().filter(function (item) {
      return item && normalize(item.path) !== path;
    });
    list.unshift({ path: path, title: rec.title, time: rec.time });
    try { localStorage.setItem(HISTORY, JSON.stringify(list.slice(0, 100))); }
    catch (e) {}
  }

  function isPost() {
    return !!document.querySelector('#markdown-content[itemprop="articleBody"]');
  }
  function scrollInfo() {
    var doc = document.documentElement;
    var max = Math.max(0, doc.scrollHeight - window.innerHeight);
    var y = Math.max(0, window.pageYOffset || doc.scrollTop || 0);
    return { y: Math.round(y), ratio: max > 0 ? Math.min(1, y / max) : 0 };
  }

  function save() {
    if (!isPost() || Date.now() < suppressSaveUntil) return;
    var titleEl = document.querySelector('#pjax-main h1') || document.querySelector('h1');
    var info = scrollInfo();
    var rec = {
      path: normalize(location.pathname),
      title: titleEl ? titleEl.textContent.trim() : document.title,
      y: info.y,
      ratio: info.ratio,
      time: Date.now()
    };
    var prev = readRecord();
    writeRecord(rec);
    if (prev && prev.path && normalize(prev.path) !== rec.path) touchHistory(prev);
    touchHistory(rec);
  }

  function restore() {
    if (!isPost()) return;
    var flag = null;
    try { flag = JSON.parse(sessionStorage.getItem(RESTORE) || 'null'); }
    catch (e) {}
    if (!flag || normalize(flag.path) !== normalize(location.pathname)) return;
    try { sessionStorage.removeItem(RESTORE); } catch (e) {}

    var rec = readRecord();
    if (!rec) return;
    suppressSaveUntil = Date.now() + 1200;

    function attempt(i) {
      var doc = document.documentElement;
      var max = Math.max(0, doc.scrollHeight - window.innerHeight);
      var y = (typeof rec.ratio === 'number' && max > 0)
        ? Math.round(rec.ratio * max)
        : (Number(rec.y) || 0);
      window.scrollTo(0, y);
      if (i < 2) setTimeout(function () { attempt(i + 1); }, i === 0 ? 180 : 420);
    }
    requestAnimationFrame(function () { attempt(0); });
  }

  function decorate(root) {
    var latest = readRecord();
    var latestPath = latest && latest.path ? normalize(latest.path) : '';
    var readMap = {};
    readHistory().forEach(function (h) {
      if (h && h.path) readMap[normalize(h.path)] = h;
    });
    if (latestPath) readMap[latestPath] = latest;

    var items = (root || document).querySelectorAll('li.recent-item, ul.post-rows > li');
    items.forEach(function (item) {
      var a = item.querySelector('a.recent-link[itemprop="url"]') || item.querySelector('a[href]');
      if (!a) return;
      var slot = a.querySelector('.recent-badge-slot');
      if (!slot) return;

      var path = normalize(a.getAttribute('href'));
      var state = latestPath === path ? 'latest' : (readMap[path] ? 'read' : '');
      if ((item.getAttribute('data-last-read-state') || '') === state) return;

      slot.innerHTML = '';
      if (!state) {
        item.removeAttribute('data-last-read-state');
        return;
      }
      item.setAttribute('data-last-read-state', state);

      if (state === 'latest') {
        var btn = document.createElement('span');
        btn.className = 'last-read-btn';
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.innerHTML = '<span class="last-read-arrow"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 3.5 3 7l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 7h6a4 4 0 0 1 4 4v1.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>刚才读到这里';
        function go(e) {
          if (e) { e.preventDefault(); e.stopPropagation(); }
          try { sessionStorage.setItem(RESTORE, JSON.stringify({ path: latestPath })); }
          catch (err) {}
          location.href = latestPath;
        }
        btn.addEventListener('click', go);
        btn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') go(e);
        });
        slot.appendChild(btn);
      } else {
        var mark = document.createElement('span');
        mark.className = 'last-read-done';
        mark.textContent = '已读';
        slot.appendChild(mark);
      }
    });
  }

  function init() {
    restore();
    save();
    decorate(document);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  var scrollTimer = null;
  window.addEventListener('scroll', function () {
    if (!isPost()) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(save, 220);
  }, { passive: true });
  window.addEventListener('pagehide', save);

  window.addEventListener('pjax:complete', function () {
    restore();
    save();
    decorate(document);
  });
  window.addEventListener('loadmore:appended', function () { decorate(document); });
})();
