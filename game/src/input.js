const held = new Set();
const pressed = new Set();
const pointer = { x: 640, y: 380, active: false };

window.addEventListener('keydown', (event) => {
  if (!held.has(event.code)) pressed.add(event.code);
  held.add(event.code);
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(event.code)) event.preventDefault();
});
window.addEventListener('keyup', (event) => held.delete(event.code));
window.addEventListener('blur', () => held.clear());
const canvas = document.querySelector('canvas');
canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  pointer.x = (event.clientX - rect.left) * 1280 / rect.width;
  pointer.y = (event.clientY - rect.top) * 720 / rect.height;
  pointer.active = true;
});

export const input = {
  held(name) {
    const keys = { left:['ArrowLeft','KeyA'], right:['ArrowRight','KeyD'], up:['ArrowUp','KeyW'], down:['ArrowDown','KeyS'] }[name] || [];
    return keys.some((key) => held.has(key));
  },
  pressed(name) { return pressed.has(name); },
  take(name) { const value = pressed.has(name); pressed.delete(name); return value; },
  pointer,
  clearEdges() { pressed.clear(); },
};
