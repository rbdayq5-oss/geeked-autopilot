import { stage, LOOKS } from '../../src/stage.js';
import { room } from '../../src/sets.js';
import { clamp, lerp, ss, out, back, wob } from '../../src/clay.js';
export function build({ THREE, scene, tl }) {
  const st = stage({ scene, tl }), { add, show, cu } = st;
  const MAIN = room(scene, { sign: 'TEST SHOW', window: 'night' });
  add('only', tl.duration + .1, (t, u, lt) => { show('you', t, { lid: .3, low: .22, smile: .4, gx: .2, talk: 1 }); return cu(0, 0, u, { d0: 8.4, d1: 7.4 }); });
  return st.finish({ props: [], sets: { main: MAIN } });
}
