/* 动态页：点赞（本地持久化，样式与交互同原站）+ 图片灯箱 */
(function () {
  'use strict';

  var storeKey = 'mulk_upvoted_v2';
  var voted = {};
  try {
    voted = JSON.parse(localStorage.getItem(storeKey) || '{}');
    if (!voted || typeof voted !== 'object') voted = {};
  } catch (e) { voted = {}; }

  function setCount(btn, n) {
    var el = btn.querySelector('.upvote-count');
    if (el) el.textContent = n;
  }
  function setVoted(btn, n) {
    btn.disabled = true;
    btn.classList.add('voted');
    btn.title = '已赞';
    btn.setAttribute('aria-label', '已赞，当前 ' + n + ' 次');
  }
  function remember(key) {
    voted[key] = 1;
    try { localStorage.setItem(storeKey, JSON.stringify(voted)); } catch (e) {}
  }

  var buttons = document.querySelectorAll('.upvote-btn[data-id]');
  for (var i = 0; i < buttons.length; i++) {
    (function (btn) {
      var key = 'comment:' + btn.getAttribute('data-id');
      var base = parseInt(btn.getAttribute('data-count') || '0', 10) || 0;
      if (voted[key]) {
        setCount(btn, base + 1);
        setVoted(btn, base + 1);
      }
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        setCount(btn, base + 1);
        remember(key);
        setVoted(btn, base + 1);
      });
    })(buttons[i]);
  }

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
      for (var k = 0; k < n; k++) hidden[k].classList.remove('x-item-hidden');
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
