// Runs in <head> (classic script, before first paint): applies the saved or system
// theme so pages never flash the wrong colours. Without JavaScript, tokens.css
// falls back to prefers-color-scheme. Key: vedhiq.carnatic.site.theme.
(function () {
  var key = 'vedhiq.carnatic.site.theme';
  var theme;
  try {
    // Saved by core/storage.js, which stores JSON ("dark" with quotes).
    theme = JSON.parse(window.localStorage.getItem(key));
  } catch {
    theme = null;
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  }
  document.documentElement.setAttribute('data-theme', theme);
})();
