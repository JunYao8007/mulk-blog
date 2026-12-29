(function () {
          var box = document.querySelector('.home-listening');
          var stack = box && box.querySelector('.home-listening-stack');
          if (!box || !stack) return;

          var songs = [];
          try { songs = JSON.parse(box.getAttribute('data-songs') || '[]'); } catch (e) { return; }
          if (songs.length < 2) return;

          songs.forEach(function (song) {
            var img = new Image();
            img.src = song.art;
          });

          if (window.__homeListeningTimer) clearInterval(window.__homeListeningTimer);

          var index = 0;
          var busy = false;

          window.__homeListeningTimer = setInterval(async function () {
            if (!box.isConnected) {
              clearInterval(window.__homeListeningTimer);
              return;
            }
            if (busy || document.hidden || box.matches(':hover, :focus-visible')) return;

            busy = true;
            index = (index + 1) % songs.length;

            var song = songs[index];
            var old = stack.lastElementChild;
            if (!old) { busy = false; return; }

            var next = old.cloneNode(true);
            var img = next.querySelector('img');
            img.src = song.art;
            next.querySelector('.home-listening-title').textContent = song.title;
            next.querySelector('.home-listening-artist').textContent = song.artist;
            next.classList.add('enter');

            if (img.decode) await img.decode().catch(function () {});

            stack.appendChild(next);
            next.getBoundingClientRect();
            next.classList.remove('enter');
            old.classList.add('leave');
            box.href = song.url;

            setTimeout(function () {
              if (old.parentNode) old.parentNode.removeChild(old);
              busy = false;
            }, 600);
          }, 4000);
        })();
