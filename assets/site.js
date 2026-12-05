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

  // Change an image's sizes only when the value really changes: re-setting it, even to the same value,
  // makes the browser fetch the image again, which fires 'load' again and kept the page from ever finishing.
  function setSizes(img, w) { var v = w + 'px'; if (img.getAttribute('sizes') !== v) img.setAttribute('sizes', v); }

  // Cover a box with an image, keeping its focal point as close to the centre as possible.
  function cover(img, boxW, boxH) {
    var d = (img.getAttribute('data-dims') || '').split('x'), f = (img.getAttribute('data-focal') || '0.5,0.5').split(',');
    var iw = +d[0] || img.naturalWidth, ih = +d[1] || img.naturalHeight; if (!iw || !ih || !boxW || !boxH) return;
    var s = Math.max(boxW / iw, boxH / ih), w = Math.ceil(iw * s), h = Math.ceil(ih * s);
    var x = Math.min(0, Math.max(boxW - w, boxW / 2 - w * (+f[0]))), y = Math.min(0, Math.max(boxH - h, boxH / 2 - h * (+f[1])));
    img.style.width = w + 'px'; img.style.height = h + 'px'; img.style.left = Math.round(x) + 'px'; img.style.top = Math.round(y) + 'px'; setSizes(img, w);
  }

  // Gallery pictures: same sums as the live site (whole-pixel box, unrounded picture).
  function fill(img, box, contain) {
    var d = (img.getAttribute('data-dims') || '').split('x'), f = (img.getAttribute('data-focal') || '0.5,0.5').split(',');
    var iw = +d[0], ih = +d[1], bw = box.offsetWidth, bh = box.offsetHeight; if (!iw || !ih || !bw || !bh) return;
    var s = contain ? Math.min(bw / iw, bh / ih) : Math.max(bw / iw, bh / ih), w = iw * s, h = ih * s;
    var x = contain ? (bw - w) / 2 : Math.min(0, Math.max(bw - w, bw / 2 - w * (+f[0]))), y = contain ? (bh - h) / 2 : Math.min(0, Math.max(bh - h, bh / 2 - h * (+f[1])));
    img.style.width = w.toFixed(3) + 'px'; img.style.height = h.toFixed(3) + 'px'; img.style.left = x.toFixed(4) + 'px'; img.style.top = y.toFixed(4) + 'px'; setSizes(img, Math.ceil(w));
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
    var play = function () { clearInterval(timer); if (!frozen) timer = setInterval(function () { go(at + 1); }, 4000); };
    slides.forEach(function (s) {
      var img = s.querySelector('img'), done = function () { img.classList.remove('loading'); layout(); };
      if (img.complete && img.getAttribute('src')) done(); else img.addEventListener('load', done, { once: true });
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
      // Squarespace offers the zoomed picture as 500w, 750w, 1000w, 1500w and 2500w versions, each at most the uploaded size,
      // and sizes it 117vw on screens wider than 1024px (100vw otherwise). Because its 1500w and 2500w labels can point to a
      // smaller file, the browser shows the picture smaller than the screen on wide screens. Same labels here, so the size matches.
      var files = (src.getAttribute('srcset') || '').split(',').map(function (c) { c = c.trim().split(/\s+/); return { u: c[0], w: parseInt(c[1], 10) }; }).filter(function (c) { return c.u && c.w; }).sort(function (a, b) { return a.w - b.w; });
      var big = new Image();
      if (files.length) big.srcset = [500, 750, 1000, 1500, 2500].map(function (d) { var f = files.filter(function (c) { return c.w >= Math.min(d, files[files.length - 1].w); })[0]; return f.u + ' ' + d + 'w'; }).join(', ');
      big.sizes = window.innerWidth > 1024 ? '117vw' : '100vw'; big.src = src.currentSrc || src.src; big.alt = src.alt;
      big.className = (src.naturalWidth / src.naturalHeight) < (window.innerWidth / window.innerHeight) ? 'fill-height' : 'fill-width';
      var pad = doc.createElement('div'); pad.className = 'lightbox-pad'; pad.appendChild(big);
      var x = doc.createElement('button'); x.type = 'button'; x.className = 'lightbox-close'; x.setAttribute('aria-label', 'Close');
      x.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3.5 3.5l13 13M16.5 3.5l-13 13" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
      box.appendChild(pad); box.appendChild(x); body.appendChild(box); requestAnimationFrame(function () { box.classList.add('is-open'); });
      var close = function () { box.remove(); doc.removeEventListener('keydown', key); }, key = function (ev) { if (ev.key === 'Escape') close(); };
      box.addEventListener('click', close); doc.addEventListener('keydown', key); x.focus();
    });
  });
})();

// talks page: filter buttons; the chosen filter is kept in the address (#journalism etc.) so it can be shared
(function () {
  var bar = document.querySelector('.talk-filter'); if (!bar) return;
  var btns = [].slice.call(bar.querySelectorAll('button')), talks = [].slice.call(document.querySelectorAll('.talk'));
  var show = function (f) {
    if (!btns.some(function (b) { return b.getAttribute('data-f') === f; })) f = 'all';
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === f ? 'true' : 'false'); });
    talks.forEach(function (t) { t.hidden = f !== 'all' && (' ' + t.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') < 0; });
  };
  btns.forEach(function (b) { b.addEventListener('click', function () {
    var f = b.getAttribute('data-f'); show(f);
    try { history.replaceState(null, '', f === 'all' ? location.pathname + location.search : '#' + f); } catch (e) {}
  }); });
  show((location.hash || '').slice(1) || 'all');
  window.addEventListener('hashchange', function () { show((location.hash || '').slice(1) || 'all'); });
})();

// Header in narrow windows: when the menu wraps into rows, the name's first line is lined up with the top row
// (its second line then matches the second row) instead of sitting between rows. Wide windows keep the original layout. Then the homepage intro is kept
// a fixed distance below the name.
(function () {
  var ul = document.querySelector('#topNav .main-nav > .nav-wrapper > ul'), h1 = document.querySelector('#logo h1'), a = h1 && h1.querySelector('a');
  var intro = document.querySelector('.intro'), social = document.getElementById('social');
  var mid = function (el) { var r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
  var check = function () {
    h1.style.marginTop = ''; document.body.classList.remove('nav-wrapped'); if (intro) intro.style.top = '';
    if (window.innerWidth <= 768) return;
    var items = ul.children, top = items[0].getBoundingClientRect().top;
    if (items[items.length - 1].getBoundingClientRect().top - top > 5 || (social && social.getBoundingClientRect().top - top > 15)) {
      document.body.classList.add('nav-wrapped');
      var link = items[0].querySelector('span') || items[0];
      var rg = document.createRange(); rg.selectNodeContents(a); var first = rg.getClientRects()[0];
      h1.style.marginTop = (parseFloat(getComputedStyle(h1).marginTop) + mid(link) - (first.top + first.bottom) / 2) + 'px';
    }
    if (intro) { var want = Math.round(h1.getBoundingClientRect().bottom + 36); if (want > intro.getBoundingClientRect().top) intro.style.top = want + 'px'; }
  };
  if (!ul || !h1 || !a) return;
  check(); window.addEventListener('resize', check); window.addEventListener('load', check);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(check);
})();
