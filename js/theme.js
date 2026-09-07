/* Theme bootstrap — loaded synchronously in <head> so there is no flash.
   Stored preference wins; otherwise follow the OS. Exposes window.siteTheme. */
(function () {
  var KEY = 'theme';
  var root = document.documentElement;
  root.classList.add('js');
  var mql = window.matchMedia('(prefers-color-scheme: dark)');

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function resolve() {
    var s = stored();
    return (s === 'light' || s === 'dark') ? s : (mql.matches ? 'dark' : 'light');
  }
  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var toggles = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme } }));
  }
  function set(theme) {
    try { localStorage.setItem(KEY, theme); } catch (e) {}
    apply(theme);
  }

  apply(resolve());
  mql.addEventListener('change', function () { if (!stored()) apply(resolve()); });

  window.siteTheme = {
    get: function () { return root.getAttribute('data-theme') || 'light'; },
    set: set,
    toggle: function () { set(window.siteTheme.get() === 'dark' ? 'light' : 'dark'); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    var toggles = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener('click', window.siteTheme.toggle);
    }
    apply(window.siteTheme.get());
  });
})();
