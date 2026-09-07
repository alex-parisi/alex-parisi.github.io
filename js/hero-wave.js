/* Hero background: a few slowly drifting waveforms drawn on a canvas in the
   accent colour. Cheap (one path per wave per frame), theme-aware, and static
   when the visitor prefers reduced motion. */
(function () {
  var canvas = document.getElementById('hero-wave');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0, h = 0, t = Math.random() * 100, raf = null;

  var waves = [
    { amp: 0.14, freq: 1.6, speed: 0.35, phase: 0.0, alpha: 0.32, width: 1.5 },
    { amp: 0.10, freq: 2.7, speed: -0.22, phase: 1.3, alpha: 0.2, width: 1.2 },
    { amp: 0.07, freq: 4.1, speed: 0.5, phase: 2.9, alpha: 0.13, width: 1.0 }
  ];

  function accent() {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e0562b';
  }

  function resize() {
    var r = canvas.getBoundingClientRect();
    w = Math.max(1, Math.floor(r.width));
    h = Math.max(1, Math.floor(r.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    var color = accent();
    var mid = h * 0.7;
    for (var i = 0; i < waves.length; i++) {
      var wv = waves[i];
      ctx.beginPath();
      ctx.lineWidth = wv.width;
      ctx.strokeStyle = color;
      ctx.globalAlpha = wv.alpha;
      var steps = Math.max(60, Math.floor(w / 6));
      for (var s = 0; s <= steps; s++) {
        var x = (s / steps) * w;
        var u = s / steps;
        // envelope fades the wave out towards the right edge
        var env = 0.15 + 0.85 * Math.pow(u, 1.6);
        var y = mid + Math.sin(u * Math.PI * 2 * wv.freq + t * wv.speed + wv.phase) * h * wv.amp * env
                    + Math.sin(u * Math.PI * 2 * wv.freq * 0.37 - t * wv.speed * 0.6) * h * wv.amp * 0.35 * env;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function frame() {
    t += 0.016;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduce || raf) return;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('themechange', draw);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  resize();
  start();
})();
