import { createGuitarPose } from './guitar-pose.js';
import { createStringVibration } from './guitar-strings.js';
import { drawGuitar } from './guitar-drawing.js';
import { CHORD_SHAPES } from './guitar-chords.js';

const FLASH_MS = 260; // lo que dura el brillo del golpe

// Escena de la guitarra: se pega a las manos y reacciona a lo que tocas.
//   update(manos, fx, acorde, w, h, ahora) con fx = { strum, hit }
//   draw(ctx, ahora) → true si ha dibujado la guitarra
export function createGuitarScene() {
  const poseOf = createGuitarPose();
  const strings = createStringVibration();
  let pose = null;
  let sounding = [false, false, false, false, false, false];
  let hitAt = -Infinity;

  return {
    update(hands, fx, chord, w, h, now) {
      pose = poseOf(hands, w, h, now);
      sounding = chord && CHORD_SHAPES[chord]
        ? CHORD_SHAPES[chord].map((f) => f !== null)
        : sounding.map(() => false);

      if (fx && fx.strum) strings.strum(fx.strum.direction, fx.strum.speed, sounding, now);
      if (fx && fx.hit) hitAt = now;
    },

    draw(ctx, now) {
      if (!pose) return false;
      const flash = Math.max(0, 1 - (now - hitAt) / FLASH_MS);
      drawGuitar(ctx, pose, { strings, sounding, flash, now });
      return true;
    }
  };
}
