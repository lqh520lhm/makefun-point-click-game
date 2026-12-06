// The Tin Star Lighthouse — wires the canvas to the state machine.
// Mouse only: hover a hotspot to see its label, click an inventory item to pick it
// up, click a hotspot to use it. `?shot=<name>` stages a screenshot scene.
import { FIELD, HOTSPOTS, SLOTS, RESTART_BUTTON } from './config.js';
import { createState, clickMaren, clickHotspot, selectItem, closeHint, restart } from './state.js';
import { draw } from './render.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? stageShot(shot) : createState();

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function pick(x, y) {
  if (state.screen === 'ending' && inRect(x, y, RESTART_BUTTON)) return 'restart';
  if (state.hintOpen) return 'hint';
  if (inRect(x, y, SLOTS.oil)) return 'item-oil';
  if (inRect(x, y, SLOTS.key)) return 'item-key';
  for (const id of Object.keys(HOTSPOTS)) {
    if (inRect(x, y, HOTSPOTS[id])) return id;
  }
  return null;
}

function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * FIELD.width,
    y: ((e.clientY - r.top) / r.height) * FIELD.height,
  };
}

function announce() {
  status.textContent = state.dialogue;
}

canvas.addEventListener('mousemove', (e) => {
  const { x, y } = toLogical(e);
  const hit = pick(x, y);
  state.hover = hit === 'restart' ? 'restart' : hit;
  canvas.style.cursor = hit ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  const { x, y } = toLogical(e);
  const hit = pick(x, y);
  let result = null;
  if (hit === 'restart') result = restart(state);
  else if (hit === 'hint') result = closeHint(state);
  else if (hit === 'item-oil') result = selectItem(state, 'oil');
  else if (hit === 'item-key') result = selectItem(state, 'key');
  else if (hit === 'maren') result = clickMaren(state);
  else if (hit) result = clickHotspot(state, hit);
  if (result) playSound(result.sound);
  announce();
});

// Keyboard play: 1 logbook, 2 lamp, 3 shutter, M Maren, O oil can, K brass key,
// Esc closes the hint, R restarts from the ending screen.
addEventListener('keydown', (e) => {
  let result = null;
  const k = e.key.toLowerCase();
  if (k === 'escape') result = closeHint(state);
  else if (k === 'r' && state.screen === 'ending') result = restart(state);
  else if (k === '1') result = clickHotspot(state, 'logbook');
  else if (k === '2') result = clickHotspot(state, 'lamp');
  else if (k === '3') result = clickHotspot(state, 'shutter');
  else if (k === 'm') result = clickMaren(state);
  else if (k === 'o') result = selectItem(state, 'oil');
  else if (k === 'k') result = selectItem(state, 'key');
  if (result) playSound(result.sound);
  announce();
});

function frame() {
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  draw(ctx, state);
  requestAnimationFrame(frame);
}

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}
addEventListener('resize', resize);
resize();
announce();
frame();
