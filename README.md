# guitarra-gestos

Guitarra española que se toca con gestos de las manos, usando la cámara. Regalo para un cumpleaños de agosto.

Idea final: mano izquierda elige el acorde (por dedos levantados) y mano derecha rasguea. Todo corre en local, sin API ni gasto de tokens. Primero se prueba en el navegador (GitHub Pages) y más adelante se pasará a una Raspberry Pi.

## Estado

- [x] Paso 1: base de la página y apertura de la cámara frontal
- [ ] Paso 2: detección de manos (MediaPipe Hands)
- [ ] Paso 3: sonido de cuerda de nailon (Web Audio, Karplus-Strong)
- [ ] Paso 4: acordes según los dedos de la mano izquierda
- [ ] Paso 5: rasgueo con la mano derecha
- [ ] Paso 6: pulido y paso a Raspberry Pi

## Estructura

| Fichero | Función |
|---|---|
| `index.html` | Página: vídeo, texto de estado y botón Empezar |
| `css/style.css` | Estilos (vídeo en espejo, botón) |
| `js/camera.js` | Abre la cámara frontal y la conecta al vídeo |
| `js/main.js` | Une todo: botón Empezar, estado y errores |

## Probar

Con GitHub Pages activado (Settings > Pages > rama `main`, carpeta `/ (root)`), abrir:

`https://israelreyes-gif.github.io/guitarra-gestos/`

Pulsar Empezar y aceptar el permiso de cámara.
