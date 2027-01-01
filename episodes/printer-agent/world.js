// Props for this episode: the office printer ("your agent") with a face and a red warning lamp, a headshot photo, ink cartridges, printed copies, a recycling bin, a tote bag and the supply cupboard.
import * as THREE from 'three';
import { clay, plastic, glow, mesh, ball, box, cyl, sign, txt, canvasTex, tube } from '../../src/clay.js';
import { face } from '../../src/props.js';

export function printer() {
  const g = new THREE.Group(), C = plastic('#e9edf8', { roughness: .32, clearcoat: .8 }), D = plastic('#232a52', { roughness: .45 }), B = plastic('#3a5bd0', { roughness: .38 }), Y = plastic('#ffd23c', { roughness: .35 }), T = plastic('#23b5b0', { roughness: .4 }), K = plastic('#12152e', { roughness: .5 });
  // base and body (a big office copier, tall as a waist-high machine so the tray is in reach)
  mesh(box(2.0, .3, 1.5, .12), T, g, [0, .15, 0]);
  mesh(box(1.78, 1.56, 1.22, .22), C, g, [0, 1.1, 0]);
  for (const s of [-1, 1]) mesh(box(.08, .9, .86, .04), B, g, [s * .9, 1.08, 0]);
  // top paper tray sticking out to the front, with a dark feed slot and yellow rails
  mesh(box(1.5, .14, .98, .06), D, g, [0, 1.94, .42]);
  mesh(box(1.3, .06, .16, .02), K, g, [0, 2.02, .32]);
  for (const s of [-1, 1]) mesh(box(.1, .12, .9, .04), Y, g, [s * .7, 2.0, .42]);
  // output slot low on the front with a paper shelf
  mesh(box(1.34, .32, .1, .05), D, g, [0, .5, .6]);
  mesh(box(1.16, .22, .06, .03), K, g, [0, .48, .665]);
  mesh(box(1.36, .06, .4, .03), B, g, [0, .32, .76]);
  // little display with changing words (READY / LOW TONER)
  const dtex = canvasTex(300, 96, () => {});
  const drawDisp = s => { const c = dtex.userData.g, w = 300, h = 96; c.fillStyle = '#13204a'; c.fillRect(0, 0, w, h); let z = h * .58; c.font = `800 ${z}px Pop`; const m = c.measureText(s).width; if (m > w * .86) z *= w * .86 / m; txt(c, s, w / 2, h * .54, z, '#7cf0c0'); };
  drawDisp('READY');
  mesh(box(.86, .34, .06, .04), D, g, [-.36, .84, .6]);
  const dm = new THREE.Mesh(new THREE.PlaneGeometry(.76, .25), new THREE.MeshBasicMaterial({ map: dtex }));
  dm.position.set(-.36, .84, .632); g.add(dm);
  // three round buttons on the right
  mesh(box(.66, .3, .06, .04), D, g, [.42, .84, .6]);
  for (let i = 0; i < 3; i++) mesh(cyl(.055, .055, .06, 20).rotateX(Math.PI / 2), glow(['#59ffb0', '#ffd23c', '#ff5b8d'][i], 1.4), g, [.24 + i * .18, .85, .635]);
  // red warning lamp on the top right
  const lamp = new THREE.Group(); g.add(lamp);
  mesh(cyl(.07, .09, .26, 20), D, lamp, [.62, 2.12, -.25]);
  mesh(ball(.17, 24, 18), glow('#ff2f3a', 1.9), lamp, [.62, 2.32, -.25]);
  // the face
  const f = face({ iris: '#3a7bff', lid: '#8fa8e8', lips: '#1a1230' });
  f.scale.setScalar(.5); f.position.set(0, 1.32, .615); g.add(f);
  return {
    g, f, lamp,
    text(s) { drawDisp(s); dtex.needsUpdate = true; },
    set(p = {}) {
      const q = { lid: .6, gx: 0, gy: 0, open: 0, smile: 0, blush: 0, wink: 0, ...p };
      f.set(q); return q;
    }
  };
}

export function headshot() {
  const g = new THREE.Group();
  mesh(box(.86, 1.1, .05, .03), plastic('#ffffff', { roughness: .25, clearcoat: .9 }), g);
  const s = sign(.72, 1.0, (c, w, h) => {
    const k = c.createLinearGradient(0, 0, 0, h * .8); k.addColorStop(0, '#59c7ff'); k.addColorStop(1, '#c8f0ff'); c.fillStyle = k; c.fillRect(0, 0, w, h * .8);
    c.fillStyle = '#2b2f6b'; c.fillRect(0, h * .8, w, h * .2);
    c.fillStyle = '#ff5b8d'; c.beginPath(); c.ellipse(w / 2, h * .76, w * .36, h * .14, 0, 0, 7); c.fill();
    c.fillStyle = '#ffb98a'; c.beginPath(); c.arc(w / 2, h * .47, w * .21, 0, 7); c.fill();
    c.fillStyle = '#2b1813'; c.beginPath(); c.arc(w / 2, h * .4, w * .215, Math.PI, 2 * Math.PI); c.fill();
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w * (.31 + i * .095), h * .365, w * .06, 0, 7); c.fill(); }
    c.fillStyle = '#1a1230'; c.beginPath(); c.arc(w * .43, h * .47, w * .03, 0, 7); c.arc(w * .57, h * .47, w * .03, 0, 7); c.fill();
    c.strokeStyle = '#1a1230'; c.lineWidth = w * .035; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, h * .515, w * .085, .25, Math.PI - .25); c.stroke();
    txt(c, 'HEADSHOT', w / 2, h * .905, h * .105, '#ffd23c');
  }, 360, 1.0);
  s.position.z = .032; g.add(s);
  return g;
}

export function ink() {
  const g = new THREE.Group(), P = plastic('#2a3fd0', { roughness: .35 }), D = plastic('#1a1f4a', { roughness: .4 }), Y = plastic('#ffd23c', { roughness: .35 });
  mesh(box(.46, .6, .32, .09), P, g, [0, .3, 0]);
  mesh(box(.38, .13, .34, .04), D, g, [0, .07, 0]);
  mesh(box(.3, .1, .12, .03), D, g, [0, .63, 0]);
  const s = sign(.34, .26, (c, w, h) => { c.fillStyle = '#ffd23c'; c.beginPath(); c.roundRect(0, 0, w, h, h * .2); c.fill(); txt(c, 'INK', w / 2, h * .54, h * .6, '#1a1f4a'); }, 360, 1.0);
  s.position.set(0, .34, .165); g.add(s);
  return g;
}

export function sheet() {
  const g = new THREE.Group();
  mesh(box(.6, .82, .02, .012), plastic('#fffdf6', { roughness: .5 }), g);
  const s = sign(.52, .74, (c, w, h) => {
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#59c7ff'; c.fillRect(w * .12, h * .1, w * .76, h * .5);
    c.fillStyle = '#ffb98a'; c.beginPath(); c.arc(w / 2, h * .36, w * .18, 0, 7); c.fill();
    c.fillStyle = '#2b1813'; c.beginPath(); c.arc(w / 2, h * .3, w * .185, Math.PI, 2 * Math.PI); c.fill();
    c.fillStyle = '#1a1230'; c.beginPath(); c.arc(w * .45, h * .36, w * .022, 0, 7); c.arc(w * .55, h * .36, w * .022, 0, 7); c.fill();
    c.strokeStyle = '#1a1230'; c.lineWidth = w * .028; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, h * .39, w * .07, .25, Math.PI - .25); c.stroke();
    c.fillStyle = '#232a52'; for (let i = 0; i < 3; i++) c.fillRect(w * .14, h * (.68 + i * .09), w * (.72 - i * .14), h * .04);
  }, 300, 1.0);
  s.position.z = .014; g.add(s);
  return g;
}

export function bin() {
  const g = new THREE.Group(), B = plastic('#3a5bd0', { roughness: .4 }), D = plastic('#232a52', { roughness: .45 });
  mesh(cyl(.62, .52, 1.1, 28), B, g, [0, .55, 0]);
  mesh(cyl(.68, .68, .12, 28), D, g, [0, 1.12, 0]);
  const s = sign(.86, .3, (c, w, h) => { c.fillStyle = '#232a52'; c.fillRect(0, 0, w, h); txt(c, 'RECYCLE', w / 2, h * .54, h * .6, '#8fe6ff'); }, 256, 1.0);
  s.position.set(0, .62, .565); g.add(s);
  return g;
}

export function bag() {
  const g = new THREE.Group(), P = clay('#ff8a2b'), Y = plastic('#ffd23c', { roughness: .35 });
  mesh(box(.9, .8, .42, .14), P, g, [0, .4, 0]);
  mesh(box(.96, .12, .46, .06), Y, g, [0, .84, 0]);
  mesh(tube([[-.28, .8, 0], [-.22, 1.24, 0], [.22, 1.24, 0], [.28, .8, 0]], .05, 24), P, g);
  return g;
}

export function cupboard() {
  const g = new THREE.Group(), C = clay('#4a3a8f'), D = clay('#5a48a8'), Y = plastic('#ffd23c', { roughness: .35 });
  mesh(box(2.2, 3.2, .9, .12), C, g, [0, 1.6, 0]);
  mesh(box(2.36, .18, 1.0, .06), Y, g, [0, 3.28, 0]);
  for (const s of [-1, 1]) { mesh(box(.94, 2.4, .06, .05), D, g, [s * .51, 1.6, .47]); mesh(ball(.07), Y, g, [s * .15, 1.6, .53]); }
  const s = sign(1.3, .34, (c, w, h) => { c.fillStyle = '#232a52'; c.fillRect(0, 0, w, h); txt(c, 'SUPPLIES', w / 2, h * .54, h * .62, '#ffd23c'); }, 256, 1.05);
  s.position.set(0, 3.02, .47); g.add(s);
  return g;
}
