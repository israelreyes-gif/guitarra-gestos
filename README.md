# guitarra-gestos

Guitarra española que se toca con gestos de las manos, usando la cámara. Regalo para un cumpleaños de agosto.

Idea final: mano izquierda elige el acorde (por dedos levantados) y mano derecha rasguea. Todo corre en local, sin API ni gasto de tokens. Primero se prueba en el navegador (GitHub Pages) y más adelante se pasará a una Raspberry Pi.

## Estado

- [x] Paso 1: base de la página y apertura de la cámara frontal (probado en iPhone)
- [x] Paso 2: detección de manos con MediaPipe Hands y dibujo de los 21 puntos (pendiente de probar)
- [ ] Paso 3: sonido de cuerda de nailon (Web Audio, Karplus-Strong)
- [ ] Paso 4: acordes según los dedos de la mano izquierda
- [ ] Paso 5: rasgueo con la mano derecha
- [ ] Paso 6: pulido y paso a Raspberry Pi

## Estructura

| Fichero | Función |
|---|---|
| `index.html` | Página: vídeo, capa de dibujo, texto de estado y botón Empezar |
| `css/style.css` | Estilos (vídeo en espejo, capa encima, botón) |
| `js/camera.js` | Abre la cámara frontal y la conecta al vídeo |
| `js/hands.js` | Carga MediaPipe Hands y devuelve los puntos de cada mano |
| `js/overlay.js` | Dibuja los puntos y huesos de las manos sobre el vídeo |
| `js/main.js` | Une todo: botón Empezar, bucle de detección y estado |

## Notas técnicas

- MediaPipe Tasks Vision 0.10.14 se carga desde jsDelivr y el modelo desde storage.googleapis.com (necesita internet la primera vez).
- Se intenta usar la GPU y, si falla, se usa la CPU.
- El vídeo y la capa de dibujo se muestran en espejo para que sea natural, como un espejo.

## Probar

Con GitHub Pages activado (Settings > Pages > rama `main`, carpeta `/ (root)`), abrir:

`https://israelreyes-gif.github.io/guitarra-gestos/`

Pulsar Empezar, aceptar el permiso de cámara y enseñar las manos.
