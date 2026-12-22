(function () {
  try {
    var stored = localStorage.getItem('rp_tema');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#151311' : '#2F5D50');
  } catch (e) {
    // Abaikan jika penyimpanan dibatasi
  }
})();
