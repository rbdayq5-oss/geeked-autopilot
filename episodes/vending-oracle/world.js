// Props for this episode: the snack vending machine ("the fortune teller"), a coin and a bag of chips.
import * as THREE from 'three';
import { clay, plastic, glow, mesh, ball, box, cyl, sign, txt } from '../../src/clay.js';
import { face } from '../../src/props.js';

export function vending() {
  const g = new THREE.Group(), B = plastic('#3a46b8', { roughness: .38 }), D = plastic('#1d2566', { roughness: .4 }), Y = plastic('#ffd23c', { roughness: .35 }), K = glow('#0a0d24', 1);
  // body, base and top cap
  mesh(box(2.6, 4.6, 1.2, .22), B, g, [0, 2.3, 0]);
  mesh(box(2.72, .24, 1.32, .08), Y, g, [0, 4.6, 0]);
  mesh(box(2.74, .26, 1.34, .08), D, g, [0, .13, 0]);
  for (const s of [-1, 1]) mesh(box(.12, 4.4, 1.1, .05), plastic('#ff8a2b', { roughness: .4 }), g, [s * 1.31, 2.35, 0]);
  // header sign
  mesh(box(1.5, .32, .06, .03), D, g, [.45, 4.36, .59]);
  const hs = sign(1.36, .26, (c, w, h) => { c.fillStyle = '#1d2566'; c.fillRect(0, 0, w, h); txt(c, 'SNACKS', w / 2, h * .54, h * .72, '#ffd23c'); }, 300, 1.0);
  hs.userData.tag = 'sign:SNACKS'; hs.position.set(.45, 4.36, .625); g.add(hs);
  // oracle face panel (top of the front)
  mesh(box(1.98, 1.44, .08, .08), Y, g, [.12, 3.46, .60]);
  mesh(box(1.84, 1.30, .06, .06), plastic('#141a3f', { roughness: .45 }), g, [.12, 3.46, .615]);
  const f = face({ iris: '#3fd0ff', lid: '#2a3a6a', lips: '#1a2a66' });
  f.scale.setScalar(.78); f.position.set(.12, 3.46, .652); g.add(f);
  // snack window full of bright bags
  mesh(box(2.0, 1.5, .08, .08), Y, g, [.10, 2.0, .60]);
  const bags = ['#ff4f6d', '#ffd23c', '#5fd46a', '#ff8a2b', '#3fd0ff', '#c46bff'];
  const ws = sign(1.86, 1.36, (c, w, h) => {
    c.fillStyle = '#141a3f'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) {
      const cy = h * (.2 + r * .3), bw = w * .155, bh = h * .2;
      for (let i = 0; i < 5; i++) {
        const cx = w * (.11 + i * .195), col = bags[(i + r * 2) % 6];
        c.fillStyle = col; c.beginPath(); c.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, bw * .22); c.fill();
        c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(cx - bw * .32, cy - bh * .16, bw * .64, bh * .3, bw * .1); c.fill();
        c.fillStyle = col; c.beginPath(); c.arc(cx, cy - bh * .01, bw * .13, 0, 7); c.fill();
      }
      c.fillStyle = '#2c3aa0'; c.fillRect(0, cy + bh * .5, w, h * .022);
    }
  }, 300, 1.0);
  ws.userData.isSign = false; ws.position.set(.10, 2.0, .645); g.add(ws);
  // left column: keypad and coin slot
  mesh(box(.34, 2.36, .1, .06), D, g, [-1.06, 2.72, .60]);
  const btn = ['#3fd0ff', '#ff5b8d', '#ffd23c', '#7cf08a', '#ff8a2b', '#c46bff'];
  for (let i = 0; i < 6; i++) mesh(box(.1, .1, .05, .02), glow(btn[i], 1.5), g, [-1.15 + (i % 2) * .18, 3.5 - Math.floor(i / 2) * .26, .67]);
  mesh(box(.26, .3, .05, .04), Y, g, [-1.06, 2.34, .665]);
  mesh(box(.16, .06, .05, .02), K, g, [-1.06, 2.34, .695]);
  const cs = sign(.3, .12, (c, w, h) => { c.fillStyle = '#1d2566'; c.fillRect(0, 0, w, h); txt(c, 'COIN', w / 2, h * .54, h * .66, '#ffd23c'); }, 300, 1.0);
  cs.userData.tag = 'sign:COIN'; cs.position.set(-1.06, 2.08, .665); g.add(cs);
  // delivery flap low on the front
  mesh(box(1.4, .62, .08, .06), D, g, [.10, .82, .60]);
  mesh(box(1.24, .44, .06, .05), K, g, [.10, .81, .655]);
  mesh(box(1.2, .09, .14, .03), Y, g, [.10, 1.08, .70]);
  return {
    g, f,
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
      f.set(q); return q;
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

export function chips() {
  const g = new THREE.Group(), P = plastic('#ff4f6d', { roughness: .3 }), Y = plastic('#ffd23c', { roughness: .3 });
  mesh(box(.6, .76, .2, .1), P, g, [0, .46, 0]);
  mesh(box(.68, .09, .24, .03), Y, g, [0, .86, 0]);
  mesh(box(.66, .08, .24, .03), Y, g, [0, .07, 0]);
  const s = sign(.48, .32, (c, w, h) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(0, 0, w, h, h * .22); c.fill(); txt(c, 'CHIPS', w / 2, h * .54, h * .4, '#e2284a'); }, 400, 1.0);
  s.userData.tag = 'sign:CHIPS'; s.position.set(0, .5, .112); g.add(s);
  const t = sign(.24, .18, (c, w, h) => { c.fillStyle = '#ffd23c'; c.beginPath(); c.roundRect(0, 0, w, h, h * .25); c.fill(); txt(c, 'A1', w / 2, h * .54, h * .58, '#201030'); }, 400, 1.0);
  t.userData.tag = 'sign:A1'; t.position.set(-.17, .71, .111); g.add(t);
  return g;
}
