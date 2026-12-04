/* barnaszasz.com, static rebuild. Timings and geometry measured on the live site, November 2026. */
(function () {
  var body = document.body, doc = document;
  var fz = (location.search.match(/[?&]freeze(?:=([\d,]*))?/) || null), frozen = !!fz, fzIdx = fz && fz[1] ? fz[1].split(',').map(Number) : [], fzAt = 0;
  var each = function (sel, fn, root) { [].slice.call((root || doc).querySelectorAll(sel)).forEach(fn); };

  // Opened straight from a folder on a computer (no web server): make links point at the page files.
  if (location.protocol === 'file:') each('a[href]', function (a) { var h = a.getAttribute('href'); if (/^(\.\.\/|\.\/)*([\w-]+\/)*$/.test(h) && h !== '') a.setAttribute('href', h + 'index.html'); });

  // phone menu
  var btn = doc.querySelector('.menu-btn');
  if (btn) btn.addEventListener('click', function () { var open = body.classList.toggle('nav-open'); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); });

  // Images wait for their turn: only the picture on show (and the next one) is downloaded.
  function load(img) { if (!img || !img.hasAttribute('data-srcset')) return; img.setAttribute('srcset', img.getAttribute('data-srcset')); img.setAttribute('src', img.getAttribute('data-src')); img.removeAttribute('data-srcset'); img.removeAttribute('data-src'); }

  // Cover a box with an image, keeping its focal point as close to the centre as possible.
  function cover(img, boxW, boxH) {
    var d = (img.getAttribute('data-dims') || '').split('x'), f = (img.getAttribute('data-focal') || '0.5,0.5').split(',');
    var iw = +d[0] || img.naturalWidth, ih = +d[1] || img.naturalHeight; if (!iw || !ih || !boxW || !boxH) return;
    var s = Math.max(boxW / iw, boxH / ih), w = Math.ceil(iw * s), h = Math.ceil(ih * s);
    var x = Math.min(0, Math.max(boxW - w, boxW / 2 - w * (+f[0]))), y = Math.min(0, Math.max(boxH - h, boxH / 2 - h * (+f[1])));
    img.style.width = w + 'px'; img.style.height = h + 'px'; img.style.left = Math.round(x) + 'px'; img.style.top = Math.round(y) + 'px'; img.sizes = w + 'px';
  }

  // Gallery pictures: same sums as the live site (whole-pixel box, unrounded picture).
  function fill(img, box, contain) {
    var d = (img.getAttribute('data-dims') || '').split('x'), f = (img.getAttribute('data-focal') || '0.5,0.5').split(',');
    var iw = +d[0], ih = +d[1], bw = box.offsetWidth, bh = box.offsetHeight; if (!iw || !ih || !bw || !bh) return;
    var s = contain ? Math.min(bw / iw, bh / ih) : Math.max(bw / iw, bh / ih), w = iw * s, h = ih * s;
    var x = contain ? (bw - w) / 2 : Math.min(0, Math.max(bw - w, bw / 2 - w * (+f[0]))), y = contain ? (bh - h) / 2 : Math.min(0, Math.max(bh - h, bh / 2 - h * (+f[1])));
    img.style.width = w.toFixed(3) + 'px'; img.style.height = h.toFixed(3) + 'px'; img.style.left = x.toFixed(4) + 'px'; img.style.top = y.toFixed(4) + 'px'; img.sizes = Math.ceil(w) + 'px';
  }

  // homepage and section pages: full-screen slideshow
  var show = doc.querySelector('.slideshow');
  if (show) {
    var slides = [].slice.call(show.querySelectorAll('.slide')), canvas = doc.getElementById('canvas'), at = 0, timer;
    var left = doc.querySelector('.arrow.left'), right = doc.querySelector('.arrow.right');
    var layout = function () { slides.forEach(function (s) { cover(s.querySelector('img'), show.clientWidth, show.clientHeight); }); };
    var go = function (i) {
      slides[at].classList.remove('is-active'); at = (i + slides.length) % slides.length; slides[at].classList.add('is-active');
      load(slides[at].querySelector('img')); load(slides[(at + 1) % slides.length].querySelector('img'));
      canvas.className = 'weight-' + (slides[at].getAttribute('data-weight') || 'dark');
    };
    var play = function () { clearInterval(timer); if (!frozen) timer = setInterval(function () { go(at + 1); }, 3650); };
    slides.forEach(function (s) {
      var img = s.querySelector('img'), done = function () { img.classList.remove('loading'); layout(); };
      if (img.complete && img.getAttribute('src')) done(); else img.addEventListener('load', done);
      s.addEventListener('click', function (e) { if (!e.target.closest('a')) location.href = s.getAttribute('data-href'); });
    });
    layout(); go(fzIdx.length ? fzIdx[0] : 0); body.classList.add('loaded'); play();
    window.addEventListener('resize', layout);
    doc.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(at + 1); play(); } if (e.key === 'ArrowLeft') { go(at - 1); play(); } });
    if (left && right) {
      // The right arrow shows for a moment on arrival. After that an arrow shows on the side the pointer is on.
      right.classList.add('guide'); if (!frozen) setTimeout(function () { right.classList.remove('guide'); }, 2000);
      doc.addEventListener('mousemove', function (e) { var l = e.clientX < window.innerWidth / 2; left.classList.toggle('guide', l); right.classList.toggle('guide', !l); });
      doc.addEventListener('mouseleave', function () { left.classList.remove('guide'); right.classList.remove('guide'); });
      left.addEventListener('click', function (e) { e.stopPropagation(); go(at - 1); play(); });
      right.addEventListener('click', function (e) { e.stopPropagation(); go(at + 1); play(); });
    }
  }

  // gallery blocks inside pages
  each('.gallery', function (g) {
    var slides = [].slice.call(g.querySelectorAll('.slide')), at = 0, ratio = +g.getAttribute('data-ratio') || 0.4667, isFill = g.classList.contains('fill'), timer;
    var thumbs = g.parentNode.querySelectorAll('.thumbs .thumb'), strip = g.parentNode.querySelector('.thumbs .strip');
    var size = function () {
      slides.forEach(function (s) { fill(s.querySelector('img'), g, !isFill); });
      if (strip) { var room = strip.parentNode.clientWidth, w = strip.scrollWidth, t = thumbs[at]; strip.style.left = (w <= room ? (room - w) / 2 : Math.min(0, Math.max(room - w, room / 2 - (t.offsetLeft + t.offsetWidth / 2)))) + 'px'; }
    };
    var go = function (i) {
      if (!slides.length) return;
      slides[at].classList.remove('is-active'); if (thumbs[at]) thumbs[at].classList.remove('is-active');
      at = (i + slides.length) % slides.length; slides[at].classList.add('is-active'); if (thumbs[at]) thumbs[at].classList.add('is-active');
      load(slides[at].querySelector('img')); load(slides[(at + 1) % slides.length].querySelector('img')); size();
    };
    var secs = +g.getAttribute('data-autoplay');
    var play = function () { clearInterval(timer); if (secs && slides.length > 1 && !frozen) timer = setInterval(function () { go(at + 1); }, secs * 1000); };
    go(fzIdx.length > fzAt ? fzIdx[fzAt] : 0); fzAt++; play();
    window.addEventListener('resize', size); window.addEventListener('load', size);
    each('.previous', function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); go(at - 1); play(); }); }, g);
    each('.next', function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); go(at + 1); play(); }); }, g);
    [].forEach.call(thumbs, function (t, i) { t.addEventListener('click', function () { go(i); play(); }); if (!t.complete) t.addEventListener('load', size); });
    g.addEventListener('click', function (e) { if (e.target.closest('button')) return; var r = g.getBoundingClientRect(); go(at + (e.clientX - r.left < r.width / 2 ? -1 : 1)); play(); });
  });

  // click an image marked for it to see it large
  each('.frame.zoom', function (f) {
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
    f.addEventListener('click', function (e) {
      e.preventDefault(); var src = f.querySelector('img'), box = doc.createElement('div'); box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Image');
      var big = new Image(); big.srcset = src.getAttribute('srcset') || ''; big.sizes = '100vw'; big.src = src.currentSrc || src.src; big.alt = src.alt;
      var x = doc.createElement('button'); x.type = 'button'; x.className = 'lightbox-close'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
      box.appendChild(big); box.appendChild(x); body.appendChild(box); requestAnimationFrame(function () { box.classList.add('is-open'); });
      var close = function () { box.remove(); doc.removeEventListener('keydown', key); }, key = function (ev) { if (ev.key === 'Escape') close(); };
      box.addEventListener('click', close); doc.addEventListener('keydown', key); x.focus();
    });
  });
})();
