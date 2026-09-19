/* Sparkle cursor trail, as seen on every homepage circa 1999-2004.
   Little stars follow the mouse and fade out. Does nothing on touch screens. */
(function () {
  if (!window.addEventListener || 'ontouchstart' in window) return;
  var script = document.currentScript || (function () { var s = document.getElementsByTagName('script'); return s[s.length - 1]; })();
  var root = script && script.src ? script.src.replace(/js\/trail\.js.*$/, '') : '';
  var N = 14, stars = [], k = 0, lastX = -1, lastY = -1;
  for (var i = 0; i < N; i++) {
    var im = document.createElement('img');
    im.src = root + 'img/gfx/star_static.gif';
    im.width = 11; im.height = 11;
    im.alt = '';
    im.style.position = 'absolute';
    im.style.pointerEvents = 'none';
    im.style.zIndex = '9999';
    im.style.display = 'none';
    document.body.appendChild(im);
    stars.push(im);
  }
  document.addEventListener('mousemove', function (e) {
    if (Math.abs(e.pageX - lastX) + Math.abs(e.pageY - lastY) < 8) return;
    lastX = e.pageX; lastY = e.pageY;
    var s = stars[k++ % N];
    s.style.left = (e.pageX + 6 + Math.round(Math.random() * 10 - 5)) + 'px';
    s.style.top = (e.pageY + 6 + Math.round(Math.random() * 10 - 5)) + 'px';
    s.style.display = 'block';
    (function (el) { setTimeout(function () { el.style.display = 'none'; }, 600); })(s);
  });
})();
