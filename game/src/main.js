// Boot and the one loop: clicks are read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and win.
//
// ?seed=N fixes the night sky. ?shot=cover|mid|oiled|win (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_IGNITE, EVENT_MEOW, EVENT_PICKUP, EVENT_POUR, EVENT_STEP, EVENT_UNLOCK, EVENT_WIN } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, null, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  // A handle for the maker's playtest script: it reads state and drives real clicks.
  window.__world = world;
  window.__screen = () => screen;

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  /** Play the sound that answers a world event. */
  function playEvent(events) {
    if (events & EVENT_STEP) audio.step();
    if (events & EVENT_PICKUP) audio.pickup();
    if (events & EVENT_UNLOCK) audio.unlockSound();
    if (events & EVENT_POUR) audio.pour();
    if (events & EVENT_IGNITE) audio.ignite();
    if (events & EVENT_MEOW) audio.meow();
    if (events & EVENT_WIN) audio.win();
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Find the brass key, unlock the lighthouse, and light the great lamp.');
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      audio.unlock();
      if (screen === SCREEN_TITLE) {
        audio.click();
        startGame();
        continue;
      }
      if (screen === SCREEN_WIN) {
        audio.click();
        startGame();
        continue;
      }
      if (click.kind === 'slot') {
        world.selectItem(click.id);
        audio.click();
      } else if (click.kind === 'hotspot') {
        audio.click();
        playEvent(world.clickHotspot(click.hotspot));
      } else if (click.kind === 'ground') {
        world.clickGround(click.x);
      }
    }
  }

  function step() {
    const events = world.step(STEP);
    playEvent(events);
    if (world.state.won && screen === SCREEN_PLAY) {
      screen = SCREEN_WIN;
      announce('The light is lit! The ships can see the rocks tonight. You win!');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
      world.step(STEP);
    }
    const hover = screen === SCREEN_PLAY ? input.hover.hotspot : null;
    renderer.draw(world.state, screen, hover, screen === SCREEN_PLAY ? input.tooltip() : null);
  }

  announce('The Lantern Keeper. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
