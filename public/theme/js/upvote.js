/* 通用点赞：文章页 + 随手记动态，支持「显示更多」追加的新按钮 */
(function () {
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
  function targetOf(btn) {
    var type = btn.dataset.type || 'post';
    var id = btn.dataset.id || btn.dataset.cid || '';
    return { endpoint: btn.dataset.endpoint, type: type, id: id, key: type + ':' + id };
  }

  function initButton(btn) {
    if (!btn || btn.dataset.upvoteInit === '1') return;
    var t = targetOf(btn);
    if (!t.endpoint || !t.id) return;
    btn.dataset.upvoteInit = '1';
    if (voted[t.key]) setVoted(btn, btn.querySelector('.upvote-count').textContent);

    fetch(t.endpoint + '?action=info&type=' + encodeURIComponent(t.type) + '&id=' + encodeURIComponent(t.id), {
      cache: 'no-store',
      credentials: 'same-origin'
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return;
      setCount(btn, d.count);
      if (d.voted) { remember(t.key); setVoted(btn, d.count); }
    }).catch(function () {});
  }

  function initAll() {
    var buttons = document.querySelectorAll('.upvote-btn[data-endpoint]');
    for (var i = 0; i < buttons.length; i++) initButton(buttons[i]);
  }

  if (!window.__mulkUpvoteBound) {
    window.__mulkUpvoteBound = true;
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.upvote-btn[data-endpoint]') : null;
      if (!btn || btn.disabled || btn.dataset.busy === '1') return;
      var t = targetOf(btn);
      if (!t.endpoint || !t.id) return;
      btn.dataset.busy = '1';
      var body = 'action=vote&type=' + encodeURIComponent(t.type) + '&id=' + encodeURIComponent(t.id);
      fetch(t.endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Mulk-Upvote': '1' },
        body: body
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.ok) return;
        setCount(btn, d.count);
        remember(t.key);
        setVoted(btn, d.count);
      }).catch(function () {}).then(function () {
        btn.dataset.busy = '';
      });
    });
    window.addEventListener('loadmore:appended', initAll);
    window.addEventListener('pjax:complete', initAll);
  }

  initAll();
})();
