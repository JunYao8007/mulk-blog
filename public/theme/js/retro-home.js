/* 首页复古 Macintosh 交互：手写签名循环 + 电源线物理 + 开关机/换色 */
(function () {
  'use strict';

  var reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return reducedQuery.matches; };
  var point = function (e) {
    var r = document.body.getBoundingClientRect();
    return { x: e.clientX - r.x, y: e.clientY - r.y };
  };
  var rect = function (el) {
    var r = el.getBoundingClientRect();
    var p = point({ clientX: r.left, clientY: r.top });
    return { left: p.x, top: p.y, right: p.x + r.width, width: r.width, height: r.height };
  };

  /* 1. 手写签名循环播放 */
  var hwBtn = document.getElementById('handwriting-btn');
  var strokes = Array.prototype.slice.call(document.querySelectorAll('.hw-stroke'));
  var hwTimers = [];
  function clearHwTimers() {
    hwTimers.forEach(clearTimeout);
    hwTimers = [];
  }
  function playHandwriting() {
    clearHwTimers();
    if (reduced()) {
      strokes.forEach(function (s) {
        s.style.cssText = 'transition:none;opacity:1;stroke-dashoffset:0';
      });
      return;
    }
    strokes.forEach(function (s) {
      var len = s.getTotalLength();
      s.style.transition = 'none';
      s.style.opacity = '1';
      s.style.strokeDasharray = (len + 1) + '';
      s.style.strokeDashoffset = (len + 1) + '';
    });
    void hwBtn.offsetWidth;
    var t = 120;
    strokes.forEach(function (s) {
      var len = s.getTotalLength();
      var dur = Math.max(85, Math.min(270, len * 6.8));
      (function (stroke, delay, duration) {
        hwTimers.push(setTimeout(function () {
          stroke.style.transition = 'stroke-dashoffset ' + duration + 'ms cubic-bezier(0.32, 0.04, 0.28, 1)';
          stroke.style.strokeDashoffset = '0';
        }, delay));
      })(s, t, dur);
      t += dur * 0.78;
    });
    var fadeAt = t + 4200;
    hwTimers.push(setTimeout(function () {
      strokes.forEach(function (s) {
        s.style.transition = 'opacity 420ms ease';
        s.style.opacity = '0';
      });
    }, fadeAt));
    hwTimers.push(setTimeout(playHandwriting, fadeAt + 650));
  }
  if (hwBtn && strokes.length) {
    hwBtn.addEventListener('click', playHandwriting);
    playHandwriting();
  }

  /* 2. Macintosh + 电源线物理 */
  var wrapper = document.getElementById('mac-wrapper');
  var body = document.getElementById('mac-body');
  var screen = document.getElementById('mac-crt-screen');
  var flashEl = document.getElementById('mac-crt-flash');
  var outlet = document.getElementById('wall-outlet');
  var reconnectBtn = document.getElementById('reconnect-btn');
  var cordConnected = document.getElementById('cord-connected');
  var cordOutletTail = document.getElementById('cord-outlet-tail');
  var cordMacTail = document.getElementById('cord-mac-tail');
  if (!wrapper || !body || !screen || !outlet || !reconnectBtn) return;

  var TINTS = ['cyan', 'green', 'amber', 'mono'];
  var tintIndex = 0;
  var powered = true;
  var connected = true;
  var dragId = null;
  var reconnecting = false;
  var reconnectTimer = null;
  var dx = 0, dy = 0, vx = 0, vy = 0;
  var outletAngle = 0, outletVel = 0;
  var macAngle = 0, macVel = 0;
  var cordSag = 22, cordSagVel = 0;
  var prevDx = 0;
  var travel = 0, startX = 0, startY = 0, baseX = 0, baseY = 0;
  var UNPLUG_DIST = 280;
  var frameId = 0, wakeUntil = 0, lastTime = performance.now();

  function flash(kind) {
    flashEl.classList.remove('play-off', 'play-on');
    void flashEl.offsetWidth;
    flashEl.classList.add(kind === 'off' ? 'play-off' : 'play-on');
  }
  function setPower(on) {
    if (powered === on) return;
    powered = on;
    outlet.setAttribute('aria-pressed', String(on));
    if (on) {
      screen.classList.remove('is-off');
      outlet.classList.remove('is-off');
      flash('on');
    } else {
      screen.classList.add('is-off');
      outlet.classList.add('is-off');
      flash('off');
    }
  }
  function cycleTint() {
    if (!powered || !connected) return;
    tintIndex = (tintIndex + 1) % TINTS.length;
    screen.setAttribute('data-tint', TINTS[tintIndex]);
    screen.classList.remove('is-glitching');
    void screen.offsetWidth;
    screen.classList.add('is-glitching');
  }
  function unplug() {
    if (!powered || !connected) return;
    clearTimeout(reconnectTimer);
    connected = false;
    setPower(false);
    outlet.classList.add('is-unplugged');
    outlet.setAttribute('aria-label', '重新连接电源');
    reconnectBtn.tabIndex = 0;
    reconnectBtn.classList.add('is-visible');
    outletAngle = 0;
    outletVel = dx < 0 ? -0.045 : 0.045;
    macAngle = 0;
    macVel = dx < 0 ? 0.05 : -0.05;
    cordConnected.style.display = 'none';
    cordOutletTail.style.display = 'block';
    cordMacTail.style.display = 'block';
    wake();
  }
  function reconnect() {
    if (connected || reconnecting) return;
    reconnectBtn.classList.remove('is-visible');
    reconnectBtn.tabIndex = -1;
    reconnecting = true;
    wake();
  }

  outlet.addEventListener('click', function () {
    if (!connected) { reconnect(); return; }
    clearTimeout(reconnectTimer);
    setPower(!powered);
  });
  reconnectBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    reconnect();
  });

  wrapper.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || dragId !== null || reconnectBtn.contains(e.target)) return;
    e.preventDefault();
    dragId = e.pointerId;
    reconnecting = false;
    travel = 0;
    startX = point(e).x;
    startY = point(e).y;
    baseX = dx;
    baseY = dy;
    wrapper.classList.add('is-pressing');
    if (e.isTrusted && wrapper.setPointerCapture) wrapper.setPointerCapture(e.pointerId);
    wake();
  });
  wrapper.addEventListener('pointermove', function (e) {
    if (dragId !== e.pointerId) return;
    var p = point(e);
    var mx = p.x - startX;
    var my = p.y - startY;
    travel = Math.hypot(mx, my);
    if (travel > 5) {
      wrapper.classList.remove('is-pressing');
      wrapper.classList.add('is-dragging');
      dx = baseX + mx;
      dy = baseY + my;
      var stage = rect(wrapper.parentElement);
      var page = rect(document.body);
      var limit = Math.max(225, page.width * 0.42);
      var minX = Math.max(-limit, 36 - stage.left - wrapper.offsetWidth);
      var maxX = Math.min(limit, page.width - stage.left - 36);
      dx = Math.max(minX, Math.min(maxX, dx));
      dy = Math.max(-70, Math.min(220, page.height - (stage.top - page.top) - 56, dy));
      if (connected && Math.hypot(dx, dy) > UNPLUG_DIST) unplug();
      wake();
    }
  });
  function endDrag(e) {
    if (dragId !== e.pointerId) return;
    dragId = null;
    wrapper.classList.remove('is-dragging', 'is-pressing');
    if (wrapper.hasPointerCapture && wrapper.hasPointerCapture(e.pointerId)) {
      wrapper.releasePointerCapture(e.pointerId);
    }
    if (e.type === 'pointerup' && travel <= 5) {
      cycleTint();
    } else if (connected) {
      reconnecting = true;
    } else if (!reconnecting) {
      reconnectBtn.classList.add('is-visible');
      reconnectBtn.tabIndex = 0;
    }
    wake();
  }
  wrapper.addEventListener('pointerup', endDrag);
  wrapper.addEventListener('pointercancel', endDrag);
  wrapper.addEventListener('lostpointercapture', endDrag);
  body.addEventListener('keydown', function (e) {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    if (connected) cycleTint();
    else reconnect();
  });

  function wake() {
    if (reduced()) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      tick(performance.now());
      return;
    }
    wakeUntil = performance.now() + 700;
    if (!frameId) frameId = requestAnimationFrame(tick);
  }

  function tick(now) {
    frameId = 0;
    var isReduced = reduced();
    var dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
    lastTime = now;

    if (reconnecting && dragId === null) {
      vx = (vx + (0 - dx) * 0.14) * 0.76;
      vy = (vy + (0 - dy) * 0.14) * 0.76;
      dx += vx;
      dy += vy;
      if (isReduced || (Math.hypot(dx, dy) < 0.6 && Math.hypot(vx, vy) < 0.25)) {
        dx = 0; dy = 0; vx = 0; vy = 0;
        reconnecting = false;
        connected = true;
        outlet.classList.remove('is-unplugged');
        outlet.setAttribute('aria-label', '切换 Macintosh 电源');
        cordConnected.style.display = 'block';
        cordOutletTail.style.display = 'none';
        cordMacTail.style.display = 'none';
        cordSag = 32;
        cordSagVel = -2.2;
        if (isReduced) setPower(!powered);
        else reconnectTimer = setTimeout(function () {
          if (connected) setPower(!powered);
        }, 220);
      }
    }
    wrapper.style.transform = 'translate3d(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px, 0)';

    var macRect = rect(wrapper);
    var outletRect = rect(outlet);
    var macPlugX = macRect.right - 2;
    var macPlugY = macRect.top + macRect.height * 0.52;
    var outletX = outletRect.left + outletRect.width / 2;
    var outletY = outletRect.top + outletRect.height / 2 + 2;

    if (connected) {
      var span = Math.hypot(outletX - macPlugX, outletY - macPlugY);
      var sagTarget = 5 + Math.max(0, 1 - span / 260) * 24;
      cordSagVel = (cordSagVel + (sagTarget - cordSag) * 0.18) * 0.78;
      cordSag = isReduced ? sagTarget : cordSag + cordSagVel;
      var midX = (macPlugX + outletX) / 2;
      var lowY = Math.max(macPlugY, outletY) + cordSag;
      cordConnected.setAttribute('d',
        'M ' + macPlugX.toFixed(1) + ' ' + macPlugY.toFixed(1) +
        ' Q ' + midX.toFixed(1) + ' ' + lowY.toFixed(1) +
        ' ' + outletX.toFixed(1) + ' ' + outletY.toFixed(1));
    } else {
      /* 断开后两段线自然垂下，只做小幅阻尼摆动，不再绕着接口旋转 */
      outletVel = (outletVel - outletAngle * 0.08) * 0.9;
      outletAngle = isReduced ? 0 : Math.max(-0.45, Math.min(0.45, outletAngle + outletVel));
      var outletRadius = 84;
      var ex = outletX + Math.sin(outletAngle) * outletRadius;
      var ey = outletY + Math.cos(outletAngle) * outletRadius;
      var ecx = outletX + Math.sin(outletAngle * 0.5) * (outletRadius * 0.5);
      var ecy = outletY + outletRadius * 0.52;
      cordOutletTail.setAttribute('d',
        'M ' + outletX.toFixed(1) + ' ' + outletY.toFixed(1) +
        ' Q ' + ecx.toFixed(1) + ' ' + ecy.toFixed(1) +
        ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1));

      var deltaX = dx - prevDx;
      macVel = (macVel - macAngle * 0.08 - deltaX * 0.0005) * 0.88;
      macAngle = isReduced ? 0 : Math.max(-0.45, Math.min(0.45, macAngle + macVel));
      var macRadius = 78;
      var mx = macPlugX + Math.sin(macAngle) * macRadius;
      var my = macPlugY + Math.cos(macAngle) * macRadius;
      var mcx = macPlugX + Math.sin(macAngle * 0.55) * (macRadius * 0.5);
      var mcy = macPlugY + macRadius * 0.52;
      cordMacTail.setAttribute('d',
        'M ' + macPlugX.toFixed(1) + ' ' + macPlugY.toFixed(1) +
        ' Q ' + mcx.toFixed(1) + ' ' + mcy.toFixed(1) +
        ' ' + mx.toFixed(1) + ' ' + my.toFixed(1));
    }
    prevDx = dx;

    if (!isReduced && (reconnecting || now < wakeUntil)) {
      frameId = requestAnimationFrame(tick);
    }
  }

  new ResizeObserver(wake).observe(document.body);
  window.addEventListener('scroll', wake, { passive: true });
  reducedQuery.addEventListener('change', function () {
    playHandwriting();
    wake();
  });
  wake();
})();
