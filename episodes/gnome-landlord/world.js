// Props for this episode: the garden gnome ("the landlord"), the rent envelope, cash bills, the front yard.
import * as THREE from 'three';
import { clay, plastic, glow, gold, mesh, ball, box, cyl, caps, sign, txt, canvasTex } from '../../src/clay.js';
import { face, door } from '../../src/props.js';

export function gnome() {
  const g = new THREE.Group(), B = clay('#3f7bff'), R = clay('#e2283a'), W = clay('#fffaf0'), S = clay('#f2a37c'), D = clay('#1c1530');
  // round body, belt, buckle, little boots
  mesh(ball(.78, 32, 24), B, g, [0, 1.12, 0], [0, 0, 0], [1, 1.04, .92]);
  mesh(cyl(.8, .8, .17, 28, true), D, g, [0, 1.02, 0], [0, 0, 0], [1, 1, .93]);
  mesh(box(.24, .24, .08, .04), gold(), g, [0, 1.02, .74]);
  for (const s of [-1, 1]) mesh(ball(.22, 20, 14), D, g, [s * .3, .17, .12], [0, 0, 0], [1, .8, 1.5]);
  // head, big round nose, drawn face
  mesh(ball(.62, 30, 22), S, g, [0, 2.26, 0], [0, 0, 0], [1, .98, .95]);
  mesh(ball(.2, 22, 16), clay('#e88a5e'), g, [0, 2.19, .6]);
  const f = face({ iris: '#1f6feb', lid: '#b45a4a', lips: '#7a2a2a' });
  f.scale.setScalar(.62); f.position.set(0, 2.32, .6); g.add(f);
  // white beard all round the chin and cheeks
  for (const [x, y, z, r] of [[0, 1.56, .5, .24], [-.24, 1.6, .5, .22], [.24, 1.6, .5, .22], [-.44, 1.7, .44, .2], [.44, 1.7, .44, .2], [-.55, 1.88, .38, .18], [.55, 1.88, .38, .18], [-.2, 1.36, .46, .22], [.2, 1.36, .46, .22], [0, 1.18, .42, .22], [-.36, 1.42, .42, .2], [.36, 1.42, .42, .2], [0, 1.0, .34, .18], [-.66, 2.06, .3, .17], [.66, 2.06, .3, .17]]) mesh(ball(r, 18, 12), W, g, [x, y, z]);
  for (const s of [-1, 1]) mesh(ball(.12, 18, 12), W, g, [s * .21, 2.0, .62], [0, 0, s * -.45]);
  // red pointy hat
  mesh(cyl(.68, .72, .16, 28), R, g, [0, 2.82, 0]);
  mesh(new THREE.ConeGeometry(.58, 1.25, 28), R, g, [0, 3.5, 0]);
  mesh(ball(.12), W, g, [0, 4.12, 0]);
  // left arm rests on the belly, right arm (ARR) has an open palm that shots can lift
  mesh(caps(.13, .4), B, g, [-.72, 1.32, .12], [0, 0, .55]);
  mesh(ball(.16), S, g, [-.74, 1.06, .34]);
  const ARR = new THREE.Group(); ARR.position.set(.64, 1.5, .04); g.add(ARR);
  mesh(caps(.12, .38), B, ARR, [.06, -.2, .24], [.95, 0, -.2]);
  mesh(ball(.17), S, ARR, [.02, -.36, .5], [0, 0, 0], [1, .55, 1.1]);
  mesh(ball(.07), S, ARR, [.14, -.34, .46]);
  return {
    g, f, ARR,
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, hy: 0, hz: 0, ...p };
      f.set(q); g.rotation.y = q.hy; g.rotation.z = q.hz; ARR.rotation.x = p.arm || 0; return q;
    }
  };
}

export function envelope() {
  const g = new THREE.Group();
  mesh(box(.82, .54, .06, .05), clay('#fff1d0'), g);
  const s = sign(.74, .42, (c, w, h) => {
    c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c9a36a'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .5, h * .55); c.lineTo(w, 0); c.stroke();
    txt(c, 'RENT', w * .5, h * .76, h * .36, '#c22a3a');
  }, 380, .96);
  s.position.z = .037; g.add(s);
  mesh(ball(.07, 14, 10), clay('#c22a3a'), g, [.28, -.15, .035], [0, 0, 0], [1, 1, .5]);
  return g;
}

export function cash() {
  const g = new THREE.Group();
  mesh(box(.36, .2, .025, .01), clay('#8fe39a'), g);
  const s = sign(.32, .17, (c, w, h) => {
    c.fillStyle = '#a9efb1'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1f7a44'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
    txt(c, '$', w * .5, h * .54, h * .6, '#1f7a44');
  }, 240, .96);
  s.position.z = .015; g.add(s);
  return g;
}

export function yard(scene) {
  const g = new THREE.Group(); scene.add(g);
  // sky, sun and clouds
  const sky = canvasTex(512, 512, c => { const k = c.createLinearGradient(0, 0, 0, 512); k.addColorStop(0, '#3aa8ff'); k.addColorStop(.62, '#9fd8ff'); k.addColorStop(1, '#fff0c8'); c.fillStyle = k; c.fillRect(0, 0, 512, 512); });
  mesh(new THREE.PlaneGeometry(60, 32), new THREE.MeshBasicMaterial({ map: sky }), g, [0, 11, -16]);
  mesh(ball(1.3), glow('#fff6b8', 1.3), g, [-5.2, 12.5, -14.5]);
  for (const [x, y, k] of [[4.2, 11.6, 1.5], [6.4, 12.0, 1.1], [-1.6, 12.4, 1.2]]) mesh(ball(1, 20, 14), clay('#ffffff'), g, [x, y, -14.6], [0, 0, 0], [k * 1.5, k * .6, .3]);
  // grass
  mesh(new THREE.PlaneGeometry(50, 44).rotateX(-1.5708), clay('#5fd46a', { roughness: .8, bumpScale: 2.4 }), g);
  // house wall, roof edge, door, window and the number sign
  mesh(box(22, 10, .6, .1), clay('#ffe0b8'), g, [0, 5, -6]);
  mesh(box(24, 1.4, 3.4, .2), clay('#c2452f'), g, [0, 10.5, -5.6], [.5, 0, 0]);
  const D = door('#ff8a2b'); D.position.set(4.6, 0, -5.62); g.add(D);
  const win = sign(2.6, 2.0, (c, w, h) => {
    const k = c.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#bfe8ff'); k.addColorStop(1, '#59b7ff');
    c.fillStyle = k; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#fff6ea'; c.lineWidth = 24; c.strokeRect(12, 12, w - 24, h - 24);
    c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
  }, 160, 1.0);
  win.position.set(-3.6, 4.7, -5.66); g.add(win);
  const num = sign(2.6, .9, (c, w, h) => { c.fillStyle = '#17102e'; c.beginPath(); c.roundRect(0, 0, w, h, h * .24); c.fill(); txt(c, 'NO. 12', w / 2, h * .54, h * .62, '#ffd23c'); }, 220, 1.05);
  num.position.set(0, 7.1, -5.66); g.add(num);
  // flower bed along the house front
  mesh(box(9, .34, 1.2, .16), clay('#7a4a2a'), g, [0, .17, -4.9]);
  const cols = ['#ff5b8d', '#ffd23c', '#3fd0ff', '#ff8a2b', '#c46bff', '#ff4f6d'];
  for (let i = 0; i < 15; i++) {
    const x = -3.9 + i * .56, c = cols[i % cols.length];
    mesh(cyl(.035, .045, .7, 8), clay('#2f9e44'), g, [x, .69, -4.9]);
    mesh(ball(.16, 14, 10), glow(c, 1.15), g, [x, 1.12, -4.9]);
    mesh(ball(.09, 12, 8), glow('#fff6c8', 1.2), g, [x, 1.12, -4.7]);
  }
  // two bushes
  for (const [x, z, k] of [[-4.6, -3.1, 1], [4.4, -2.6, .8]]) for (let i = 0; i < 5; i++) mesh(ball(.5 * k, 18, 14), clay(i % 2 ? '#2f9e44' : '#46bb58', { roughness: .8 }), g, [x + (i - 2) * .42 * k, .48 * k + (i % 2) * .3, z + (i % 3) * .2]);
  // path stones from the door toward the lawn
  for (let i = 0; i < 5; i++) mesh(cyl(.42, .48, .1, 14), clay('#cbb6e8'), g, [4.2 - i * .5, .06, -3.6 + i * 1.05], [0, i * .4, 0], [1, 1, 1.25]);
  return g;
}
