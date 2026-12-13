// Keyboard + mouse, reduced to three questions the game asks each frame:
// is the action held, was a key just pressed, where was the last click?
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let click = null;
  let pointerHeld = false;

  addEventListener('keydown', e => {
    if (e.repeat) return;
    held.add(e.code);
    pressed.add(e.code);
    if (e.code === 'Space') e.preventDefault();
  });
  addEventListener('keyup', e => held.delete(e.code));

  const toScene = e => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * canvas.width / r.width,
             y: (e.clientY - r.top) * canvas.height / r.height };
  };
  canvas.addEventListener('pointerdown', e => { pointerHeld = true; click = toScene(e); });
  addEventListener('pointerup', () => { pointerHeld = false; });

  return {
    // The one-button verb: charge a cast, set the hook, work the reel.
    actionHeld: () => held.has('Space') || pointerHeld,
    actionPressed: () => pressed.has('Space'),
    wasPressed: code => pressed.has(code),
    takeClick: () => { const c = click; click = null; return c; },
    endFrame: () => { pressed.clear(); },
  };
}
