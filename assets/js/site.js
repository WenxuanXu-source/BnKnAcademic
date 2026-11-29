(function () {
  var root = document.documentElement;
  var KEY = 'bnknacad-theme';

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (error) {}
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
    var meta = document.querySelector('meta[name="theme-color"][data-dynamic]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0a0a0c' : '#f5efe2');
  }

  applyTheme(currentTheme());

  document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
    button.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
  });

  document.addEventListener('click', function (event) {
    document.querySelectorAll('details.lang-switch[open]').forEach(function (details) {
      if (!details.contains(event.target)) details.removeAttribute('open');
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('details.lang-switch[open]').forEach(function (details) {
      details.removeAttribute('open');
    });
  });
})();
