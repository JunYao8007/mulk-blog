/* 折边滚动表情选择器：表情网格滚入上下边缘时向内弯折、压缩，无搜索栏，
   视觉风格与评论表单一致（浅色 #fafafa / 暗色 #262626）。
   折叠算法参考 LeiBox folded-emoji-scroll：WebGL 着色器 + 2D 回退。 */
(function () {
  'use strict';

  var GROUPS = [{"title":"常用","emoji":"👍 👌 🙏 😂 ❤️ 👀 ✅ 🙂 😀 😁 🙂 🤔 😅 ⚠️ 🙁 ❌ 🙌 🎉"},{"title":"笑脸与人物","emoji":"😀 😁 😂 😃 😄 😅 😆 😇 😈 😉 😊 😋 😌 😍 😎 😏 😐 😑 😒 😓 😔 😕 😖 😗 😘 😙 😚 😛 😜 😝 😞 😟 😠 😡 😢 😣 😤 😥 😦 😧 😨 😩 😪 😫 😬 😭 😮 😯 😰 😱 😲 😳 😴 😵 😶 😷 😸 😹 😺 😻 😼 😽 😾 😿 🙀 🙁 🙂 🙃 🙄 🙅 🙆 🙇 🙈 🙉 🙊 🙋 🙌 🙍 🙎 🙏 🤐 🤑 🤒 🤓 🤔 🤕 🤖 🤗 🤘 🤙 🖐 👈 👉 🤝 🤞 🤟 🤠 🤡 🤢 🤣 🤤 🤥 🤦 🤧 🤨 🤩 🤪 🤫 🤬 🤭 🤮 🤯 🤰 🤱 🤲 🤳 👑 👶 👧 👦 👩 👨 👵 👴 👮 👷 💂 👸 👳 👲 🧕 👰 🤵 🧙 🧚 🧛 🧜 🧝 🧞 🧟 💃 🕺 👯 🧖 🧗 🏃 🚶 🧘 🛀 🛌 💪 👊 ✊ ✌️ 🤛 🤜 👏 👐 🖖 ✋ 👋 ✍️ 💅 👂 👃 👁️ 👅 👄 💋 💍 💎"},{"title":"动物与自然","emoji":"🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🙈 🙉 🙊 🐒 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🕷️ 🕸️ 🦂 🐢 🐍 🦎 🐙 🦑 🦐 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🐘 🦏 🐪 🐫 🦒 🦘 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🐈 🐓 🦃 🕊️ 🐇 🐁 🐀 🐿️ 🌵 🎄 🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🎍 🎋 🍃 🍂 🍁 🍄 🌾 💐 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔"},{"title":"食物与饮品","emoji":"🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍈 🍒 🍑 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥒 🌶️ 🌽 🥕 🥔 🍠 🥐 🍞 🥖 🥨 🧀 🥚 🍳 🥞 🥓 🥩 🍗 🍖 🌭 🍔 🍟 🍕 🥪 🥙 🌮 🌯 🥗 🥘 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🍤 🍙 🍚 🍘 🍥 🥠 🍦 🍧 🍨 🍩 🍪 🎂 🍰 🧁 🍫 🍬 🍭 🍮 🍯 🍼 🥛 ☕ 🍵 🥤 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🍾"},{"title":"活动与出行","emoji":"⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🏒 🏑 🏏 ⛳ 🏹 🎣 🥊 🥋 ⛸️ 🎿 🛷 🏂 🏋️ 🤺 🤸 🏇 🏄 🏊 🤽 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🎖️ 🎗️ 🎫 🎟️ 🎭 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🎷 🎺 🎸 🎻 🎲 🎯 🎳 🎮 🎰 🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🚚 🚛 🚜 🛵 🏍️ 🚲 🛴 🚂 🚁 ✈️ 🚀 🛸 ⛵ 🚢 🏠 🏡 🏢 🏛️ ⛩️ 🗼 🗽 🏰 🎡 🎢 ⛲ 🌁 🌇 🌃"},{"title":"物品与符号","emoji":"⌚ 📱 💻 ⌨️ 🖥️ 🖨️ 🖱️ 💽 💾 💿 📷 📹 🎥 📽️ 📞 ☎️ 📺 📻 🎙️ ⏱️ ⏰ ⌛ 🔋 🔌 💡 🔦 🕯️ 🗑️ 🛢️ 💸 💵 💴 💶 💷 💰 💳 💎 ⚖️ 🔧 🔨 ⚒️ 🛠️ ⛏️ 🔩 ⚙️ ⛓️ 🔫 💣 🔪 🗡️ 🛡️ 🚬 ⚰️ 🏺 🔮 📿 💈 ⚗️ 🔭 🔬 💊 💉 🌡️ 🚽 🚰 🚿 🛁 🛎️ 🔑 🗝️ 🚪 🛋️ 🛏️ 🖼️ 🛍️ 🎁 🎈 🎏 🎀 🎊 🎉 ✉️ 📩 📦 📫 📮 📜 📄 📑 📊 📈 📉 📅 📆 🗓️ 📇 🗃️ 🗳️ 🗄️ 📋 📁 📂 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🔗 📎 🖇️ 📐 📏 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓 ❤️ 💛 💚 💙 💜 🖤 💔 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ ☸️ ✡️ 🔯 🕎 ☯️ ☦️ 🛐 ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ ✅ ❌ ❎ ⚠️ ⛔ 🚫 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟤 🟥 🟧 🟨 🟩 🟦 🟪 ⬛ ⬜ 🟫"}];
  var FOLD_MAX = 32;    /* 边缘折叠带最大高度（px） */
  var COMPRESS = 0.065; /* 弯折时的水平压缩强度 */
  var SHADE = 0.3;      /* 弯折时的暗化强度 */
  var PAD = 48;         /* 离屏画布上下留白，供折叠采样 */
  var instances = [];

  function parseColor(str) {
    var m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(str || '');
    if (!m) return { css: '#fafafa', rgb: [250 / 255, 250 / 255, 250 / 255] };
    return {
      css: str,
      rgb: [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255]
    };
  }

  /* 折叠渲染器：把已绘制好的视口纹理按滚入边缘的距离做圆弧弯折 + 横向压缩 */
  function createRenderer(canvas) {
    var gl = null;
    try {
      gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true });
    } catch (e) {}

    if (gl) {
      var compile = function (type, src) {
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      var vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 position;varying vec2 uv;void main(){uv=position*vec2(.5,-.5)+.5;gl_Position=vec4(position,0.,1.);}');
      var fragment = compile(gl.FRAGMENT_SHADER,
        'precision highp float;' +
        'uniform sampler2D pixels;uniform vec2 size;uniform vec2 fold;uniform float padding;uniform vec3 bg;' +
        'varying vec2 uv;' +
        'void main(){' +
        '  float y=uv.y*size.y,sy=y,u=0.;' +
        '  if(fold.x>0.&&y<fold.x){u=1.-y/fold.x;sy=fold.x-(1.570796327-acos(clamp(u,0.,1.)))*fold.x;}' +
        '  else if(fold.y>0.&&y>size.y-fold.y){u=1.-(size.y-y)/fold.y;sy=size.y-fold.y+(1.570796327-acos(clamp(u,0.,1.)))*fold.y;}' +
        '  float scale=1.0-' + COMPRESS + '*u*u,x=(uv.x-.5)/scale+.5;' +
        '  if(x<0.||x>1.){gl_FragColor=vec4(bg,1.);return;}' +
        '  vec4 color=texture2D(pixels,vec2(x,(sy+padding)/(size.y+padding*2.)));' +
        '  gl_FragColor=vec4(mix(bg,color.rgb*(1.0-' + SHADE + '*pow(u,1.5)),color.a),1.);' +
        '}'
      );
      var program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.useProgram(program);
      var buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var pos = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
      var texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var uSize = gl.getUniformLocation(program, 'size');
      var uFold = gl.getUniformLocation(program, 'fold');
      var uPad = gl.getUniformLocation(program, 'padding');
      var uBg = gl.getUniformLocation(program, 'bg');
      var tw = 0, th = 0;

      return {
        mode: 'webgl',
        draw: function (source, w, h, ratio, top, bottom, pad, bg) {
          gl.viewport(0, 0, canvas.width, canvas.height);
          if (tw !== source.width || th !== source.height) {
            tw = source.width;
            th = source.height;
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          }
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
          gl.uniform2f(uSize, w, h);
          gl.uniform2f(uFold, top, bottom);
          gl.uniform1f(uPad, pad);
          gl.uniform3f(uBg, bg.rgb[0], bg.rgb[1], bg.rgb[2]);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        },
        destroy: function () {
          gl.deleteTexture(texture);
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
          gl.deleteShader(vertex);
          gl.deleteShader(fragment);
          var lose = gl.getExtension('WEBGL_lose_context');
          if (lose) lose.loseContext();
        }
      };
    }

    /* 2D 回退：逐行采样实现同样的弯折与压缩 */
    var ctx = canvas.getContext('2d');
    var edge = canvas.ownerDocument.createElement('canvas');
    var ectx = edge.getContext('2d');
    return {
      mode: '2d',
      draw: function (source, w, h, ratio, top, bottom, pad, bg) {
        var sourceY = function (y) {
          if (top && y < top) return top - (Math.PI / 2 - Math.acos(1 - y / top)) * top;
          if (bottom && y > h - bottom) return h - bottom + (Math.PI / 2 - Math.acos(1 - (h - y) / bottom)) * bottom;
          return y;
        };
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.fillStyle = bg.css;
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(source, 0, pad * ratio, source.width, h * ratio, 0, 0, w, h);
        ['top', 'bottom'].forEach(function (which) {
          var size = which === 'top' ? top : bottom;
          if (size <= 0) return;
          var start = which === 'top' ? 0 : Math.floor(h - size);
          var end = which === 'top' ? Math.ceil(size) : h;
          edge.width = Math.ceil(w * ratio);
          edge.height = Math.ceil((end - start) * ratio);
          ectx.setTransform(ratio, 0, 0, ratio, 0, 0);
          ectx.clearRect(0, 0, w, end - start);
          ctx.fillStyle = bg.css;
          ctx.fillRect(0, start, w, end - start);
          for (var y = start; y < end; y++) {
            var sy = sourceY(y) + pad;
            var ey = sourceY(Math.min(h, y + 1)) + pad;
            var sh = ey - sy;
            var d = which === 'top' ? y : h - y - 1;
            var u = Math.max(0, 1 - d / size);
            var scale = 1 - COMPRESS * u * u;
            var ew = w * scale;
            var x = (w - ew) / 2;
            if (sh > 0) ectx.drawImage(source, 0, sy * ratio, source.width, sh * ratio, x, y - start, ew, 1.15);
          }
          ectx.globalCompositeOperation = 'source-atop';
          for (var y2 = start; y2 < end; y2++) {
            var d2 = which === 'top' ? y2 : h - y2 - 1;
            var u2 = Math.max(0, 1 - d2 / size);
            ectx.fillStyle = 'rgba(0,0,0,' + (SHADE * Math.pow(u2, 1.5)) + ')';
            ectx.fillRect(0, y2 - start, w, 1);
          }
          ectx.globalCompositeOperation = 'source-over';
          ctx.drawImage(edge, 0, start, w, end - start);
        });
      },
      destroy: function () { edge.width = edge.height = 0; }
    };
  }

  function mount(host) {
    var doc = host.ownerDocument;
    var win = doc.defaultView;
    host.innerHTML =
      '<div class="fe-surface">' +
        '<canvas class="fe-output" aria-hidden="true"></canvas>' +
        '<div class="fe-scroll" tabindex="0" aria-label="表情列表"><div class="fe-content"></div></div>' +
      '</div>' +
      '<canvas class="fe-capture" aria-hidden="true"></canvas>';

    var surface = host.querySelector('.fe-surface');
    var output = host.querySelector('.fe-output');
    var scroll = host.querySelector('.fe-scroll');
    var content = host.querySelector('.fe-content');
    var renderer = createRenderer(output);
    var view = doc.createElement('canvas');
    var vctx = view.getContext('2d', { willReadFrequently: true });

    var w = 0, h = 0, ratio = 1, contentHeight = 0;
    var entries = [], boxes = [], hovered = null, focused = null;
    var top = 0, bottom = 0, frame = 0, dead = false, selected = '';
    var reduced = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)');

    /* 构建分组网格（隐藏 DOM 只用于测量与原生命中，视觉由 canvas 呈现） */
    for (var i = 0; i < GROUPS.length; i++) {
      var group = GROUPS[i];
      var section = doc.createElement('section');
      section.className = 'fe-section';
      var heading = doc.createElement('h3');
      heading.className = 'fe-heading';
      heading.textContent = group.title;
      var grid = doc.createElement('div');
      grid.className = 'fe-grid';
      var list = group.emoji.split(' ');
      for (var j = 0; j < list.length; j++) {
        var em = list[j];
        if (!em) continue;
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'fe-emoji';
        btn.textContent = em;
        btn.setAttribute('data-emoji', em);
        btn.setAttribute('aria-label', em);
        btn.tabIndex = -1;
        grid.appendChild(btn);
      }
      section.appendChild(heading);
      section.appendChild(grid);
      content.appendChild(section);
    }
    var nodes = Array.prototype.slice.call(content.querySelectorAll('.fe-emoji'));
    if (nodes[0]) nodes[0].tabIndex = 0;

    function position(node) {
      var x = 0, y = 0;
      for (var at = node; at && at !== content; at = at.offsetParent) {
        x += at.offsetLeft;
        y += at.offsetTop;
      }
      return { x: x, y: y, width: node.offsetWidth, height: node.offsetHeight };
    }

    function capture() {
      if (dead || !scroll.clientWidth || !scroll.clientHeight) return;
      w = scroll.clientWidth;
      h = scroll.clientHeight;
      ratio = Math.min(2, win.devicePixelRatio || 1);
      contentHeight = Math.max(h, content.scrollHeight);
      var styles = {};
      entries = [];
      boxes = [];
      var all = content.querySelectorAll('.fe-heading,.fe-emoji');
      for (var k = 0; k < all.length; k++) {
        var node = all[k];
        var isEmoji = node.classList.contains('fe-emoji');
        var key = isEmoji ? 'emoji' : 'heading';
        var box = position(node);
        if (!styles[key]) {
          var cs = win.getComputedStyle(node);
          var font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
          vctx.font = font;
          var metrics = vctx.measureText(isEmoji ? '\u{1F600}' : node.textContent);
          var ascent = metrics.fontBoundingBoxAscent != null ? metrics.fontBoundingBoxAscent : parseFloat(cs.fontSize) * 0.8;
          var descent = metrics.fontBoundingBoxDescent != null ? metrics.fontBoundingBoxDescent : parseFloat(cs.fontSize) * 0.2;
          styles[key] = {
            font: font,
            color: cs.color,
            align: isEmoji ? 'center' : 'left',
            baseline: (ascent - descent) / 2
          };
        }
        var entry = Object.assign({}, box, styles[key], { node: node, text: node.textContent });
        entries.push(entry);
        if (isEmoji) boxes.push(entry);
      }
      output.width = Math.ceil(w * ratio);
      output.height = Math.ceil(h * ratio);
      view.width = Math.ceil(w * ratio);
      view.height = Math.ceil((h + PAD * 2) * ratio);
      render();
    }

    function roundRect(ctx, x, y, width, height, r) {
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, r);
        return;
      }
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + width, y, x + width, y + height, r);
      ctx.arcTo(x + width, y + height, x, y + height, r);
      ctx.arcTo(x, y + height, x, y, r);
      ctx.arcTo(x, y, x + width, y, r);
      ctx.closePath();
    }

    function render() {
      if (dead || !entries.length) return;
      var offset = scroll.scrollTop;
      var max = Math.max(0, contentHeight - h);
      var noMotion = reduced && reduced.matches;
      var fold = noMotion ? 0 : Math.min(FOLD_MAX, h * 0.16);
      top = Math.min(fold, offset / 2);
      bottom = Math.min(fold, (max - offset) / 2);

      vctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      vctx.clearRect(0, 0, w, h + PAD * 2);
      vctx.textBaseline = 'alphabetic';

      var highlight = win.getComputedStyle(surface).getPropertyValue('--fe-hover').trim() || '#ebebeb';
      var start = Math.max(0, offset - PAD);
      var end = Math.min(contentHeight, offset + h + PAD);
      for (var k = 0; k < entries.length; k++) {
        var e = entries[k];
        if (e.y + e.height < start || e.y > end) continue;
        var y = e.y - offset + PAD;
        if (e.node === hovered || (selected && e.text === selected) || e.node === focused) {
          vctx.fillStyle = highlight;
          roundRect(vctx, e.x, y, e.width, e.height, 6);
          vctx.fill();
        }
        vctx.font = e.font;
        vctx.fillStyle = e.color;
        vctx.textAlign = e.align;
        vctx.fillText(e.text, e.x + (e.align === 'center' ? e.width / 2 : 0), y + e.height / 2 + e.baseline);
      }
      var bg = parseColor(win.getComputedStyle(surface).backgroundColor);
      renderer.draw(view, w, h, ratio, top, bottom, PAD, bg);
    }

    function schedule() {
      if (dead) return;
      if (frame) win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(function () { frame = 0; render(); });
    }

    function sourceY(y) {
      var offset = scroll.scrollTop;
      if (top && y < top) return offset + top - (Math.PI / 2 - Math.acos(1 - y / top)) * top;
      if (bottom && y > h - bottom) return offset + h - bottom + (Math.PI / 2 - Math.acos(1 - (h - y) / bottom)) * bottom;
      return offset + y;
    }

    function insert(emoji) {
      var ta = doc.getElementById('comment-textarea');
      if (!ta) return;
      var s = ta.selectionStart == null ? ta.value.length : ta.selectionStart;
      var e = ta.selectionEnd == null ? s : ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + emoji + ta.value.slice(e);
      ta.selectionStart = ta.selectionEnd = s + emoji.length;
      ta.focus();
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function choose(node) {
      if (!node) return;
      selected = node.getAttribute('data-emoji') || '';
      render();
      insert(selected);
    }

    content.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.fe-emoji') : null;
      if (btn) choose(btn);
    });

    /* 折叠带内的点击：反算压缩与弯折坐标，命中原始网格单元 */
    scroll.addEventListener('click', function (e) {
      if (!e.isTrusted || e.detail === 0) return;
      var rect = scroll.getBoundingClientRect();
      var px = (e.clientX - rect.left) * w / rect.width;
      var py = (e.clientY - rect.top) * h / rect.height;
      if (py >= top && py <= h - bottom) return;
      e.preventDefault();
      e.stopPropagation();
      var size = py < top ? top : bottom;
      var d = py < top ? py : h - py;
      var u = Math.max(0, 1 - d / size);
      var scale = 1 - COMPRESS * u * u;
      var x = (px - w / 2) / scale + w / 2;
      var sy = sourceY(py);
      for (var k = 0; k < boxes.length; k++) {
        var b = boxes[k];
        if (x >= b.x && x < b.x + b.width && sy >= b.y && sy < b.y + b.height) {
          choose(b.node);
          return;
        }
      }
    }, true);

    content.addEventListener('pointerover', function (e) {
      var node = e.target.closest ? e.target.closest('.fe-emoji') : null;
      if (node !== hovered) { hovered = node; schedule(); }
    });
    content.addEventListener('pointerout', function (e) {
      var node = e.target.closest ? e.target.closest('.fe-emoji') : null;
      if (node === hovered) { hovered = null; schedule(); }
    });
    content.addEventListener('focusin', function (e) {
      focused = e.target.closest ? e.target.closest('.fe-emoji') : null;
      schedule();
    });
    content.addEventListener('focusout', function () { focused = null; schedule(); });
    content.addEventListener('keydown', function (e) {
      var cur = nodes.indexOf(e.target);
      if (cur < 0) return;
      var next = cur;
      if (e.key === 'ArrowRight') next++;
      else if (e.key === 'ArrowLeft') next--;
      else if (e.key === 'ArrowDown') next += 7;
      else if (e.key === 'ArrowUp') next -= 7;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = nodes.length - 1;
      else return;
      e.preventDefault();
      next = Math.max(0, Math.min(nodes.length - 1, next));
      nodes.forEach(function (n, i) { n.tabIndex = i === next ? 0 : -1; });
      nodes[next].focus();
      nodes[next].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (e.key === 'Home') scroll.scrollTop = 0;
      if (e.key === 'End') scroll.scrollTop = scroll.scrollHeight;
    });

    scroll.addEventListener('scroll', schedule, { passive: true });
    if (reduced) reduced.addEventListener('change', schedule);
    var ro = new win.ResizeObserver(function () {
      if (dead) return;
      if (w !== scroll.clientWidth || h !== scroll.clientHeight) capture();
    });
    ro.observe(scroll);
    ro.observe(surface);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (!dead) capture(); });
    capture();

    return {
      destroy: function () {
        dead = true;
        if (frame) win.cancelAnimationFrame(frame);
        ro.disconnect();
        renderer.destroy();
        view.width = view.height = output.width = output.height = 0;
        host.innerHTML = '';
      },
      refresh: function () { if (!dead) schedule(); }
    };
  }

  /* 自己接管显隐和定位：浮在表情按钮上方，不参与评论框布局 */
  function bindUI(host) {
    var popover = document.getElementById('popover-click');
    var box = popover ? popover.parentElement : null;
    var btn = box ? box.querySelector('.c-emoji-btn') : null;
    if (!btn || !popover) return function () {};

    function place() {
      var r = btn.getBoundingClientRect();
      var pw = popover.offsetWidth;
      var ph = popover.offsetHeight;
      var left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8));
      var top = r.top - ph - 8;
      if (top < 8) top = Math.min(r.bottom + 8, window.innerHeight - ph - 8);
      top = Math.max(8, top);
      popover.style.left = left + 'px';
      popover.style.top = top + 'px';
    }
    function close() {
      popover.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
    function onBtn(e) {
      e.stopPropagation();
      var willOpen = !popover.classList.contains('open');
      popover.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) {
        place();
        instances.forEach(function (ins) { ins.refresh(); });
      }
    }
    function onDoc(e) {
      if (!popover.contains(e.target) && !btn.contains(e.target)) close();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    function onViewport() { if (popover.classList.contains('open')) place(); }

    btn.addEventListener('click', onBtn);
    document.addEventListener('click', onDoc, true);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onViewport, { passive: true });
    window.addEventListener('resize', onViewport);
    return function () {
      btn.removeEventListener('click', onBtn);
      document.removeEventListener('click', onDoc, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onViewport);
      window.removeEventListener('resize', onViewport);
    };
  }

  var unbindUI = null;
  function boot() {
    instances.forEach(function (ins) { ins.destroy(); });
    instances = [];
    if (unbindUI) { unbindUI(); unbindUI = null; }
    var host = document.getElementById('emoji');
    if (!host) return;
    instances.push(mount(host));
    unbindUI = bindUI(host);
  }

  /* 明暗主题切换时重绘折叠边缘底色 */
  var observer = new MutationObserver(function () {
    instances.forEach(function (ins) { ins.refresh(); });
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  boot();
  window.addEventListener('pjax:complete', function () { setTimeout(boot, 0); });
})();
