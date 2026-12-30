/* 首页动态卡片：展开/折叠 + 相对时间格式化 */
(function () {
  'use strict';

  function relTime(iso) {
    var diff = Date.now() - new Date(iso).getTime();
    if (!isFinite(diff)) return '';
    var min = Math.floor(diff / 60000);
    if (min < 1) return '刚刚';
    if (min < 60) return min + '分钟前';
    var h = Math.floor(min / 60);
    if (h < 24) return h + '小时前';
    var d = Math.floor(h / 24);
    if (d < 30) return d + '天前';
    var mo = Math.floor(d / 30);
    if (mo < 12) return mo + '个月前';
    return Math.floor(mo / 12) + '年前';
  }

  function refreshTimes(scope) {
    scope.querySelectorAll('.cross-time[data-date]').forEach(function (el) {
      var t = relTime(el.getAttribute('data-date'));
      if (t) el.textContent = t;
    });
  }

  function bind() {
    refreshTimes(document);

    var box = document.querySelector('[data-moments]');
    if (!box || box.__momentsBound) return;
    box.__momentsBound = true;

    var openBtn = box.querySelector('[data-moments-open]');
    var closeBtn = box.querySelector('[data-moments-close]');
    function setOpen(open) {
      box.classList.toggle('active', open);
      if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (openBtn) openBtn.addEventListener('click', function () { setOpen(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
  window.addEventListener('pjax:complete', bind);
})();
