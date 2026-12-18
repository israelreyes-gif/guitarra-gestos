# guitarra-gestos

Instrumentos que se tocan con gestos de las manos, usando la cámara. Empieza con una guitarra española. Regalo para un cumpleaños de agosto.

Todo corre en local, sin API ni gasto de tokens. Primero se prueba en el navegador (GitHub Pages) y más adelante se pasará a una Raspberry Pi.

## Estado

- [x] Paso 1: base de la página y apertura de la cámara frontal (probado en iPhone)
- [x] Paso 2: detección de manos con MediaPipe Hands y dibujo de los 21 puntos (probado en iPhone)
- [x] Carga siempre la última versión sin tener que cerrar y abrir Safari
- [x] Instalable como PWA en la pantalla de inicio del iPhone (probado en iPhone)
- [x] Paso 3: sonido de cuerda de nailon (Web Audio, Karplus-Strong) (probado en iPhone)
- [x] Paso 4: acorde según los dedos de la mano izquierda (probado en iPhone)
- [x] Arquitectura de instrumentos: selector, instrumentos y tipos de control intercambiables (pendiente de probar en iPhone)
- [x] Paso 5: rasgueo con la mano derecha, con fuerza y velocidad según el gesto (pendiente de probar en iPhone)
- [x] Pantalla fija: sin scroll, rebote, zoom ni pellizco (pendiente de probar en iPhone)
- [x] Rasgueo robusto cuando la cámara pierde la mano por un movimiento rápido (pendiente de probar en iPhone)
- [x] Golpe de guitarra: puño derecho que baja rápido, sonido de madera y cuerdas más realistas (pendiente de probar en iPhone)
- [x] Guitarra dibujada en pantalla, pegada a tus manos, con tus manos reales por delante (pendiente de probar en iPhone)
- [ ] Fase siguiente: ukelele
- [ ] Fase siguiente: piano (modo acordes y, más adelante, teclado libre)
- [ ] Fase siguiente: batería (control por zonas de la pantalla)
- [ ] Pulido y paso a Raspberry Pi

## Controles de la guitarra

- **Mano izquierda** = la que aparece en el lado izquierdo de la pantalla (el vídeo está en espejo). Se dibuja en verde.
- **Dedos levantados** (el pulgar no cuenta): 1 = Am, 2 = G, 3 = F, 4 = E. Puño = silencia el acorde (cuerdas apagadas con la mano).
- **Mano derecha**: un movimiento rápido hacia abajo o hacia arriba es un rasgueo. Cuanto más rápido, más fuerte suena y más seguidas suenan las cuerdas.
- **Golpe flamenco:** con la **derecha cerrada en puño**, bájala rápido como golpeando la tapa. Con la derecha abierta, el mismo movimiento rasguea. Se pueden encadenar golpe y rasgueo.
- El acorde activo se ve en grande sobre el vídeo. Si deja de verse la mano izquierda, se mantiene el último acorde.
- Para cambiar de acorde hay que ver lo mismo 4 fotogramas seguidos (evita parpadeos).
- Los botones Am, G, F, E de abajo rasguean a mano (apoyo y pruebas sin cámara).

## Arquitectura: instrumentos y controles

La app separa **qué instrumento suena** de **cómo se controla**:

- Un **instrumento** (`js/instruments/*.js`) es un objeto con `id`, `name`, `icon`, `control` (tipo de control) y su sonido. Los de tipo `chords` además tienen `chords` (acordes) y `play(ctx, acorde, { direction, speed })`.
- Un **control** (`js/controllers/*.js`) traduce las manos en música para un tipo de instrumento. Tiene `hint`, `mount(root)`, `unmount()` y `update(hands, now)`, que devuelve `{ label, highlight }`.
- `js/main.js` solo une las piezas: el selector elige un instrumento, `controllers/index.js` crea el control que le toca y el bucle de cámara llama a `update`.

### Cómo añadir un instrumento

1. Si es de acordes (ukelele, piano en modo acordes): crear `js/instruments/ukelele.js` con `control: 'chords'`, sus `chords` y su `play`. Añadirlo a `js/instruments/registry.js` y al `version.json`.
2. Si necesita otro tipo de control (batería por zonas): crear `js/controllers/pads-controller.js`, añadirlo al mapa de `js/controllers/index.js` y usar `control: 'pads'` en el instrumento.

## Estructura

| Fichero | Función |
|---|---|
| `index.html` | Página: vídeo, capa de dibujo, texto de estado y botón Empezar |
| `manifest.json` | Datos de la PWA: nombre, colores, iconos, pantalla completa |
| `icons/` | Iconos de la app (180, 192 y 512 px): guitarra naranja sobre fondo oscuro |
| `version.json` | Versión actual y lista de módulos JS; se actualiza en cada cambio |
| `css/style.css` | Estilos |
| `js/boot.js` | Lee `version.json` sin caché y carga estilos y módulos con `?v=VERSION` |
| `js/update-check.js` | Al volver a la página, recarga si hay versión nueva |
| `js/main.js` | Une todo: selector, control del instrumento, cámara y bucle |
| `js/camera.js` | Abre la cámara frontal y la conecta al vídeo |
| `js/hands.js` | Carga MediaPipe Hands y devuelve los puntos de cada mano |
| `js/overlay.js` | Dibuja los puntos y huesos de las manos (una en verde) |
| `js/stage-label.js` | Texto grande sobre el vídeo (el acorde activo) |
| `js/instrument-selector.js` | Fila de botones para elegir instrumento; recuerda la elección |
| `js/instruments/registry.js` | Lista de instrumentos disponibles |
| `js/instruments/guitar.js` | Instrumento guitarra española: acordes y cómo suena según el gesto |
| `js/instruments/guitar-chords.js` | Afinación y posiciones de los acordes de la guitarra |
| `js/controllers/index.js` | Elige el control según el tipo de instrumento |
| `js/controllers/chords-controller.js` | Control por acordes: izquierda elige, derecha rasguea |
| `js/zones.js` | Decide cuál es la mano izquierda y cuál la derecha según su posición |
| `js/fingers.js` | Cuenta los dedos levantados de una mano (0 a 4, sin pulgar) |
| `js/chord-picker.js` | Convierte dedos en acorde, con antiparpadeo de 4 fotogramas; avisa si hay puño |
| `js/hand-cutout.js` | Recorta las manos del vídeo y las pinta delante de la guitarra |
| `js/instruments/guitar-scene.js` | Escena de la guitarra: posición, vibración y destello |
| `js/instruments/guitar-pose.js` | Dónde va la guitarra según las manos |
| `js/instruments/guitar-drawing.js` | Dibujo vectorial de la guitarra |
| `js/instruments/guitar-strings.js` | Vibración de las cuerdas |
| `js/right-hand.js` | Mano derecha: abierta = rasgueo, puño que baja = golpe (detectores separados) |
| `js/percussion.js` | Sonido del golpe: 5 resonancias de la madera que se apagan rápido + ataque de uña |
| `js/strum-detector.js` | Detecta rasgueos: movimiento rápido de la mano arriba o abajo |
| `js/chord-buttons.js` | Botones de acorde de apoyo |
| `js/lock-gestures.js` | Bloquea scroll, rebote, zoom, pellizco, doble toque y menú de pulsación larga |
| `js/audio.js` | Crea y reactiva el motor de audio; limitador para que no sature |
| `js/pluck.js` | Una cuerda pulsada de nailon (Karplus-Strong), afinada exacta |
| `js/strum.js` | Rasgueo de varias cuerdas, hacia abajo o hacia arriba |

## Sonido

- Cada cuerda es un trozo de ruido suavizado que se realimenta y se promedia (Karplus-Strong), con un filtro paso bajo a 3200 Hz para el timbre cálido del nailon.
- Se genera en el momento, sin grabaciones. El periodo entero se corrige con la velocidad de reproducción para que cada nota quede afinada.
- Acordes (cuerda 6ª a 1ª): Am `x02210`, G `320003`, F `133211`, E `022100`.
- En iPhone el sonido solo arranca tras tocar la pantalla, y el interruptor de modo silencio lo puede cortar.

## Rasgueo

`strum-detector.js` sigue la altura del centro de la palma (punto 9). Dispara cuando la velocidad vertical supera 1,1 pantallas por segundo, y no vuelve a disparar hasta que la mano baja de 0,45 (es decir, hasta que frena o cambia de sentido). Entre dos rasgueos pasan al menos 120 ms. Si va demasiado sensible o poco, se ajustan `TH_HIGH`, `TH_LOW` y `MIN_GAP_MS` en ese fichero.

## Guitarra en pantalla

Al elegir la guitarra se dibuja una guitarra española sobre el vídeo y tus manos reales se pintan por delante, como si la sujetaras.

- **Posición** (`instruments/guitar-pose.js`): el agujero de la guitarra va en la mano derecha y el mástil apunta a la izquierda. El tamaño y la inclinación salen de la distancia y el ángulo entre las dos palmas, suavizados. Si las manos están muy juntas (lejos de la cámara), la guitarra mantiene su inclinación anterior y un tamaño mínimo (0,12 anchos de imagen entre manos). Con una sola mano visible también aparece: se coloca a partir de ella y conserva el tamaño y la inclinación de antes. Si no ves ninguna mano, la guitarra se queda 0,3 s y se desvanece en 0,6 s. Si la escena falla, la app muestra el error en la línea de estado y sigue funcionando sin guitarra.
- **Dibujo** (`instruments/guitar-drawing.js`): vectorial, en centímetros reales (100 cm de largo, 65 cm de cuerda, trastes calculados con la fórmula real). Cuerpo, boca con rosetón, puente, diapasón con trastes y marcas, pala con clavijas y 6 cuerdas (3 entorchadas).
- **Animación** (`instruments/guitar-strings.js`, `guitar-scene.js`): cada rasgueo hace vibrar las cuerdas del acorde, una tras otra; las cuerdas que no suenan se ven apagadas; el golpe hace un destello y una onda sobre la tapa.
- **Manos por delante** (`hand-cutout.js`): no usa otro modelo. Construye un recorte con los 21 puntos de cada mano (palma, dedos con grosor y antebrazo) y pinta ahí el vídeo encima de la guitarra. Los bordes son aproximados. Si va lento en el iPhone, se quita el recorte desde `overlay.js`.
- Para que otro instrumento tenga su dibujo, basta con que defina `createScene()` con `update(...)` y `draw(ctx, ahora)`.

## Golpe

`right-hand.js` mira si la mano derecha está en puño (0 dedos). Abierta, usa el detector de rasgueo; en puño, otro detector independiente que solo cuenta movimientos hacia abajo. Cada detector se reinicia al cambiar la forma de la mano, para no contar el gesto de abrir o cerrar.

El sonido (`percussion.js`) es síntesis de modos: cinco resonancias (98, 190, 290, 440 y 690 Hz) con caída de tono inicial y duraciones de 160 a 50 ms, más 30 ms de ruido brillante a 2400 Hz para el ataque. La fuerza depende de la velocidad.

## Realismo del sonido

- **Caja:** en `audio.js` todo el sonido pasa por tres filtros que refuerzan las resonancias de la caja (105, 215 y 480 Hz).
- **Rasgueo** (`strum.js`): hacia abajo suenan las 6 cuerdas con los bajos algo más fuertes; hacia arriba solo las 4 agudas y un 30 % más suave. Cada cuerda varía un poco en tiempo y fuerza para que nunca suene igual.

### Cuando la cámara pierde la mano

Con un movimiento muy rápido la imagen sale borrosa y MediaPipe puede dejar de ver la mano. Para que el rasgueo suene igualmente:

- `hands.js` baja las confianzas mínimas de detección, presencia y seguimiento de 0,5 a 0,35.
- `camera.js` pide 60 imágenes por segundo (`frameRate: { ideal: 60 }`), para menos borrosidad.
- `strum-detector.js` recuerda la última altura vista. Si la mano desaparece entre 90 ms y 400 ms y reaparece al menos 0,15 alturas de pantalla más arriba o abajo, cuenta como rasgueo en esa dirección. Si ya había sonado un rasgueo en los 400 ms anteriores, no suena otro (evita el doble sonido). Parámetros: `LOST_MIN_MS`, `MAX_LOST_MS`, `LOST_MIN_DIST` y `AFTER_STRUM_MS`.

## Pantalla fija: sin scroll, rebote, zoom ni pellizco

- **CSS:** el `body` va con `position: fixed`, `overflow: hidden`, `overscroll-behavior: none` y `touch-action: none`; tampoco deja seleccionar texto ni muestra el menú de pulsación larga.
- **JavaScript** (`lock-gestures.js`): cancela los eventos `gesturestart/change/end` de Safari, `touchmove`, los toques con dos dedos, `dblclick` y `contextmenu`.
- **Viewport:** `maximum-scale=1, user-scalable=no`.
- **Diseño:** al no haber scroll, la página es una columna que cabe en la pantalla. El vídeo (`#stage`) ocupa el espacio sobrante y el resto va debajo. El vídeo y la capa de dibujo usan `object-fit: contain` en la misma caja, así los puntos de las manos coinciden con la imagen.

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

**Al cambiar cualquier fichero hay que cambiar `version` en `version.json`.** Si se añade un módulo nuevo en `js/` (excepto `main.js`), hay que añadirlo a la lista `modules` (con su subcarpeta, por ejemplo `instruments/guitar.js`). `index.html` y `manifest.json` no pasan por este sistema y pueden tardar hasta 10 minutos en actualizarse.

## Notas técnicas

- MediaPipe Tasks Vision 0.10.14 se carga desde jsDelivr y el modelo desde storage.googleapis.com (necesita internet la primera vez).
- Se intenta usar la GPU y, si falla, se usa la CPU.
- El vídeo y la capa de dibujo se muestran en espejo para que sea natural, como un espejo.
- Los dedos se cuentan comparando la distancia muñeca-punta con la distancia muñeca-nudillo medio, así que funciona con la mano girada.
- El import map necesita Safari 16.4 o superior.

## Probar

Con GitHub Pages activado (Settings > Pages > rama `main`, carpeta `/ (root)`), abrir:

`https://israelreyes-gif.github.io/guitarra-gestos/`

Pulsar Empezar, aceptar el permiso de cámara, poner la mano izquierda a la izquierda y la derecha a la derecha, y rasguear.
