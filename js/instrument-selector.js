const STORAGE_KEY = 'guitarra-gestos:instrument';

function loadSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return null;
  }
}

function save(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch (e) {
    // sin almacenamiento: no pasa nada
  }
}

// Fila de botones para elegir instrumento, colocada justo antes de `anchor`.
// Llama a onChange(instrumento) al crearse (con el último elegido o el
// primero) y cada vez que se elige otro.
export function createInstrumentSelector(instruments, anchor, onChange) {
  const bar = document.createElement('div');
  bar.id = 'instruments';

  const buttons = new Map();

  function select(instrument) {
    for (const [id, button] of buttons) {
      button.classList.toggle('active', id === instrument.id);
    }
    save(instrument.id);
    onChange(instrument);
  }

  for (const instrument of instruments) {
    const button = document.createElement('button');
    button.textContent = instrument.icon + ' ' + instrument.name;
    button.addEventListener('click', () => select(instrument));
    buttons.set(instrument.id, button);
    bar.appendChild(button);
  }

  anchor.before(bar);

  const saved = loadSaved();
  select(instruments.find((i) => i.id === saved) || instruments[0]);
}
