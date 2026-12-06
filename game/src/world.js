// The world: Mara's position, what she carries, what the lighthouse remembers, and the
// puzzle rules. The world knows nothing about drawing or sound; it only changes state and
// reports events, so the main loop can play the matching sound for each one.
//
// The puzzle chain, in order: the brass key sleeps in the flowerpot; the key opens the
// lighthouse door; the oil can fills the great lamp; lighting the lamp wins the game.
// Bram the cat watches all of it and his lines change with what Mara has already done.

import { BRAM_LINES, FIELD, HINTS, HOTSPOTS, ITEMS, LAMP, MARA, STEP } from './config.js';

/** Events the world hands back from a step, as a bit mask. */
export const EVENT_NONE = 0;
export const EVENT_STEP = 1 << 0;
export const EVENT_PICKUP = 1 << 1;
export const EVENT_UNLOCK = 1 << 2;
export const EVENT_POUR = 1 << 3;
export const EVENT_IGNITE = 1 << 4;
export const EVENT_MEOW = 1 << 5;
export const EVENT_WIN = 1 << 6;
export const EVENT_TALK = 1 << 7;

/** Mara's modes of movement. */
export const MODE_IDLE = 'idle';
export const MODE_WALK = 'walk';
export const MODE_CLIMB = 'climb';
export const MODE_BUSY = 'busy';

/** A fresh world: Mara by the cottage path, oil can in hand, lamp dark, cat unimpressed. */
export function createWorld(random) {
  const state = {
    random,
    time: 0,
    mode: MODE_IDLE,
    mara: { x: 640, y: FIELD.groundY, facing: -1, walkPhase: 0, stepTimer: 0 },
    targetX: null,
    climbTargetY: null,
    climbAfterWalk: null,
    pending: null,
    busyTimer: 0,
    inventory: [ITEMS.oil.id],
    selected: null,
    hasKey: false,
    doorOpen: false,
    lampOiled: false,
    lampLit: false,
    won: false,
    winTimer: 0,
    talked: false,
    dialogue: '',
    dialogueTimer: 0,
    hint: '',
    hintTimer: 0,
    stars: [],
    fireflies: [],
    beamAngle: -0.5,
  };
  for (let index = 0; index < 90; index += 1) {
    state.stars.push({
      x: random() * FIELD.width,
      y: random() * 300,
      radius: 0.6 + random() * 1.4,
      twinkle: random() * Math.PI * 2,
    });
  }
  for (let index = 0; index < 14; index += 1) {
    state.fireflies.push({
      x: 480 + random() * 420,
      y: 420 + random() * 120,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.8,
    });
  }
  return {
    state,
    reset,
    step,
    clickHotspot,
    clickGround,
    selectItem,
    hotspotAt,
  };

  /** Back to the opening state, keeping the same sky. */
  function reset() {
    const fresh = createWorld(random).state;
    fresh.stars = state.stars;
    fresh.fireflies = state.fireflies;
    Object.assign(state, fresh);
    state.stars = fresh.stars;
    state.fireflies = fresh.fireflies;
  }

  /** Which hotspot, if any, covers a point in the scene (not the inventory strip). */
  function hotspotAt(x, y) {
    for (const hotspot of HOTSPOTS) {
      const r = hotspot.rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return hotspot;
    }
    return null;
  }

  /** Pick an inventory item up in the hand, or put it back down. */
  function selectItem(id) {
    state.selected = state.selected === id ? null : id;
  }

  /** Click on open ground: Mara walks there. */
  function clickGround(x) {
    if (state.won || state.mode === MODE_BUSY) return EVENT_NONE;
    startWalk(Math.max(60, Math.min(FIELD.width - 60, x)), null);
    return EVENT_NONE;
  }

  /**
   * Click a hotspot: Mara walks to its stand point (climbing the tower for the lamp room),
   * then the pending action runs. Returns an event when the click itself answers at once
   * (talking to Bram needs no walk when Mara is already beside him).
   */
  function clickHotspot(hotspot) {
    if (state.won || state.mode === MODE_BUSY) return EVENT_NONE;
    if (hotspot.id === 'cat' && Math.abs(state.mara.x - hotspot.standX) < 120) {
      return talkToBram();
    }
    // Already up at the lamp room: tend it at once instead of climbing down and up again.
    if (hotspot.id === 'lamp' && state.doorOpen && state.mara.y <= LAMP.y + 60 && Math.abs(state.mara.x - hotspot.standX) < 40) {
      return tendLamp();
    }
    state.pending = { hotspotId: hotspot.id };
    if (hotspot.id === 'lamp' && state.doorOpen) {
      startWalk(hotspot.standX, { climbTo: LAMP.y + 44 });
    } else {
      startWalk(hotspot.standX, null);
    }
    return EVENT_NONE;
  }

  /**
   * Walk toward a ground x, then optionally climb the tower to a height. When Mara is up
   * the tower she comes down the stairs first, then walks, then climbs again if asked.
   */
  function startWalk(x, climb) {
    state.targetX = x;
    state.climbAfterWalk = climb ? climb.climbTo : null;
    if (state.mara.y !== FIELD.groundY) {
      state.mode = MODE_CLIMB;
      state.climbTargetY = FIELD.groundY;
    } else if (climb) {
      state.climbTargetY = climb.climbTo;
      state.mode = MODE_WALK;
    } else {
      state.climbTargetY = null;
      state.mode = MODE_WALK;
    }
    state.mara.facing = x >= state.mara.x ? 1 : -1;
  }

  /** Bram's line, chosen from what Mara has already done — he remembers everything. */
  function talkToBram() {
    state.talked = true;
    if (state.lampLit) state.dialogue = BRAM_LINES.win;
    else if (state.lampOiled) state.dialogue = BRAM_LINES.afterOil;
    else if (state.doorOpen) state.dialogue = BRAM_LINES.afterDoor;
    else if (state.hasKey) state.dialogue = BRAM_LINES.afterKey;
    else state.dialogue = BRAM_LINES.first;
    state.dialogueTimer = 6;
    return EVENT_MEOW | EVENT_TALK;
  }

  /** Run the pending hotspot action once Mara has arrived. */
  function arrive() {
    const pending = state.pending;
    state.pending = null;
    if (!pending) return EVENT_NONE;
    if (pending.hotspotId === 'flowerpot') return digFlowerpot();
    if (pending.hotspotId === 'cat') return talkToBram();
    if (pending.hotspotId === 'door') return useDoor();
    if (pending.hotspotId === 'lamp') return tendLamp();
    return EVENT_NONE;
  }

  /** The flowerpot gives up its brass key exactly once. */
  function digFlowerpot() {
    if (state.hasKey) {
      state.hint = HINTS.potEmpty;
      state.hintTimer = 4;
      return EVENT_NONE;
    }
    state.hasKey = true;
    state.inventory.push(ITEMS.key.id);
    state.dialogue = "Mara: 'A brass key, buried under the geraniums!'";
    state.dialogueTimer = 5;
    return EVENT_PICKUP;
  }

  /** The lighthouse door: locked until the brass key is used on it. */
  function useDoor() {
    if (state.doorOpen) {
      state.hint = HINTS.keyUsed;
      state.hintTimer = 4;
      return EVENT_NONE;
    }
    if (state.selected === ITEMS.key.id) {
      state.doorOpen = true;
      state.selected = null;
      state.dialogue = "Mara: 'The door swings open — ninety-seven stairs to the lamp.'";
      state.dialogueTimer = 5;
      return EVENT_UNLOCK;
    }
    state.hint = HINTS.doorLocked;
    state.hintTimer = 4;
    return EVENT_NONE;
  }

  /** The great lamp: oil first, then a flame. Climbing in is part of the walk. */
  function tendLamp() {
    if (state.lampLit) return EVENT_NONE;
    if (!state.doorOpen) {
      state.hint = HINTS.lampLocked;
      state.hintTimer = 4;
      return EVENT_NONE;
    }
    if (!state.lampOiled) {
      if (state.selected === ITEMS.oil.id) {
        state.lampOiled = true;
        state.selected = null;
        state.dialogue = "Mara: 'Oil in the lamp. Now — light!'";
        state.dialogueTimer = 5;
        return EVENT_POUR;
      }
      state.hint = HINTS.lampDry;
      state.hintTimer = 4;
      return EVENT_NONE;
    }
    state.lampLit = true;
    state.won = true;
    state.winTimer = 0;
    state.dialogue = BRAM_LINES.win;
    state.dialogueTimer = 8;
    return EVENT_IGNITE | EVENT_WIN;
  }

  /** Advance the world one fixed step. `busy` pauses arrival while an animation plays. */
  function step(dt) {
    state.time += dt;
    if (state.dialogueTimer > 0) state.dialogueTimer -= dt;
    if (state.hintTimer > 0) state.hintTimer -= dt;
    if (state.dialogueTimer <= 0) state.dialogue = '';
    if (state.hintTimer <= 0) state.hint = '';
    if (state.won) {
      state.winTimer += dt;
      state.beamAngle += dt * 0.45;
      return EVENT_NONE;
    }
    if (state.mode === MODE_BUSY) {
      state.busyTimer -= dt;
      if (state.busyTimer <= 0) {
        state.mode = MODE_IDLE;
        return arrive();
      }
      return EVENT_NONE;
    }
    if (state.mode === MODE_WALK && state.targetX !== null) {
      const dx = state.targetX - state.mara.x;
      const stride = MARA.walkSpeed * dt;
      let stepped = EVENT_NONE;
      if (Math.abs(dx) <= stride) {
        state.mara.x = state.targetX;
        state.targetX = null;
        if (state.climbTargetY !== null) {
          state.mode = MODE_CLIMB;
        } else {
          state.mode = MODE_BUSY;
          state.busyTimer = 0.35;
        }
      } else {
        state.mara.x += Math.sign(dx) * stride;
        state.mara.facing = Math.sign(dx);
        state.mara.walkPhase += dt * 9;
        state.mara.stepTimer += dt;
        if (state.mara.stepTimer >= MARA.stepInterval) {
          state.mara.stepTimer = 0;
          stepped = EVENT_STEP;
        }
      }
      return stepped;
    }
    if (state.mode === MODE_CLIMB && state.climbTargetY !== null) {
      const dy = state.climbTargetY - state.mara.y;
      const rise = MARA.climbSpeed * dt;
      if (Math.abs(dy) <= rise) {
        state.mara.y = state.climbTargetY;
        state.climbTargetY = null;
        if (state.mara.y === FIELD.groundY && state.targetX !== null) {
          // Down the stairs: walk on, and climb again only if the trip asks for it.
          state.climbTargetY = state.climbAfterWalk;
          state.climbAfterWalk = null;
          state.mode = MODE_WALK;
        } else {
          state.mode = MODE_BUSY;
          state.busyTimer = 0.35;
        }
      } else {
        state.mara.y += Math.sign(dy) * rise;
        state.mara.walkPhase += dt * 7;
      }
      return EVENT_NONE;
    }
    return EVENT_NONE;
  }
}
