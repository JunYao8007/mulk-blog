(function () {
  'use strict';

  var SELECTOR = [
    '.recent-year',
    'li.recent-item',
    '.heat-map',
    '#markdown-content',
    '.home-hero',
    '.tl-head',
    '.tl-item',
    '.about-title',
    '.about-meta-row',
    '.about-section',
    '.greeting-wrap',
    '.bio-text',
    '.post-list-head',
    'ul.post-rows > li',
    '.more-link',
    '#comments .c-item:not(.x-item-hidden)',
    '.nei-wrap h1',
    '.nei-group-title',
    '.nei-contact-item',
    '.nei-apply',
    '.nf-art',
    '.nf-kicker',
    '.nf-title',
    '.nf-desc',
    '.nf-actions',
    '.book-shelf-head',
    '.book-dock',
    '.wr-sec-title',
    '.wr-book' ,
    '.wr-nb'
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
