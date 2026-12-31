/* 动态页：显示更多 + 图片灯箱 */
(function () {
  'use strict';

  /* 「显示更多」：与文章页同款按钮，每次放出 10 条，放完自动隐藏 */
  var moreWrap = document.querySelector('[data-x-more-wrap]');
  var moreBtn = document.querySelector('[data-x-more-btn]');
  function hideMore() {
    if (!moreWrap) return;
    moreWrap.hidden = true;
    moreWrap.style.display = 'none';
  }
  if (moreBtn) {
    var step = parseInt(moreBtn.getAttribute('data-x-more-step') || '10', 10) || 10;
    if (!document.querySelector('#comments .c-item.x-item-hidden')) hideMore();
    moreBtn.addEventListener('click', function () {
      var hidden = document.querySelectorAll('#comments .c-item.x-item-hidden');
      var n = Math.min(step, hidden.length);
      var shown = [];
      for (var k = 0; k < n; k++) {
        hidden[k].classList.remove('x-item-hidden');
        hidden[k].classList.add('reveal-item');
        hidden[k].style.setProperty('--reveal-delay', (k * 50) + 'ms');
        shown.push(hidden[k]);
      }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          shown.forEach(function (el) { el.classList.add('is-in'); });
        });
      });
      if (n >= hidden.length) hideMore();
    });
  }

  /* 图片灯箱 */
  var lightbox = document.querySelector('.note-lightbox');
  if (!lightbox) return;
  var lbImg = lightbox.querySelector('img');
  var closeBtn = lightbox.querySelector('.note-lightbox-close');
  function open(src) {
    lbImg.src = src;
    lightbox.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    lightbox.classList.remove('show');
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
  }
  closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(); });
  lightbox.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox.classList.contains('show')) close();
  });
  document.querySelectorAll('.note-photos img').forEach(function (img) {
    img.addEventListener('click', function () { open(img.getAttribute('src')); });
  });
})();
