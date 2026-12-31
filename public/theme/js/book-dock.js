/* 首页书架：鼠标经过封面时轻微放大上浮（同原站 mulk.cn） */
(function () {
  'use strict';
  var dock = document.getElementById('book-dock');
  if (!dock) return;
  var inner = dock.querySelector('.book-dock-inner');
  var items = Array.prototype.slice.call(dock.querySelectorAll('.book-dock-item'));
  if (!inner || !items.length) return;

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var states = items.map(function () { return { x: 1, v: 0 }; });
  var mouseX = Infinity;
  var K = 240, C = 16, MAX = 0.2, LIFT = 6;
  var raf = 0, last = 0;

  function frame(now) {
    var dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    var settled = true;
    items.forEach(function (item, i) {
      var r = item.getBoundingClientRect();
      var dist = mouseX - (r.left + r.width / 2);
      var target = 1 + MAX * Math.max(0, 1 - Math.abs(dist) / 120);
      var s = states[i];
      s.v += (-K * (s.x - target) - C * s.v) * dt;
      s.x += s.v * dt;
      if (s.x < 0.98) { s.x = 0.98; s.v = 0; }
      if (s.x > 1 + MAX + 0.03) { s.x = 1 + MAX + 0.03; s.v = 0; }
      var lift = (s.x - 1) * LIFT / MAX;
      item.style.transform = 'translateY(' + (-lift).toFixed(2) + 'px) scale(' + s.x.toFixed(3) + ')';
      if (Math.abs(s.x - target) > 0.001 || Math.abs(s.v) > 0.001) settled = false;
    });
    if (settled) { raf = 0; return; }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  inner.addEventListener('pointermove', function (e) { mouseX = e.clientX; start(); });
  inner.addEventListener('pointerleave', function () { mouseX = Infinity; start(); });
})();
