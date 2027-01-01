// Props for this episode: the ATM ("the priest") with a face, a receipt, a cash bill, a bank card and a small halo.
import * as THREE from 'three';
import { clay, plastic, glow, gold, mesh, ball, box, cyl, sign, txt } from '../../src/clay.js';
import { face } from '../../src/props.js';

export function atm() {
  const g = new THREE.Group(), B = plastic('#3b4fc4', { roughness: .36 }), D = plastic('#1d2566', { roughness: .4 }), Y = plastic('#ffd23c', { roughness: .35 }), K = glow('#070a1e', 1);
  // body, top cap and base
  mesh(box(2.6, 3.5, 1.0, .22), B, g, [0, 1.85, 0]);
  mesh(box(2.72, .22, 1.1, .08), Y, g, [0, 3.78, 0]);
  mesh(box(2.74, .26, 1.12, .08), D, g, [0, .13, 0]);
  for (const s of [-1, 1]) mesh(box(.12, 3.3, .95, .05), plastic('#ff8a2b', { roughness: .4 }), g, [s * 1.31, 1.85, 0]);
  // header sign
  mesh(box(1.7, .34, .06, .03), D, g, [0, 3.45, .49]);
  const hs = sign(1.56, .28, (c, w, h) => { c.fillStyle = '#1d2566'; c.fillRect(0, 0, w, h); txt(c, 'BANK', w / 2, h * .54, h * .72, '#ffd23c'); }, 300, 1.0);
  hs.position.set(0, 3.45, .525); g.add(hs);
  // screen with the priest's face
  mesh(box(1.82, 1.36, .08, .08), Y, g, [0, 2.6, .50]);
  mesh(box(1.68, 1.22, .06, .06), plastic('#141a3f', { roughness: .45 }), g, [0, 2.6, .515]);
  const f = face({ iris: '#3fd0ff', lid: '#2a3a6a', lips: '#1a2a66' });
  f.scale.setScalar(.66); f.position.set(0, 2.6, .552); g.add(f);
  // keypad column on the left
  mesh(box(.34, 1.3, .1, .06), D, g, [-1.06, 2.25, .50]);
  const btn = ['#3fd0ff', '#ff5b8d', '#ffd23c', '#7cf08a', '#ff8a2b', '#c46bff'];
  for (let i = 0; i < 6; i++) mesh(box(.1, .1, .05, .02), glow(btn[i], 1.5), g, [-1.15 + (i % 2) * .18, 2.72 - Math.floor(i / 2) * .24, .57]);
  // card slot on the right
  mesh(box(.3, .24, .06, .04), Y, g, [1.04, 2.55, .52]);
  mesh(box(.2, .06, .05, .02), glow('#3fd0ff', 1.2), g, [1.04, 2.55, .56]);
  const cs = sign(.36, .13, (c, w, h) => { c.fillStyle = '#1d2566'; c.fillRect(0, 0, w, h); txt(c, 'CARD', w / 2, h * .54, h * .66, '#ffd23c'); }, 300, 1.0);
  cs.position.set(1.04, 2.78, .52); g.add(cs);
  // receipt slot on the right
  mesh(box(.5, .2, .06, .04), D, g, [.82, 1.95, .51]);
  mesh(box(.34, .06, .05, .02), glow('#fff6b0', 1.15), g, [.82, 1.95, .555]);
  const rs = sign(.52, .13, (c, w, h) => { c.fillStyle = '#1d2566'; c.fillRect(0, 0, w, h); txt(c, 'RECEIPT', w / 2, h * .54, h * .62, '#ffd23c'); }, 300, 1.0);
  rs.position.set(.82, 2.14, .52); g.add(rs);
  // cash slot low on the front
  mesh(box(1.3, .5, .08, .06), D, g, [.06, 1.12, .50]);
  mesh(box(1.14, .34, .06, .05), K, g, [.06, 1.11, .555]);
  mesh(box(1.1, .09, .14, .03), Y, g, [.06, 1.36, .60]);
  const ws = sign(.52, .13, (c, w, h) => { c.fillStyle = '#1d2566'; c.fillRect(0, 0, w, h); txt(c, 'CASH', w / 2, h * .54, h * .66, '#ffd23c'); }, 300, 1.0);
  ws.position.set(.06, 1.53, .51); g.add(ws);
  return {
    g, f,
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
      f.set(q); return q;
    }
  };
}

export function receipt() {
  const g = new THREE.Group();
  const s = sign(.56, 1.1, (c, w, h) => {
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d23b4a'; c.fillRect(0, 0, w, h * .11);
    txt(c, 'BLESSING', w / 2, h * .27, h * .075, '#201030');
    txt(c, '$20.00', w / 2, h * .45, h * .115, '#d23b4a');
    txt(c, 'PAID', w / 2, h * .62, h * .085, '#201030');
    c.fillStyle = '#201030';
    for (let i = 0; i < 3; i++) c.fillRect(w * .16, h * (.73 + i * .07), w * .68, h * .022);
  }, 300, .95);
  g.add(s);
  mesh(new THREE.PlaneGeometry(.56, 1.1).rotateY(Math.PI), clay('#fffdf6'), g, [0, 0, -.006]);
  return g;
}

export function bill() {
  const g = new THREE.Group(), P = plastic('#7fe08a', { roughness: .45 }), D = plastic('#2f9e57', { roughness: .45 });
  mesh(box(.72, .34, .07, .05), P, g);
  mesh(box(.72, .05, .08, .02), D, g, [0, .145, 0]);
  mesh(box(.72, .05, .08, .02), D, g, [0, -.145, 0]);
  const s = sign(.62, .28, (c, w, h) => {
    c.fillStyle = '#7fe08a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2f9e57'; c.lineWidth = h * .09; c.beginPath(); c.roundRect(h * .09, h * .09, w - h * .18, h - h * .18, h * .12); c.stroke();
    txt(c, '$20', w / 2, h * .54, h * .56, '#1c6b3a');
  }, 300, .95);
  s.position.z = .037; g.add(s);
  return g;
}

export function card() {
  const g = new THREE.Group(), B = plastic('#3b4fc4', { roughness: .3 }), Y = plastic('#ffd23c', { roughness: .3 });
  mesh(box(.52, .34, .05, .04), B, g);
  const s = sign(.46, .09, (c, w, h) => { c.fillStyle = '#ffd23c'; c.fillRect(0, 0, w, h); txt(c, 'BANK', w / 2, h * .54, h * .8, '#1d2566'); }, 300, 1.0);
  s.position.set(0, .09, .027); g.add(s);
  mesh(box(.13, .1, .03, .02), Y, g, [-.13, -.03, .035]);
  return g;
}

export function halo() {
  const g = new THREE.Group();
  mesh(new THREE.TorusGeometry(.27, .055, 14, 36).rotateX(Math.PI / 2), gold(), g);
  return g;
}
