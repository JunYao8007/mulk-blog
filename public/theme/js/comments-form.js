/* 评论表单：资料存 localStorage，填好后上方显示 头像 + 名字，点击可重新编辑 */
(function () {
  var form = document.getElementById('comment-form');
  if (!form) return;

  var KEY = 'mulk_comment_profile_v1';
  var fields  = document.getElementById('c-fields');
  var preview = document.getElementById('c-profile-preview');
  var pAvatar = document.getElementById('c-profile-avatar');
  var pName   = document.getElementById('c-profile-name');
  var ta      = document.getElementById('comment-textarea');
  var author  = form.querySelector('input[name="author"]');
  var mail    = form.querySelector('input[name="mail"]');
  var url     = form.querySelector('input[name="url"]');

  /* 主题目录：从 comments.css 的地址反推（它在 css/ 子目录，去掉末尾的 css/ 得到主题根） */
  var link = document.querySelector('link[href*="comments.css"]');
  var base = link ? link.getAttribute('href').split('?')[0].replace('comments.css', '').replace(/css\/$/, '') : '';

  function avatarSrc(m) {
    m = (m || '').trim().toLowerCase();
    var qq = /^(\d{5,12})@qq\.com$/.exec(m);
    if (qq) return 'https://q1.qlogo.cn/g?b=qq&nk=' + qq[1] + '&s=100';
    return m ? base + 'avatar.php?seed=' + encodeURIComponent(m) : '';
  }

  function readCookie(name) {
    var prefix = form.getAttribute('data-cookie-prefix') || '';
    var full = prefix + '__typecho_remember_' + name;
    var parts = document.cookie ? document.cookie.split('; ') : [];
    for (var i = 0; i < parts.length; i++) {
      var eq = parts[i].indexOf('=');
      if (eq > 0 && parts[i].slice(0, eq) === full) {
        try { return decodeURIComponent(parts[i].slice(eq + 1)); } catch (e) { return ''; }
      }
    }
    return '';
  }

  function save(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
  }

  function current() {
    return {
      author: author ? author.value.trim() : '',
      mail: mail ? mail.value.trim() : '',
      url: url ? url.value.trim() : ''
    };
  }

  function validMail(m) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);
  }

  function showPreview(p) {
    if (!fields || !preview) return;
    pName.textContent = p.author;
    pAvatar.src = avatarSrc(p.mail);
    fields.style.display = 'none';
    preview.style.display = 'inline-flex';
  }

  function showFields() {
    if (!fields || !preview) return;
    preview.style.display = 'none';
    fields.style.display = 'flex';
  }

  function load() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!p || typeof p !== 'object') {
      p = { author: readCookie('author'), mail: readCookie('mail'), url: readCookie('url') };
      if (p.author || p.mail || p.url) save(p);
    }
    if (author) author.value = p.author || '';
    if (mail) mail.value = p.mail || '';
    if (url) url.value = p.url || '';
    return p;
  }

  var timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var p = current();
      save(p);
      if (p.author && validMail(p.mail)) showPreview(p);
    }, 250);
  }

  if (preview) {
    preview.addEventListener('click', function () {
      showFields();
      if (author) author.focus();
    });
  }
  if (author) author.addEventListener('input', schedule);
  if (mail) mail.addEventListener('input', schedule);
  if (url) url.addEventListener('input', schedule);

  form.addEventListener('submit', function (e) {
    var p = current();
    save(p);
    if (author && !p.author) {
      e.preventDefault();
      showFields();
      author.focus();
      return;
    }
    if (mail && !validMail(p.mail)) {
      e.preventDefault();
      showFields();
      mail.focus();
    }
  });

  var p = load();
  if (p.author && validMail(p.mail)) showPreview(p);
  else showFields();
})();
