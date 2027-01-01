// Props for this episode: the robot vacuum ("the detective"), socks and a dust bin full of socks.
import * as THREE from 'three';
import { clay, plastic, glow, mesh, ball, box, cyl, knit, sign, txt } from '../../src/clay.js';
import { face } from '../../src/props.js';

export function roomba() {
  const g = new THREE.Group(), D = plastic('#3f7bff', { roughness: .38 }), G = plastic('#dfe8ff', { roughness: .3 }), T = plastic('#ffd23c', { roughness: .35 }), C = glow('#ffd23c', 1.3);
  mesh(ball(.8, 32, 20), D, g, [0, .42, 0], [0, 0, 0], [1, .6, 1]);
  mesh(cyl(.58, .6, .12, 32), G, g, [0, .8, 0]);
  mesh(cyl(.28, .28, .05, 24), C, g, [0, .88, -.12]);
  mesh(box(.94, .14, .22, .07), T, g, [0, .34, .68]);
  for (const s of [-1, 1]) {
    mesh(cyl(.1, .1, .34, 12), T, g, [s * .76, .18, .2], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 3; i++) mesh(box(.1, .05, .3, .02), plastic('#23b5b0', { roughness: .4 }), g, [s * (.94 + i * .06), .1, .2], [0, i * .5, 0]);
  }
  const s = sign(.92, .36, (c, w, h) => { c.fillStyle = '#17102e'; c.beginPath(); c.roundRect(0, 0, w, h, h * .3); c.fill(); let z = h * .58; c.font = `800 ${z}px Pop`; const m = c.measureText('DETECTIVE').width; if (m > w * .86) z *= w * .86 / m; txt(c, 'DETECTIVE', w / 2, h * .54, z, '#ffd23c'); }, 300, 1.0);
  s.userData.tag = 'sign:DETECTIVE'; s.position.set(0, .96, .12); s.rotation.x = -.42; g.add(s);
  const RL = mesh(ball(.115, 16, 12), glow('#ff2a2a', 1.7), g, [0, .9, .34]);
  const f = face({ iris: '#1f6feb', lid: '#243a8a', lips: '#1a2a66' });
  f.scale.setScalar(.54); f.position.set(0, .52, .72); f.rotation.x = -.34; g.add(f);
  return {
    g, f, RL,
    set(p = {}) {
      const q = { lid: .8, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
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
