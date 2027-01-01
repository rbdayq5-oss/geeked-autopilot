// Props for this episode: the robot vacuum ("the detective"), socks and a dust bin full of socks.
import * as THREE from 'three';
import { clay, plastic, glow, mesh, ball, box, cyl, knit, sign, txt } from '../../src/clay.js';
import { face } from '../../src/props.js';

export function roomba() {
  const g = new THREE.Group(), D = plastic('#2b2140', { roughness: .4 }), G = plastic('#4a4270', { roughness: .3 }), T = plastic('#23b5b0', { roughness: .35 }), C = glow('#3fd0ff', 1.4);
  mesh(ball(.78, 32, 20), D, g, [0, .4, 0], [0, 0, 0], [1, .56, 1]);
  mesh(cyl(.56, .58, .1, 32), G, g, [0, .76, 0]);
  mesh(cyl(.26, .26, .05, 24), C, g, [0, .83, -0.1]);
  mesh(box(.9, .12, .2, .06), T, g, [0, .34, .66]);
  for (const s of [-1, 1]) {
    mesh(cyl(.1, .1, .34, 12), T, g, [s * .74, .18, .2], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 3; i++) mesh(box(.1, .05, .3, .02), plastic('#ffd23c', { roughness: .4 }), g, [s * (.92 + i * .06), .1, .2], [0, i * .5, 0]);
  }
  // little detective hat icon on top: a flat dark disc with a label
  const s = sign(.62, .34, (c, w, h) => { c.fillStyle = '#17102e'; c.beginPath(); c.roundRect(0, 0, w, h, h * .3); c.fill(); txt(c, 'DETECTIVE', w / 2, h * .54, h * .44, '#ffd23c'); }, 300, 1.0);
  s.position.set(0, .9, .1); s.rotation.x = -.35; g.add(s);
  const f = face({ iris: '#3fd0ff', lid: '#1b1530', lips: '#1b1530' });
  f.scale.setScalar(.52); f.position.set(0, .5, .7); f.rotation.x = -.34; g.add(f);
  return {
    g, f,
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
      f.set(q); return q;
    }
  };
}

export function sock(c = '#ff5b8d') {
  const g = new THREE.Group(), M = knit(c);
  mesh(cyl(.19, .19, .34, 18), M, g, [0, .38, 0]);
  mesh(box(.44, .1, .4, .05), knit('#fff'), g, [0, .58, 0]);
  mesh(cyl(.19, .18, .42, 18), M, g, [.18, .14, 0], [0, 0, Math.PI / 2]);
  mesh(ball(.19, 16, 12), knit('#fff'), g, [.4, .14, 0], [0, 0, 0], [1, .95, .95]);
  mesh(ball(.19, 16, 12), M, g, [-.1, .14, 0]);
  return g;
}

export function bin() {
  // the open dust bin of the vacuum, with socks spilling out
  const g = new THREE.Group(), D = plastic('#3a3358', { roughness: .4 });
  mesh(box(.9, .26, .7, .1), D, g);
  mesh(box(.78, .08, .58, .06), glow('#12102a', 1), g, [0, .11, 0]);
  const cols = ['#ff5b8d', '#3f8bff', '#5fd46a', '#ffd23c', '#ff8a2b', '#c46bff'];
  for (let i = 0; i < 6; i++) { const k = sock(cols[i]); k.scale.setScalar(.52); k.position.set(-.28 + (i % 3) * .28, .26 + (i > 2 ? .22 : 0), -.14 + (i % 2) * .22); k.rotation.set(.5 + i * .3, i * 1.1, .4 * i); g.add(k); }
  return g;
}
