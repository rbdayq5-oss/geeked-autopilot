// Props for this episode: the parking meter ("he"), a quarter, the queue of cars and a flatbed truck.
import * as THREE from 'three';
import { clay, plastic, glow, gold, mesh, ball, box, cyl, sign, txt } from '../../src/clay.js';
import { face, car } from '../../src/props.js';

export function meter() {
  const g = new THREE.Group(), M = plastic('#5b6f9c', { roughness: .38 }), D = plastic('#28345c', { roughness: .45 }), C = plastic('#ffd23c', { roughness: .35 });
  // pole and base
  mesh(cyl(.11, .13, 2.1, 20), D, g, [0, 1.05, 0]);
  mesh(cyl(.36, .44, .22, 24), D, g, [0, .11, 0]);
  mesh(cyl(.2, .2, .12, 20), C, g, [0, 1.95, 0]);
  // head
  const head = new THREE.Group(); head.position.set(0, 2.72, 0); g.add(head);
  mesh(box(1.56, 1.56, .66, .26), M, head);
  mesh(box(1.24, 1.04, .08, .08), D, head, [0, .12, .31]);
  mesh(ball(.5, 24, 16), C, head, [0, .9, 0], [0, 0, 0], [1.25, .42, .72]);
  // coin slot and tray low on the head front
  mesh(box(.34, .1, .08, .03), glow('#0b1226', 1), head, [0, -.66, .32]);
  mesh(box(.5, .16, .22, .06), D, head, [0, -.84, .34]);
  const f = face({ iris: '#3fd0ff', lid: '#2a3a6a', lips: '#2a3a6a' });
  f.scale.setScalar(.6); f.position.set(0, .12, .36); head.add(f);
  // topper sign
  mesh(cyl(.035, .035, .5, 10), D, head, [0, 1.32, 0]);
  const s = sign(.86, .86, (c, w, h) => { c.fillStyle = '#1f6feb'; c.beginPath(); c.roundRect(0, 0, w, h, w * .16); c.fill(); txt(c, 'P', w * .5, h * .54, h * .72, '#fff'); }, 300, 1.0);
  s.position.set(0, 2.1, 0); head.add(s);
  mesh(box(.92, .92, .1, .1), D, head, [0, 2.1, -.07]);
  return {
    g, head, f,
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
      f.set(q); head.rotation.x = -q.open * .06 + (p.hx ?? 0); head.rotation.z = p.hz ?? 0; return q;
    }
  };
}

export function coin() {
  const g = new THREE.Group(), G = plastic('#ffd23c', { roughness: .3 });
  mesh(cyl(.21, .21, .06, 28), G, g);
  mesh(cyl(.14, .14, .075, 24), plastic('#ffbf1f', { roughness: .35 }), g);
  mesh(box(.05, .16, .085, .02), G, g, [0, 0, 0]);
  return g;
}

export function traffic() {
  // a line of waiting cars, parked along the street
  const g = new THREE.Group();
  [['#ff4f6d', -5.8, 0], ['#3f8bff', 0, 0], ['#5fd46a', 5.8, 0], ['#ffd23c', 11.6, 0]].forEach(([c, x, z]) => { const k = car(c); k.scale.setScalar(1.1); k.position.set(x, 0, z - 3.6); g.add(k); });
  return g;
}

export function flatbed() {
  // a flatbed truck carrying a small car
  const g = new THREE.Group(), D = plastic('#3a3358', { roughness: .45 }), Y = plastic('#ffd23c', { roughness: .4 }), K = plastic('#1c1530', { roughness: .5 });
  mesh(box(6.2, .32, 2.5, .1), D, g, [0, 1.45, 0]);
  mesh(box(1.7, 1.5, 2.3, .3), Y, g, [-3.4, 2.0, 0]);
  mesh(box(1.3, .6, 2.36, .15), plastic('#1a2140', { roughness: .1 }), g, [-3.4, 2.35, 0]);
  for (const x of [-3.4, -1.2, 1.8]) for (const z of [-1.1, 1.1]) { mesh(cyl(.55, .55, .38, 22).rotateX(Math.PI / 2), K, g, [x, .55, z]); mesh(cyl(.25, .25, .42, 18).rotateX(Math.PI / 2), plastic('#fff'), g, [x, .55, z]); }
  const c = car('#ff5b8d'); c.scale.setScalar(.82); c.position.set(.4, 1.62, 0); g.add(c);
  return g;
}
