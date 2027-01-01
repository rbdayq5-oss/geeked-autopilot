// Storyboard for "The garden gnome is your landlord". Every shot is a function of time only.
import { stage, LOOKS } from '../../src/stage.js';
import { lerp, ss, out, back } from '../../src/clay.js';
import { gnome, envelope, cash, yard } from './world.js';
export function build({ THREE, scene, tl }) {
  const st = stage({ scene, tl }), { P, L, w, n, add, show, talk, shake, cu } = st, { PINK, BLUE, RED } = LOOKS;
  const YD = yard(scene);
  const GN = gnome(), EN = envelope(), B1 = cash(), B2 = cash(), B3 = cash(); scene.add(GN.g, EN, B1, B2, B3);
  P.you.grip(1).add(EN); EN.position.set(0, .1, 0); EN.scale.setScalar(.8);
  const YX = -1.35, YZ = .35, GX = .95, GZ = .15, OX = -3.9, OZ = .25;
  const gc = (u, o = {}) => cu(GX, GZ, u, { d0: 7.4, d1: 6.4, y: 2.5, ap: .07, ...o });
  const yc = (u, o = {}) => cu(YX, YZ, u, { d0: 7.2, d1: 6.2, ...o });
  const gregc = (u, o = {}) => cu(3.45, .1, u, { d0: 7.2, d1: 6.2, ...o });
  const two = (u, o = {}) => ({ pos: [-.2 + (o.ox || 0), 3.15, lerp(14.6, 13.8, u)], look: [-.2, 2.45, 0], focus: 12.8, at: [-.2, 0, 0], fov: 30 });
  const gn = (t, p = {}) => { GN.g.visible = true; GN.g.position.set(GX, 0, GZ); return GN.set({ hy: -.35, ...p }); };
  const me = (t, p = {}) => show('you', t, { x: YX, z: YZ, ry: .5, ...p });

  // ---- hook
  add('hook-face', w('hook', 2), (t, u, lt) => {
    show('you', t, { R: [.6, 1.55 + .06 * Math.sin(lt * 6), .95], kr: 'fist', L: [-.5, 1.15, .45], kl: 'fist', lid: .3, low: .22, gx: lerp(-.1, .3, ss(0, 1, u)), hy: .05, smile: .25, tilt: -.04, noblink: lt < .9 });
    EN.visible = true;
    return cu(0, 0, u, { d0: 7.3, d1: 5.6, e: u => out(0, 1, u), y: 2.4 });
  });
  add('hook-gnome', w('hook', 3), (t, u, lt) => { gn(t, { lid: .55, gx: -.5, gy: .1 }); return gc(u, { d0: 7.0, d1: 5.9 }); });
  add('hook-land', n('hook'), (t, u, lt) => {
    me(t, { lean: .12, hy: .25, R: [.6, 1.6, .9], kr: 'fist', lid: .32, smile: .3, gx: .5 }); EN.visible = true;
    gn(t, { lid: .5, gx: -.4 });
    return two(u);
  });
  // ---- env
  add('env-kneel', w('env', 2), (t, u, lt) => {
    me(t, { ry: .55, lean: .22, hx: .12, R: [.6, 1.5, .85], kr: 'fist', L: [-.3, 1.1, .4], kl: 'fist', lid: .32, smile: .2, gx: .4 }); EN.visible = true;
    gn(t, { lid: .55, gx: -.4 });
    return { pos: [-.3, 3.5, lerp(16.0, 15.2, u)], look: [-.3, 2.4, 0], focus: 13.8, at: [-.3, 0, 0], fov: 30 };
  });
  add('env-give', n('env'), (t, u, lt) => {
    me(t, { ry: .55, lean: .18, R: [.85, 1.75, .8], kr: 'fist', L: [-.3, 1.1, .4], kl: 'fist', lid: .3, smile: .4, gx: .5, hy: .2 }); EN.visible = true;
    gn(t, { lid: .55, gx: -.45, gy: .2 });
    return two(u);
  });
  // ---- have
  add('have1', w('have', 2), (t, u, lt) => { me(t, { talk: 1, lid: .3, smile: .4, gx: .5, hy: .2, R: [.6, 1.6, .9], kr: 'fist', L: [-.3, 1.1, .45], kl: 'fist', noblink: 1 }); EN.visible = true; return yc(u); });
  add('have2', n('have'), (t, u, lt) => { gn(t, { lid: .35, gx: -.55, gy: .25, smile: .15, open: .05 }); return gc(u, { d0: 6.8, d1: 5.9 }); });
  // ---- due
  add('due', n('due'), (t, u, lt) => { gn(t, { open: talk(t), lid: .45, gx: -.2, gy: 0, smile: 0 }); return gc(u, { d0: 6.9, d1: 5.9 }); });
  // ---- friday
  add('friday', n('friday'), (t, u, lt) => { me(t, { talk: 1, lid: .3, smile: .2, gx: .5, hy: .2, R: [.55, 1.7, .85], kr: 'point', L: [-.3, 1.1, .45], kl: 'fist', noblink: 1 }); EN.visible = true; return yc(u); });
  // ---- late
  add('late', n('late'), (t, u, lt) => { gn(t, { open: talk(t), lid: .38, gx: -.3, gy: .1, smile: -.2 }); return gc(u, { d0: 6.4, d1: 5.5, roll: .03 }); });
  // ---- evict
  add('evict1', w('evict', 1), (t, u, lt) => {
    const a = back(0, .18, lt);
    show('you', t, { x: YX, z: YZ, ry: .5, lid: 1.0, low: .05, tilt: -.08, open: .5 + .35 * a, mw: .9, gx: .5, hy: .2, L: [-.5, 2.0, .9], R: [.5, 2.0, .9], kl: 'open', kr: 'open', noblink: 1 });
    return { ...yc(u, { d0: 6.8, d1: 6.0 }), ...RED };
  });
  add('evict2', n('evict'), (t, u, lt) => {
    me(t, { ry: .55, lean: .2, talk: 1, lid: .45, low: .3, tilt: .16, smile: -.5, gx: .5, hy: .2, R: [.95, 1.5, .75], kr: 'open', L: [-.25, 1.4, .7], kl: 'fist', noblink: 1 }); EN.visible = true;
    gn(t, { lid: .5, gx: -.4 });
    return two(u);
  });
  // ---- fee
  add('fee', n('fee'), (t, u, lt) => { gn(t, { open: talk(t), lid: .55, gx: 0, gy: .15, smile: .35, arm: -.5 }); return { ...gc(u, { d0: 6.6, d1: 5.6 }), ...PINK }; });
  // ---- anything
  add('anything', n('anything'), (t, u, lt) => { me(t, { talk: 1, lid: .35, low: .4, tilt: .1, smile: -.3, gx: .5, hy: .2, R: [.85, 1.8, .8], kr: 'open', L: [-.4, 1.5, .75], kl: 'open', noblink: 1 }); EN.visible = true; return yc(u, { d0: 6.9, d1: 5.9 }); });
  // ---- deposit
  add('deposit', n('deposit'), (t, u, lt) => { gn(t, { open: talk(t), lid: .5, gx: -.3, gy: .1, smile: .05 }); return gc(u); });
  // ---- howmuch
  add('howmuch', n('howmuch'), (t, u, lt) => { me(t, { lean: .22, talk: 1, lid: .35, brow: .4, gx: .5, hy: .25, R: [.55, 1.55, .95], kr: 'fist', L: [-.35, 1.3, .6], kl: 'fist', noblink: 1 }); EN.visible = true; return yc(u, { d0: 6.6, d1: 5.6 }); });
  // ---- twomonths
  add('twomonths', n('twomonths'), (t, u, lt) => { gn(t, { open: talk(t), lid: .6, smile: .35, gx: 0, gy: .1, arm: -.55 }); return { ...gc(u, { d0: 6.4, d1: 5.5 }), ...PINK }; });
  // ---- q
  add('q', n('q'), (t, u, lt) => {
    const a = back(0, .15, lt);
    show('you', t, { x: YX, z: YZ, ry: .5, lid: 1.0, low: .05, open: .55 + .3 * a, mw: 1, gx: .55, hy: .2, L: [-.52, 1.95, .88], R: [.52, 1.95, .88], kl: 'open', kr: 'open', noblink: 1 });
    return { ...yc(u, { d0: 6.4, d1: 5.5 }), ...RED };
  });
  // ---- pockets
  add('pockets1', w('pockets', 2), (t, u, lt) => {
    me(t, { lean: .25, hx: .2, lid: .3, low: .3, tilt: .12, smile: -.4, gx: .3, gy: -.3, R: [.62, 1.35, .8], kr: 'fist', L: [-.72, 1.0, .55], kl: 'fist', noblink: 1 }); EN.visible = true;
    gn(t, { lid: .4, gx: -.4, gy: -.3 });
    [[B1, -2.05, .45, 0], [B2, -1.72, .95, .18], [B3, -2.25, 1.05, .32]].forEach(([B, x, z, d], i) => {
      B.visible = true; const k = ss(d, d + .55, lt);
      B.position.set(x, lerp(1.55, .06, k * k), z); B.rotation.set(lerp(.3, -1.5, k) + i, lt * 2 + i, .4 + i * .3);
    });
    return cu(YX, YZ, u, { d0: 8.8, d1: 8.0, y: 1.9 });
  });
  add('pockets2', n('pockets'), (t, u, lt) => {
    me(t, { lean: .3, hx: .3, lid: .3, low: .35, smile: -.3, gx: .4, gy: -.4, R: [.7, 1.0, .7], kr: 'fist', L: [-.7, 1.0, .7], kl: 'fist' }); EN.visible = true;
    gn(t, { lid: .25, gx: -.4, gy: -.5, smile: .1 });
    [[B1, -.6, .6, .2], [B2, -.15, .95, -.3], [B3, -.95, 1.0, .5]].forEach(([B, dx, z, rz]) => { B.visible = true; B.position.set(GX + dx, .05, z); B.rotation.set(-1.57, 0, rz); });
    return { pos: [.0, 1.15, lerp(8.4, 8.0, u)], look: [.1, 1.35, 0], focus: 6.8, at: [.1, 0, 0], fov: 30 };
  });
  // ---- all
  add('all', n('all'), (t, u, lt) => { me(t, { talk: 1, lid: .35, low: .35, tilt: .16, smile: -.5, brow: .4, gx: .5, hy: .2, L: [-.45, 1.6, .75], R: [.45, 1.6, .78], kl: 'open', kr: 'open', noblink: 1 }); EN.visible = true; return yc(u, { d0: 6.8, d1: 5.8 }); });
  // ---- greg
  add('greg1', w('greg', 1), (t, u, lt) => {
    show('greg', t, { x: 4.25, z: lerp(-4.4, -2.4, u), ry: -.12, step: lt * 11, lid: .5, gx: -.3, hy: -.1 });
    me(t, { ry: .5, lean: .2, lid: .32, gx: .4 }); gn(t, { lid: .5, gx: -.4 });
    return { pos: [1.2, 4.0, lerp(21.6, 20.8, u)], look: [1.3, 2.45, -.5], focus: 18.5, at: [1.3, 0, -.5], fov: 36 };
  });
  add('greg2', n('greg'), (t, u, lt) => {
    show('greg', t, { x: 3.6, z: lerp(-2.4, -.5, u), ry: -.25, step: lt * 11, lid: .5, gx: -.35, hy: -.2, L: [-.5, 1.2, .45], kl: 'fist', R: [.5, 1.3, .6], kr: 'open' });
    me(t, { ry: .5, lean: .2, lid: .32, gx: .4 }); gn(t, { lid: .5, gx: -.4 });
    return { pos: [2.6, 2.95, lerp(10.8, 10.0, u)], look: [3.55, 2.45, -.9], focus: 8.6, at: [3.55, 0, -.7], fov: 30 };
  });
  // ---- who
  add('who', n('who'), (t, u, lt) => { show('greg', t, { x: 3.45, z: .1, ry: -.4, talk: 1, lid: .5, smile: 0, brow: .3, gx: -.45, hy: -.2, R: [.5, 1.35, .62], kr: 'open', L: [-.4, 1.1, .4], kl: 'fist', noblink: 1 }); return gregc(u); });
  // ---- landlord
  add('landlord', n('landlord'), (t, u, lt) => {
    me(t, { ry: .35, talk: 1, lid: .3, smile: .05, gx: .5, hy: .5, R: [.9, 1.65, .75], kr: 'point', L: [-.3, 1.2, .5], kl: 'fist', noblink: 1 }); EN.visible = true;
    gn(t, { lid: .5, gx: .2, smile: .2, hy: .1 });
    return { pos: [.35, 3.15, lerp(15.8, 15.0, u)], look: [.35, 2.45, 0], focus: 13.8, at: [.25, 0, 0], fov: 30 };
  });
  // ---- gnome
  add('gnome', n('gnome'), (t, u, lt) => { show('greg', t, { x: 3.45, z: .1, ry: -.4, talk: 1, lid: .55, smile: -.05, gx: -.5, hy: -.25, R: [.55, 1.45, .7], kr: 'open', L: [-.75, 1.55, .62], kl: 'point', noblink: 1 }); return gregc(u); });
  // ---- ceramic
  add('ceramic', n('ceramic'), (t, u, lt) => {
    show('greg', t, { x: 3.35, z: .35, ry: -.55, lean: .22, talk: 1, lid: .5, smile: .05, gx: -.5, hy: -.25, L: [-.9, 1.6, .55], kl: 'point', R: [.5, 1.2, .5], kr: 'fist', noblink: 1 });
    gn(t, { lid: .35, gx: -.4, smile: -.25 });
    return { pos: [1.9, 3.0, lerp(14.0, 13.2, u)], look: [1.9, 2.3, 0], focus: 11.8, at: [1.8, 0, 0], fov: 32 };
  });
  // ---- owns
  add('owns', n('owns'), (t, u, lt) => {
    me(t, { talk: 1, lid: .3, smile: .1, gx: .5, hy: .15, R: [1.0, 1.9, .45], kr: 'point', L: [-.3, 1.2, .5], kl: 'fist', noblink: 1 }); EN.visible = true;
    gn(t, { lid: .5, gx: -.4, smile: .3 });
    return { pos: [-.4, 3.4, lerp(15.6, 14.8, u)], look: [-.4, 2.7, -1.2], focus: 13, at: [-.2, 0, -1], fov: 30 };
  });
  // ---- private
  add('private', n('private'), (t, u, lt) => {
    me(t, { ry: .45, lean: .22, hx: .05, hy: .35, talk: 1, lid: .4, low: .3, smile: -.1, gx: .55, R: [.42, 2.25, .72], kr: 'open', L: [-.3, 1.2, .45], kl: 'fist', noblink: 1 }); EN.visible = true;
    return yc(u, { d0: 6.8, d1: 5.8 });
  });
  // ---- pets
  add('pets1', w('pets', 1), (t, u, lt) => { gn(t, { open: talk(t), lid: .42, gx: 0, gy: .05, smile: -.2, arm: -.55 }); return gc(u, { d0: 6.8, d1: 5.8 }); });
  add('pets2', n('pets'), (t, u, lt) => { gn(t, { open: talk(t), lid: .3, gx: -.15, gy: .1, smile: -.3, arm: -.55 }); return { ...gc(u, { d0: 6.2, d1: 5.3, roll: -.04 }), rimLI: 2.6, rimLC: '#ff3f3f' }; });
  // ---- parties
  add('parties', n('parties'), (t, u, lt) => { show('greg', t, { x: 3.45, z: .1, ry: -.4, talk: 1, lid: .52, smile: .02, gx: -.5, hy: -.2, L: [-.78, 1.42, .45], R: [.78, 1.42, .45], kl: 'open', kr: 'open', noblink: 1 }); return gregc(u, { d0: 8.0, d1: 7.2 }); });
  // ---- music
  add('music', n('music'), (t, u, lt) => { gn(t, { open: talk(t), lid: .55, gx: -.3, gy: -.15, smile: .05, arm: -.3 }); return gc(u); });
  // ---- inspect
  add('inspect', n('inspect'), (t, u, lt) => { gn(t, { open: talk(t), lid: .32, smile: .3, gx: -.5, gy: .1, arm: -.45 }); return { ...gc(u, { d0: 6.5, d1: 5.6, roll: .03 }), ...PINK }; });
  // ---- watch
  add('watch1', w('watch', 1), (t, u, lt) => {
    show('granny', t, { x: lerp(-4.6, -3.9, ss(0, 1, u)), z: OZ, ry: .42, step: lt * 10, lid: .55, smile: .4, gx: .3, hy: .2, R: [.5, 1.35, .62], kr: 'open', L: [-.45, 1.2, .45], kl: 'fist' });
    show('greg', t, { x: 3.45, z: .1, ry: -.35, lid: .5, gx: -.4 });
    me(t, { ry: .5, lean: .2, lid: .32, gx: .4 }); gn(t, { lid: .5, gx: -.3 });
    return { pos: [-.25, 4.05, lerp(27.6, 26.8, u)], look: [-.25, 2.5, -.3], focus: 23, at: [-.2, 0, -.4], fov: 36 };
  });
  add('watch2', n('watch'), (t, u, lt) => { show('granny', t, { x: OX, z: OZ, ry: .42, lid: .55, smile: .45, gx: .35, hy: .2, R: [.5, 1.4, .65], kr: 'open', L: [-.4, 1.15, .45], kl: 'fist' }); return cu(OX, OZ, u, { d0: 8.0, d1: 7.0, y: 2.55 }); });
  // ---- ship
  add('ship1', w('ship', 1), (t, u, lt) => { show('granny', t, { x: OX, z: OZ, ry: .42, talk: 1, lid: .5, smile: .55, gx: .3, hy: .25, R: [.55, 1.55, .68], kr: 'open', L: [-.4, 1.15, .45], kl: 'fist', noblink: 1 }); return cu(OX, OZ, u, { d0: 8.0, d1: 7.0, y: 2.55 }); });
  add('ship2', n('ship'), (t, u, lt) => { gn(t, { lid: .55, smile: .45, gx: -.2, hz: .06 * Math.sin(lt * 4) }); return { ...gc(u, { d0: 6.9, d1: 6.0 }), ...PINK }; });
  // ---- serious
  add('serious1', w('serious', 1), (t, u, lt) => { gn(t, { open: talk(t), lid: .6, gx: 0, gy: .15, smile: 0 }); return { ...gc(u, { d0: 6.6, d1: 5.6 }), ...BLUE }; });
  add('serious2', n('serious'), (t, u, lt) => { me(t, { lid: .55, low: .35, tilt: .18, smile: -.1, gx: .5, hy: .15, brow: .3, R: [.35, 1.6, .85], kr: 'open', L: [-.35, 1.55, .85], kl: 'open', noblink: 1 }); EN.visible = true; return { ...yc(u, { d0: 6.8, d1: 5.8 }), ...BLUE }; });
  // ---- heart
  add('heart1', w('heart', 2), (t, u, lt) => { me(t, { talk: 1, lid: .35, low: .3, tilt: .15, smile: .2, gx: .5, hy: .15, brow: .4, R: [.3, 1.9, .75], kr: 'open', L: [-.35, 1.5, .6], kl: 'fist', noblink: 1 }); EN.visible = true; return { ...yc(u, { d0: 6.6, d1: 5.5 }), ...PINK }; });
  add('heart2', n('heart'), (t, u, lt) => { gn(t, { lid: .6, smile: .3, gx: -.3, gy: .1 }); return { ...gc(u, { d0: 7.0, d1: 6.0 }), ...PINK }; });
  // ---- first (twist)
  add('first', n('first'), (t, u, lt) => { gn(t, { open: talk(t), lid: .5, gx: 0, gy: .1, smile: .1, arm: -.6 }); return gc(u, { d0: 6.9, d1: 5.9 }); });
  // ---- here
  add('here', n('here'), (t, u, lt) => { me(t, { talk: 1, lid: .32, smile: .5, gx: .5, hy: .2, R: [.8, 1.85, .82], kr: 'fist', L: [-.35, 1.4, .6], kl: 'fist', noblink: 1 }); EN.visible = true; return yc(u, { d0: 6.9, d1: 5.9 }); });
  // ---- cash
  // ---- ornament
  add('ornament', n('ornament'), (t, u, lt) => { show('greg', t, { x: 3.45, z: .1, ry: -.4, talk: 1, lid: .35, low: .4, tilt: -.12, smile: -.3, brow: .4, gx: -.5, hy: -.2, L: [-.8, 1.55, .55], R: [.8, 1.55, .55], kl: 'open', kr: 'open', noblink: 1 }); return gregc(u, { d0: 8.2, d1: 7.4 }); });
  // ---- hand
  add('hand1', w('hand', 2), (t, u, lt) => {
    me(t, { ry: .55, lean: .22, lid: .32, smile: .45, gx: .5, hy: .2, R: [1.08, 2.0, .85], kr: 'fist', L: [-.3, 1.2, .5], kl: 'fist', noblink: 1 }); EN.visible = true;
    gn(t, { lid: .55, gx: -.4, smile: .35, arm: -.75 });
    return { pos: [-.28, 3.0, lerp(11.4, 10.6, u)], look: [-.28, 2.45, 0], focus: 10.4, at: [-.28, 0, 0], fov: 30 };
  });
  add('hand2', tl.duration + .1, (t, u, lt) => {
    show('you', t, { x: 0, z: 0, ry: 0, lid: .3, low: .22, smile: .45, gx: .15, hy: .05, R: [.55, 1.55, .95], kr: 'fist', L: [-.5, 1.15, .45], kl: 'fist' }); EN.visible = true;
    return cu(0, 0, u, { d0: 7.0, d1: 6.2, y: 2.4 });
  });
  return st.finish({ props: [GN.g, EN, B1, B2, B3], sets: { yard: YD } });
}
