// The director's kit. stage({THREE, scene, tl}) gives every episode the same people, cameras, lights, blinking and talking.
import { CAST } from './cast.js'; import { makePerson } from './people.js'; import { heart } from './props.js'; import { clamp, lerp, ss, wob } from './clay.js';
export const LOOKS = {
  PINK: { keyC: '#ffdccf', rimLI: 3, rimRI: 2.4, rimRC: '#c05bff', tint: '#fff5f9', bloom: .3 },   // love, pride, smugness
  BLUE: { keyC: '#93b4ff', keyI: 1.5, domeI: .7, tint: '#dfe6ff', vig: .8 },                        // sad, lonely
  RED: { keyC: '#ffc4a8', rimLC: '#ff2f3f', rimRC: '#ff2f3f', rimLI: 3.5, rimRI: 3.5, tint: '#fff0ea' }, // shock, rage
  NIGHT: { keyC: '#cfd2ff', keyI: 1.5, domeI: .85, rimLC: '#ffb45a', rimLI: 3.2, rimRI: 2.4, tint: '#f3efff' }, // outside at night
};
export function stage({ scene, tl, people = {}, use }) {
  const all = { ...CAST, ...Object.fromEntries(Object.entries(people).map(([k, o]) => [k, () => makePerson(o)])) };
  const P = Object.fromEntries(Object.entries(all).filter(([k]) => !use || use.includes(k)).map(([k, f]) => { const p = f(); scene.add(p.root); return [k, p]; })), seeds = Object.fromEntries(Object.keys(all).map((k, i) => [k, i]));
  const H = [...Array(12)].map((_, i) => { const h = heart(['#ff3f74', '#ff86b4', '#ff2f4a'][i % 3]); scene.add(h); return h; });
  const L = Object.fromEntries(tl.lines.map(l => [l.id, l])), env = t => { const i = clamp(t * 24, 0, tl.env.length - 1.01), k = Math.floor(i); return lerp(tl.env[k], tl.env[k + 1], i - k); };
  const talk = t => { const e = env(t); return e < .13 ? 0 : clamp(.12 + e * .85); };
  const blink = (t, s) => { const c = 2.35 + (s % 3) * .37, x = (t + s * .83) % c; return x < .16 ? 1 - Math.sin(x / .16 * Math.PI) : 1; };
  // show('greg', t, {pose}): puts a person in the shot, with breathing, blinking and mouth movement (talk: 1)
  const show = (n, t, p = {}) => { const s = seeds[n], q = { ...P[n].o.rest, ...p }, b = p.noblink ? 1 : blink(t, s), e = p.talk ? talk(t) : 0; P[n].root.visible = true;
    P[n].set({ ...q, lid: (q.lid ?? .5) * b, low: (q.low ?? .5) * lerp(.35, 1, b), open: p.talk ? e : p.open || 0, hx: (p.hx || 0) + wob(t, s) * .022 - e * .05, hy: (p.hy || 0) + wob(t * .8, s + 4) * .035, hz: (p.hz || 0) + wob(t * .9, s + 9) * .025, sq: (p.sq || 0) + Math.sin(t * 5.2 + s) * .008 + e * .02 }); };
  const hearts = (t, x, y, z, n = 7, sp = 1.3, k = 1) => { for (let i = 0; i < n; i++) { const u = ((t * .55 + i * .618) % 1), h = H[i]; h.visible = true; h.position.set(x + (i % 2 ? 1 : -1) * (.72 + .28 * Math.abs(Math.sin(i * 2.4))) * sp + Math.sin(t * 2 + i) * .1, y + u * 2.1, z + Math.cos(i * 1.7) * .4); h.rotation.set(0, Math.sin(t * 2.2 + i) * .6, Math.sin(t * 1.8 + i * 2) * .25); h.scale.setScalar(k * (.22 + .12 * (i % 3)) * Math.sin(Math.PI * clamp(u * 1.05)) + .001); } };
  const shake = (t, a) => [Math.sin(t * 71) * a, Math.sin(t * 57 + 1) * a];
  // cu(x, z, u, {d0, d1, y}): camera in front of someone at x,z, pushing in from d0 to d1. 5.5 = face only, 7 = head, 9 = waist up
  const cu = (x, z, u, o = {}) => { const d = 1.07 * lerp(o.d0 || 7.4, o.d1 || 6.5, o.e ? o.e(u) : ss(0, 1, u)), y = o.y ?? 2.36, s = o.sh || [0, 0]; return { pos: [x + (o.ox || 0) + s[0], y + (o.oy ?? .28) + s[1], z + d], look: [x + (o.lx || 0) + s[0], y + s[1], z], focus: d - .85, aperture: o.ap ?? .085, roll: o.roll || 0, at: [x, 0, z], ...o.o }; };
  // wide(u, {x, y, d0, d1}): two people or a whole scene
  const wide = (u, o = {}) => { const d = lerp(o.d0 || 14.5, o.d1 || 13.3, ss(0, 1, u)), x = o.x || 0, y = o.y ?? 2.5; return { pos: [x, y + .6, d], look: [x, y, 0], focus: d - 1, at: [x, 0, 0], fov: o.fov || 30 }; };
  const shots = []; let cur = 0;
  const w = (id, i) => L[id].w[i], n = id => L[id].n, add = (name, to, fn) => { to = Math.round(to * 24) / 24; shots.push({ name, from: cur, to, fn }); cur = to; };
  // finish({props, sets: {gym, street}, reset}): props are hidden at the start of every frame. A shot returning set: 'street' plays there; without it the first set is used
  const finish = ({ props = [], sets = {}, reset } = {}) => ({ shots, apply(sh, ts) {
    for (const o of props) if (o) o.parent === scene && (o.userData.isProp = true);
    for (const p of Object.values(P)) p.root.visible = false; H.forEach(h => h.visible = false); for (const o of props) o.visible = false; reset?.();
    const lt = ts - sh.from, c = sh.fn(ts, clamp(lt / (sh.to - sh.from)), lt); const on = c.set || Object.keys(sets)[0]; for (const k in sets) sets[k].visible = k === on; c.pos = [c.pos[0] + wob(ts * .7, 1) * .02, c.pos[1] + wob(ts * .8, 5) * .02, c.pos[2]]; return c; } });
  // hold(prop, who, side): attach a prop to a hand so it stays in the hand at all times
  const hold = (prop, who, side = 'R') => { P[who].grip(side === 'L' || side === -1 ? -1 : 1).add(prop); prop.userData.held = true; prop.userData.isProp = true; return prop; };
  return { P, L, w, n, add, show, talk, blink, hearts, shake, cu, wide, hold, finish };
}
