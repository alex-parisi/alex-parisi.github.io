/* Small shared behaviours: reveal-on-scroll, scrollspy for in-page TOCs,
   dropdown dismissal. No dependencies. */
(function () {
  // Reveal-on-scroll
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // Scrollspy: highlight the TOC link for the section nearest the top.
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('[data-spy] a[href^="#"]'));
  if (spyLinks.length) {
    var targets = spyLinks.map(function (a) {
      return { a: a, el: document.getElementById(a.getAttribute('href').slice(1)) };
    }).filter(function (t) { return t.el; });
    var headerH = 64;
    function update() {
      var y = window.scrollY + headerH + 40;
      var current = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].el.offsetTop <= y) current = targets[i];
      }
      targets.forEach(function (t) { t.a.classList.toggle('is-active', t === current); });
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Close <details class="dropdown"> when clicking elsewhere or pressing Escape.
  var dropdowns = document.querySelectorAll('details.dropdown');
  if (dropdowns.length) {
    document.addEventListener('click', function (e) {
      dropdowns.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') dropdowns.forEach(function (d) { d.open = false; });
    });
  }

  // Current year in footer
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
