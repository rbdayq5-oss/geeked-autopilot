// Clay materials, canvas textures and small geometry helpers shared by every character, prop and set.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
export function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.userData = { g, c }; return t;
}
const noiseTex = (() => { let t; return () => t ||= canvasTex(256, 256, (g, w, h) => {
  const r = rng(5); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 16, v = r() > .5 ? 255 : 0;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); q.addColorStop(0, `rgba(${v},${v},${v},.13)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x + ox - s, y + oy - s, 2 * s, 2 * s); } }
}, { srgb: false, repeat: [2, 2] }); })();
const knitTex = (() => { let t; return () => t ||= canvasTex(64, 64, (g) => {
  g.fillStyle = '#555'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#ddd'; g.lineWidth = 9; g.lineCap = 'round';
  for (const x of [0, 32]) for (const y of [-32, 0, 32, 64]) { g.beginPath(); g.moveTo(x + 5, y); g.lineTo(x + 16, y + 20); g.lineTo(x + 27, y); g.stroke(); }
}, { srgb: false, repeat: [22, 18] }); })();
export const clay = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .52, bumpMap: noiseTex(), bumpScale: .5, clearcoat: .12, clearcoatRoughness: .5, ...o });
export const knit = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .85, bumpMap: knitTex(), bumpScale: 1.6, sheen: .5, sheenRoughness: .5, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), .4), ...o });
export const plastic = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: .5, clearcoatRoughness: .2, ...o });
export const gold = () => new THREE.MeshStandardMaterial({ color: '#f5a81c', metalness: 1, roughness: .22, envMapIntensity: 2.2 });
export const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
export function mesh(geo, mat, parent, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s);
  m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial; parent?.add(m); return m;
}
const S = {}; export const ball = (r = 1, a = 40, b = 28) => S[[r, a, b]] ||= new THREE.SphereGeometry(r, a, b);
export const box = (w, h, d, r = .05) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 18);
export const cyl = (a, b, h, n = 40, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
export const tube = (pts, r, n = 40, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), n, r, 12, closed);
export const v3 = (...a) => new THREE.Vector3(...a);
// text sign on a flat card
export function sign(w, h, draw, k = 256, basic = 0) {
  const t = canvasTex(Math.round(w * k), Math.round(h * k), draw);
  const m = basic ? new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(basic, basic, basic) }) : new THREE.MeshPhysicalMaterial({ map: t, roughness: .6 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.receiveShadow = !basic; g.userData.tex = t; g.userData.isSign = true; return g;
}
export function txt(g, s, x, y, size, color, o = {}) { g.font = `800 ${size}px Pop`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.lw; g.strokeStyle = o.stroke; g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y); }
// motion
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const out = (a, b, x) => 1 - Math.pow(1 - clamp((x - a) / (b - a)), 3);
export const back = (a, b, x) => { x = clamp((x - a) / (b - a)); const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const wob = (t, s = 0) => Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 2.9 + s * 2.3) * .3 + Math.sin(t * 5.1 + s * 1.1) * .2;
