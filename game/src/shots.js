// The screenshot scenes behind ?shot=cover|mid|oiled|win. Each one sets the world to a
// real, reachable state — the same state a player reaches by playing — and the renderer
// paints it twice, so the frame is what a short game really looks like. The same seed
// always gives the same frame.

import { BRAM_LINES, ITEMS } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/**
 * Set `world` to the named scene (cover, mid, oiled or win; any other name is cover) and
 * return the screen to draw over it.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'mid') {
    state.hasKey = true;
    state.inventory = [ITEMS.oil.id, ITEMS.key.id];
    state.doorOpen = true;
    state.mara.x = 1015;
    state.mara.facing = 1;
    state.dialogue = "Mara: 'The door swings open — ninety-seven stairs to the lamp.'";
    state.dialogueTimer = 60;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'oiled') {
    state.hasKey = true;
    state.inventory = [ITEMS.oil.id, ITEMS.key.id];
    state.doorOpen = true;
    state.lampOiled = true;
    state.mara.x = 1015;
    state.mara.y = 240;
    state.mara.facing = -1;
    state.dialogue = "Mara: 'Oil in the lamp. Now — light!'";
    state.dialogueTimer = 60;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    state.hasKey = true;
    state.inventory = [ITEMS.oil.id, ITEMS.key.id];
    state.doorOpen = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.won = true;
    state.beamAngle = 0.5;
    state.mara.x = 1015;
    state.mara.y = 240;
    state.dialogue = BRAM_LINES.win;
    state.dialogueTimer = 60;
    return { screen: SCREEN_WIN };
  }
  // The cover: the whole game at a glance — the painted scene, Mara, the hotspots, Bram
  // talking, and two objects in the inventory strip.
  state.hasKey = true;
  state.inventory = [ITEMS.oil.id, ITEMS.key.id];
  state.selected = ITEMS.key.id;
  state.mara.x = 640;
  state.mara.facing = -1;
  state.dialogue = BRAM_LINES.first;
  state.dialogueTimer = 60;
  return { screen: SCREEN_PLAY };
}
