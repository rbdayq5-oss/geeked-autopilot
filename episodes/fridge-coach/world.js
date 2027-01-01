// Props for this episode: the fridge ("coach") with a face on the inside back wall and two doors that swing open, a pickle jar, a protein shake bottle and a cheese block.
import * as THREE from 'three';
import { clay, plastic, glow, mesh, ball, box, cyl, caps, sign, txt } from '../../src/clay.js';
import { face } from '../../src/props.js';

export function fridge() {
  const g = new THREE.Group(), W = plastic('#f2f7f4', { roughness: .3, clearcoat: .7 }), M = plastic('#7fdcb8', { roughness: .35 }), D = plastic('#2b2140', { roughness: .45 }), O = plastic('#ff8a2b', { roughness: .35 }), S = plastic('#cfeaf7', { roughness: .4 });
  // body, base feet, top trim
  mesh(box(2.3, 4.0, 1.35, .24), W, g, [0, 2.08, 0]);
  mesh(box(2.34, .16, 1.39, .07), M, g, [0, 4.08, 0]);
  for (const s of [-1, 1]) for (const z of [-.48, .48]) mesh(ball(.09, 16, 12), D, g, [s * .85, .05, z], [0, 0, 0], [1, .8, 1]);
  // interior back wall, cool light strip and bare shelf bars
  mesh(box(2.02, 3.6, .06, .05), glow('#eaf7ff', .92), g, [0, 2.02, .70]);
  mesh(box(1.3, .05, .05, .02), glow('#ffffff', 1.7), g, [0, 3.84, .755]);
  for (const y of [.55, 1.3, 1.98]) mesh(box(1.86, .07, .06, .02), S, g, [0, y, .752]);
  for (const s of [-1, 1]) mesh(box(.07, 2.0, .06, .02), S, g, [s * .95, 1.15, .752]);
  // the face, on the inside back wall so it greets you when the door opens
  const f = face({ iris: '#3fd0ff', lid: '#9fd6ff', lips: '#1a1230' });
  f.scale.setScalar(.92); f.position.set(.04, 3.02, .743); g.add(f);
  // upper door (hinged on the left)
  const doorU = new THREE.Group(); doorU.position.set(-1.1, 3.06, .78); g.add(doorU);
  mesh(box(2.18, 1.84, .16, .12), W, doorU, [1.09, 0, 0]);
  mesh(box(2.0, .1, .05, .02), M, doorU, [1.09, -.8, .085]);
  mesh(box(.12, .95, .12, .05), O, doorU, [1.92, -.15, .13]);
  [[.35, .5, '#ff5b8d'], [.56, .44, '#ffd23c'], [.44, .29, '#3fd0ff']].forEach(([x, y, c]) => mesh(ball(.075, 16, 12), plastic(c, { roughness: .35 }), doorU, [x, y, .085], [0, 0, 0], [1, 1, .35]));
  // lower door (hinged on the left)
  const doorL = new THREE.Group(); doorL.position.set(-1.1, 1.1, .78); g.add(doorL);
  mesh(box(2.18, 1.72, .16, .12), W, doorL, [1.09, 0, 0]);
  mesh(box(.12, .8, .12, .05), O, doorL, [1.92, .38, .13]);
  return {
    g, f, doorU, doorL,
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
      f.set(q); return q;
    }
  };
}

export function jar() {
  const g = new THREE.Group(), GL = plastic('#cdeede', { roughness: .12, clearcoat: .9, transparent: true, opacity: .5, depthWrite: false }), GR = clay('#5ea83c'), LID = plastic('#ff5a4a', { roughness: .35 });
  mesh(cyl(.3, .28, .72, 32), GL, g);
  for (const [x, y, rz] of [[-.1, -.05, .12], [.1, .02, -.14], [0, -.18, .05]]) mesh(caps(.085, .3), GR, g, [x, y, 0], [0, 0, rz]);
  mesh(cyl(.27, .27, .15, 32), LID, g, [0, .42, 0]);
  mesh(cyl(.12, .12, .05, 20), plastic('#ffd23c'), g, [0, .51, 0]);
  const s = sign(.42, .28, (c, w, h) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.roundRect(0, 0, w, h, h * .2); c.fill(); c.strokeStyle = '#e2284a'; c.lineWidth = h * .09; c.stroke(); txt(c, 'PICKLES', w / 2, h * .53, h * .42, '#2f7a2a'); }, 300, 1.0);
  s.position.set(0, -.06, .305); g.add(s);
  return g;
}

export function shake() {
  const g = new THREE.Group(), P = plastic('#8a5cff', { roughness: .3 }), Y = plastic('#ffd23c', { roughness: .35 });
  mesh(cyl(.2, .17, .62, 28), P, g);
  mesh(cyl(.12, .12, .15, 24), Y, g, [0, .38, 0]);
  mesh(cyl(.205, .205, .12, 28), plastic('#fff6e0', { roughness: .4 }), g, [0, .02, 0]);
  const s = sign(.3, .22, (c, w, h) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.roundRect(0, 0, w, h, h * .25); c.fill(); txt(c, 'PROTEIN', w / 2, h * .54, h * .34, '#4a2bb8'); }, 300, 1.0);
  s.position.set(0, .02, .208); g.add(s);
  return g;
}

export function cheese() {
  const g = new THREE.Group(), Y = plastic('#ffd23c', { roughness: .35 }), H = clay('#e8b21c');
  mesh(box(.62, .4, .42, .08), Y, g);
  for (const [x, y, z, r] of [[-.12, .05, .212, .085], [.14, -.07, .212, .06], [.06, .202, .02, .07], [-.16, .202, -.08, .045]]) mesh(ball(r, 16, 12), H, g, [x, y, z], [0, 0, 0], z > .2 ? [1, 1, .2] : [1, .2, 1]);
  return g;
}
