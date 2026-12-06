// The Tin Star Lighthouse — puzzle state, pure logic, no DOM.
// One scene, one chain: logbook hint -> oil the lamp -> key the shutter -> light the lamp.
export const FIRST_LINE = "The lamp's been dark three nights. If the ships can't see us, they don't come home.";
export const SECOND_LINE = 'Oil first. Then the shutter. Then we light her.';
export const HINT_TEXT = 'Oil the lamp. Open the shutter. Light the wick.';
export const ENDING_LINE = 'The light is back. Three ships turn for home.';

export function createState() {
  return {
    screen: 'play', // 'play' | 'ending'
    dialogue: FIRST_LINE,
    hintOpen: false,
    logbookRead: false,
    lampOiled: false,
    shutterOpen: false,
    lampLit: false,
    selected: null, // null | 'oil' | 'key'
    showTitle: false, // cover screenshot only
    hover: null, // hotspot id under the mouse, set by the renderer side
  };
}

export function clickMaren(s) {
  s.dialogue = SECOND_LINE;
  return { sound: 'click' };
}

export function selectItem(s, id) {
  if (s.screen !== 'play' || s.hintOpen) return { sound: null };
  s.selected = s.selected === id ? null : id;
  return { sound: 'click' };
}

export function closeHint(s) {
  s.hintOpen = false;
  return { sound: 'page' };
}

export function restart(s) {
  const fresh = createState();
  for (const k of Object.keys(fresh)) s[k] = fresh[k];
  return { sound: 'click' };
}

export function clickHotspot(s, id) {
  if (s.screen !== 'play') return { sound: null };
  if (s.hintOpen && id !== 'logbook') s.hintOpen = false;
  if (id === 'logbook') {
    s.hintOpen = true;
    s.logbookRead = true;
    s.dialogue = HINT_TEXT;
    return { sound: 'page' };
  }
  if (id === 'lamp') {
    if (s.selected === 'oil' && !s.lampOiled) {
      s.lampOiled = true;
      s.selected = null;
      s.dialogue = 'The lamp drinks deep.';
      return { sound: 'glug' };
    }
    if (!s.lampOiled) {
      s.dialogue = 'Dry as bone.';
      return { sound: 'click' };
    }
    if (!s.shutterOpen) {
      s.dialogue = 'No draught yet — open the shutter first.';
      return { sound: 'click' };
    }
    s.lampLit = true;
    s.screen = 'ending';
    s.dialogue = ENDING_LINE;
    return { sound: 'flare' };
  }
  if (id === 'shutter') {
    if (s.selected === 'key' && !s.shutterOpen) {
      s.shutterOpen = true;
      s.selected = null;
      s.dialogue = 'The shutter swings open. Sea wind rushes in.';
      return { sound: 'clink' };
    }
    if (!s.shutterOpen) {
      s.dialogue = 'Bolted shut.';
      return { sound: 'click' };
    }
    s.dialogue = 'The sea is out there, waiting.';
    return { sound: 'click' };
  }
  return { sound: null };
}
