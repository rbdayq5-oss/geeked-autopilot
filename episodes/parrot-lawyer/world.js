// Props for this episode: the parrot ("Polly"), her cage, a cracker and a police badge.
import * as THREE from 'three';
import { clay, plastic, mesh, ball, box, cyl, sign, txt } from '../../src/clay.js';

export function parrot() {
  const g = new THREE.Group();
  const R = clay('#ff3f4d'), Y = clay('#ffd23c'), B = clay('#3f8bff'), O = plastic('#ff9d1c', { roughness: .4 }), D = plastic('#140a20', { roughness: .3 }), W = plastic('#fff', { roughness: .35 });
  // tail feathers
  mesh(box(.18, .66, .1, .05), B, g, [0, .44, -.44], [-.6, 0, 0]);
  mesh(box(.16, .6, .1, .05), Y, g, [.05, .42, -.38], [-.8, 0, .14]);
  mesh(box(.16, .56, .1, .05), clay('#ff4f6d'), g, [-.05, .42, -.36], [-.52, 0, -.14]);
  // feet
  for (const s of [-1, 1]) mesh(ball(.1, 16, 12), O, g, [s * .15, .08, .06], [0, 0, 0], [1.1, .7, 1.4]);
  // body and belly
  mesh(ball(.48, 28, 20), R, g, [0, .8, 0], [0, 0, 0], [1, 1.12, .95]);
  mesh(ball(.33, 22, 16), Y, g, [0, .82, .27], [0, 0, 0], [.86, 1.02, .62]);
  // wings
  const wingL = new THREE.Group(), wingR = new THREE.Group(); wingL.position.set(-.44, .98, -.02); wingR.position.set(.44, .98, -.02); g.add(wingL, wingR);
  for (const [w, s] of [[wingL, -1], [wingR, 1]]) {
    mesh(ball(.3, 20, 14), B, w, [s * .05, -.14, 0], [0, 0, s * .28], [.36, .98, .64]);
    mesh(ball(.17, 16, 12), clay('#ffd23c'), w, [s * .13, -.5, .02], [0, 0, s * .22], [.42, .74, .62]);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.42, 0); g.add(head);
  mesh(ball(.4, 28, 20), R, head);
  for (const [y, z, k] of [[.4, -.02, 1], [.36, -.15, .88], [.27, -.27, .78]]) mesh(ball(.12, 14, 10), O, head, [0, y, z], [-.45, 0, 0], [.72, 1.5, .72]).scale.multiplyScalar(k);
  // eyes
  for (const s of [-1, 1]) mesh(ball(.145, 18, 14), W, head, [s * .19, .09, .31], [0, 0, 0], [1, 1, .72]);
  const pupL = mesh(ball(.078, 14, 10), D, head, [-.19, .09, .41], [0, 0, 0], [1, 1, .62]);
  const pupR = mesh(ball(.078, 14, 10), D, head, [.19, .09, .41], [0, 0, 0], [1, 1, .62]);
  const lidL = mesh(ball(.155, 16, 12), clay('#ff3545'), head, [-.19, .29, .32], [0, 0, 0], [1.06, .55, .82]);
  const lidR = mesh(ball(.155, 16, 12), clay('#ff3545'), head, [.19, .29, .32], [0, 0, 0], [1.06, .55, .82]);
  // beak
  mesh(ball(.17, 18, 14), O, head, [0, -.04, .4], [0, 0, 0], [1, .82, 1.2]);
  mesh(ball(.095, 14, 10), O, head, [0, -.11, .53], [0, 0, 0], [.72, .95, .9]);
  const beakL = new THREE.Group(); beakL.position.set(0, -.17, .36); head.add(beakL);
  mesh(ball(.13, 16, 12), plastic('#ffb02e', { roughness: .4 }), beakL, [0, 0, .07], [0, 0, 0], [1, .55, 1.05]);
  return {
    g, head, wingL, wingR,
    set(p = {}) {
      const q = { lid: .5, gx: 0, gy: 0, open: 0, ...p };
      for (const [m, s] of [[pupL, -1], [pupR, 1]]) { m.position.x = s * .19 + q.gx * .075; m.position.y = .09 + q.gy * .075; }
      for (const [m, s] of [[lidL, -1], [lidR, 1]]) { m.position.x = s * .19; m.position.y = .095 + (1 - q.lid) * .21; }
      beakL.rotation.x = q.open * .62; head.rotation.x = -q.open * .1;
      return q;
    }
  };
}

export function cage() {
  const g = new THREE.Group(), T = plastic('#23b5b0', { roughness: .4 }), W = plastic('#fff1dd', { roughness: .45 }), C = plastic('#ffd23c', { roughness: .4 }), D = plastic('#2b2140', { roughness: .4 });
  mesh(box(1.8, .72, 1.8, .18), T, g, [0, .36, 0]);
  mesh(box(1.56, .16, 1.56, .06), W, g, [0, .8, 0]);
  // perch
  mesh(cyl(.055, .055, 1.18, 16), clay('#fff1dd'), g, [0, 1.42, 0], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) mesh(cyl(.07, .08, .6, 14), W, g, [s * .58, 1.12, 0]);
  // bars
  for (const x of [-.68, .68]) for (const z of [-.68, .68]) mesh(cyl(.05, .05, 2.6, 12), C, g, [x, 2.18, z]);
  for (const x of [-.5, .5]) mesh(cyl(.045, .045, 2.6, 12), C, g, [x, 2.18, .68]);
  for (const x of [-.4, .4]) mesh(cyl(.045, .045, 2.6, 12), C, g, [x, 2.18, -.68]);
  // dome and hook
  mesh(cyl(.84, .88, .18, 24), C, g, [0, 3.42, 0]);
  mesh(ball(.78, 28, 18), plastic('#ff9d1c', { roughness: .4 }), g, [0, 3.62, 0], [0, 0, 0], [1, .44, 1]);
  mesh(ball(.15, 16, 12), D, g, [0, 4.0, 0]);
  mesh(cyl(.045, .045, .5, 12), D, g, [0, 4.3, 0]);
  return { g };
}

export function cracker() {
  const g = new THREE.Group(), C = clay('#c0701f'), K = clay('#ffe9b0');
  mesh(box(.46, .4, .15, .07), C, g);
  for (const [x, y] of [[-.12, .08], [.1, .1], [-.02, -.08], [.14, -.06], [-.14, -.04]]) for (const z of [.08, -.08]) mesh(ball(.03, 8, 6), K, g, [x, y, z]);
  return g;
}

export function badge() {
  const g = new THREE.Group(), G = plastic('#ffd23c', { roughness: .3 });
  mesh(box(.72, .74, .12, .1), G, g, [0, 0, -.05]);
  const s = sign(.68, .7, (c, w, h) => {
    c.fillStyle = '#ffd23c'; c.beginPath(); c.moveTo(w * .5, h * .03); c.quadraticCurveTo(w * .93, h * .07, w * .9, h * .42); c.quadraticCurveTo(w * .86, h * .82, w * .5, h * .98); c.quadraticCurveTo(w * .14, h * .82, w * .1, h * .42); c.quadraticCurveTo(w * .07, h * .07, w * .5, h * .03); c.fill();
    c.strokeStyle = '#b8860b'; c.lineWidth = h * .05; c.stroke();
    txt(c, '\u2605', w * .5, h * .36, h * .36, '#2b2140'); txt(c, 'COP', w * .5, h * .7, h * .22, '#2b2140');
  }, 400, .95);
  s.position.z = .015; g.add(s);
  return g;
}
