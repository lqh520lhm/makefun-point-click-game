// The Tin Star Lighthouse — paints the lamp room on a 2D canvas, flat warm colours.
// Everything is drawn from `state`; no images, no network.
import { FIELD, HOTSPOTS, SLOTS, RESTART_BUTTON, DIALOGUE_BAR, PALETTE as P, FONT, UI_FONT } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawWallAndFloor(ctx) {
  // dusk-tinted wall, floor band visible above the dialogue bar
  const wall = ctx.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, P.duskDeep);
  wall.addColorStop(0.55, P.wallTop);
  wall.addColorStop(1, P.wall);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 470; y += 70) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
  }
  // floor
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 470, FIELD.width, 250);
  ctx.fillStyle = P.floorDark;
  for (let x = 0; x < FIELD.width; x += 160) ctx.fillRect(x, 470, 3, 250);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let y = 510; y < 720; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
  }
}

function drawWindow(ctx, s) {
  const { x, y, w, h } = HOTSPOTS.shutter;
  // frame
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x - 14, y - 14, w + 28, h + 28);
  if (s.shutterOpen) {
    // open: dusk sea beyond, gulls, swung panels at the sides
    const sea = ctx.createLinearGradient(0, y, 0, y + h);
    sea.addColorStop(0, '#e8905a');
    sea.addColorStop(0.45, P.seaLight);
    sea.addColorStop(0.46, P.sea);
    sea.addColorStop(1, '#1d4258');
    ctx.fillStyle = sea;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#f5ecd7';
    ctx.beginPath(); ctx.arc(x + 150, y + 52, 26, 0, Math.PI * 2); ctx.fill(); // low sun
    ctx.strokeStyle = '#2e2118';
    ctx.lineWidth = 3;
    for (const [gx, gy] of [[60, 80], [130, 110], [90, 150]]) {
      ctx.beginPath(); ctx.moveTo(x + gx - 12, y + gy); ctx.quadraticCurveTo(x + gx, y + gy - 10, x + gx + 12, y + gy); ctx.stroke();
    }
    // swung-open shutter panels
    ctx.fillStyle = P.wood;
    ctx.fillRect(x - 52, y + 10, 40, h - 20);
    ctx.fillRect(x + w + 12, y + 10, 40, h - 20);
  } else {
    // closed storm shutter: vertical slats over dark glass
    ctx.fillStyle = '#1c2733';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = P.wood;
    for (let sx = x; sx < x + w; sx += 36) ctx.fillRect(sx + 3, y, 30, h);
    ctx.fillStyle = P.woodDark;
    ctx.fillRect(x, y + h / 2 - 8, w, 16);
    // padlock
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(x + w / 2 - 14, y + h / 2 + 22, 28, 24);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 + 22, 10, Math.PI, 0); ctx.stroke();
  }
}

function drawDesk(ctx, s) {
  // desk: top + legs, left side
  ctx.fillStyle = P.wood;
  ctx.fillRect(90, 470, 260, 18);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(100, 488, 16, 72);
  ctx.fillRect(324, 488, 16, 72);
  // logbook: open paper with ink lines
  ctx.fillStyle = P.paper;
  ctx.beginPath();
  ctx.moveTo(150, 420); ctx.lineTo(300, 420); ctx.lineTo(310, 470); ctx.lineTo(140, 470); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(150, 420); ctx.lineTo(300, 420); ctx.lineTo(310, 470); ctx.lineTo(140, 470); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(59,47,35,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(165, 434 + i * 9); ctx.lineTo(295, 434 + i * 9); ctx.stroke();
  }
  // inkwell + quill
  ctx.fillStyle = '#20242c';
  ctx.beginPath(); ctx.arc(322, 452, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f5ecd7';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(330, 448); ctx.quadraticCurveTo(348, 428, 352, 410); ctx.stroke();
  // rope coil on the floor, right of Maren
  ctx.strokeStyle = '#a98a5f';
  ctx.lineWidth = 7;
  for (const r of [34, 24, 14]) {
    ctx.beginPath(); ctx.arc(1120, 520, r, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawLamp(ctx, s) {
  const cx = 640;
  const lit = s.lampLit;
  if (lit) {
    // warm light flooding the room
    const glow = ctx.createRadialGradient(cx, 300, 20, cx, 300, 560);
    glow.addColorStop(0, 'rgba(255,214,120,0.55)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  // base + column
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 70, 470, 140, 16);
  ctx.fillStyle = P.brass;
  ctx.fillRect(cx - 12, 360, 24, 112);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 40, 340, 80, 22);
  // glass chamber
  const glass = lit ? '#ffe9a8' : P.glass;
  ctx.fillStyle = glass;
  rr(ctx, cx - 52, 210, 104, 132, 18);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 4;
  rr(ctx, cx - 52, 210, 104, 132, 18);
  ctx.stroke();
  // wick + flame
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(cx - 3, 300, 6, 42);
  if (lit) {
    ctx.fillStyle = '#ffb63d';
    ctx.beginPath();
    ctx.moveTo(cx, 238);
    ctx.quadraticCurveTo(cx + 26, 272, cx, 300);
    ctx.quadraticCurveTo(cx - 26, 272, cx, 238);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(cx, 258);
    ctx.quadraticCurveTo(cx + 13, 282, cx, 298);
    ctx.quadraticCurveTo(cx - 13, 282, cx, 258);
    ctx.fill();
  } else if (s.lampOiled) {
    // oil sheen inside the glass
    ctx.fillStyle = 'rgba(60,40,10,0.55)';
    rr(ctx, cx - 44, 300, 88, 34, 10);
    ctx.fill();
  }
  // dome + finial (finial sits on the dome's peak)
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.moveTo(cx - 62, 212); ctx.quadraticCurveTo(cx, 150, cx + 62, 212); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.brassLight;
  ctx.beginPath(); ctx.arc(cx, 176, 9, 0, Math.PI * 2); ctx.fill();
  // light beams when lit
  if (lit) {
    ctx.fillStyle = 'rgba(255,220,130,0.20)';
    ctx.beginPath(); ctx.moveTo(cx - 40, 220); ctx.lineTo(cx - 260, 560); ctx.lineTo(cx - 120, 560); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 40, 220); ctx.lineTo(cx + 260, 560); ctx.lineTo(cx + 120, 560); ctx.closePath(); ctx.fill();
  }
}

function drawMaren(ctx, s) {
  const x = 800;
  const y = 330;
  // dress
  ctx.fillStyle = P.marenDress;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 30);
  ctx.lineTo(x + 34, y + 30);
  ctx.lineTo(x + 52, y + 230);
  ctx.lineTo(x - 26, y + 230);
  ctx.closePath();
  ctx.fill();
  // shawl
  ctx.fillStyle = '#7a4a3a';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 34); ctx.lineTo(x + 32, y + 34); ctx.lineTo(x + 26, y + 78); ctx.lineTo(x, y + 78); ctx.closePath(); ctx.fill();
  // head + hair
  ctx.fillStyle = P.marenSkin;
  ctx.beginPath(); ctx.arc(x + 13, y + 8, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.marenHair;
  ctx.beginPath(); ctx.arc(x + 13, y + 2, 18, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 5, y - 2, 10, 34);
  ctx.fillRect(x + 21, y - 2, 10, 34);
  // arm toward the lamp
  ctx.strokeStyle = P.marenSkin;
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x - 2, y + 48); ctx.lineTo(x - 52, y + 60); ctx.stroke();
}

function drawHotspotGlow(ctx, s) {
  if (!s.hover || s.hover === 'restart') return;
  const r = HOTSPOTS[s.hover];
  if (!r) return;
  ctx.strokeStyle = P.glow;
  ctx.lineWidth = 3;
  ctx.shadowColor = P.glow;
  ctx.shadowBlur = 18;
  rr(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 14);
  ctx.stroke();
  ctx.shadowBlur = 0;
  const label = { lamp: 'Brass lamp', logbook: 'Logbook', shutter: 'Storm shutter', maren: 'Maren' }[s.hover];
  text(ctx, label, r.x + r.w / 2, r.y - 22, `600 17px ${UI_FONT}`, P.glow, 'center');
}

function drawItem(ctx, kind, x, y, w, h, selected, used) {
  ctx.fillStyle = selected ? '#3a2f1a' : P.panel;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? P.glow : P.panelEdge;
  ctx.lineWidth = selected ? 3 : 2;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.globalAlpha = used ? 0.35 : 1;
  if (kind === 'oil') {
    // oil can: body, spout, handle
    ctx.fillStyle = '#7d7468';
    rr(ctx, x + 28, y + 18, 44, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#5d564c';
    ctx.beginPath(); ctx.moveTo(x + 68, y + 24); ctx.lineTo(x + 88, y + 12); ctx.lineTo(x + 92, y + 22); ctx.lineTo(x + 70, y + 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d564c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + 30, y + 26, 12, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(x + 50, y + 18, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // brass key: bow + shaft + teeth
    ctx.strokeStyle = P.brassLight;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + 32, y + 33, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 45, y + 33); ctx.lineTo(x + 88, y + 33); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 78, y + 33); ctx.lineTo(x + 78, y + 46); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 88, y + 33); ctx.lineTo(x + 88, y + 46); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  text(ctx, kind === 'oil' ? 'Oil can' : 'Brass key', x + w / 2, y + h - 8, `12px ${UI_FONT}`, selected ? P.glow : P.muted, 'center');
}

function drawInventory(ctx, s) {
  ctx.fillStyle = 'rgba(20,14,8,0.85)';
  ctx.fillRect(0, 620, FIELD.width, 100);
  ctx.fillStyle = P.panelEdge;
  ctx.fillRect(0, 620, FIELD.width, 2);
  text(ctx, 'Inventory — click an item, then click where to use it', 40, 652, `15px ${UI_FONT}`, P.muted);
  drawItem(ctx, 'oil', SLOTS.oil.x, SLOTS.oil.y, SLOTS.oil.w, SLOTS.oil.h, s.selected === 'oil', s.lampOiled);
  drawItem(ctx, 'key', SLOTS.key.x, SLOTS.key.y, SLOTS.key.w, SLOTS.key.h, s.selected === 'key', s.shutterOpen);
}

function drawDialogue(ctx, s) {
  const b = DIALOGUE_BAR;
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  text(ctx, 'Maren: ', b.x + 22, b.y + 29, `600 19px ${FONT}`, P.glow);
  const tw = ctx.measureText('Maren: ').width;
  ctx.font = `italic 19px ${FONT}`;
  ctx.fillStyle = P.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s.dialogue, b.x + 22 + tw, b.y + 29, b.w - 40 - tw);
}

function drawHint(ctx, s) {
  if (!s.hintOpen) return;
  ctx.fillStyle = 'rgba(10,8,5,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = P.paper;
  rr(ctx, 390, 180, 500, 300, 12);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, 390, 180, 500, 300, 12);
  ctx.stroke();
  text(ctx, 'Keeper’s Log — 14 October', 640, 230, `600 24px ${FONT}`, P.ink, 'center');
  text(ctx, 'Oil the lamp.', 640, 300, `22px ${FONT}`, P.ink, 'center');
  text(ctx, 'Open the shutter.', 640, 340, `22px ${FONT}`, P.ink, 'center');
  text(ctx, 'Light the wick.', 640, 380, `22px ${FONT}`, P.ink, 'center');
  text(ctx, '— click anywhere to close —', 640, 440, `italic 15px ${FONT}`, '#7a6a4a', 'center');
}

function drawTitle(ctx, s) {
  if (!s.showTitle) return;
  ctx.fillStyle = 'rgba(10,8,5,0.45)';
  ctx.fillRect(0, 0, FIELD.width, 120);
  text(ctx, 'THE TIN STAR LIGHTHOUSE', 640, 52, `600 44px ${FONT}`, '#ffe9a8', 'center');
  text(ctx, 'a point-and-click tale · click the lamp room to begin', 640, 92, `italic 17px ${FONT}`, P.text, 'center');
}

function drawEnding(ctx, s) {
  if (s.screen !== 'ending') return;
  ctx.fillStyle = 'rgba(255,214,120,0.16)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  rr(ctx, 340, 150, 600, 380, 16);
  ctx.fill();
  ctx.strokeStyle = P.glow;
  ctx.lineWidth = 3;
  rr(ctx, 340, 150, 600, 380, 16);
  ctx.stroke();
  text(ctx, 'The light is back.', 640, 240, `600 40px ${FONT}`, '#ffe9a8', 'center');
  text(ctx, 'Three ships turn for home.', 640, 300, `italic 24px ${FONT}`, P.text, 'center');
  text(ctx, 'Maren kept the light — and the coast kept its ships.', 640, 350, `18px ${FONT}`, P.muted, 'center');
  const b = RESTART_BUTTON;
  ctx.fillStyle = P.brass;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = s.hover === 'restart' ? '#fff3c4' : P.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  text(ctx, 'Light it again', b.x + b.w / 2, b.y + b.h / 2 + 1, `600 20px ${UI_FONT}`, '#241a12', 'center');
}

export function draw(ctx, s) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawWallAndFloor(ctx);
  drawWindow(ctx, s);
  drawDesk(ctx, s);
  drawLamp(ctx, s);
  drawMaren(ctx, s);
  drawHotspotGlow(ctx, s);
  drawInventory(ctx, s);
  drawDialogue(ctx, s);
  drawHint(ctx, s);
  drawTitle(ctx, s);
  drawEnding(ctx, s);
}
