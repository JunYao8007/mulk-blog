/* 根据当前地址高亮侧边导航 */
(function () {
  var normalize = function (p) {
    p = p.split('?')[0].split('#')[0];
    p = p.replace(/index\.php$/, '').replace(/\/+$/, '');
    return p || '/';
  };
  var current = normalize(location.pathname);
  document.querySelectorAll('.site-nav a').forEach(function (a) {
    if (current === normalize(a.getAttribute('href') || '/')) a.classList.add('active');
  });
})();

/* 返回顶部：滚动超过一段距离后淡入显示 */
(function () {
  var toTop = document.querySelector('.side-to-top');
  if (!toTop) return;

  function sync() {
    var y = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    toTop.classList.toggle('show', y > 120);
  }
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('load', sync);
  sync();

  toTop.addEventListener('click', function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();

/* 屏蔽文章内图片与链接的默认点击（正文不做灯箱放大） */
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
