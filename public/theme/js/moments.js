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

  function initLightbox() {
    if (window.__momentsLightboxReady) return;
    window.__momentsLightboxReady = true;

    var box = document.createElement('div');
    box.className = 'moments-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<button type="button" class="ml-close" aria-label="关闭">×</button>' +
      '<button type="button" class="ml-prev" aria-label="上一张">‹</button>' +
      '<button type="button" class="ml-next" aria-label="下一张">›</button>' +
      '<img class="ml-img" alt="">';
    document.body.appendChild(box);

    var img = box.querySelector('.ml-img');
    var urls = [], index = 0;

    function show() {
      img.src = urls[index];
      box.classList.toggle('has-multi', urls.length > 1);
      box.classList.add('show');
      document.body.style.overflow = 'hidden';
    }
    function hide() {
      box.classList.remove('show');
      document.body.style.overflow = '';
      img.removeAttribute('src');
    }
    function step(n) {
      index = (index + n + urls.length) % urls.length;
      show();
    }

    box.querySelector('.ml-close').addEventListener('click', hide);
    box.querySelector('.ml-prev').addEventListener('click', function () { step(-1); });
    box.querySelector('.ml-next').addEventListener('click', function () { step(1); });
    box.addEventListener('click', function (e) { if (e.target === box) hide(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('show')) return;
      if (e.key === 'Escape') hide();
      else if (urls.length > 1 && e.key === 'ArrowLeft') step(-1);
      else if (urls.length > 1 && e.key === 'ArrowRight') step(1);
    });
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest && e.target.closest('[data-lightbox-src]');
      if (!trigger) return;
      e.preventDefault();
      var src = trigger.getAttribute('data-lightbox-src');
      urls = Array.prototype.map.call(
        trigger.parentElement.querySelectorAll('[data-lightbox-src]'),
        function (el) { return el.getAttribute('data-lightbox-src'); }
      );
      var found = urls.indexOf(src);
      index = found >= 0 ? found : 0;
      show();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bind(); initLightbox(); });
  } else {
    bind();
    initLightbox();
  }
  window.addEventListener('pjax:complete', bind);
})();
