// En pantalla (vídeo en espejo) tu mano izquierda aparece a la izquierda.
// El fotograma de la cámara no está en espejo, así que la posición en
// pantalla es 1 - x.
function screenX(hand) {
  return 1 - hand[0].x;
}

// Reparte las manos detectadas en { left, right }. Con una sola mano manda
// la mitad de la pantalla en la que está; con dos, la de más a la izquierda
// es la izquierda.
export function splitHands(hands) {
  let left = null;
  let right = null;

  if (hands.length === 1) {
    if (screenX(hands[0]) < 0.5) left = hands[0];
    else right = hands[0];
  } else if (hands.length >= 2) {
    const sorted = hands.slice(0, 2).sort((a, b) => screenX(a) - screenX(b));
    left = sorted[0];
    right = sorted[1];
  }

  return { left, right };
}
