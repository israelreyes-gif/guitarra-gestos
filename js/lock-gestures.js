// Bloquea el scroll, el rebote, el zoom y el pellizco (sobre todo en iOS).
// Los toques normales en los botones siguen funcionando.
export function lockGestures() {
  const block = (e) => e.preventDefault();

  // Pellizco de Safari
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(type, block, { passive: false });
  }

  // Arrastrar con el dedo (scroll y rebote)
  document.addEventListener('touchmove', block, { passive: false });

  // Dos dedos a la vez
  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length > 1) e.preventDefault();
    },
    { passive: false }
  );

  // Zoom con doble toque y menú de pulsación larga
  document.addEventListener('dblclick', block);
  document.addEventListener('contextmenu', block);
}
