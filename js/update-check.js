// Al volver a la página (desde otra pestaña, otra app o la caché de Safari)
// comprueba si hay una versión nueva y, si la hay, recarga.
(function () {
  async function check() {
    if (!window.APP_VERSION) return;
    try {
      const res = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
      const info = await res.json();
      if (info.version !== window.APP_VERSION) location.reload();
    } catch (e) {
      // sin conexión: se queda con la versión actual
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') check();
  });

  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted) location.reload();
  });
})();
