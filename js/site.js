/* site.js: the hit counter (little GIF digits, stored in localStorage) and the
   current year in the footer. */
(function () {
  var BASE = 13370;
  var n = 0;
  try {
    n = parseInt(localStorage.getItem('atp_visits') || '0', 10) + 1;
    localStorage.setItem('atp_visits', String(n));
  } catch (e) { n = 1; }
  var total = String(BASE + n);
  while (total.length < 7) total = '0' + total;
  var counters = document.querySelectorAll('[data-counter]');
  for (var i = 0; i < counters.length; i++) {
    var root = counters[i].getAttribute('data-root') || '';
    var html = '';
    for (var j = 0; j < total.length; j++) {
      html += '<img src="' + root + 'img/gfx/d' + total.charAt(j) + '.gif" width="13" height="19" alt="' + total.charAt(j) + '">';
    }
    counters[i].innerHTML = html;
  }

  var years = document.querySelectorAll('[data-year]');
  for (var k = 0; k < years.length; k++) years[k].textContent = String(new Date().getFullYear());
})();
