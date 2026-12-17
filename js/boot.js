// Carga siempre la última versión: lee version.json sin caché y añade
// ?v=VERSION a la hoja de estilos y a todos los módulos de JavaScript.
(async function () {
  try {
    const res = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const info = await res.json();
    const v = encodeURIComponent(info.version);
    window.APP_VERSION = info.version;

    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/style.css?v=' + v;
    document.head.appendChild(css);

    const imports = {};
    for (const name of info.modules) {
      const url = new URL('js/' + name, document.baseURI).href;
      imports[url] = url + '?v=' + v;
    }
    const map = document.createElement('script');
    map.type = 'importmap';
    map.textContent = JSON.stringify({ imports });
    document.head.appendChild(map);

    const main = document.createElement('script');
    main.type = 'module';
    main.src = 'js/main.js?v=' + v;
    document.body.appendChild(main);
  } catch (e) {
    document.getElementById('status').textContent = 'Error al cargar: ' + e.message;
  }
})();
