# guitarra-gestos

Guitarra española que se toca con gestos de las manos, usando la cámara. Regalo para un cumpleaños de agosto.

Idea final: mano izquierda elige el acorde (por dedos levantados) y mano derecha rasguea. Todo corre en local, sin API ni gasto de tokens. Primero se prueba en el navegador (GitHub Pages) y más adelante se pasará a una Raspberry Pi.

## Estado

- [x] Paso 1: base de la página y apertura de la cámara frontal (probado en iPhone)
- [x] Paso 2: detección de manos con MediaPipe Hands y dibujo de los 21 puntos (probado en iPhone)
- [x] Carga siempre la última versión sin tener que cerrar y abrir Safari
- [x] Instalable como PWA en la pantalla de inicio del iPhone (probado en iPhone)
- [x] Paso 3: sonido de cuerda de nailon (Web Audio, Karplus-Strong) con botones de prueba Am, G, F, E (probado en iPhone)
- [x] Paso 4: acorde según los dedos de la mano izquierda (pendiente de probar en iPhone)
- [ ] Paso 5: rasgueo con la mano derecha
- [ ] Paso 6: pulido y paso a Raspberry Pi

## Controles (paso 4)

- **Mano izquierda** = la que aparece en el lado izquierdo de la pantalla (el vídeo está en espejo). Se dibuja en verde.
- **Dedos levantados** (el pulgar no cuenta): 1 = Am, 2 = G, 3 = F, 4 = E. Puño = sin acorde.
- El acorde activo se ve en grande sobre el vídeo. Si deja de verse la mano izquierda, se mantiene el último acorde.
- Para cambiar de acorde hay que ver lo mismo 4 fotogramas seguidos (evita parpadeos).
- Provisional: mientras no esté el rasgueo, suena un rasgueo cada vez que cambia el acorde.

## Estructura

| Fichero | Función |
|---|---|
| `index.html` | Página: vídeo, capa de dibujo, texto de estado y botón Empezar |
| `manifest.json` | Datos de la PWA: nombre, colores, iconos, pantalla completa |
| `icons/` | Iconos de la app (180, 192 y 512 px): guitarra naranja sobre fondo oscuro |
| `version.json` | Versión actual y lista de módulos JS; se actualiza en cada cambio |
| `css/style.css` | Estilos (vídeo en espejo, capa encima, acorde grande, botones) |
| `js/boot.js` | Lee `version.json` sin caché y carga estilos y módulos con `?v=VERSION` |
| `js/update-check.js` | Al volver a la página, recarga si hay versión nueva |
| `js/camera.js` | Abre la cámara frontal y la conecta al vídeo |
| `js/hands.js` | Carga MediaPipe Hands y devuelve los puntos de cada mano |
| `js/overlay.js` | Dibuja los puntos y huesos de las manos (la mano izquierda en verde) |
| `js/zones.js` | Decide cuál es la mano izquierda y cuál la derecha según su posición |
| `js/fingers.js` | Cuenta los dedos levantados de una mano (0 a 4, sin pulgar) |
| `js/chord-picker.js` | Convierte dedos en acorde, con antiparpadeo de 4 fotogramas |
| `js/chord-display.js` | Muestra el acorde activo en grande sobre el vídeo |
| `js/audio.js` | Crea y reactiva el motor de audio; limitador para que no sature |
| `js/pluck.js` | Una cuerda pulsada de nailon (Karplus-Strong), afinada exacta |
| `js/chords.js` | Cuerdas al aire y acordes (Am, G, F, E) con sus frecuencias |
| `js/strum.js` | Rasgueo de un acorde, hacia abajo o hacia arriba |
| `js/sound-test.js` | Panel temporal con un botón por acorde para probar el sonido |
| `js/main.js` | Une todo: botón Empezar, bucle de detección, acorde y sonido |

## Sonido

- Cada cuerda es un trozo de ruido suavizado que se realimenta y se promedia (Karplus-Strong), con un filtro paso bajo a 3200 Hz para el timbre cálido del nailon.
- Se genera en el momento, sin grabaciones. El periodo entero se corrige con la velocidad de reproducción para que cada nota quede afinada.
- Acordes (cuerda 6ª a 1ª): Am `x02210`, G `320003`, F `133211`, E `022100`.
- En iPhone el sonido solo arranca tras tocar la pantalla, y el interruptor de modo silencio lo puede cortar.

## Instalar en el iPhone (PWA)

1. Abrir la dirección en **Safari**.
2. Pulsar el botón de compartir y elegir **Añadir a pantalla de inicio**.
3. Abrir desde el icono de la guitarra: se ve a pantalla completa y pide la cámara como siempre.

No tiene service worker a propósito: así no interfiere con la carga automática de la última versión. Como consecuencia, no funciona sin internet (el modelo de manos se descarga desde la red).

## Cómo se evita la caché

GitHub Pages guarda los ficheros unos 10 minutos en el navegador. Para no tener que cerrar y abrir Safari:

1. `index.html` solo carga `js/boot.js` y `js/update-check.js`.
2. `boot.js` pide `version.json` con `no-store` y añade `?v=VERSION` al CSS y a cada módulo (usando un import map).
3. `update-check.js` vuelve a comprobar la versión cuando la página vuelve a estar visible.

**Al cambiar cualquier fichero hay que cambiar `version` en `version.json`.** Si se añade un módulo nuevo en `js/` (excepto `main.js`), hay que añadirlo a la lista `modules`. `index.html` y `manifest.json` no pasan por este sistema y pueden tardar hasta 10 minutos en actualizarse.

## Notas técnicas

- MediaPipe Tasks Vision 0.10.14 se carga desde jsDelivr y el modelo desde storage.googleapis.com (necesita internet la primera vez).
- Se intenta usar la GPU y, si falla, se usa la CPU.
- El vídeo y la capa de dibujo se muestran en espejo para que sea natural, como un espejo.
- Los dedos se cuentan comparando la distancia muñeca-punta con la distancia muñeca-nudillo medio, así que funciona con la mano girada.
- El import map necesita Safari 16.4 o superior.

## Probar

Con GitHub Pages activado (Settings > Pages > rama `main`, carpeta `/ (root)`), abrir:

`https://israelreyes-gif.github.io/guitarra-gestos/`

Pulsar Empezar, aceptar el permiso de cámara y enseñar las manos. Debajo, los botones Am, G, F y E hacen sonar cada acorde.
