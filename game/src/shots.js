// Screenshot scenes behind ?shot=cover|dialogue|oil|lit.
// Each one sets the real game state directly (no autoplay, no randomness), so the
// frame is exactly what a player sees at that point in the chain.
import { createState } from './state.js';

export function stageShot(name) {
  const s = createState();
  if (name === 'dialogue') {
    s.hover = 'logbook';
    return s;
  }
  if (name === 'oil') {
    // The frame just after the oil lands: lamp oiled, selection spent (as in real
    // play the click clears the selection), dialogue carrying the result.
    s.logbookRead = true;
    s.lampOiled = true;
    s.dialogue = 'The lamp drinks deep.';
    s.hover = 'lamp';
    return s;
  }
  if (name === 'lit') {
    s.logbookRead = true;
    s.lampOiled = true;
    s.shutterOpen = true;
    s.lampLit = true;
    s.screen = 'ending';
    s.dialogue = 'The light is back. Three ships turn for home.';
    return s;
  }
  // cover (and anything else): title over the fresh scene
  s.showTitle = true;
  return s;
}
