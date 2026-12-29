/**
 * 页面切换音效：使用 Cuelume 的 select 音效（Web Audio 实时合成，无音频文件）。
 * 覆盖 Pjax 无刷新切换、站内整页跳转，以及浏览器前进/后退。
 */
import { t as play } from './cuelume-engine.js';

function cue() {
  try { play('select'); } catch (e) {}
}

/* 首次用户手势时唤醒 AudioContext，使之后的前进/后退也能出声 */
function warm() {
  try { play('select', { volume: 0.0001 }); } catch (e) {}
  document.removeEventListener('pointerdown', warm, true);
  document.removeEventListener('keydown', warm, true);
}
document.addEventListener('pointerdown', warm, true);
document.addEventListener('keydown', warm, true);

/* 站内链接点击：在手势内立即播放，避免被浏览器自动播放策略拦掉 */
document.addEventListener('click', function (e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

  var a = e.target.closest ? e.target.closest('a') : null;
  if (!a) return;
  if (a.hasAttribute('data-pjax-disable') || a.target === '_blank' || a.hasAttribute('download')) return;

  var href = a.getAttribute('href') || '';
  if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;

  var url;
  try { url = new URL(href, location.href); } catch (err) { return; }
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.search === location.search) return;

  cue();
}, true);

/* 浏览器前进/后退 */
window.addEventListener('popstate', cue);
