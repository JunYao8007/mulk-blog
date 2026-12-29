/**
 * 轻量 Pjax：只给标记了 #pjax-main 的内容页启用无刷新切换。
 * 复杂页面（涂鸦墙 / 点单 / 读书 / 随手记等）没有该标记，点击后自动整页刷新，不会出错。
 *
 * 依赖：页面里已加载 header.js（Flowbite），评论区脚本由容器替换后重新执行。
 */
(function () {
  'use strict';

  var MAIN = '#pjax-main';
  var main = document.querySelector(MAIN);
  if (!main) return;

  var COMMON_JS  = ['header.js'];
  var COMMON_CSS = ['header.css', 'comments.css'];
  var loadedJs   = {};   // 容器外已加载的页面级脚本
  var navigating = false;
  var FADE = 160;

  function fileName(url) {
    return (url || '').split('?')[0].split('#')[0].split('/').pop();
  }
  function isCommon(name) {
    var hit = false;
    COMMON_JS.forEach(function (x) { if (name.indexOf(x) >= 0) hit = true; });
    COMMON_CSS.forEach(function (x) { if (name.indexOf(x) >= 0) hit = true; });
    return hit;
  }

  function fadeOut() {
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        main.removeEventListener('transitionend', onEnd);
        resolve();
      }
      function onEnd(e) {
        if (e.target === main && e.propertyName === 'opacity') finish();
      }
      main.addEventListener('transitionend', onEnd);
      main.classList.add('pjax-leaving');
      setTimeout(finish, FADE + 80);
    });
  }

  function fadeIn() {
    main.classList.remove('pjax-leaving');
    main.classList.add('pjax-entering');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { main.classList.remove('pjax-entering'); });
    });
  }

  document.querySelectorAll('script[src]').forEach(function (s) {
    if (!isCommon(fileName(s.src))) loadedJs[s.src] = true;
  });

  /* ---------- 导航高亮 ---------- */
  function highlightNav() {
    function norm(p) {
      p = p.split('?')[0].split('#')[0].replace(/index\.php$/, '').replace(/\/+$/, '');
      return p || '/';
    }
    var cur = norm(location.pathname);
    var hasActive = false;
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      var hit = norm(a.getAttribute('href') || '/') === cur;
      a.classList.toggle('active', hit);
      if (hit) hasActive = true;
    });
    var pill = document.querySelector('.nav-pill');
    if (pill) pill.classList.toggle('is-active', hasActive && cur !== '/');
  }

  /* ---------- 执行一段脚本（容器替换后手动触发） ---------- */
  function runScript(el) {
    if (el.src) {
      var s = document.createElement('script');
      s.src = el.src;
      if (el.async) s.async = true;
      document.body.appendChild(s);
    } else {
      try { new Function(el.textContent || '')(); }
      catch (e) { if (window.console) console.warn('[pjax] inline script error:', e); }
    }
  }

  /* ---------- 切换后重建页面级资源与初始化 ---------- */
  function afterSwap(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');

    document.title = doc.title || document.title;

    /* 页面级 CSS：只补缺失的，切换时不移除，避免样式表重载造成闪动 */
    doc.querySelectorAll('link[rel="stylesheet"]').forEach(function (l) {
      var href = l.href;
      if (document.querySelector('link[rel="stylesheet"][href="' + href + '"]')) return;
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    });

    /* 容器外的页面级 JS：仅加载尚未加载过的 */
    doc.querySelectorAll('script[src]').forEach(function (s) {
      var name = fileName(s.src);
      if (isCommon(name)) return;
      if (!loadedJs[s.src]) {
        loadedJs[s.src] = true;
        var el = document.createElement('script');
        el.src = s.src;
        document.body.appendChild(el);
      }
    });

    /* 容器内的脚本：innerHTML 不会自动执行，这里手动重跑 */
    Array.prototype.forEach.call(main.querySelectorAll('script'), function (el) {
      runScript(el);
    });

    highlightNav();

    /* 评论区 emoji 面板依赖 Flowbite 的 popover；header.js 常驻不重载，需手动重新初始化 */
    if (typeof window.initFlowbite === 'function') {
      try { window.initFlowbite(); } catch (e) {}
    }

    if (window.scrollTo) window.scrollTo(0, 0);
    else document.documentElement.scrollTop = 0;
  }

  /* ---------- 发起一次 Pjax 导航 ---------- */
  function navigate(url, push) {
    if (navigating) return;
    navigating = true;

    var fetched = new Promise(function (resolve, reject) {
      var req = new XMLHttpRequest();
      req.open('GET', url, true);
      req.setRequestHeader('X-PJAX', '1');
      req.onload = function () {
        if (req.status < 200 || req.status >= 300) { reject(new Error('bad status')); return; }
        resolve(req.responseText);
      };
      req.onerror = function () { reject(new Error('network error')); };
      req.send();
    });

    Promise.all([fetched, fadeOut()]).then(function (result) {
      var html = result[0];
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var target = doc.querySelector(MAIN);
      if (!target) throw new Error('no pjax target'); // 复杂页面 → 整页刷新

      main.innerHTML = target.innerHTML;
      if (push) history.pushState({ pjax: true }, '', url);
      afterSwap(html);

      if (window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('pjax:complete', { detail: { url: url } }));
      }
      fadeIn();
      navigating = false;
    }).catch(function () {
      main.classList.remove('pjax-leaving');
      window.location.href = url;
    });
  }

  /* ---------- 拦截站内链接 ---------- */
  document.addEventListener('click', function (e) {
    if (navigating || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (a.hasAttribute('data-pjax-disable') || a.target === '_blank' || a.hasAttribute('download')) return;

    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;

    var url = new URL(href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname.indexOf('/admin') === 0) return;

    e.preventDefault();
    navigate(url.href, true);
  });

  window.addEventListener('popstate', function () {
    if (navigating) return;
    navigate(location.href, false);
  });

  highlightNav();
})();
