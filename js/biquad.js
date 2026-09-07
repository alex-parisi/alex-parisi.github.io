/* Filter lab: interactive Bode plots for second-order (biquad) filters.
   Coefficient formulae follow the Audio EQ Cookbook (R. Bristow-Johnson).

   Usage: <div class="lab card" data-filter="lowpass" data-controls="fc,q[,gain][,skirt]">
   The script builds the controls, computes the response and draws magnitude
   and phase on two canvases. Redraws on resize and on theme change. */
(function () {
  var FS = 48000;
  var F_MIN = 20, F_MAX = 20000, N = 400;
  var TICKS = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];

  var freqs = [];
  for (var i = 0; i < N; i++) freqs.push(F_MIN * Math.pow(F_MAX / F_MIN, i / (N - 1)));

  // ---- coefficient formulae ------------------------------------------------
  var designs = {
    lowpass: function (p) {
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q);
      return [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + a, -2 * c, 1 - a];
    },
    highpass: function (p) {
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q);
      return [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + a, -2 * c, 1 - a];
    },
    bandpass: function (p) {
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q);
      var g = p.skirt ? p.q * a : a;
      return [g, 0, -g, 1 + a, -2 * c, 1 - a];
    },
    notch: function (p) {
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q);
      return [1, -2 * c, 1, 1 + a, -2 * c, 1 - a];
    },
    allpass: function (p) {
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q);
      return [1 - a, -2 * c, 1 + a, 1 + a, -2 * c, 1 - a];
    },
    peaking: function (p) {
      var A = Math.pow(10, p.gain / 40);
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q);
      return [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A];
    },
    lowshelf: function (p) {
      var A = Math.pow(10, p.gain / 40);
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q), s = 2 * Math.sqrt(A) * a;
      return [A * ((A + 1) - (A - 1) * c + s), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - s),
              (A + 1) + (A - 1) * c + s, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - s];
    },
    highshelf: function (p) {
      var A = Math.pow(10, p.gain / 40);
      var w0 = 2 * Math.PI * p.fc / FS, c = Math.cos(w0), a = Math.sin(w0) / (2 * p.q), s = 2 * Math.sqrt(A) * a;
      return [A * ((A + 1) + (A - 1) * c + s), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - s),
              (A + 1) - (A - 1) * c + s, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - s];
    }
  };

  function response(co) {
    var b0 = co[0], b1 = co[1], b2 = co[2], a0 = co[3], a1 = co[4], a2 = co[5];
    var mag = new Array(N), ph = new Array(N);
    for (var i = 0; i < N; i++) {
      var w = 2 * Math.PI * freqs[i] / FS;
      var c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
      var nr = b0 + b1 * c1 + b2 * c2, ni = -(b1 * s1 + b2 * s2);
      var dr = a0 + a1 * c1 + a2 * c2, di = -(a1 * s1 + a2 * s2);
      var dd = dr * dr + di * di;
      var hr = (nr * dr + ni * di) / dd, hi = (ni * dr - nr * di) / dd;
      mag[i] = 20 * Math.log10(Math.max(1e-9, Math.sqrt(hr * hr + hi * hi)));
      ph[i] = Math.atan2(hi, hr) * 180 / Math.PI;
    }
    return { mag: mag, phase: ph };
  }

  // ---- drawing -------------------------------------------------------------
  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function fmtHz(f) { return f >= 1000 ? (f / 1000) + 'k' : String(f); }

  function drawPlot(canvas, data, opts) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = canvas.getBoundingClientRect();
    var W = Math.max(1, Math.floor(r.width)), H = Math.max(1, Math.floor(r.height));
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var padL = 46, padR = 14, padT = opts.title ? 26 : 12, padB = opts.xlabels ? 28 : 12;
    var x0 = padL, x1 = W - padR, y0 = padT, y1 = H - padB;
    var grid = cssVar('--border', '#ddd'), faint = cssVar('--text-faint', '#888'), text = cssVar('--text-muted', '#666');
    var accent = cssVar('--accent', '#e0562b');
    var mono = cssVar('--font-mono', 'monospace');

    function fx(f) { return x0 + (Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN)) * (x1 - x0); }
    function fy(v) { return y1 - ((v - opts.ymin) / (opts.ymax - opts.ymin)) * (y1 - y0); }

    ctx.font = '10px ' + mono;
    ctx.lineWidth = 1;

    // vertical grid (log frequency)
    ctx.strokeStyle = grid; ctx.fillStyle = faint; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    TICKS.forEach(function (f) {
      var x = Math.round(fx(f)) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
      if (opts.xlabels) ctx.fillText(fmtHz(f), x, y1 + 6);
    });
    // horizontal grid
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (var v = opts.ymin; v <= opts.ymax + 1e-9; v += opts.ystep) {
      var y = Math.round(fy(v)) + 0.5;
      ctx.strokeStyle = (Math.abs(v) < 1e-9) ? faint : grid;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.fillText(String(Math.round(v)), x0 - 6, y);
    }
    // axis labels
    ctx.fillStyle = text; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = '600 10.5px ' + mono;
    if (opts.title) ctx.fillText(opts.title, x0, 6);
    if (opts.xlabels) { ctx.textAlign = 'right'; ctx.fillStyle = faint; ctx.font = '10px ' + mono; ctx.fillText('frequency (Hz, log)', x1, 6); }


    // curve
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.beginPath();
    ctx.lineWidth = 2; ctx.strokeStyle = accent; ctx.lineJoin = 'round';
    for (var i = 0; i < N; i++) {
      var px = fx(freqs[i]), py = fy(data[i]);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // soft fill under magnitude curve
    if (opts.fill) {
      ctx.lineTo(fx(freqs[N - 1]), fy(opts.fillBase)); ctx.lineTo(fx(freqs[0]), fy(opts.fillBase)); ctx.closePath();
      ctx.globalAlpha = 0.12; ctx.fillStyle = accent; ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();

    // cutoff marker
    if (opts.fc) {
      var cx = Math.round(fx(opts.fc)) + 0.5;
      ctx.setLineDash([3, 4]); ctx.strokeStyle = accent; ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx, y1); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
  }

  // ---- controls ------------------------------------------------------------
  var FC_MIN = 40, FC_MAX = 18000;
  function sliderToHz(v) { return FC_MIN * Math.pow(FC_MAX / FC_MIN, v / 1000); }
  function hzToSlider(f) { return 1000 * Math.log(f / FC_MIN) / Math.log(FC_MAX / FC_MIN); }
  var Q_MIN = 0.1, Q_MAX = 10;
  function sliderToQ(v) { return Q_MIN * Math.pow(Q_MAX / Q_MIN, v / 1000); }
  function qToSlider(q) { return 1000 * Math.log(q / Q_MIN) / Math.log(Q_MAX / Q_MIN); }

  function build(lab) {
    var type = lab.getAttribute('data-filter');
    var design = designs[type];
    if (!design) return;
    var controls = (lab.getAttribute('data-controls') || 'fc,q').split(',');
    var fcLabel = lab.getAttribute('data-fc-label') || 'Cutoff frequency';
    var hasGain = controls.indexOf('gain') !== -1;
    var hasSkirt = controls.indexOf('skirt') !== -1;

    lab.innerHTML =
      '<div class="lab-plots">' +
        '<div class="lab-plot"><canvas data-plot="mag" role="img" aria-label="Magnitude response"></canvas></div>' +
        '<div class="lab-plot"><canvas data-plot="phase" role="img" aria-label="Phase response"></canvas></div>' +
      '</div>' +
      '<div class="lab-controls">' +
        '<div><label for="' + type + '-fc">' + fcLabel + ' <span class="val" data-val="fc"></span></label>' +
          '<input type="range" id="' + type + '-fc" data-ctl="fc" min="0" max="1000" step="1"></div>' +
        '<div><label for="' + type + '-q">Q factor <span class="val" data-val="q"></span></label>' +
          '<input type="range" id="' + type + '-q" data-ctl="q" min="0" max="1000" step="1"></div>' +
        (hasGain ? '<div><label for="' + type + '-gain">Gain <span class="val" data-val="gain"></span></label>' +
          '<input type="range" id="' + type + '-gain" data-ctl="gain" min="-24" max="24" step="0.1"></div>' : '') +
        (hasSkirt ? '<label class="check"><input type="checkbox" data-ctl="skirt"> Constant skirt gain</label>' : '') +
        '<div class="lab-coefs" data-coefs></div>' +
      '</div>';

    var magC = lab.querySelector('[data-plot="mag"]');
    var phC = lab.querySelector('[data-plot="phase"]');
    var inFc = lab.querySelector('[data-ctl="fc"]');
    var inQ = lab.querySelector('[data-ctl="q"]');
    var inGain = lab.querySelector('[data-ctl="gain"]');
    var inSkirt = lab.querySelector('[data-ctl="skirt"]');
    var coefsEl = lab.querySelector('[data-coefs]');

    inFc.value = Math.round(hzToSlider(1000));
    inQ.value = Math.round(qToSlider(0.707));
    if (inGain) inGain.value = 6;

    function params() {
      return {
        fc: sliderToHz(parseFloat(inFc.value)),
        q: sliderToQ(parseFloat(inQ.value)),
        gain: inGain ? parseFloat(inGain.value) : 0,
        skirt: inSkirt ? inSkirt.checked : false
      };
    }

    function render() {
      var p = params();
      var co = design(p);
      var res = response(co);
      lab.querySelector('[data-val="fc"]').textContent = (p.fc >= 1000 ? (p.fc / 1000).toFixed(2) + ' kHz' : p.fc.toFixed(0) + ' Hz');
      lab.querySelector('[data-val="q"]').textContent = p.q.toFixed(2);
      if (inGain) lab.querySelector('[data-val="gain"]').textContent = (p.gain > 0 ? '+' : '') + p.gain.toFixed(1) + ' dB';

      var ymin = -60, ymax = 12, ystep = 12, fillBase = -60;
      if (hasGain) { ymin = -30; ymax = 30; ystep = 10; fillBase = 0; }
      if (type === 'allpass') { ymin = -12; ymax = 12; ystep = 6; fillBase = 0; }
      if (type === 'bandpass' && p.skirt) { ymin = -60; ymax = 24; ystep = 12; }

      drawPlot(magC, res.mag, { title: 'Magnitude (dB)', ymin: ymin, ymax: ymax, ystep: ystep, fill: true, fillBase: fillBase, fc: p.fc });
      drawPlot(phC, res.phase, { title: 'Phase (°)', ymin: -180, ymax: 180, ystep: 90, xlabels: true, fc: p.fc });

      var names = ['b0', 'b1', 'b2', 'a0', 'a1', 'a2'];
      var a0 = co[3];
      coefsEl.innerHTML = names.map(function (n, i) {
        return '<span><b>' + n + '</b> ' + (co[i] / a0).toFixed(5) + '</span>';
      }).join('');
    }

    [inFc, inQ, inGain, inSkirt].forEach(function (el) { if (el) el.addEventListener('input', render); });
    window.addEventListener('resize', render);
    window.addEventListener('themechange', render);
    // Fonts may load after first paint; redraw once they are ready.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
    render();
  }

  document.querySelectorAll('.lab[data-filter]').forEach(build);
})();
