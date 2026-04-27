export function setupInput(handlers) {
  const KEY_MAP = {
    'ArrowLeft': 'left',  'KeyA': 'left',
    'ArrowRight': 'right', 'KeyD': 'right',
    'ArrowDown': 'softDrop', 'KeyS': 'softDrop',
    'ArrowUp': 'rotateCW', 'KeyW': 'rotateCW',
    'KeyZ': 'rotateCCW',
    'Space': 'hardDrop',
    'KeyC': 'hold',
    'KeyP': 'pause',
    'KeyR': 'restart',
    'KeyT': 'theme',
    'KeyM': 'mute',
  };
  const DAS = 160;
  const ARR = 40;

  const held = {};
  const timers = {};

  function fire(action) {
    const fn = handlers[action];
    if (fn) fn();
  }

  window.addEventListener('keydown', (e) => {
    const action = KEY_MAP[e.code];
    if (!action) return;
    e.preventDefault();
    if (e.repeat || held[action]) return;
    held[action] = true;
    fire(action);
    if (action === 'left' || action === 'right' || action === 'softDrop') {
      const repeat = () => {
        if (!held[action]) return;
        fire(action);
        timers[action] = setTimeout(repeat, ARR);
      };
      timers[action] = setTimeout(repeat, DAS);
    }
  });

  window.addEventListener('keyup', (e) => {
    const action = KEY_MAP[e.code];
    if (!action) return;
    held[action] = false;
    if (timers[action]) { clearTimeout(timers[action]); timers[action] = null; }
  });

  window.addEventListener('blur', () => {
    for (const k in held) held[k] = false;
    for (const k in timers) if (timers[k]) clearTimeout(timers[k]);
  });
}
