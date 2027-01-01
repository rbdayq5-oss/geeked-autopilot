// makePerson(opts) builds a big-head clay character. person.set({...}) poses it; everything depends only on the values passed in.
import * as THREE from 'three';
import { clay, knit, plastic, gold, glow, mesh, ball, box, caps, cyl, tube, v3, canvasTex, txt, rng, clamp, lerp } from './clay.js';
const HS = [1.09, .97, 1];
const shape = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + .05 * Math.exp(-((y + .35) ** 2) / .12); p.setXYZ(i, x * k * HS[0], y * HS[1], z * (1 + .03 * Math.exp(-((y + .35) ** 2) / .12))); } g.computeVertexNormals(); return g; };
const torsoR = y => { const P = [[.62, .56], [.72, .66], [.95, .74], [1.25, .72], [1.55, .62], [1.8, .47], [1.98, .3]]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return lerp(P[i - 1][1], P[i][1], clamp((y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]))); return .3; };
const chestZ = (x, y) => { const r = torsoR(y); return .86 * Math.sqrt(Math.max(.02, r * r - x * x)); };
const Y = v3(0, 1, 0);
function bone(m, a, b) { m.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a), l = d.length(); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, d.normalize()); }
function handMesh(kind, mat) {
  const g = new THREE.Group(); mesh(ball(.17), mat, g, [0, .1, 0], [0, 0, 0], [1, 1.05, .72]);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .078, curl = kind === 'open' ? .15 : kind === 'point' && i === 0 ? 0 : 2.1, L = kind === 'open' || (kind === 'point' && i === 0) ? (kind === 'point' ? .22 : .15) : .09;
    const f = new THREE.Group(); f.position.set(x, .2, 0); f.rotation.set(curl, 0, kind === 'open' ? -x * 2.4 : 0); mesh(caps(.047, L), mat, f, [0, L / 2 + .02, 0]); g.add(f); }
  mesh(caps(.052, .1), mat, g, [.16, .11, .06], [.3, 0, kind === 'open' ? -.9 : -.35]); return g;
}
export function makePerson(o) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); root.add(body); body.add(head); head.position.y = 2.86;
  const skin = clay(o.skin), lidM = clay(o.lid || o.skin, { side: THREE.DoubleSide, roughness: .45 }), rimM = clay(o.rim || new THREE.Color(o.lid || o.skin).multiplyScalar(.8), { roughness: .45 }), top = (o.knit === false ? plastic : knit)(o.top, { roughness: .7 }), pants = o.pantsMap ? new THREE.MeshPhysicalMaterial({ map: o.pantsMap, roughness: .85 }) : knit(o.pants);
  // ---- head
  const headMesh = mesh(shape(new THREE.SphereGeometry(1, 72, 54)), skin, head); headMesh.userData.isFace = true; headMesh.userData.tag = 'head';
  for (const s of [-1, 1]) mesh(ball(.2), skin, head, [s * 1.1, -.08, -.02], [0, s * .4, 0], [.55, 1, .8]);
  mesh(ball(.17), clay(o.nose || o.skin), head, [0, -.2, 1.06], [0, 0, 0], [1.05, .95, .95]);
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * .435, .12, .7); head.add(g);
    const b = new THREE.Group(); g.add(b);
    mesh(ball(.42), clay(o.sclera || '#fff6ee', { bumpScale: 0, specularIntensity: .3, clearcoat: 0 }), b);
    const cap = (r, th, m, parent = b) => mesh(new THREE.SphereGeometry(r, 36, 10, 0, 6.3, 0, th).rotateX(Math.PI / 2), m, parent);
    cap(.424, .62, clay(o.iris || '#4a2410', { bumpScale: 0, specularIntensity: .15, clearcoat: 0 })); cap(.428, .43, clay('#0a0508', { bumpScale: 0, specularIntensity: 0, clearcoat: 0 }));
    const h = new THREE.Group(); b.add(h); for (const [x, y, r] of [[-.16, .17, .15], [.17, -.17, .07]]) { const q = new THREE.Group(); q.rotation.set(-y * 1.9, x * 1.9, 0); h.add(q); cap(.435, r, glow('#fff', 1.5), q); }
    const mk = (up) => { const L = new THREE.Group(); g.add(L); L.rotation.order = 'ZXY'; mesh(new THREE.SphereGeometry(.465, 44, 18, 0, 6.2832, up ? 0 : Math.PI / 2, Math.PI / 2), lidM, L); mesh(new THREE.TorusGeometry(.462, up ? .042 : .034, 12, 56).rotateX(Math.PI / 2), rimM, L); return L; };
    const U = mk(true), D = mk(false);
    if (o.lashes) for (let i = 0; i < 4; i++) mesh(caps(.018, .14), clay('#180c10'), U, [s * (.2 + i * .085), .05, .44 - i * .07], [.7, 0, -s * (.35 + i * .22)]);
    let gl; if (o.glasses) { gl = mesh(new THREE.TorusGeometry(.5, .045, 12, 48), plastic(o.glasses), g, [0, 0, .33]); if (s > 0) mesh(caps(.035, .1), plastic(o.glasses), g, [-.45, .02, .4], [0, 0, 1.57]); }
    let brow; if (o.brow) brow = mesh(tube([[-.27, -.02, 0], [0, .06, .05], [.27, -.02, 0]], .058, 16), clay(o.brow, { bumpScale: 2 }), head, [s * .45, .7, .9], [-.4, 0, 0]);
    return { b, U, D, brow, s };
  });
  // ---- mouth: a canvas decal wrapped on the face
  const mt = canvasTex(320, 320, () => {}); const mg = mt.userData.g;
  const mouth = mesh(shape(new THREE.SphereGeometry(1.012, 30, 24, Math.PI / 2 - .47, .94, 1.72, .85)), new THREE.MeshPhysicalMaterial({ map: mt, transparent: true, roughness: .4, depthWrite: false }), head); mouth.castShadow = false; if (o.beard) mouth.position.z = .1;
  let mKey = '';
  function drawMouth({ open = 0, smile = 0, w = 1 }) {
    const k = [open.toFixed(2), smile.toFixed(2), w].join(); if (k === mKey) return; mKey = k; const g = mg; g.clearRect(0, 0, 320, 320); g.lineCap = g.lineJoin = 'round';
    const W = 78 * w * (1 - open * .22), cy = 118, c = smile * 26;
    if (open < .08) { g.strokeStyle = '#1c0b10'; g.lineWidth = 13; g.beginPath(); g.moveTo(160 - W, cy - c * .6); g.quadraticCurveTo(160, cy + c, 160 + W, cy - c * .6); g.stroke(); }
    else { const H = 26 + open * 92; const P = () => { g.beginPath(); g.moveTo(160 - W, cy - c * .5); g.quadraticCurveTo(160, cy - 16 + c * .4, 160 + W, cy - c * .5); g.bezierCurveTo(160 + W * 1.12, cy + H * .75, 160 + W * .55, cy + H, 160, cy + H); g.bezierCurveTo(160 - W * .55, cy + H, 160 - W * 1.12, cy + H * .75, 160 - W, cy - c * .5); g.closePath(); };
      P(); g.fillStyle = '#2a070f'; g.fill(); g.save(); P(); g.clip(); g.fillStyle = '#e0575c'; g.beginPath(); g.ellipse(160, cy + H + 4, W * .62, H * .46, 0, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(160 - W * .86, cy - 34, W * 1.72, 34 + H * .24, 12); g.fill(); g.restore(); P(); g.strokeStyle = '#1c0b10'; g.lineWidth = 9; g.stroke(); }
    mt.needsUpdate = true;
  }
  // ---- hair and hats
  const r = rng(o.seed || 3), hm = clay(o.hair || '#1b1014', { roughness: .5, bumpScale: 2 });
  const cover = (n, test, geo, rad, sc) => { const L = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), p = v3(q * Math.cos(a), y, q * Math.sin(a)); if (test(p)) L.push(p); }
    const im = new THREE.InstancedMesh(geo, hm, L.length), d = new THREE.Object3D(); L.forEach((p, i) => { const k = rad + r() * .08; d.position.set(p.x * k * HS[0], p.y * k * HS[1], p.z * k); d.lookAt(p.clone().multiplyScalar(5)); d.rotateZ(r() * 6); d.rotateX((r() - .5) * 1.1); d.rotateY((r() - .5) * 1.1); d.scale.setScalar(sc * (.8 + r() * .45)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.castShadow = im.receiveShadow = true; head.add(im); };
  const scalp = p => p.z > .15 ? p.y > .6 + Math.abs(p.x) * -.2 : p.y > -.28 - p.z * .2 && (p.y > .1 || p.z < -.12);
  if (o.hairType !== 'none') { mesh(new THREE.SphereGeometry(1.035, 48, 24, 0, 6.2832, 0, 1.25), hm, head, [0, .01, -.05], [-.42, 0, 0], HS); }
  if (o.hairType === 'curls') { const cg = new THREE.TorusGeometry(.115, .085, 12, 20); cover(560, scalp, cg, 1.05, 1.25); cover(420, p => scalp(p) && p.y > .3, cg, 1.18, 1.35); cover(150, p => p.y > .68, cg, 1.33, 1.35); }
  if (o.hairType === 'perm') cover(230, scalp, ball(.17, 16, 12), 1.1, 1.1);
  if (o.hairType === 'spikes') cover(260, scalp, new THREE.ConeGeometry(.09, .4, 8).rotateX(1.57), 1.12, 1);
  if (o.hairType === 'bun') { cover(200, scalp, ball(.13, 14, 10), 1.02, 1); mesh(ball(.42), hm, head, [0, 1.2, -.25]); }
  if (o.rollers) for (const [x, y, z, c, a] of [[-.42, .98, .52, '#ff4f9a', .3], [.42, .98, .52, '#28c7d9', -.3], [0, 1.2, .3, '#ffc531', 0]]) mesh(caps(.13, .3), plastic(c), head, [x, y, z], [0, .2, 1.57 + a]);
  if (o.beard) { const L = 34; for (let i = 0; i < L; i++) { const a = -1.25 + 2.5 * i / (L - 1), k = i % 2; mesh(ball(.16, 16, 12), hm, head, [Math.sin(a) * (.98 - k * .08), -.5 - Math.cos(a) * (.3 - k * .14) + .1, Math.cos(a) * (.8 + k * .08)]); } }
  if (o.stache) for (const s of [-1, 1]) for (const [x, y, z, w, h] of [[.12, -.37, 1.03, .17, .1], [.27, -.41, .98, .14, .075], [.38, -.46, .91, .09, .05]]) mesh(ball(1, 24, 16), hm, head, [s * x, y, z], [0, 0, -s * .3], [w, h, .1]);
  if (o.cap) { const cm = plastic(o.cap, { roughness: .6 }); mesh(new THREE.SphereGeometry(1.12, 48, 20, 0, 6.2832, 0, 1.3), cm, head, [0, .3, -.06], [-.24, 0, 0], [1.08, .88, 1.02]); mesh(ball(.75), cm, head, [0, .84, .88], [.1, 0, 0], [1.05, .07, .62]); const s = sign2(o.capText || ':)', '#fff', o.cap); s.userData.isSign = true; s.userData.tag = 'cap-text'; s.position.set(0, 1.05, .82); s.rotation.x = -.62; s.scale.setScalar(.36); head.add(s); }
  if (o.beanie) { const bm = knit(o.beanie); mesh(new THREE.SphereGeometry(1.14, 48, 20, 0, 6.2832, 0, 1.2), bm, head, [0, .16, -.05], [-.25, 0, 0], [1.06, 1.05, 1.02]); mesh(new THREE.TorusGeometry(1.05, .13, 14, 60), bm, head, [0, .55, -.1], [1.32, 0, 0], [1.06, 1.02, 1.3]); }
  function sign2(s, c, bg) { const t = canvasTex(256, 256, g => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); txt(g, s, 128, 136, 130, bg); }); return new THREE.Mesh(new THREE.CircleGeometry(.5, 32), new THREE.MeshPhysicalMaterial({ map: t, roughness: .5, transparent: true })); }
  // ---- body
  const prof = []; for (let y = .62; y <= 1.99; y += .045) prof.push(new THREE.Vector2(torsoR(y) * (o.fat || 1), y)); const tor = mesh(new THREE.LatheGeometry(prof, 56), top, body, [0, 0, 0], [0, 0, 0], [1, 1, .86]);
  mesh(new THREE.TorusGeometry(.57 * (o.fat || 1), .085, 14, 56).rotateX(1.57), top, body, [0, .68, 0], [0, 0, 0], [1, 1, .86]);
  if (o.hood !== false) { mesh(new THREE.TorusGeometry(.4, .17, 18, 48).rotateX(1.57), top, body, [0, 1.95, .02], [.12, 0, 0], [1.1, .95, 1]);
    for (const s of [-1, 1]) { mesh(tube([[s * .17, 1.86, .52], [s * .19, 1.6, .56], [s * .185, 1.32, chestZ(.18, 1.32) + .05]], .022, 16), clay('#fffaf0'), body); mesh(caps(.03, .07), gold(), body, [s * .185, 1.27, chestZ(.18, 1.27) + .05]); }
    mesh(tube([[-.4, .84, chestZ(.4, .84) + .01], [-.36, 1.02, chestZ(.36, 1.02) + .01], [-.24, 1.13, chestZ(.24, 1.13) + .01], [.24, 1.13, chestZ(.24, 1.13) + .01], [.36, 1.02, chestZ(.36, 1.02) + .01], [.4, .84, chestZ(.4, .84) + .01]], .016, 50), clay(new THREE.Color(o.top).multiplyScalar(.6)), body); }
  else mesh(new THREE.TorusGeometry(.3, .09, 14, 40).rotateX(1.57), clay(o.collar || '#fff'), body, [0, 1.95, .02]);
  if (o.chain) { const gm = gold(), tg = new THREE.TorusGeometry(.05, .02, 10, 18); for (let i = 0; i <= 26; i++) { const u = i / 13 - 1, x = .42 * u, y = 1.48 + .3 * u * u; mesh(tg, gm, body, [x, y, chestZ(x, y) + .045], [i % 2 ? 1.1 : 0, i % 2 ? .4 : 0, u * .8]); }
    const p = new THREE.Group(); p.position.set(0, 1.3, chestZ(0, 1.3) + .07); p.rotation.x = -.12; body.add(p); mesh(cyl(.15, .15, .05, 40).rotateX(1.57), plastic('#f7b22c', { roughness: .4, metalness: .35 }), p); mesh(new THREE.TorusGeometry(.15, .024, 10, 40), gm, p, [0, 0, .02]); const t = canvasTex(128, 128, g => txt(g, o.chain, 64, 70, 108, '#3d1a02')); mesh(new THREE.PlaneGeometry(.23, .23), new THREE.MeshBasicMaterial({ map: t, transparent: true }), p, [0, 0, .032]); }
  if (o.apron) { const am = clay(o.apron, { side: 2 }); const g = new THREE.CylinderGeometry(.69, .78, 1.0, 40, 1, true, -.72, 1.44); mesh(g, am, body, [0, 1.12, 0], [0, 0, 0], [1, 1, .9]); }
  if (o.tag) { const t = canvasTex(256, 130, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 130); g.fillStyle = '#e8364f'; g.fillRect(0, 0, 256, 40); txt(g, 'HELLO I AM', 128, 22, 26, '#fff'); txt(g, o.tag, 128, 86, 66, '#201018'); }); const tg = mesh(new THREE.PlaneGeometry(.44, .23), new THREE.MeshPhysicalMaterial({ map: t }), body, [.22, 1.5, chestZ(.22, 1.5) + .1], [-.18, .2, .05]); tg.userData.isSign = true; tg.userData.tag = 'name-tag'; }
  if (o.pearls) for (let i = 0; i <= 16; i++) { const u = i / 8 - 1, x = .36 * u, y = 1.6 + .24 * u * u; mesh(ball(.052, 14, 10), plastic('#fff4e6'), body, [x, y, chestZ(x, y) + .05]); }
  if (o.lego) {}
  // ---- limbs
  const arms = [-1, 1].map(s => { const sg = cyl(.165, .2, 1, 24, true), fg = cyl(.14, .165, 1, 24, true), A = { s, up: mesh(sg, top, body), fo: mesh(fg, o.shortSleeve ? skin : top, body), el: mesh(ball(.168, 20, 14), o.shortSleeve ? skin : top, body), sh: mesh(ball(.215, 24, 16), top, body), cuff: mesh(new THREE.TorusGeometry(.135, .045, 10, 28).rotateX(1.57), o.shortSleeve ? skin : top, body), hand: new THREE.Group(), kinds: {} }; body.add(A.hand); for (const k of ['open', 'fist', 'point']) { A.kinds[k] = handMesh(k, skin); A.kinds[k].scale.x = -s; A.hand.add(A.kinds[k]); } A.grip = new THREE.Group(); A.grip.userData.grip = true; A.grip.position.set(0, .16, .1); A.hand.add(A.grip); return A; });
  const legs = [-1, 1].map(s => { const L = new THREE.Group(); root.add(L); L.position.set(s * .27, .78, 0); mesh(caps(.215, .4), pants, L, [0, -.3, 0]); const f = new THREE.Group(); f.position.set(0, -.62, .1); L.add(f);
    if (o.shoes === 'duck') { const y = plastic('#ffcf24', { roughness: .5 }); mesh(ball(.27), y, f, [0, 0, .02], [0, 0, 0], [.86, .6, 1.3]); mesh(ball(.17), y, f, [0, .2, .2]); mesh(ball(.09), plastic('#ff7a1a'), f, [0, .17, .37], [0, 0, 0], [1.2, .5, 1.1]); for (const q of [-1, 1]) mesh(ball(.028), plastic('#120810'), f, [q * .08, .25, .33]); }
    else { mesh(ball(.27), plastic(o.shoes || '#fff'), f, [0, 0, .05], [0, 0, 0], [.85, .62, 1.3]); mesh(ball(.27), plastic('#fff'), f, [0, -.08, .05], [0, 0, 0], [.92, .34, 1.4]); } return L; });
  const E = {}, base = { x: 0, y: 0, z: 0, ry: 0, s: 1, hx: 0, hy: 0, hz: 0, lid: .5, low: .5, tilt: 0, gx: 0, gy: 0, open: 0, smile: 0, mw: 1, brow: 0, lean: 0, twist: 0, sq: 0, L: null, R: null, kl: 'open', kr: 'open', step: 0, sit: 0, dil: 1 };
  const A = v3(), B = v3(), C = v3();
  function set(p) {
    const q = { ...base, ...o.rest, ...p }; root.position.set(q.x, q.y, q.z); root.rotation.y = q.ry; root.scale.setScalar(q.s * (o.size || 1));
    const k = 1 + q.sq; body.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); body.rotation.set(q.lean, q.twist, 0);
    head.rotation.set(q.hx, q.hy, q.hz); head.scale.set(1 + q.sq * .25, 1 - q.sq * .2, 1 + q.sq * .25);
    for (const e of eyes) { e.b.rotation.set(-q.gy, q.gx - e.s * .05, 0); e.U.rotation.set(.3 - q.lid * 1.15, 0, -e.s * q.tilt); e.D.rotation.set(.3 + q.low * .62, 0, e.s * q.tilt * .4); if (e.brow) { e.brow.position.y = (o.cap || o.beanie ? .585 : .66) + q.lid * .1 + q.brow * .1; e.brow.rotation.z = -e.s * (q.tilt * 1.3); } }
    drawMouth({ open: q.open, smile: q.smile, w: q.mw });
    for (const a of arms) { const h = a.s < 0 ? q.L : q.R; A.set(a.s * .5, 1.7, 0); C.set(...(h || [a.s * .82, .82, .16]));
      const d = C.clone().sub(A), l = Math.min(d.length(), 1.06), n = d.normalize(); if (d.lengthSq()) C.copy(A).addScaledVector(n, l); const u = .54, hgt = Math.sqrt(Math.max(.0001, u * u - l * l / 4)); const bend = v3(a.s * .9, -.75, -.45); bend.addScaledVector(n, -bend.dot(n)).normalize(); B.copy(A).addScaledVector(n, l / 2).addScaledVector(bend, hgt);
      a.sh.position.copy(A); a.el.position.copy(B); bone(a.up, A, B); bone(a.fo, B, C); a.up.scale.x = a.up.scale.z = 1; const dir = C.clone().sub(B).normalize(); a.cuff.position.copy(C).addScaledVector(dir, -.03); a.cuff.quaternion.setFromUnitVectors(Y, dir); a.hand.position.copy(C); a.hand.quaternion.setFromUnitVectors(Y, dir); const kd = a.s < 0 ? q.kl : q.kr; for (const n in a.kinds) a.kinds[n].visible = n === kd; const rr = a.s < 0 ? q.rl : q.rr; if (rr) a.hand.rotateY(rr); }
    legs.forEach((L, i) => { const w = Math.sin(q.step + i * Math.PI); L.rotation.x = q.step ? w * .6 : 0; L.position.y = .78 + (q.step ? Math.max(0, Math.cos(q.step + i * Math.PI)) * .1 : 0); });
    E.q = q;
  }
  set({}); return { root, body, head, set, arms, o, grip: s => arms[s < 0 ? 0 : 1].grip };
}
