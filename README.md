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
- [x] Detección de manos más sensible: zona cuadrada en vídeo vertical y confianza 0,2 (pendiente de probar en iPhone)
- [x] Modelo ligero de MediaPipe Hands para aguantar el movimiento rápido, con el estándar de respaldo (pendiente de probar en iPhone)
- [x] 8 acordes: la altura de la mano izquierda elige el grupo (pendiente de probar en iPhone)
- [ ] Fase siguiente: ukelele
- [x] Piano: cada dedo (pulgar incluido) toca una nota de la escala Do–Mi, una nota por dedo; pendiente de probar en iPhone
- [x] Batería: golpear hacia abajo con cada mano; la zona de la pantalla elige el tambor; pendiente de probar en iPhone
- [ ] Pulido y paso a Raspberry Pi

## Controles de la guitarra

- **Mano izquierda** = la que aparece en el lado izquierdo de la pantalla (el vídeo está en espejo). Se dibuja en verde.
- **Altura de la mano izquierda** (▲ alta / ▼ baja) elige el grupo de acordes, y **los dedos levantados** (el pulgar no cuenta) el acorde dentro del grupo:
  - ▲ Mano alta: 1 = Am, 2 = G, 3 = F, 4 = E (cadencia andaluza, flamenco).
  - ▼ Mano baja: 1 = C, 2 = D, 3 = Em, 4 = A (con G y Am, los acordes más usados en canciones).
  - La raya está al 55 % de la altura de la imagen, con 4 % de margen para que no salte (`hand-height.js`).
  - Puño = silencia el acorde (cuerdas apagadas con la mano).
- **Mano derecha**: un movimiento rápido hacia abajo o hacia arriba es un rasgueo. Cuanto más rápido, más fuerte suena y más seguidas suenan las cuerdas.
- **Golpe flamenco:** con la **derecha cerrada en puño**, bájala rápido como golpeando la tapa. Con la derecha abierta, el mismo movimiento rasguea. Se pueden encadenar golpe y rasgueo.
- El acorde activo se ve en grande sobre el vídeo, con una flecha ▲ o ▼ que indica el grupo. Si deja de verse la mano izquierda, se mantiene el último acorde.
- Para cambiar de acorde hay que ver lo mismo 4 fotogramas seguidos (evita parpadeos).
- Los botones de abajo (dos filas, una por grupo) rasguean a mano (apoyo y pruebas sin cámara).

## Arquitectura: instrumentos y controles

La app separa **qué instrumento suena** de **cómo se controla**:

- Un **instrumento** (`js/instruments/*.js`) es un objeto con `id`, `name`, `icon`, `control` (tipo de control) y su sonido. Los de tipo `chords` además tienen `chords` (acordes) y `play(ctx, acorde, { direction, speed })`.
- Un **control** (`js/controllers/*.js`) traduce las manos en música para un tipo de instrumento. Tiene `hint`, `mount(root)`, `unmount()` y `update(hands, now)`, que devuelve `{ label, highlight }`.
- `js/main.js` solo une las piezas: el selector elige un instrumento, `controllers/index.js` crea el control que le toca y el bucle de cámara llama a `update`.

### Cómo añadir un instrumento

1. Si es de acordes (ukelele): crear `js/instruments/ukelele.js` con `control: 'chords'`, sus `chords` y su `play`. Añadirlo a `js/instruments/registry.js` y al `version.json`.
2. Si necesita otro tipo de control: crear su fichero en `js/controllers/`, añadirlo al mapa de `js/controllers/index.js` y poner ese tipo en `control` del instrumento. Ya existen `chords` (guitarra), `fingers` (piano) y `pads` (batería: instrumentos con `pads` y `hit(ctx, id, { speed })`).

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
| `js/crop.js` | Zona cuadrada del fotograma donde se buscan las manos (solo en vídeo vertical) |
| `js/hands.js` | Elige el detector: el ligero y, si no carga, el estándar. Dice cuál usa en `kind` |
| `js/hands-lite.js` | Detector principal: MediaPipe Hands con el modelo ligero (`modelComplexity: 0`), cargado de jsDelivr |
| `js/hands-tasks.js` | Detector de respaldo: MediaPipe Tasks Vision con el modelo estándar |
| `js/overlay.js` | Dibuja los puntos y huesos de las manos (una en verde) |
| `js/stage-label.js` | Texto grande sobre el vídeo (el acorde activo) |
| `js/instrument-selector.js` | Fila de botones para elegir instrumento; recuerda la elección |
| `js/instruments/registry.js` | Lista de instrumentos disponibles |
| `js/instruments/guitar.js` | Instrumento guitarra española: acordes y cómo suena según el gesto |
| `js/instruments/guitar-chords.js` | Afinación y posiciones de los acordes de la guitarra |
| `js/piano-notes.js` | Frecuencia de una nota MIDI |
| `js/piano-play.js` | Toca una o varias notas de piano con un pequeño arpegio y variación en cada nota |
| `js/finger-press.js` | Detecta qué dedo pulsa una tecla en una mano: la punta baja respecto a su nudillo (5 dedos, pulgar incluido), medido en anchos de nudillos |
| `js/instruments/piano.js` | Instrumento piano, una nota por dedo: izquierda Do Re Mi Fa Sol, derecha La Si Do Re Mi |
| `js/controllers/fingers-controller.js` | Control por dedos: reparte las manos, usa `finger-press.js` y toca la nota del dedo |
| `js/hit-detector.js` | Detecta el golpe de baqueta de una mano: baja rápido y frena; da dónde y con qué velocidad. Si la imagen se pone borrosa y se pierde la mano a mitad de golpe, también lo cuenta |
| `js/pad-zone.js` | Qué zona de una cuadrícula contiene un punto de la pantalla |
| `js/drum-voices.js` | Sonidos de batería por síntesis: bombo, caja, tom, charles, crash y ride |
| `js/pad-grid.js` | Cuadrícula de zonas con nombre sobre el vídeo, ajustada al rectángulo real de la imagen; ilumina la zona golpeada |
| `js/instruments/drums.js` | Instrumento batería: 2 filas × 3 columnas |
| `js/controllers/pads-controller.js` | Control por zonas: cada mano golpea y suena el tambor de la zona donde frena |
| `js/piano-voice.js` | Sonido de una nota de piano por síntesis: 4 a 8 parciales algo desafinados, dos cuerdas en el fundamental, golpe de martillo y más brillo cuanto más fuerte |
| `js/controllers/index.js` | Elige el control según el tipo de instrumento |
| `js/controllers/chords-controller.js` | Control por acordes: izquierda elige, derecha rasguea |
| `js/zones.js` | Decide cuál es la mano izquierda y cuál la derecha según su posición |
| `js/fingers.js` | Cuenta los dedos levantados de una mano (0 a 4, sin pulgar) |
| `js/chord-picker.js` | Convierte dedos en acorde dentro del grupo activo, con antiparpadeo de 4 fotogramas |
| `js/hand-height.js` | Mano alta o baja, con margen para que no salte |
| `js/right-hand.js` | Mano derecha: abierta = rasgueo, puño que baja = golpe (detectores separados) |
| `js/percussion.js` | Sonido del golpe: 5 resonancias de la madera que se apagan rápido + ataque de uña |
| `js/strum-detector.js` | Detecta rasgueos: movimiento rápido de la mano arriba o abajo |
| `js/chord-buttons.js` | Botones de acorde de apoyo |
| `js/lock-gestures.js` | Bloquea scroll, rebote, zoom, pellizco, doble toque y menú de pulsación larga |
| `js/audio.js` | Crea y reactiva el motor de audio; limitador para que no sature; `getOutput()` pasa por la caja de la guitarra y `getMaster()` va directo (piano) |
| `js/pluck.js` | Una cuerda pulsada de nailon (Karplus-Strong), afinada exacta |
| `js/strum.js` | Rasgueo de varias cuerdas, hacia abajo o hacia arriba |

## Sonido

- Cada cuerda es un trozo de ruido suavizado que se realimenta y se promedia (Karplus-Strong), con un filtro paso bajo a 3200 Hz para el timbre cálido del nailon.
- Se genera en el momento, sin grabaciones. El periodo entero se corrige con la velocidad de reproducción para que cada nota quede afinada.
- Acordes (cuerda 6ª a 1ª): Am `x02210`, G `320003`, F `133211`, E `022100`, C `x32010`, D `xx0232`, Em `022000`, A `x02220`.
- En iPhone el sonido solo arranca tras tocar la pantalla, y el interruptor de modo silencio lo puede cortar.

## Detección de manos

El detector de MediaPipe reduce la imagen a un cuadrado pequeño. Lo que cuenta es el tamaño de las manos respecto a ese cuadrado, no los píxeles de la cámara, y en el iPhone (vídeo vertical) las manos quedaban diminutas.

- **Zona cuadrada** (`crop.js`): si el vídeo es vertical (más de un 15 % más alto que ancho), solo se detecta en un cuadrado del 87,5 % del ancho, desde el 20 % de la altura hacia abajo, donde están las manos al tocar. Las manos salen un tercio más grandes para el detector. Las coordenadas se convierten de vuelta al fotograma completo (diferencia medida: menos del 1 %). En vídeo horizontal o casi cuadrado se usa el fotograma entero, para no cortar los lados.
- **Confianza 0,2** (antes 0,35): en pruebas con la foto de un usuario sin manos visibles no aparecieron manos falsas con 0,2; empezaron a aparecer con 0,1.
- **Resultado de las pruebas** (foto real, 24 intentos con desenfoque y distancias distintas, peor caso sin seguimiento previo): con el fotograma entero y confianza 0,35 se detectaron 8 manos de 24 posibles; con la zona cuadrada y confianza 0,2, 12 de 24.
- **Límite:** el desenfoque fuerte por movimiento rápido sigue impidiendo detectar. Ayuda más luz en la habitación (la cámara usa menos tiempo de exposición) y, una vez detectadas, las manos se siguen aunque se vean algo borrosas.
- Si algo falla, los valores están al principio de `crop.js` (`SIZE`, `TOP_PORTRAIT`) y de `hands-lite.js` y `hands-tasks.js` (confianzas).

### Modelo ligero para el movimiento rápido

Con la mano moviéndose deprisa la imagen sale borrosa y el modelo estándar pierde la mano. Se midió con la foto de un usuario desplazada arriba y abajo con desenfoque de movimiento, 28 fotogramas por prueba, dos manos que debían verse (fotogramas en que se ven las dos manos):

| Movimiento | Estándar | Ligero |
|---|---|---|
| lento (10 px/fotograma) | 28 | 28 |
| medio (20) | 26 | 28 |
| rápido (30 a 40) | 0 a 8 | 14 a 22 |
| muy rápido (55) | 0 | 14 |
| rápido con más desenfoque (exposición larga) | 0 a 14 | 12 a 24 |

- Por eso `hands-lite.js` usa `modelComplexity: 0` y es el detector principal. El estándar (`hands-tasks.js`) queda de respaldo si no cargase.
- Subir la nitidez de la imagen antes de detectar no ayudó (peor que sin ella).
- Bajar la confianza a 0,1 mejoró algo, pero con el modelo estándar ya daba manos falsas; se queda en 0,2.
- Al empezar, la app avisa unos segundos de qué detector usa («Detección ligera lista» o «estándar»).
- La biblioteca es `@mediapipe/hands` 0.4.1675469240 desde jsDelivr (necesita internet la primera vez).

## Piano

- Se elige arriba (**Piano**). Cada dedo que baja, como pulsar una tecla, toca una nota. Los diez dedos forman la escala de Do mayor, de izquierda a derecha como un teclado.
- Mano izquierda (del meñique al pulgar): Do, Re, Mi, Fa, Sol. Mano derecha (del pulgar al meñique): La, Si, Do, Re, Mi (más agudos).
- Postura pensada: manos extendidas hacia la cámara, palmas hacia abajo, como en un piano. También sirve con la mano de cara a la cámara (al doblar el dedo).
- **La cámara debe estar baja**, a la altura de las manos o hasta unos 15 cm por encima. Si está en alto (unos 30 cm, como en un monitor), la punta del dedo se mueve a lo largo de la línea de visión y casi no se ve bajar (el pulgar se nota algo más).
- Detección (`finger-press.js`): la punta del dedo baja en la imagen respecto a su nudillo. Todo se mide en **anchos de nudillos** (índice a meñique) y no en largo de palma, porque con las manos hacia la cámara la palma se ve muy acortada y cualquier temblor parecía una pulsación (era el fallo de las notas que sonaban solas).
- Umbrales: índice, corazón, anular y meñique cuentan al bajar 0,15 (hay que subir hasta 0,06 para pulsar otra vez). El pulgar es más corto: 0,12 (sube hasta 0,05); se mide respecto a la línea de los nudillos para que girar la mano no cuente.
- Para no sonar solo: el dedo tiene que estar bajado en 2 fotogramas seguidos; si bajan varios dedos a la vez (la mano se mueve o se inclina) se descuenta lo que se mueve el segundo dedo más quieto; el umbral sube si el dedo tiembla (2 veces su temblor medido) y se multiplica por 1,6 mientras la mano se mueve deprisa. La posición de reposo de cada dedo se adapta despacio.
- Seguimiento inestable (visto en una grabación real con la cámara por debajo de las manos: la mano aparecía y desaparecía y el ancho de nudillos saltaba): cuando la mano aparece de nuevo o el ancho de nudillos cambia más de un 25 % entre fotogramas, o la palma salta más de 1,2 anchos, se reinicia la posición de reposo y durante 300 ms no se cuentan pulsaciones. Reproduciendo esa grabación, las notas detectadas bajaron de 94 a 27 (el pulgar de la izquierda era el que más fallaba).
- Más rápido al bajar = más fuerte. Una nota suelta suena a un volumen parecido al del acorde antiguo.
- Probado con una simulación en 3D (cámara delante, manos hacia ella, 10 dedos con dedos curvos, giros, temblor y saltos de puntos): con la cámara a 3 y 8 cm de altura y poco ruido (0,002 de la imagen) acierta el 99 % de las pulsaciones y da 0,3 notas falsas por minuto tocando y 0 con las manos quietas; con ruido medio (0,004) el 94 % y unas 5 falsas por minuto; con mucho ruido (0,007) el 69 %. La versión anterior daba más de 400 notas falsas por minuto en esa postura. Con la cámara a 15 cm acierta menos (50 a 74 %) porque el dedo se ve bajar menos. Moviendo las manos todo el rato sin parar se cuelan unas 50 notas por minuto (prueba exagerada).
- Pendiente de probar con la cámara y las manos reales: los datos de las pruebas son simulados.

## Batería

- Se elige arriba (**Batería**). Cada mano baja rápido, como con una baqueta, y suena el tambor de la zona de la pantalla donde la mano frena. Las dos manos pueden golpear a la vez.
- Zonas (pantalla en espejo, como te ves): arriba Charles, Crash, Ride; abajo Caja, Tom, Bombo. La raya entre filas está a media altura de la imagen; `pad-zone.js` y `drums.js` definen la cuadrícula.
- La cuadrícula se pinta sobre el vídeo y la zona golpeada se ilumina. Hay 6 botones de apoyo para oír cada tambor sin cámara.
- Detección (`hit-detector.js`): empieza cuando la mano baja a más de 1 pantalla por segundo y el golpe cae cuando frena o rebota (punto más bajo de la bajada). Más rápido = más fuerte. Un movimiento más lento que eso no cuenta.
- Si se pierde la mano a mitad del golpe (imagen borrosa), se cuenta igualmente si bajó al menos 0,1 de la altura de la imagen.
- Los sonidos (`drum-voices.js`) se generan por código: bombo (seno que baja de 160 a 48 Hz), caja (dos tonos y ruido), tom, y charles, crash y ride con 6 ondas cuadradas desafinadas más ruido.
- Probado con 400 golpes simulados (velocidades, bajadas, sitios y fps distintos): 393 bien; los 7 restantes eran bajadas más lentas que el umbral. La zona fue correcta salvo golpes justo en la raya entre filas. 0 golpes falsos en 1000 movimientos que no deben sonar.

## Rasgueo

`strum-detector.js` sigue la altura del centro de la palma (punto 9). Dispara cuando la velocidad vertical supera 1,1 pantallas por segundo, y no vuelve a disparar hasta que la mano baja de 0,45 (es decir, hasta que frena o cambia de sentido). Entre dos rasgueos pasan al menos 120 ms. Si va demasiado sensible o poco, se ajustan `TH_HIGH`, `TH_LOW` y `MIN_GAP_MS` en ese fichero.

## Golpe

`right-hand.js` mira si la mano derecha está en puño (0 dedos). Abierta, usa el detector de rasgueo; en puño, otro detector independiente que solo cuenta movimientos hacia abajo. Cada detector se reinicia al cambiar la forma de la mano, para no contar el gesto de abrir o cerrar.

El sonido (`percussion.js`) es síntesis de modos: cinco resonancias (98, 190, 290, 440 y 690 Hz) con caída de tono inicial y duraciones de 160 a 50 ms, más 30 ms de ruido brillante a 2400 Hz para el ataque. La fuerza depende de la velocidad.

## Realismo del sonido

- **Caja:** en `audio.js` todo el sonido pasa por tres filtros que refuerzan las resonancias de la caja (105, 215 y 480 Hz).
- **Rasgueo** (`strum.js`): hacia abajo suenan las 6 cuerdas con los bajos algo más fuertes; hacia arriba solo las 4 agudas y un 30 % más suave. Cada cuerda varía un poco en tiempo y fuerza para que nunca suene igual.

### Cuando la cámara pierde la mano

Con un movimiento muy rápido la imagen sale borrosa y MediaPipe puede dejar de ver la mano. Para que el rasgueo suene igualmente:

- Los detectores bajan las confianzas mínimas de detección, presencia y seguimiento de 0,5 a 0,2.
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
