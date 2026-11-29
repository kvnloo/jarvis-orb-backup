// Clay-inspired lane motion adapted from the MIT-licensed lanes-kit by Kevin Rajan.
// Timing is independent of the renderer, and the same path plays back on retirement.
export const LANE_ANGLES = [Math.PI * 0.82, Math.PI * 0.18, -Math.PI / 2];
const PINCH = 0.68;
const smooth = x => x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;

function poseAt(p) {
  if (p >= PINCH) {
    const travel = (p - PINCH) / (1 - PINCH);
    const wobble = Math.sin(travel * Math.PI * 2) * (1 - travel);
    return { detached: true, bulge: 0, head: lerp(0.133, 0.153, smooth(travel)),
      offset: lerp(0.255, 0.48, 1 - (1 - travel) ** 2), stretch: 1 + 0.14 * wobble };
  }
  const growth = smooth(Math.min(p / 0.46, 1));
  const pinch = smooth(Math.max(0, (p - 0.25) / (PINCH - 0.25)));
  return { detached: false, bulge: 0.25 * growth, head: lerp(0.09, 0.133, growth),
    offset: lerp(0.04, 0.255, pinch), neck: lerp(0.08, 0.004, pinch), blend: growth };
}

export function createLaneEffects({ reducedMotion = false } = {}) {
  const slots = LANE_ANGLES.map(angle => ({ angle, id: null, progress: 0, retiring: false, pose: poseAt(0) }));
  return {
    slots,
    spawn(id) {
      if (typeof id !== 'string' || !id) return false;
      const slot = slots.find(s => s.id === id) ?? slots.find(s => s.id === null);
      if (!slot) return false;
      slot.id = id;
      slot.retiring = false;
      if (reducedMotion) { slot.progress = 1; slot.pose = poseAt(1); }
      return true;
    },
    retire(id) {
      if (typeof id !== 'string') return false;
      const slot = slots.find(s => s.id === id);
      if (!slot) return false;
      if (reducedMotion) { slot.id = null; slot.progress = 0; slot.pose = poseAt(0); }
      else slot.retiring = true;
      return true;
    },
    advance(delta) {
      for (const slot of slots) {
        if (slot.id === null || (!slot.retiring && slot.progress === 1)) continue;
        const step = slot.retiring ? -delta / 1.05 : delta / 1.12;
        slot.progress = Math.max(0, Math.min(1, slot.progress + step));
        slot.pose = poseAt(slot.progress);
        if (slot.retiring && slot.progress === 0) slot.id = null;
      }
    },
  };
}

const reactions = new Map([
  ['absorb', { event: 'memory_save' }],
  ['verify', { event: 'entity_update', duration: 0.75 }],
  ['conflict', { event: 'memory_contradict', color: 0xF25536, duration: 1.05 }],
  ['compact', { event: 'context_compact', duration: 1.1 }],
]);
export function laneReaction(kind) { return reactions.get(kind); }
