import { stage, LOOKS } from '../../src/stage.js';
import { room } from '../../src/sets.js';
import { clamp, lerp, ss, out, back, wob } from '../../src/clay.js';
export function build({ THREE, scene, tl }) {
  const st = stage({ scene, tl }), { add, show, cu } = st;
  const MAIN = room(scene, { sign: 'PATCH TEST', window: 'night' });
  add('a', 2, (t, u, lt) => { show('you', t, { lid: .3, low: .22, smile: .4, gx: .2, noblink: 1 }); return cu(0, 0, u, { d0: 8.4, d1: 7.4 }); });
  add('b', 4, (t, u, lt) => { show('you', t, { lid: .5, low: .4, smile: -.2, gx: -.2, noblink: 1 }); return cu(0, 0, u, { d0: 7.0, d1: 6.0 }); });
  add('c', 6, (t, u, lt) => { show('you', t, { lid: 1.0, low: .05, smile: .9, gx: -.5, talk: 1, noblink: 1 }); return cu(0, 0, u, { d0: 4.0, d1: 3.6 }); });
  add('d', tl.duration + .1, (t, u, lt) => { show('you', t, { lid: .6, low: .5, smile: .5, noblink: 1 }); return cu(0, 0, u, { d0: 6.4, d1: 5.8 }); });
  return st.finish({ props: [], sets: { main: MAIN } });
}
