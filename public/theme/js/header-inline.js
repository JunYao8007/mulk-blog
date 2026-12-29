/* 根据当前地址自动高亮对应页面，并同步小圆点颜色 */
        (function () {
            var normalize = function (p) {
                p = p.split('?')[0].split('#')[0];
                p = p.replace(/index\.php$/, '').replace(/\/+$/, '');
                return p || '/';
            };
            var current = normalize(location.pathname);
            var pill = document.querySelector('.nav-pill');
            var hasActive = false;
            document.querySelectorAll('.nav-links a, .side-rail a').forEach(function (a) {
                var href = normalize(a.getAttribute('href') || '/');
                if (current === href) {
                    a.classList.add('active');
                    hasActive = true;
                }
            });
            if (pill && hasActive && current !== '/') pill.classList.add('is-active');
        })();
(function () {
          var rail = document.querySelector('.side-rail');
          if (!rail) return;
          function scrollTop() {
            return window.pageYOffset
              || document.documentElement.scrollTop
              || document.body.scrollTop
              || 0;
          }
          function syncRail() {
            rail.classList.toggle('is-visible', scrollTop() > 40);
          }
          window.addEventListener('scroll', syncRail, { passive: true });
          window.addEventListener('load', syncRail);
          window.addEventListener('resize', syncRail);
          syncRail();

          var toTop = rail.querySelector('.side-to-top');
          if (toTop) {
            toTop.addEventListener('click', function () {
              var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
            });
          }
        })();
(function () {
          var btn = document.querySelector('.notice-btn');
          var panel = document.getElementById('notice-panel');
          var dot = btn ? btn.querySelector('.notice-dot') : null;
          var back = document.querySelector('.back-list-btn');
          if (back) {
            back.addEventListener('click', function (e) {
              e.preventDefault();
              if (window.history.length > 1) window.history.back();
              else window.location.href = '/blog';
            });
          }
          if (!btn || !panel) return;

          /* 红点只在第一次进站显示 */
          var KEY = 'mulk_notice_seen_v2';
          var seen = false;
          try { seen = localStorage.getItem(KEY) === '1'; } catch (err) {}
          if (dot && !seen) {
            dot.classList.add('show');
            try { localStorage.setItem(KEY, '1'); } catch (err) {}
          }

          function isPost() {
            return !!document.querySelector('#markdown-content[itemprop="articleBody"]');
          }
          function sync() {
            var show = !isPost(); // 除文章内容页外，所有页面都显示铃铛
            btn.classList.toggle('notice-hidden', !show);
            panel.classList.toggle('notice-hidden', !show);
            if (!show) panel.classList.remove('show');

            if (back) {
              var post = isPost();
              back.classList.toggle('back-list-hidden', !post);
              back.classList.toggle('show', post);
            }
          }
          function close() { panel.classList.remove('show'); }

          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', sync);
          } else {
            sync();
          }
          window.addEventListener('pjax:complete', sync);

          btn.addEventListener('click', function (e) {
            e.stopPropagation();
            panel.classList.toggle('show');
            if (dot) dot.classList.remove('show');
            try { localStorage.setItem(KEY, '1'); } catch (err) {}
          });
          panel.addEventListener('click', function (e) { e.stopPropagation(); });
          document.addEventListener('click', close);
          document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') close();
          });
        })();
/* 屏蔽 Flowbite 遗留的搜索快捷键：页面已移除搜索框，Ctrl+K / Ctrl+/ 本无对应功能，
   这里在捕获阶段拦掉，避免触发 header.js 里无效的 search-modal 逻辑 */
document.addEventListener('keydown', function (e) {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === '/')) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);
(function () {
    if (window.__noArticleImageZoom) return;
    window.__noArticleImageZoom = true;
    document.addEventListener('click', function (e) {
      var box = document.getElementById('markdown-content');
      if (!box || !box.contains(e.target)) return;
      var img = e.target.closest && e.target.closest('img');
      var link = e.target.closest && e.target.closest('a');
      if (img || (link && link.querySelector('img'))) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  })();
/* 品牌名后的笑脸：点击/悬停时播放摇头眨眼特效 */
  (function () {
    if (window.__navSmileyReady) return;
    window.__navSmileyReady = true;
    var DUR = 760, EASE = 'cubic-bezier(0.45, 0, 0.55, 1)';
    var F = 'translate(0px, 0px) rotate(0deg) scale(1, 1)';
    var T = function (x, y, r, sx, sy) {
      return 'translate(' + x + 'px, ' + y + 'px) rotate(' + r + 'deg) scale(' +
        (sx === undefined ? 1 : sx) + ', ' + (sy === undefined ? (sx === undefined ? 1 : sx) : sy) + ')';
    };
    var I = [0, .14, .7, 1];
    var FRAMES = [
      { part: 'head',
        offset: [0, .14, .28, .42, .56, .7, .84, 1],
        transform: [F, T(0, -1.7, -7), T(0, .2, -2, 1.05, .94), T(0, -1.3, 6),
                    T(0, .2, 2, 1.04, .95), T(0, -.7, -3), T(0, .1, 0, 1.02, .98), F] },
      { part: 'left-eye',  offset: I, transform: [F, T(0, -.2, -6, 1.08, .85), T(0, -.2, -6, 1.08, .85), F] },
      { part: 'right-eye', offset: I, transform: [F, T(0, -.2, 6, 1.08, .85), T(0, -.2, 6, 1.08, .85), F] },
      { part: 'mouth',     offset: I, transform: [F, T(0, 0, 0, 1.04, 1.16), T(0, 0, 0, 1.04, 1.12), F] }
    ];
    function play() {
      var smiley = document.querySelector('.nav-brand .nav-smiley');
      if (!smiley || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      smiley.getAnimations({ subtree: true }).forEach(function (a) { a.finish(); });
      FRAMES.forEach(function (f) {
        var el = smiley.querySelector('[data-smiley-part="' + f.part + '"]');
        if (el && el.animate) el.animate({ offset: f.offset, transform: f.transform, easing: EASE }, DUR);
      });
    }
    document.addEventListener('click', function (e) {
      var brand = e.target.closest && e.target.closest('.nav-brand');
      if (brand) play();
    });
    document.addEventListener('pointerover', function (e) {
      var brand = e.target.closest && e.target.closest('.nav-brand');
      if (brand && (!e.relatedTarget || !brand.contains(e.relatedTarget))) play();
    });
  })();
