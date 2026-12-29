/**
 * 通用「显示更多」：页码计数版（稳定）
 *
 * 页面结构：
 *   [data-more-source]  隐藏的分页条，含当前页信息 .pg-info（形如 "1 / 4"）和「下一页」链接
 *   [data-more-wrap]    按钮容器
 *   [data-more-btn]     按钮
 * data-more-target / data-more-from：要追加的条目选择器与容器选择器
 *
 * 判断是否还有下一页：直接读页码 current / total 计数，不依赖解析返回页的分页条。
 */
(function () {
  'use strict';

  function getNext(nav) {
    if (!nav) return null;
    var as = nav.querySelectorAll('a.pg-btn');
    for (var i = 0; i < as.length; i++) {
      if (/下一页|Next|next/i.test(as[i].textContent)) return as[i];
    }
    for (var j = 0; j < as.length; j++) {
      if (/comment-page|\/page\/\d/i.test(as[j].href)) return as[j];
    }
    return null;
  }

  /* 从 .pg-info 读取 "当前 / 总数" */
  function getPages(nav) {
    var info = nav && nav.querySelector('.pg-info');
    if (!info) return null;
    var m = info.textContent.match(/(\d+)\s*\/\s*(\d+)/);
    return m ? { cur: parseInt(m[1], 10), total: parseInt(m[2], 10) } : null;
  }

  function init(scope) {
    var nav  = scope.querySelector('[data-more-source]');
    var wrap = scope.querySelector('[data-more-wrap]');
    var btn  = scope.querySelector('[data-more-btn]');
    if (!nav || !wrap || !btn) return;

    var targetSel = btn.getAttribute('data-more-target') || 'li';
    var fromSel   = btn.getAttribute('data-more-from')   || '#comments > ol';
    var originalText = btn.textContent;

    var next  = getNext(nav);
    var pages = getPages(nav);

    function hideMore() {
      next = null;
      wrap.hidden = true;
      wrap.style.display = 'none';
      btn.disabled = true;
      btn.textContent = originalText;
    }

    if (!next) { hideMore(); return; }
    wrap.hidden = false;
    wrap.style.display = '';

    btn.addEventListener('click', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      if (!next) return;
      btn.disabled = true;
      btn.textContent = '加载中';

      /* 超时保护：8 秒还没完成就恢复按钮，避免永远卡在"加载中" */
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        btn.disabled = false;
        btn.textContent = '加载失败，点击重试';
      }, 8000);

      fetch(next.href, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          if (done) return;
          done = true;
          clearTimeout(timer);

          var doc = new DOMParser().parseFromString(html, 'text/html');
          var list = doc.querySelector(fromSel);
          var items = list ? list.querySelectorAll(targetSel) : [];
          var curList = document.querySelector(fromSel);
          if (curList && items.length) {
            items.forEach(function (el) { curList.appendChild(el); });
          } else if (items.length) {
            var cur = scope.querySelector(targetSel);
            if (cur && cur.parentNode) items.forEach(function (el) { cur.parentNode.appendChild(el); });
          }

          if (items.length && window.dispatchEvent) {
            window.dispatchEvent(new CustomEvent('loadmore:appended', { detail: { items: items.length } }));
          }

          /* 页码计数：当前页 +1，达到总数则彻底隐藏按钮 */
          var returnedPages = getPages(doc.querySelector('[data-more-source]'));
          if (returnedPages) pages = returnedPages;
          else if (pages) pages.cur += 1;

          if (!items.length || (pages && pages.cur >= pages.total)) {
            hideMore();
            return;
          }

          /* 兜底：仍尝试从返回页取下一页链接 */
          next = getNext(doc.querySelector('[data-more-source]'));
          if (!next) {
            hideMore();
          } else {
            btn.disabled = false;
            btn.textContent = originalText;
          }
        })
        .catch(function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          btn.disabled = false;
          btn.textContent = '加载失败，点击重试';
        });
    });
  }

  function boot() {
    var wraps = document.querySelectorAll('[data-more-wrap]');
    Array.prototype.forEach.call(wraps, function (wrap) {
      if (wrap.__moreInited) return;
      var scope = wrap.parentNode;
      if (scope) {
        wrap.__moreInited = true;
        init(scope);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('pjax:complete', boot);
})();
