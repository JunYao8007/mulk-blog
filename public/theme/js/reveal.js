(function () {
  'use strict';

  var SELECTOR = [
    '.my-quote',
    '.home-section-title',
    '.recent-year',
    'li.recent-item',
    '.heat-head',
    '.heat-map',
    '.about2-head',
    '.about2-item',
    '.about2-block',
    '.home-posts-label',
    '.yui-card',
    '.life-hero',
    '.life-legend > span',
    '.life-grid',
    '.life-foot',
    '.about-hero',
    '.about-text',
    '.notes-content',
    '.notes-wrap #comments > ol > li.c-item',
    '#markdown-content',
    '.od-head',
    '.od-cat',
    '.od-item',
    'article.posts-in-category',
    /* 首页改版后的结构 */
    '.home-hero',
    '.tl-head',
    '.tl-month',
    '.tl-item',
    '.home-posts-label',
    /* 关于页结构 */
    '.about-title',
    '.about-meta-row',
    '.about-section'
  ].join(',');
  function init() {
    if (window.__armRevealFallback) window.__armRevealFallback();

    var items = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
    if (!items.length) return;

    var fresh = [];
    items.forEach(function (el) {
      if (el.getAttribute('data-reveal-bound') === '1') return;
      if (el.classList.contains('animate-fade-in-up')) return;
      el.setAttribute('data-reveal-bound', '1');
      el.classList.add('reveal-item');

      var parent = el.parentNode;
      var index = parseInt(parent ? parent.getAttribute('data-reveal-index') || '0' : '0', 10);
      if (parent) parent.setAttribute('data-reveal-index', String(index + 1));
      el.style.setProperty('--reveal-delay', Math.min(index, 9) * 70 + 'ms');
      fresh.push(el);
    });

    if (!fresh.length) return;

    /* 取消按视口触发：页面一加载就让所有目标错落播放完，不等滚动 */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        fresh.forEach(function (el) { el.classList.add('is-in'); });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('pjax:complete', init);
  window.addEventListener('loadmore:appended', init);
})();
