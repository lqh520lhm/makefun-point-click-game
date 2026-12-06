// Every tuning number, colour and hotspot rectangle in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the window.
export const FIELD = { width: 1280, height: 720 };

// Hotspot rectangles in logical coordinates: [x, y, w, h]. Each hugs what is drawn,
// so a click on the desk leg does not open the logbook.
export const HOTSPOTS = {
  lamp: { x: 560, y: 150, w: 160, h: 330 },
  logbook: { x: 130, y: 400, w: 230, h: 85 },
  shutter: { x: 950, y: 120, w: 220, h: 300 },
  maren: { x: 770, y: 300, w: 110, h: 260 },
};

// Inventory slots in logical coordinates.
export const SLOTS = {
  oil: { x: 500, y: 632, w: 110, h: 66 },
  key: { x: 640, y: 632, w: 110, h: 66 },
};

export const RESTART_BUTTON = { x: 540, y: 470, w: 200, h: 56 };
export const DIALOGUE_BAR = { x: 40, y: 560, w: 1200, h: 56 };

export const PALETTE = {
  wall: '#3a2f28',
  wallTop: '#4a3a2e',
  floor: '#5d4630',
  floorDark: '#4a3624',
  brass: '#c9a227',
  brassDark: '#8a6d1d',
  brassLight: '#e8c85a',
  glass: '#7fb3c8',
  dusk: '#e07840',
  duskDeep: '#8e4a6b',
  sea: '#2e5f7a',
  seaLight: '#4a8aa8',
  wood: '#6b4a2f',
  woodDark: '#54371f',
  paper: '#efe3c2',
  ink: '#3b2f23',
  marenDress: '#5b6e8c',
  marenSkin: '#e8b98d',
  marenHair: '#2e2118',
  text: '#f5ecd7',
  muted: '#c9b896',
  glow: '#ffd97a',
  panel: '#241a12',
  panelEdge: '#6b5636',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
