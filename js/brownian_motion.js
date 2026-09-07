/* Fractal Brownian motion rendered with WebGL on #glcanvas.
   Self-contained classic script (no module imports) so it also runs when the
   page is opened straight from disk over file://. */
(function () {
  var canvas = document.getElementById('glcanvas');
  if (!canvas) return;
  var gl = canvas.getContext('webgl');
  if (!gl) {
    canvas.setAttribute('title', 'WebGL is not available in this browser.');
    return;
  }

  var VS = [
    'attribute vec4 a_position;',
    'void main() { gl_Position = a_position; }'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'uniform vec2 iResolution;',
    'uniform float iTime;',
    '',
    '// Base colour: a lovely shade of blue',
    'vec4 color = vec4((100.0 / 255.0), (153.0 / 255.0), (233.0 / 255.0), 1.0);',
    '',
    '// Pseudo-random numbers, based on:',
    '// http://web.archive.org/web/20080211204527/http://lumina.sourceforge.net/Tutorials/Noise.html',
    'float rand(vec2 uv) {',
    '  return fract(sin(dot(uv.xy, vec2(12.9898, 78.233))) * 43758.5453);',
    '}',
    '',
    '// Value noise built from rand(), similar to:',
    '// https://godotshaders.com/snippet/fractal-brownian-motion-fbm/',
    'float noise(vec2 uv) {',
    '  vec2 uv_index = floor(uv);',
    '  vec2 uv_fract = fract(uv);',
    '  float a = rand(uv_index);',
    '  float b = rand(uv_index + vec2(1.0, 0.0));',
    '  float c = rand(uv_index + vec2(0.0, 1.0));',
    '  float d = rand(uv_index + vec2(1.0, 1.0));',
    '  vec2 blur = smoothstep(0.0, 1.0, uv_fract);',
    '  return mix(a, b, blur.x) + (c - a) * blur.y * (1.0 - blur.x) + (d - b) * blur.x * blur.y;',
    '}',
    '',
    '// Fractal Brownian motion: sum octaves of noise',
    'float fbm(vec2 p) {',
    '  float amplitude = 0.5;',
    '  float frequency = 2.0;',
    '  float value = 0.0;',
    '  for (int i = 0; i < 6; i++) {',
    '    value += amplitude * noise(frequency * p + iTime);',
    '    amplitude *= 0.5;',
    '    frequency *= 2.0;',
    '  }',
    '  return value;',
    '}',
    '',
    '// The "fractal" part: feed fbm into itself',
    'float pattern(in vec2 p) {',
    '  return fbm(p + fbm(p + fbm(p))) * 1.5;',
    '}',
    '',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / iResolution.x;',
    '  float shade = pattern(uv);',
    '  gl_FragColor = vec4(color.rgb, clamp(shade, 0.25, 1.0));',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader compile error: ' + gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  var vs = compile(gl.VERTEX_SHADER, VS);
  var fs = compile(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program link error: ' + gl.getProgramInfoLog(program));
    return;
  }

  canvas.style.backgroundColor = 'white';

  var positionLoc = gl.getAttribLocation(program, 'a_position');
  var resolutionLoc = gl.getUniformLocation(program, 'iResolution');
  var timeLoc = gl.getUniformLocation(program, 'iTime');

  // Two triangles covering clip space
  var buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1,  1, -1,  -1, 1,
    -1,  1,  1, -1,   1, 1
  ]), gl.STATIC_DRAW);

  function resize() {
    var w = canvas.clientWidth | 0, h = canvas.clientHeight | 0;
    if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  var then = 0;
  var time = Math.random() * 1000;
  var speed = 0.25;
  var raf = null;

  function render(now) {
    raf = null;
    now *= 0.001;
    var dt = Math.min(now - then, 0.1);
    then = now;
    time += dt * speed;

    resize();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.enableVertexAttribArray(positionLoc);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
    gl.uniform1f(timeLoc, time);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    start();
  }

  function start() { if (!raf) raf = requestAnimationFrame(render); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  window.addEventListener('resize', start);
  start();
})();
