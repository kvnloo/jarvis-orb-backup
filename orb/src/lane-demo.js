import { createOrb } from './orb.js';

const canvas = document.getElementById('orb');
const status = document.getElementById('status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const orb = createOrb(canvas, { laneEffects: true, reducedMotion });
canvas.removeAttribute('style'); // CSS owns the responsive display size.
const active = [];
let nextId = 1;
const messages = { absorb: 'Evidence absorbed', verify: 'Result verified', conflict: 'Conflict detected', compact: 'Context compacted' };

orb.setConnected(true);
orb.animate();
const size = () => {
  orb.resize(canvas.clientWidth, canvas.clientHeight);
  canvas.removeAttribute('style');
};
new ResizeObserver(size).observe(canvas);

for (const button of document.querySelectorAll('[data-action]')) {
  button.addEventListener('click', () => {
    const { action } = button.dataset;
    if (action === 'spawn') {
      const id = `Lane ${nextId}`;
      if (orb.spawnLane(id)) {
        active.push(id);
        nextId++;
        status.textContent = `${id} spawned`;
      } else {
        status.textContent = 'All slots are in use or retiring';
      }
    } else if (action === 'retire') {
      const id = active.pop();
      if (id) orb.retireLane(id);
      status.textContent = id ? `${id} retiring` : 'No active lanes';
    } else {
      orb.react(action);
      status.textContent = messages[action];
    }
  });
}
