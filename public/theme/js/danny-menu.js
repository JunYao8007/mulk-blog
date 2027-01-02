/* 浮动胶囊菜单交互 · 弹簧展开 / 点击外部收起 */
(function () {
  var menu = document.getElementById('menu');
  if (!menu || menu.dataset.initialized === 'true') return;
  menu.dataset.initialized = 'true';

  var tooltip = document.getElementById('menu-tooltip');
  var shell = document.getElementById('menu-shell');
  var bar = document.getElementById('menu-bar-layer');
  var panel = document.getElementById('menu-panel-layer');
  var scrim = document.getElementById('menu-scrim');
  var expandBtn = document.getElementById('menu-expand');
  var contactTrigger = document.getElementById('menu-contact-trigger');
  var backTrigger = document.getElementById('menu-back-trigger');
  var mainItems = menu.querySelectorAll('#menu-view-main > li > .menu-list-item');
  var connectItems = menu.querySelectorAll('#menu-view-connect .menu-list-item');

  var EASE = 'cubic-bezier(.4,0,.2,1)';
  var running = [];
  var token = 0;

  function measureVar(name, axis) {
    var probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;';
    probe.style[axis] = 'var(' + name + ')';
    menu.appendChild(probe);
    var val = probe.getBoundingClientRect()[axis];
    probe.remove();
    return val;
  }
  function vars() {
    return {
      barW: measureVar('--menu-bar-width', 'width'),
      barH: measureVar('--menu-bar-height', 'height'),
      panelW: measureVar('--menu-panel-width', 'width'),
      compressW: measureVar('--menu-compress-width', 'width'),
      compressH: measureVar('--menu-compress-height', 'height'),
    };
  }
  function reduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function springEase(bounce) {
    var b = Math.max(0, Math.min(1, bounce || 0));
    if (b < .04) return 'cubic-bezier(.2,.9,.3,1)';
    if (b < .12) return 'cubic-bezier(.28,1.08,.42,1)';
    if (b < .22) return 'cubic-bezier(.34,1.22,.55,1)';
    return 'cubic-bezier(.34,1.42,.6,1)';
  }
  // WAAPI 的时长单位是毫秒；把 CSS 风格的秒值换算成毫秒，并把 spring 转成弹性缓动
  function normalizeTiming(opts) {
    var o = Object.assign({}, opts);
    if (typeof o.duration === 'number' && o.duration > 0 && o.duration <= 10) o.duration = o.duration * 1000;
    if (typeof o.delay === 'number' && o.delay > 0 && o.delay <= 10) o.delay = o.delay * 1000;
    if (o.type === 'spring') {
      var b = o.bounce;
      delete o.type;
      delete o.bounce;
      o.easing = springEase(b);
    }
    return o;
  }
  function anim(el, frames, opts) {
    if (!el || !el.animate) return null;
    var o = normalizeTiming(opts);
    try {
      return el.animate(frames, o);
    } catch (e) {
      var f = Object.assign({}, o);
      delete f.easing;
      f.easing = 'cubic-bezier(.22,1,.36,1)';
      return el.animate(frames, f);
    }
  }
  function track(a) {
    if (a) running.push(a);
    return a;
  }
  function cancelAll() {
    token += 1;
    running.forEach(function (a) {
      try { a.cancel(); } catch (e) {}
    });
    running = [];
  }
  function setPanelEntry(entry) {
    menu.dataset.panelEntry = entry;
    var main = document.getElementById('menu-view-main');
    var connect = document.getElementById('menu-view-connect');
    if (main) main.setAttribute('aria-hidden', String(entry === 'connect'));
    if (connect) connect.setAttribute('aria-hidden', String(entry !== 'connect'));
    hideTooltip();
  }
  function panelHeight(entry) {
    var prev = menu.dataset.panelEntry;
    if (entry && prev !== entry) setPanelEntry(entry);
    var h = panel ? panel.offsetHeight : 0;
    if (entry && prev !== entry) setPanelEntry(prev);
    return h;
  }
  function hideTooltip() {
    if (!tooltip) return;
    tooltip.dataset.open = 'false';
    tooltip.setAttribute('aria-hidden', 'true');
  }
  function showTooltip(btn) {
    if (!tooltip || menu.dataset.state !== 'active') return;
    var label = btn.dataset.tooltip || btn.getAttribute('aria-label');
    if (!label) return;
    tooltip.textContent = label;
    var br = btn.getBoundingClientRect();
    var mr = menu.getBoundingClientRect();
    var half = tooltip.offsetWidth / 2;
    var x = Math.max(half + 8, Math.min(window.innerWidth - half - 8, br.left + br.width / 2));
    tooltip.style.left = (x - mr.left) + 'px';
    tooltip.dataset.open = 'true';
    tooltip.setAttribute('aria-hidden', 'false');
  }
  function settle(el, width, height, a) {
    var myToken = token;
    if (!a) {
      if (el === shell) {
        el.style.width = width + 'px';
        el.style.height = height + 'px';
        el.style.transform = 'none';
      }
      return;
    }
    a.finished.then(function () {
      if (myToken !== token) return;
      if (el === shell) {
        el.style.width = width + 'px';
        el.style.height = height + 'px';
        el.style.transform = 'none';
      }
      try { a.cancel(); } catch (e) {}
    }).catch(function () {});
  }
  function setLayerStyles(state) {
    if (bar) {
      bar.setAttribute('aria-hidden', String(state !== 'active'));
      bar.inert = state !== 'active';
    }
    if (panel) {
      panel.setAttribute('aria-hidden', String(state !== 'expanded'));
      panel.inert = state !== 'expanded';
    }
  }
  function itemsFor(entry) {
    return entry === 'connect' ? connectItems : mainItems;
  }
  function revealItems(items, offset, baseDelay) {
    Array.prototype.forEach.call(items, function (el, i) {
      el.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) {} });
      if (reduced()) {
        el.style.opacity = '1';
        el.style.transform = 'none';
        return;
      }
      track(anim(el, [
        { opacity: 0, transform: 'translateY(' + offset + 'px)' },
        { opacity: 1, transform: 'translateY(0px)' },
      ], {
        delay: baseDelay + i * .02,
        duration: .4,
        type: 'spring',
        bounce: .3,
        fill: 'both',
      }));
    });
  }
  function hideItems(items, offset) {
    Array.prototype.forEach.call(items, function (el) {
      el.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) {} });
      if (reduced()) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(' + offset + 'px)';
        return;
      }
      track(anim(el, [
        { opacity: 1, transform: 'translateY(0px)' },
        { opacity: 0, transform: 'translateY(' + offset + 'px)' },
      ], { duration: .12, easing: EASE, fill: 'both' }));
    });
  }
  function setState(state) {
    if (menu.dataset.state === state) return;
    cancelAll();
    var fromW = shell.offsetWidth;
    var fromH = shell.offsetHeight;
    menu.dataset.state = state;
    if (expandBtn) expandBtn.setAttribute('aria-expanded', String(state === 'expanded'));
    hideTooltip();
    setLayerStyles(state);

    var s = vars();
    var entry = menu.dataset.panelEntry;
    var targetH = state === 'expanded' ? panelHeight(entry) : s.barH;
    var targetW = state === 'expanded' ? s.panelW : s.barW;
    var items = itemsFor(entry);
    var offset = entry === 'connect' ? 16 : 48;
    var myToken = token;

    if (reduced()) {
      shell.style.width = targetW + 'px';
      shell.style.height = targetH + 'px';
      shell.style.transform = 'none';
      if (bar) {
        bar.style.opacity = state === 'active' ? '1' : '0';
        bar.style.filter = 'none';
        bar.style.transform = 'none';
      }
      Array.prototype.forEach.call(items, function (el) {
        el.style.opacity = state === 'expanded' ? '1' : '0';
        el.style.transform = state === 'expanded' ? 'none' : 'translateY(' + offset + 'px)';
      });
      return;
    }

    shell.style.willChange = 'width, height, transform';
    if (state === 'active') {
      shell.style.transform = 'none';
    }

    if (state === 'expanded') {
      revealItems(items, offset, .1);
      track(anim(bar, [
        { opacity: 1, filter: 'blur(0px)', scale: 1 },
        { opacity: 0, filter: 'blur(8px)', scale: .8 },
      ], { duration: .15, easing: EASE, fill: 'forwards' }));
    } else {
      track(anim(bar, [
        { opacity: 0, filter: 'blur(8px)', scale: .8 },
        { opacity: 1, filter: 'blur(0px)', scale: 1 },
      ], { delay: .1, duration: .38, type: 'spring', bounce: .15, fill: 'both' }));
      hideItems(items, offset);
    }

    // 外壳两段式：先压缩，再弹簧展开 / 收起
    var first = track(anim(shell, [
      { width: fromW + 'px', height: fromH + 'px', y: 0 },
      { width: s.compressW + 'px', height: s.compressH + 'px', y: 0 },
    ], { duration: .1, easing: EASE, fill: 'forwards' }));
    if (first) {
      first.finished.then(function () {
        if (myToken !== token) return;
        try { first.cancel(); } catch (e) {}
        var second = track(anim(shell, [
          { width: s.compressW + 'px', height: s.compressH + 'px', y: 0 },
          { width: targetW + 'px', height: targetH + 'px', y: 0 },
        ], {
          duration: .4,
          type: 'spring',
          bounce: state === 'expanded' ? .08 : .15,
          fill: 'forwards',
        }));
        settle(shell, targetW, targetH, second);
      }).catch(function () {});
    }
  }
  function changeEntry(entry) {
    if (menu.dataset.panelEntry === entry) return;
    if (menu.dataset.state !== 'expanded') {
      setPanelEntry(entry);
      return;
    }
    setPanelEntry(entry);
    var s = vars();
    var fromH = shell.offsetHeight;
    var targetH = panelHeight(entry);
    shell.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) {} });
    shell.style.width = s.panelW + 'px';
    shell.style.height = targetH + 'px';
    if (!reduced()) {
      anim(shell, [
        { height: fromH + 'px' },
        { height: targetH + 'px' },
      ], { duration: .32, type: 'spring', bounce: .1 });
    }
    var items = itemsFor(entry);
    revealItems(items, entry === 'connect' ? 16 : 48, .04);
  }
  function collapse() {
    if (menu.dataset.state !== 'expanded') return;
    setState('active');
    setPanelEntry('main');
  }

  if (expandBtn) {
    expandBtn.addEventListener('click', function () {
      if (menu.dataset.state === 'expanded') collapse();
      else {
        setPanelEntry('main');
        setState('expanded');
      }
    });
  }
  if (contactTrigger) {
    contactTrigger.addEventListener('click', function () { changeEntry('connect'); });
  }
  if (backTrigger) {
    backTrigger.addEventListener('click', function () { changeEntry('main'); });
  }
  if (scrim) {
    scrim.addEventListener('click', collapse);
  }
  // 点击页面任意外部区域收起
  document.addEventListener('click', function (e) {
    if (menu.dataset.state === 'expanded' && !menu.contains(e.target)) collapse();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') collapse();
  });
  // 触屏下滑收起
  var touchStartY = 0;
  document.addEventListener('touchstart', function (e) { touchStartY = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (menu.dataset.state === 'expanded' && e.touches[0].clientY - touchStartY > 60) collapse();
  }, { passive: true });
  window.addEventListener('scroll', function () {
    if (menu.dataset.state === 'expanded' && window.matchMedia('(pointer: coarse)').matches) collapse();
  }, { passive: true });
  window.addEventListener('resize', function () {
    if (menu.dataset.state === 'expanded') {
      shell.style.width = vars().panelW + 'px';
      shell.style.height = panelHeight(menu.dataset.panelEntry) + 'px';
    }
  });

  // 图标悬浮提示
  if (bar && window.matchMedia('(any-hover: hover)').matches) {
    bar.querySelectorAll('a[aria-label], button[aria-label]').forEach(function (btn) {
      btn.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'touch') showTooltip(btn);
      });
      btn.addEventListener('pointerleave', hideTooltip);
      btn.addEventListener('focus', function () { showTooltip(btn); });
      btn.addEventListener('blur', hideTooltip);
    });
  }
  // 当前页高亮
  var path = location.pathname.replace(/\/+$/, '') || '/';
  bar && bar.querySelectorAll('a[data-nav-href]').forEach(function (a) {
    var target = a.dataset.navHref;
    if (target === path || (target !== '/' && path.indexOf(target + '/') === 0)) {
      a.classList.add('is-active');
    }
  });
  menu.querySelectorAll('#menu-panel-layer a[data-nav-href]').forEach(function (a) {
    var target = a.dataset.navHref;
    if (target === path || (target !== '/' && path.indexOf(target + '/') === 0)) {
      a.classList.add('is-active');
    }
  });
})();
