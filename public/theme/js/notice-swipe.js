(function () {
  'use strict';

  var panel = document.getElementById('notice-panel');
  var btn = document.querySelector('.notice-btn');
  if (!panel) return;

  var KEY = 'mulk_notice_deleted_v1';
  var ACTION = 84;

  var deleted = [];
  try { deleted = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  if (!Array.isArray(deleted)) deleted = [];

  var cards = Array.prototype.slice.call(panel.querySelectorAll('.notice-card'));
  cards.forEach(function (card, i) {
    var id = 'notice-' + i;
    card.setAttribute('data-notice-id', id);

    if (deleted.indexOf(id) > -1) {
      if (card.parentNode) card.parentNode.removeChild(card);
      return;
    }

    var wrap = document.createElement('div');
    wrap.className = 'notice-swipe';
    wrap.setAttribute('data-notice-id', id);

    var actions = document.createElement('div');
    actions.className = 'notice-swipe-actions';
    actions.innerHTML = '<button type="button" class="notice-swipe-delete" aria-label="删除通知">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v5"/><path d="M14 11v5"/></svg>' +
      '<span>删除</span></button>';

    var front = document.createElement('div');
    front.className = 'notice-swipe-front';

    card.parentNode.insertBefore(wrap, card);
    wrap.appendChild(actions);
    wrap.appendChild(front);
    front.appendChild(card);
  });

  function visibleRows() {
    return panel.querySelectorAll('.notice-swipe:not(.removing)');
  }

  function syncEmpty() {
    if (visibleRows().length) return;
    panel.classList.remove('show');
    var dot = btn ? btn.querySelector('.notice-dot') : null;
    if (dot) dot.classList.remove('show');
    // 消息清空后仍保留铃铛，不隐藏入口
  }
  syncEmpty();

  function closeOthers(except) {
    Array.prototype.forEach.call(panel.querySelectorAll('.notice-swipe.open'), function (row) {
      if (row !== except) {
        row.classList.remove('open');
        var f = row.querySelector('.notice-swipe-front');
        if (f) f.style.transform = '';
      }
    });
  }

  function removeNotice(row) {
    if (!row || row.classList.contains('removing')) return;
    var id = row.getAttribute('data-notice-id');
    if (id && deleted.indexOf(id) === -1) {
      deleted.push(id);
      try { localStorage.setItem(KEY, JSON.stringify(deleted)); } catch (e) {}
    }
    row.classList.add('removing');
    setTimeout(function () {
      if (row.parentNode) row.parentNode.removeChild(row);
      syncEmpty();
    }, 300);
  }

  panel.addEventListener('click', function (e) {
    var del = e.target.closest ? e.target.closest('.notice-swipe-delete') : null;
    if (!del) return;
    e.preventDefault();
    e.stopPropagation();
    removeNotice(del.closest('.notice-swipe'));
  });

  var drag = null;

  panel.addEventListener('pointerdown', function (e) {
    var row = e.target.closest ? e.target.closest('.notice-swipe') : null;
    if (!row || row.classList.contains('removing')) return;
    if (e.target.closest && e.target.closest('.notice-swipe-delete')) return;
    if (e.target.closest && e.target.closest('a')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    var front = row.querySelector('.notice-swipe-front');
    if (!front) return;

    var open = row.classList.contains('open');
    drag = {
      row: row,
      front: front,
      x: e.clientX,
      y: e.clientY,
      startOpen: open,
      lastX: open ? -ACTION : 0,
      active: false,
      cancel: false
    };
    try { front.setPointerCapture(e.pointerId); } catch (err) {}
    front.classList.add('dragging');
  });

  panel.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    var dy = e.clientY - drag.y;

    if (!drag.active) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
        drag.cancel = true;
        return;
      }
      if (Math.abs(dx) < 5) return;
      drag.active = true;
      drag.row.classList.add('swiping');
      closeOthers(drag.row);
    }

    var base = drag.startOpen ? -ACTION : 0;
    var x = Math.max(-ACTION, Math.min(0, base + dx));
    drag.lastX = x;
    drag.front.style.transform = 'translateX(' + x + 'px)';
  });

  function endDrag() {
    if (!drag) return;
    var d = drag;
    drag = null;
    d.front.classList.remove('dragging');
    d.row.classList.remove('swiping');

    if (d.cancel) {
      d.front.style.transform = '';
      return;
    }

    if (!d.active) {
      if (d.startOpen) {
        d.row.classList.remove('open');
        d.front.style.transform = '';
      }
      return;
    }

    var shouldOpen = d.lastX <= -ACTION / 2;
    d.row.classList.toggle('open', shouldOpen);
    d.front.style.transform = '';
  }

  panel.addEventListener('pointerup', endDrag);
  panel.addEventListener('pointercancel', endDrag);
})();
