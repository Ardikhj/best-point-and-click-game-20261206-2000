// Every pixel of the game: the dusk sky, the sea, the cottage, the lighthouse, Mara,
// Bram the cat, the hotspots' glow, the inventory strip, the dialogue bubble and the
// title and win screens. All art is drawn with canvas paths — no image files, no fonts
// fetched from anywhere. The canvas is a fixed 1280x720 logical field, scaled to fit.

import { FIELD, FONT, HOTSPOTS, ITEMS, LAMP, MARA, PALETTE, UI_FONT } from './config.js';

/** The three screens the renderer can paint over the world. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const TAU = Math.PI * 2;

/** Make a renderer bound to one canvas; `draw(state, screen, hover, tooltip)` paints a frame. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1, ox: 0, oy: 0 };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const s = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    scale.x = s;
    scale.y = s;
    scale.ox = (canvas.width - FIELD.width * s) / 2;
    scale.oy = (canvas.height - FIELD.height * s) / 2;
  }

  function draw(state, screen, hover, tooltip) {
    resize();
    ctx.setTransform(scale.x, 0, 0, scale.y, scale.ox, scale.oy);
    drawSky(state);
    drawSea(state);
    drawGround(state);
    drawCottage(state);
    drawLighthouse(state);
    drawFlowerpot(state);
    drawBram(state);
    drawMara(state);
    drawHotspotGlow(state, hover);
    drawDialogue(state);
    drawHint(state);
    drawInventory(state);
    if (tooltip) drawTooltip(tooltip);
    if (screen === SCREEN_TITLE) drawTitle(state);
    if (screen === SCREEN_WIN) drawWin(state);
  }

  // ---- the painted scene -------------------------------------------------

  function drawSky(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 460);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(0.9, PALETTE.skyLow);
    gradient.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, 460);
    for (const star of state.stars) {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.7 + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#f4e8c8';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(1120, 92, 34, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyTop;
    ctx.beginPath();
    ctx.arc(1132, 84, 30, 0, TAU);
    ctx.fill();
    // Low clouds, drifting slowly across the dusk.
    ctx.fillStyle = 'rgba(232, 154, 92, 0.16)';
    for (let index = 0; index < 3; index += 1) {
      const cx = ((state.time * 6 + index * 480) % 1500) - 120;
      const cy = 120 + index * 62;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 150, 18, 0, 0, TAU);
      ctx.fill();
    }
  }

  function drawSea(state) {
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(0, 420, 200, 140);
    ctx.fillStyle = PALETTE.seaLight;
    for (let index = 0; index < 4; index += 1) {
      const y = 438 + index * 26;
      const offset = Math.sin(state.time * 0.8 + index * 2.1) * 8;
      ctx.fillRect(12 + offset, y, 150 - index * 22, 3);
    }
    // A little boat, waiting for the light.
    ctx.fillStyle = '#2a2a3a';
    ctx.beginPath();
    ctx.moveTo(52, 470);
    ctx.lineTo(128, 470);
    ctx.lineTo(116, 486);
    ctx.lineTo(64, 486);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cottageWall;
    ctx.beginPath();
    ctx.moveTo(88, 470);
    ctx.lineTo(88, 442);
    ctx.lineTo(112, 468);
    ctx.closePath();
    ctx.fill();
  }

  function drawGround(state) {
    ctx.fillStyle = PALETTE.grassDark;
    ctx.fillRect(0, 460, FIELD.width, 140);
    ctx.fillStyle = PALETTE.grass;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.quadraticCurveTo(400, 452, 820, 468);
    ctx.quadraticCurveTo(1080, 478, FIELD.width, 462);
    ctx.lineTo(FIELD.width, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();
    // The garden path from the cottage door to the lighthouse.
    ctx.fillStyle = PALETTE.path;
    ctx.beginPath();
    ctx.moveTo(300, 560);
    ctx.quadraticCurveTo(640, 548, 1015, 560);
    ctx.lineTo(1015, 600);
    ctx.lineTo(300, 600);
    ctx.closePath();
    ctx.fill();
    // Fireflies over the garden.
    for (const fly of state.fireflies) {
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(state.time * fly.speed + fly.phase));
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(fly.x + Math.sin(state.time * 0.5 + fly.phase) * 12, fly.y, 2.4, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawCottage(state) {
    // Walls, roof and a glowing window: the keeper's home, warm against the dusk.
    ctx.fillStyle = PALETTE.cottageWall;
    ctx.fillRect(150, 400, 280, 160);
    ctx.fillStyle = PALETTE.cottageRoof;
    ctx.beginPath();
    ctx.moveTo(130, 404);
    ctx.lineTo(290, 326);
    ctx.lineTo(450, 404);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cottageTrim;
    ctx.fillRect(150, 396, 280, 8);
    ctx.fillRect(288, 470, 56, 90);
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.fillRect(186, 430, 54, 54);
    ctx.fillRect(360, 430, 54, 54);
    ctx.strokeStyle = PALETTE.cottageTrim;
    ctx.lineWidth = 4;
    ctx.strokeRect(186, 430, 54, 54);
    ctx.strokeRect(360, 430, 54, 54);
    ctx.beginPath();
    ctx.moveTo(213, 430);
    ctx.lineTo(213, 484);
    ctx.moveTo(186, 457);
    ctx.lineTo(240, 457);
    ctx.moveTo(387, 430);
    ctx.lineTo(387, 484);
    ctx.moveTo(360, 457);
    ctx.lineTo(414, 457);
    ctx.stroke();
    // Chimney with a curl of smoke.
    ctx.fillStyle = PALETTE.cottageTrim;
    ctx.fillRect(396, 330, 26, 60);
    ctx.fillStyle = 'rgba(232, 213, 168, 0.35)';
    for (let index = 0; index < 3; index += 1) {
      const rise = (state.time * 18 + index * 26) % 78;
      ctx.beginPath();
      ctx.arc(409 + Math.sin(rise * 0.09) * 8, 322 - rise, 7 + rise * 0.08, 0, TAU);
      ctx.fill();
    }
    // The wall lantern, hanging by the cottage door, already burning.
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(452, 392);
    ctx.lineTo(452, 402);
    ctx.stroke();
    const flicker = 0.75 + Math.sin(state.time * 9) * 0.08 + Math.sin(state.time * 23) * 0.05;
    ctx.globalAlpha = 0.28 * flicker;
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.beginPath();
    ctx.arc(452, 420, 34, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#2a2a3a';
    ctx.fillRect(444, 402, 16, 26);
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.fillRect(447, 407, 10, 16);
  }

  function drawLighthouse(state) {
    // The tower: red bands on white, a gallery, and the lamp room at the top.
    const x0 = 960;
    const x1 = 1070;
    ctx.fillStyle = PALETTE.towerWhite;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, 560);
    ctx.lineTo(x0 + 18, 240);
    ctx.lineTo(x1 - 18, 240);
    ctx.lineTo(x1 - 8, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.towerRed;
    ctx.beginPath();
    ctx.moveTo(x0 + 13, 470);
    ctx.lineTo(x0 + 16, 420);
    ctx.lineTo(x1 - 16, 420);
    ctx.lineTo(x1 - 13, 470);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x0 + 16, 350);
    ctx.lineTo(x0 + 18, 300);
    ctx.lineTo(x1 - 18, 300);
    ctx.lineTo(x1 - 16, 350);
    ctx.closePath();
    ctx.fill();
    // The door at the tower's foot.
    ctx.fillStyle = state.doorOpen ? '#1a1a26' : '#5a3a26';
    ctx.beginPath();
    ctx.moveTo(988, 560);
    ctx.lineTo(988, 478);
    ctx.quadraticCurveTo(1015, 458, 1042, 478);
    ctx.lineTo(1042, 560);
    ctx.closePath();
    ctx.fill();
    if (state.doorOpen) {
      ctx.fillStyle = PALETTE.windowGlow;
      ctx.beginPath();
      ctx.moveTo(996, 560);
      ctx.lineTo(996, 484);
      ctx.quadraticCurveTo(1015, 470, 1034, 484);
      ctx.lineTo(1034, 560);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(1032, 522, 4, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = PALETTE.cottageTrim;
    ctx.lineWidth = 3;
    ctx.strokeRect(986, 476, 58, 84);
    // Gallery rail and the lamp room.
    ctx.fillStyle = '#2a2a3a';
    ctx.fillRect(936, 226, 158, 14);
    ctx.fillStyle = state.lampLit ? PALETTE.lampGlass : '#3a3a4a';
    ctx.fillRect(952, 158, 126, 68);
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 4;
    ctx.strokeRect(952, 158, 126, 68);
    ctx.beginPath();
    ctx.moveTo(952, 192);
    ctx.lineTo(1078, 192);
    ctx.moveTo(994, 158);
    ctx.lineTo(994, 226);
    ctx.moveTo(1036, 158);
    ctx.lineTo(1036, 226);
    ctx.stroke();
    ctx.fillStyle = PALETTE.towerRed;
    ctx.beginPath();
    ctx.moveTo(940, 158);
    ctx.lineTo(1015, 108);
    ctx.lineTo(1090, 158);
    ctx.closePath();
    ctx.fill();
    if (state.lampLit) {
      // The beam sweeps the night, and the lamp room glows.
      const angle = state.beamAngle;
      ctx.save();
      ctx.translate(LAMP.x, LAMP.y);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, LAMP.beamLength, 0);
      beam.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
      beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(LAMP.beamLength, -LAMP.beamLength * Math.tan(LAMP.beamWidth));
      ctx.lineTo(LAMP.beamLength, LAMP.beamLength * Math.tan(LAMP.beamWidth));
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 0.3 + Math.sin(state.time * 6) * 0.06;
      ctx.fillStyle = PALETTE.lampGlass;
      ctx.beginPath();
      ctx.arc(LAMP.x, LAMP.y, 74, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawFlowerpot(state) {
    ctx.fillStyle = '#a85a3a';
    ctx.beginPath();
    ctx.moveTo(508, 516);
    ctx.lineTo(572, 516);
    ctx.lineTo(564, 560);
    ctx.lineTo(516, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c96f4a';
    ctx.fillRect(502, 508, 76, 10);
    // Geraniums, in bloom — and something brass, half-buried, until Mara digs it out.
    ctx.fillStyle = '#4a7a3a';
    for (const [fx, fy] of [[522, 500], [540, 492], [558, 500]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 12, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#e5534b';
    for (const [fx, fy] of [[522, 496], [540, 488], [558, 496]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 5, 0, TAU);
      ctx.fill();
    }
    if (!state.hasKey) {
      ctx.fillStyle = PALETTE.gold;
      ctx.save();
      ctx.translate(548, 512);
      ctx.rotate(0.5);
      ctx.fillRect(-2, -8, 4, 12);
      ctx.beginPath();
      ctx.arc(0, -9, 4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBram(state) {
    // Bram: a grey cat on a crate, tail curled, watching the keeper work.
    const x = 700;
    const y = 560;
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(682, 520, 110, 40);
    ctx.strokeStyle = '#5a4028';
    ctx.lineWidth = 3;
    ctx.strokeRect(682, 520, 110, 40);
    ctx.beginPath();
    ctx.moveTo(682, 540);
    ctx.lineTo(792, 540);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(x + 28, y - 26, 34, 24, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 52, y - 52, 17, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 40, y - 64);
    ctx.lineTo(x + 44, y - 78);
    ctx.lineTo(x + 50, y - 64);
    ctx.closePath();
    ctx.moveTo(x + 56, y - 66);
    ctx.lineTo(x + 62, y - 78);
    ctx.lineTo(x + 66, y - 63);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.catBelly;
    ctx.beginPath();
    ctx.ellipse(x + 34, y - 20, 16, 12, 0, 0, TAU);
    ctx.fill();
    // Tail, swishing slowly.
    const wag = Math.sin(state.time * 1.6) * 0.35;
    ctx.strokeStyle = PALETTE.cat;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 24);
    ctx.quadraticCurveTo(x - 34, y - 34, x - 40 + wag * 20, y - 58 + wag * 10);
    ctx.stroke();
    ctx.lineCap = 'butt';
    // Eyes: green, half-lidded, unimpressed until the lamp is lit.
    ctx.fillStyle = state.lampLit ? '#8ae08a' : '#c9d67a';
    ctx.beginPath();
    ctx.arc(x + 46, y - 54, 3, 0, TAU);
    ctx.arc(x + 58, y - 54, 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.arc(x + 46, y - 54, 1.4, 0, TAU);
    ctx.arc(x + 58, y - 54, 1.4, 0, TAU);
    ctx.fill();
  }

  function drawMara(state) {
    const mara = state.mara;
    const bob = state.mode === 'walk' || state.mode === 'climb' ? Math.abs(Math.sin(mara.walkPhase)) * 4 : Math.sin(state.time * 1.8) * 1.5;
    const x = mara.x;
    const y = mara.y - bob;
    const scaleX = mara.facing >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleX, 1);
    // Cloak.
    ctx.fillStyle = PALETTE.maraCloak;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(-18, -52, -8, -62);
    ctx.lineTo(8, -62);
    ctx.quadraticCurveTo(18, -52, 14, 0);
    ctx.closePath();
    ctx.fill();
    // Hood and face.
    ctx.fillStyle = PALETTE.maraHood;
    ctx.beginPath();
    ctx.arc(0, -72, 15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(5, -70, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a2a3a';
    ctx.beginPath();
    ctx.arc(8, -72, 1.6, 0, TAU);
    ctx.fill();
    // Her hand lantern, swinging as she walks.
    const swing = state.mode === 'walk' ? Math.sin(mara.walkPhase) * 6 : Math.sin(state.time * 1.8) * 2;
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -44);
    ctx.lineTo(18 + swing * 0.4, -30);
    ctx.stroke();
    ctx.fillStyle = '#2a2a3a';
    ctx.fillRect(14 + swing * 0.4, -30, 9, 12);
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.fillRect(16 + swing * 0.4, -27, 5, 7);
    ctx.restore();
    // Soft shadow on the ground.
    if (mara.y >= FIELD.groundY - 1) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x, FIELD.groundY + 2, 22, 5, 0, 0, TAU);
      ctx.fill();
    }
  }

  function drawHotspotGlow(state, hover) {
    if (!hover || state.won) return;
    const rect = hover.rect;
    const pulse = 0.5 + Math.sin(state.time * 4) * 0.2;
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = hover.glow;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = hover.glow;
    ctx.font = `600 15px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(hover.name, rect.x + rect.w / 2, rect.y - 10);
  }

  // ---- words on screen ---------------------------------------------------

  function drawDialogue(state) {
    if (!state.dialogue) return;
    const lines = wrapText(state.dialogue, 62);
    const width = 640;
    const height = 30 + lines.length * 24;
    const x = (FIELD.width - width) / 2;
    // At the top of the scene, so Mara, Bram and the hotspots stay visible below it.
    const y = 16;
    ctx.fillStyle = 'rgba(20, 20, 34, 0.92)';
    roundRect(x, y, width, height, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(x, y, width, height, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 19px ${FONT}`;
    ctx.textAlign = 'center';
    lines.forEach((line, index) => {
      ctx.fillText(line, FIELD.width / 2, y + 34 + index * 24);
    });
  }

  function drawHint(state) {
    if (!state.hint) return;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.hint, FIELD.width / 2, FIELD.sceneBottom - 4);
  }

  function drawInventory(state) {
    const stripY = 612;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, stripY, FIELD.width, 108);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, stripY, FIELD.width, 2);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 13px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 24, stripY + 26);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 14px ${FONT}`;
    ctx.fillText('Click a hotspot to walk there.', 24, stripY + 58);
    ctx.fillText('Click an object, then a hotspot, to use it.', 24, stripY + 82);
    const slots = [ITEMS.oil.id, ITEMS.key.id];
    slots.forEach((id, index) => {
      const slotX = 420 + index * 96;
      const slotY = stripY + 14;
      const owned = state.inventory.includes(id);
      const selected = state.selected === id;
      ctx.fillStyle = selected ? '#3a3a55' : '#262636';
      roundRect(slotX, slotY, 80, 80, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 2;
      roundRect(slotX, slotY, 80, 80, 10);
      ctx.stroke();
      if (owned) {
        if (id === ITEMS.oil.id) drawOilCan(slotX + 40, slotY + 34);
        else drawBrassKey(slotX + 40, slotY + 40);
        ctx.fillStyle = PALETTE.text;
        ctx.font = `600 13px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[id].name, slotX + 40, slotY + 70);
      } else {
        ctx.fillStyle = '#55555f';
        ctx.font = `13px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('— empty —', slotX + 40, slotY + 44);
      }
    });
    // Objective, on the right of the strip.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 13px ${UI_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('GOAL', FIELD.width - 24, stripY + 26);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `15px ${UI_FONT}`;
    const goal = state.lampLit
      ? 'The light is lit!'
      : state.lampOiled
        ? 'Light the great lamp.'
        : state.doorOpen
          ? 'Oil the great lamp.'
          : state.hasKey
            ? 'Unlock the lighthouse door.'
            : 'Find the brass key.';
    ctx.fillText(goal, FIELD.width - 24, stripY + 50);
  }

  function drawOilCan(cx, cy) {
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(cx - 14, cy - 12, 28, 26);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(cx - 14, cy - 12, 28, 6);
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy - 6);
    ctx.lineTo(cx + 24, cy - 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 4);
    ctx.quadraticCurveTo(cx - 26, cy - 4, cx - 22, cy + 8);
    ctx.stroke();
  }

  function drawBrassKey(cx, cy) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 24, cy, 7, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy);
    ctx.lineTo(cx + 12, cy + 9);
    ctx.moveTo(cx + 18, cy);
    ctx.lineTo(cx + 18, cy + 9);
    ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function drawTooltip(tooltip) {
    ctx.font = `600 14px ${UI_FONT}`;
    const width = ctx.measureText(tooltip.text).width + 24;
    const x = Math.max(8, Math.min(FIELD.width - width - 8, tooltip.x + 14));
    const y = Math.max(8, tooltip.y - 34);
    ctx.fillStyle = 'rgba(20, 20, 34, 0.94)';
    roundRect(x, y, width, 26, 7);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    roundRect(x, y, width, 26, 7);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.fillText(tooltip.text, x + 12, y + 18);
  }

  // ---- screens -----------------------------------------------------------

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(18, 18, 34, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Lantern Keeper', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.horizon;
    ctx.font = `italic 24px ${FONT}`;
    ctx.fillText('A point-and-click tale of one lamp, one cat, and a very dark night.', FIELD.width / 2, 296);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillText('Click the ground to walk. Click a hotspot to use it. Click an object, then a hotspot, to use it there.', FIELD.width / 2, 360);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `600 20px ${UI_FONT}`;
    const pulse = 0.7 + Math.sin(state.time * 3) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('Click to begin', FIELD.width / 2, 420);
    ctx.globalAlpha = 1;
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(18, 18, 34, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.lampGlass;
    ctx.font = `58px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The light is lit!', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 23px ${FONT}`;
    ctx.fillText('The beam sweeps the sea, and the ships can see the rocks tonight.', FIELD.width / 2, 296);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillText('Mara kept the light. Bram kept the windowsill. Click to play again.', FIELD.width / 2, 360);
  }

  // ---- helpers -----------------------------------------------------------

  function wrapText(text, maxChars) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxChars && current) {
        lines.push(current);
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function roundRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  return { draw, resize };
}
