// Input: the mouse and the keyboard, translated into game intents. The canvas is a
// scaled 1280x720 field, so every pointer position is mapped back into field space
// before anything asks what is under it. Clicks on the inventory strip select objects;
// clicks on the scene walk Mara or use a hotspot; the cursor and tooltip say what a
// click would do before the player commits to it.

import { FIELD, HOTSPOTS, ITEMS } from './config.js';

/** The two inventory slots' rectangles, in field space — kept in step with render.js. */
export const INVENTORY_SLOTS = [
  { id: ITEMS.oil.id, x: 420, y: 626, w: 80, h: 80 },
  { id: ITEMS.key.id, x: 516, y: 626, w: 80, h: 80 },
];

/** Make an input reader bound to a canvas and a world. */
export function createInput(canvas, world) {
  const clicks = [];
  const hover = { x: 0, y: 0, hotspot: null, slot: null };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function slotAt(x, y) {
    for (const slot of INVENTORY_SLOTS) {
      if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
    }
    return null;
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toField(event);
    hover.x = point.x;
    hover.y = point.y;
    hover.slot = slotAt(point.x, point.y);
    hover.hotspot = point.y < FIELD.sceneBottom ? world.hotspotAt(point.x, point.y) : null;
    updateCursor();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toField(event);
    const slot = slotAt(point.x, point.y);
    if (slot) {
      clicks.push({ kind: 'slot', id: slot.id });
      return;
    }
    if (point.y >= FIELD.sceneBottom) return;
    const hotspot = world.hotspotAt(point.x, point.y);
    if (hotspot) clicks.push({ kind: 'hotspot', hotspot });
    else clicks.push({ kind: 'ground', x: point.x });
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === '1') clicks.push({ kind: 'slot', id: ITEMS.oil.id });
    else if (event.key === '2') clicks.push({ kind: 'slot', id: ITEMS.key.id });
  });
  canvas.tabIndex = 0;

  /** The cursor answers at once: a pointer over anything usable, a hand over the ground. */
  function updateCursor() {
    if (hover.slot) canvas.style.cursor = 'pointer';
    else if (hover.hotspot) canvas.style.cursor = 'pointer';
    else canvas.style.cursor = 'default';
  }

  /** The tooltip text for what the pointer is over, or null. */
  function tooltip() {
    const state = world.state;
    if (hover.slot) {
      const owned = state.inventory.includes(hover.slot.id);
      if (!owned) return null;
      return { x: hover.x, y: hover.y, text: state.selected === hover.slot.id ? `${ITEMS[hover.slot.id].name} — selected` : ITEMS[hover.slot.id].name };
    }
    if (hover.hotspot) {
      const hotspot = hover.hotspot;
      if (state.selected) {
        const item = ITEMS[state.selected];
        return { x: hover.x, y: hover.y, text: `Use ${item.name} on ${hotspot.name}` };
      }
      return { x: hover.x, y: hover.y, text: `${hotspot.verb} ${hotspot.name}` };
    }
    return null;
  }

  /** Take and clear the clicks queued since the last frame. */
  function takeClicks() {
    if (clicks.length === 0) return clicks;
    const taken = clicks.slice();
    clicks.length = 0;
    return taken;
  }

  return { takeClicks, tooltip, hover };
}
