// Renderer. Each frame is the average of N sub-renders with jittered light, lens, pixel and time,
// which gives soft area shadows, ambient occlusion, depth of field, motion blur and clean edges in one pass.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { clamp, back, wob, txt } from './clay.js';
const qs = new URLSearchParams(location.search), W = 1080, H = 1920, FPS = 24, N = +(qs.get('n') || 20), EP = qs.get('ep') || '01-self-checkout', K = +(qs.get('scale') || 1), RW = Math.round(W * K), RH = Math.round(H * K), SM = K < 1 ? .5 : 1; // K < 1 draws the 3D smaller for computers without a graphics card; captions stay full size
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.setSize(RW, RH, false); R.setPixelRatio(1);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, .1, 120);
{ // small studio environment, only for reflections
  const e = new THREE.Scene(); e.background = new THREE.Color('#2a2140'); const P = (c, k, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); };
  P('#fff1dc', 9, 5, 4, [-4, 6, 6]); P('#ff5fa8', 5, 2, 8, [-9, 2, 0]); P('#4b8dff', 6, 2, 8, [9, 2, -1]); P('#fff', 2, 12, 3, [0, 8, -3]); P('#5a4a80', 1, 30, 30, [0, -5, 0]);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(e, .03).texture; }
const key = new THREE.DirectionalLight('#ffe9cf', 2.1), dome = new THREE.DirectionalLight('#fff', 1), rimL = new THREE.DirectionalLight('#ff4f9e', 1.5), rimR = new THREE.DirectionalLight('#4a86ff', 1.7), fill = new THREE.HemisphereLight('#cdbcff', '#c09a98', .8);
for (const [l, s, m] of [[key, 5.5, 2048 * SM], [dome, 7, 1024 * SM]]) { l.castShadow = true; l.shadow.mapSize.set(m, m); const c = l.shadow.camera; c.left = c.bottom = -s; c.right = c.top = s; c.near = 1; c.far = 50; l.shadow.bias = -.0006; l.shadow.normalBias = .035; l.shadow.radius = 2.5; }
scene.add(key, key.target, dome, dome.target, rimL, rimL.target, rimR, rimR.target, fill);
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const J = [...Array(N)].map((_, i) => { const u = (i + .5) / N, a = i * 2.39996, z = Math.sqrt(1 - u * .93), q = Math.sqrt(1 - z * z); return { px: hal(i + 1, 2) - .5, py: hal(i + 1, 3) - .5, la: hal(i + 1, 5) * 6.2832, lr: Math.sqrt(hal(i + 1, 7)), kx: (hal(i + 1, 11) - .5) * 2, ky: (hal(i + 1, 13) - .5) * 2, d: new THREE.Vector3(q * Math.cos(a), z, q * Math.sin(a)).applyAxisAngle(new THREE.Vector3(1, 0, 0), .62), time: (((i * 7) % N) + .5) / N - .5 }; });
const rt = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType }), acc = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.FloatType, depthBuffer: false });
const add = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, w: { value: 1 / N } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;uniform float w;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(12.)),1.)*w;}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false }));
R.getContext().getExtension('EXT_float_blend');
const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType })), bloom = new UnrealBloomPass(new THREE.Vector2(RW / 2, RH / 2), .28, .6, .92);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, s: { value: 0 }, vig: { value: .5 }, tint: { value: new THREE.Color('#fff') } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D tDiffuse;uniform float s,vig;uniform vec3 tint;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+s)*43758.5);}
void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04);c=mix(c,c*c*(3.-2.*c),.12);c+=vec3(.03,.012,.05)*(1.-l)*(1.-l);vec2 q=(v-.5)*vec2(.8,1.);c*=tint;c*=1.-vig*smoothstep(.3,.78,length(q));c+=(h(v*vec2(1080.,1920.))-.5)*.014;gl_FragColor=vec4(c,1.);}` });
comp.addPass(new TexturePass(acc.texture)); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(grade);
await document.fonts.load('800 80px Pop'); await document.fonts.ready;
const tl = await (await fetch(`episodes/${EP}/timeline.json`)).json();
const { build } = await import(`../episodes/${EP}/shots.js`);
const look = { key: [-3.2, 7, 7.5], keyI: 2.1, keyC: '#ffe9cf', domeI: 1.4, rimLI: 1.5, rimRI: 1.7, rimLC: '#ff4f9e', rimRC: '#4a86ff', expo: 1, bloom: .28, vig: .4, tint: '#ffffff', aperture: .05 };
const S = build({ THREE, scene, cam, tl, look }), shots = S.shots;
const cv = document.getElementById('out'), g = cv.getContext('2d'), center = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
window.DURATION = tl.duration; window.SHOTS = shots.map(s => [s.from, s.to, s.name]);
window.renderAt = (t) => {
  const f = Math.round(t * FPS); t = (f + .5) / FPS; const sh = shots.find(s => t >= s.from && t < s.to) || shots.at(-1);
  R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear(); let c;
  for (let i = 0; i < N; i++) {
    const j = J[i], ts = clamp(t + j.time * .5 / FPS, sh.from + .001, sh.to - .001); c = { ...look, ...S.apply(sh, ts, t) };
    cam.fov = c.fov || 30; cam.position.set(...c.pos); cam.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const F = c.focus || cam.position.distanceTo(center.set(...c.look)), dx = Math.cos(j.la) * j.lr * c.aperture, dy = Math.sin(j.la) * j.lr * c.aperture, P = cam.projectionMatrix.elements;
    cam.matrixWorld.extractBasis(right, up, center); cam.position.addScaledVector(right, dx).addScaledVector(up, dy); cam.updateMatrixWorld(); P[8] += -dx * P[0] / F + j.px * 2 / RW; P[9] += -dy * P[5] / F + j.py * 2 / RH; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const T = c.at || c.look; for (const l of [key, dome, rimL, rimR]) l.target.position.set(T[0], 1.6, T[2]);
    key.color.set(c.keyC); key.intensity = c.keyI; key.position.set(T[0] + c.key[0] + j.kx * 1.5, c.key[1] + j.ky * 1.2, T[2] + c.key[2]); dome.intensity = c.domeI * 1.35; dome.position.copy(dome.target.position).addScaledVector(j.d, 22); dome.color.setRGB(1 - .16 * j.d.y * .4 + .1 * -j.d.x, .88, 1 + .12 * j.d.x);
    rimL.color.set(c.rimLC); rimL.intensity = c.rimLI; rimL.position.set(T[0] - 7, 4, T[2] - 3.5); rimR.color.set(c.rimRC); rimR.intensity = c.rimRI; rimR.position.set(T[0] + 7, 4.5, T[2] - 3.2);
    R.setRenderTarget(rt); R.setClearColor('#0c0820', 1); R.clear(); R.render(scene, cam); R.autoClear = false; R.setRenderTarget(acc); add.render(R); R.autoClear = true;
  }
  R.setRenderTarget(null); R.toneMappingExposure = c.expo; bloom.strength = c.bloom; grade.uniforms.s.value = f % 97; grade.uniforms.vig.value = c.vig; grade.uniforms.tint.value.set(c.tint); comp.render();
  g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, W, H); S.overlay?.(g, sh, t); captions(t);
};
function captions(t) {
  const c = tl.captions.find(c => t >= c.s && t < c.e); if (!c) return; const hot = c.t.startsWith('*'), parts = []; let y = false, buf = hot ? c.t.slice(1) : c.t; const mixed = !hot && c.t.includes('*');
  const words = buf.split(' ').map(w => ({ w: w.replace(/^\*/, ''), y: hot || mixed && w.startsWith('*') }));
  const strong = hot || mixed, line = words.map(w => w.w).join(' '); let size = strong ? 104 : 88; g.font = `800 ${size}px Pop`; const mw = g.measureText(line).width; if (mw > 900) size *= 900 / mw;
  const k = .72 + .28 * back(0, .15, t - c.s); g.save(); g.translate(540, 1388); g.rotate(strong ? -.028 : 0); g.scale(k, k); g.font = `800 ${size}px Pop`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; const full = g.measureText(line).width, sp = g.measureText(' ').width;
  for (const pass of [0, 1, 2]) { let x = -full / 2; for (const w of words) { if (pass === 0) { g.shadowColor = 'rgba(12,4,24,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 9; } else g.shadowColor = 'transparent';
    if (pass < 2) { g.lineWidth = size * .3; g.strokeStyle = '#160b1e'; g.strokeText(w.w, x, 0); } else { g.fillStyle = w.y ? '#ffd23c' : '#fff'; g.fillText(w.w, x, 0); } x += g.measureText(w.w).width + sp; } }
  g.restore();
}
// ---- layout audit: signs keep a 4% margin, captions keep clear of faces and signs, props stay in a hand ----
const SAFE = { x0: W * .04, x1: W * .96, y0: H * .04, y1: H * .96 }, BAND = { x0: 45, x1: 1035, y0: 1310, y1: 1475 };
window.LAYOUT = { safe: SAFE, band: BAND };
const _av = new THREE.Vector3(), _ap = new THREE.Vector3();
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const gripOf = o => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.grip) return p; return null; };
function screenRect(o) {
  const g = o.geometry; if (!g) return null; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox;
  let bx0 = b.min.x, bx1 = b.max.x, by0 = b.min.y, by1 = b.max.y;
  if (o.userData && o.userData.tag === 'face') { const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2; bx0 = cx + (bx0 - cx) * .78; bx1 = cx + (bx1 - cx) * .78; by0 = cy + (by0 - cy) * .9; by1 = cy + (by1 - cy) * .9; }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, front = 0, back = 0;
  for (let i = 0; i < 8; i++) { _av.set(i & 1 ? bx1 : bx0, i & 2 ? by1 : by0, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld); if (_av.clone().applyMatrix4(cam.matrixWorldInverse).z > -.08) { back++; continue; } front++; _av.project(cam); const sx = (_av.x * .5 + .5) * W, sy = (-_av.y * .5 + .5) * H; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; }
  if (!front) return null; return { x0, x1, y0, y1, back };
}
const hitBand = r => r.x0 < BAND.x1 - 3 && r.x1 > BAND.x0 + 3 && r.y0 < BAND.y1 - 3 && r.y1 > BAND.y0 + 3;
const _ray = new THREE.Raycaster(), _hp = new THREE.Vector3(), _dir = new THREE.Vector3();
let _blockers = null;
const blockers = () => _blockers ||= (() => { const B = []; scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry || (o.material && o.material.transparent) || o.userData.isSign || o.userData.isFace) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < .09) return; B.push(o); }); return B; })();
function visiblePoint(o, pt, heads) {
  _dir.copy(pt).sub(cam.position); const d = _dir.length(); if (d < .05) return true; _dir.divideScalar(d);
  for (const h of heads) { const oc = h.c.clone().sub(cam.position), t = oc.dot(_dir); if (t > .02 && t < d - .02 && oc.lengthSq() - t * t < h.r * h.r) return false; }
  _ray.set(cam.position, _dir); _ray.near = .02; _ray.far = d - .04;
  const hits = _ray.intersectObjects(blockers(), false);
  for (const h of hits) { if (h.object === o || !shown(h.object)) continue; return false; }
  return true;
}
function signSeen(o, heads) {
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, fr = [.05, .2, .4, .6, .8, .95];
  for (const u of fr) for (const v of fr) { _hp.set(b.min.x + (b.max.x - b.min.x) * u, b.min.y + (b.max.y - b.min.y) * v, 0).applyMatrix4(o.matrixWorld); const vz = _hp.clone().applyMatrix4(cam.matrixWorldInverse).z; if (vz > -.08) continue; const pr = _hp.clone().project(cam), sx = (pr.x * .5 + .5) * W, sy = (-pr.y * .5 + .5) * H; if (sx < 1 || sx > W - 1 || sy < 1 || sy > H - 1) continue; if (visiblePoint(o, _hp, heads)) return true; }
  return false;
}
const hasFace = o => { let f = false; o.traverse(c => { if (c.userData && c.userData.isFace) f = true; }); return f; };
let AUDIT_ONLY = null; { try { const r = await fetch(`episodes/${EP}/audit.json`); if (r.ok) AUDIT_ONLY = (await r.json()).shots || null; } catch {} }
window.audit = (k = 9, names = null) => {
  const out = [], seen = new Set(), want = names ? new Set(names) : (AUDIT_ONLY ? new Set(AUDIT_ONLY) : null); _blockers = null;
  const add = (shot, rule, time, detail) => { const id = shot + '|' + rule + '|' + detail; if (seen.has(id)) return; seen.add(id); out.push({ shot, rule, time: +time.toFixed(2), detail }); };
  for (const sh of shots) {
    if (want && !want.has(sh.name)) continue;
    const props = new Map();
    for (let i = 0; i < k; i++) {
      const ts = sh.from + (sh.to - sh.from) * ((i + .5) / k), c = { ...S.apply(sh, ts) };
      cam.fov = c.fov || 30; cam.position.set(...c.pos); cam.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); scene.updateMatrixWorld(true);
      const grips = [], heads = []; scene.traverse(o => {
        if (o.userData && o.userData.grip && shown(o)) grips.push(_ap.setFromMatrixPosition(o.matrixWorld).clone());
        if (o.isMesh && o.userData.tag === 'head' && shown(o)) { const sc = new THREE.Vector3().setFromMatrixScale(o.matrixWorld); heads.push({ c: _ap.setFromMatrixPosition(o.matrixWorld).clone(), r: Math.max(sc.x, sc.y, sc.z) * 1.38 }); }
      });
      scene.traverse(o => {
        if (!shown(o)) return; const u = o.userData || {}, tag = u.tag || (u.isFace ? 'face' : 'sign');
        if (u.isProp && !hasFace(o)) { if (!props.has(o)) props.set(o, { tag: u.tag || 'prop', minHand: 1e9, pts: [], att: !!gripOf(o), free: !!u.freefall }); const Q = props.get(o), v = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); Q.pts.push(v); if (!Q.att) for (const g of grips) { const d = v.distanceTo(g); if (d < Q.minHand) Q.minHand = d; } }
        if (!o.isMesh) return;
        if (u.isSign) { const r = screenRect(o); if (!r) return;
          if (r.back > 0) { if (signSeen(o, heads)) add(sh.name, 'sign-margin', ts, tag); }
          else if (!(r.x1 < 0 || r.x0 > W || r.y1 < 0 || r.y0 > H)) { const edge = r.x0 < SAFE.x0 - .5 || r.x1 > SAFE.x1 + .5 || r.y0 < SAFE.y0 - .5 || r.y1 > SAFE.y1 + .5; if ((edge || hitBand(r)) && signSeen(o, heads)) { if (edge) add(sh.name, 'sign-margin', ts, tag); if (hitBand(r)) add(sh.name, 'caption-sign', ts, tag); } } }
        if (u.isFace) { const r = screenRect(o); if (r && hitBand(r)) { _hp.setFromMatrixPosition(o.matrixWorld); if (_hp.clone().applyMatrix4(cam.matrixWorldInverse).z < -.08) add(sh.name, 'caption-face', ts, tag); } }
      });
    }
    for (const [, Q] of props) {
      if (Q.att) continue; let mv = 0; for (let i = 1; i < Q.pts.length; i++) { const d = Q.pts[i].distanceTo(Q.pts[i - 1]); if (d > mv) mv = d; }
      if (mv > .06 && !Q.free) add(sh.name, 'prop-float', sh.from + (sh.to - sh.from) * .5, `${Q.tag} moves ${mv.toFixed(2)} without a hand`);
      if (Q.minHand < .55) add(sh.name, 'prop-hand', sh.from + (sh.to - sh.from) * .5, `${Q.tag} is ${Q.minHand.toFixed(2)} from a hand but not attached`);
    }
  }
  return out;
};
window.grab = async (t, q = .95) => { window.renderAt(t); const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', q)); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
window.ready = true; if (qs.has('t')) renderAt(+qs.get('t'));
