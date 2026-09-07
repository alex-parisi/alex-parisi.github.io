/* Lightbox for .tile links inside .gallery. Arrow keys, swipe, Escape.
   Each tile: <a class="tile" href="full.jpg" data-kind="photo|video" data-caption="..." data-when="...">. */
(function () {
  var tiles = Array.prototype.slice.call(document.querySelectorAll('a.tile'));
  if (!tiles.length) return;

  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML =
    '<div class="lb-stage">' +
      '<button class="lb-btn lb-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lb-btn lb-prev" type="button" aria-label="Previous"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>' +
      '<div class="lb-media"></div>' +
      '<button class="lb-btn lb-next" type="button" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
    '</div>' +
    '<div class="lb-cap"><span class="lb-text"></span><span class="mono lb-count"></span></div>';
  document.body.appendChild(lb);

  var media = lb.querySelector('.lb-media');
  var text = lb.querySelector('.lb-text');
  var count = lb.querySelector('.lb-count');
  var index = -1, lastFocus = null;

  function show(i) {
    index = (i + tiles.length) % tiles.length;
    var t = tiles[index];
    media.innerHTML = '';
    var el;
    if (t.getAttribute('data-kind') === 'video') {
      el = document.createElement('video');
      el.src = t.getAttribute('href');
      el.controls = true; el.autoplay = true; el.playsInline = true;
      el.poster = t.querySelector('img').getAttribute('src');
    } else {
      el = document.createElement('img');
      el.src = t.getAttribute('href');
      el.alt = t.getAttribute('data-caption') || '';
    }
    media.appendChild(el);
    text.textContent = t.getAttribute('data-caption') || '';
    count.textContent = (index + 1) + ' / ' + tiles.length;
    // warm the cache for neighbours
    [index + 1, index - 1].forEach(function (j) {
      var n = tiles[(j + tiles.length) % tiles.length];
      if (n.getAttribute('data-kind') !== 'video') { var im = new Image(); im.src = n.getAttribute('href'); }
    });
  }

  function open(i) {
    lastFocus = document.activeElement;
    lb.classList.add('is-open');
    document.body.classList.add('lb-lock');
    show(i);
    lb.querySelector('.lb-close').focus();
  }
  function close() {
    lb.classList.remove('is-open');
    document.body.classList.remove('lb-lock');
    media.innerHTML = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  tiles.forEach(function (t, i) {
    t.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let "open in new tab" work
      e.preventDefault();
      open(i);
    });
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  lb.querySelector('.lb-stage').addEventListener('click', function (e) {
    if (e.target === this || e.target === media) close();
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'ArrowLeft') show(index - 1);
  });

  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  });
})();
