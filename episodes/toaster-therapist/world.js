// Props for this episode: the toaster ("Doc") with a face and a lever, and slices of toast.
import * as THREE from 'three';
import { clay, plastic, glow, mesh, ball, box, cyl } from '../../src/clay.js';
import { face } from '../../src/props.js';

export function toaster() {
  const g = new THREE.Group(), C = plastic('#dfe6f5', { roughness: .3, clearcoat: .9 }), T = plastic('#23b5b0', { roughness: .4 }), D = plastic('#241a44', { roughness: .45 }), Y = plastic('#ffd23c', { roughness: .35 });
  // base and feet
  mesh(box(1.72, .2, 1.16, .09), T, g, [0, .1, 0]);
  for (const s of [-1, 1]) mesh(ball(.09, 16, 12), D, g, [s * .58, .04, .38], [0, 0, 0], [1, .8, 1]);
  // body
  mesh(box(1.56, .92, 1.02, .26), C, g, [0, .64, 0]);
  // top plate with two dark slots and a warm glow inside
  mesh(box(1.32, .1, .82, .06), T, g, [0, 1.09, 0]);
  for (const z of [-.17, .17]) {
    mesh(box(.94, .06, .2, .05), D, g, [0, 1.115, z]);
    mesh(box(.84, .03, .12, .03), glow('#ffb347', 1.1), g, [0, 1.13, z]);
  }
  // crumb tray line low on the front
  mesh(box(1.05, .05, .05, .02), D, g, [0, .2, .525]);
  // lever track and knob on the front left
  mesh(box(.09, .5, .06, .03), D, g, [-.66, .66, .52]);
  const lever = new THREE.Group(); g.add(lever);
  mesh(box(.24, .14, .14, .06), Y, lever, [-.66, .86, .58]);
  mesh(box(.07, .3, .07, .03), D, lever, [-.66, .86, .54]);
  // little dial on the front right
  mesh(cyl(.13, .13, .06, 24).rotateX(Math.PI / 2), D, g, [.62, .34, .53]);
  mesh(box(.1, .05, .05, .02), Y, g, [.62, .34, .57], [0, 0, .6]);
  // the face
  const f = face({ iris: '#ff8a1c', lid: '#3f6fe0', lips: '#1a1230' });
  f.scale.setScalar(.58); f.position.set(0, .66, .535); g.add(f);
  return {
    g, f, lever,
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
      f.set(q); return q;
    }
  };
}

export function toast() {
  const g = new THREE.Group(), K = clay('#c67a2a'), B = clay('#ffe3a0'), J = plastic('#ffd23c', { roughness: .4 });
  mesh(box(.66, .62, .16, .12), K, g);
  mesh(box(.5, .46, .19, .09), B, g, [0, 0, .005]);
  mesh(box(.24, .12, .2, .04), J, g, [.06, .2, .01], [0, 0, .18]);
  return g;
}
