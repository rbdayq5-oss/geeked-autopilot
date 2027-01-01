// Storyboard for "The fridge is your gym coach". Every shot is a function of time only.
import { stage, LOOKS } from '../../src/stage.js'; import { counter, cup } from '../../src/props.js'; import { room } from '../../src/sets.js';
import { lerp, ss, out, back } from '../../src/clay.js';
import { fridge, jar, shake, cheese } from './world.js';
export function build({ THREE, scene, tl }) {
  const st = stage({ scene, tl }), { P, L, w, n, add, show, talk, shake: shk, cu } = st, { PINK, BLUE, RED } = LOOKS;
  const KIT = room(scene, { sign: 'KITCHEN', wall: '#3a8fa6', floor: ['#d9a066', '#f3cf9a'], trim: '#ff8a2b', dot: '#ffe08a', signC: '#ffd23c', posters: [['LEGS', 'DAY'], ['NO', 'EXCUSES']], window: 'day' });
  const CT = counter(2.6, '#26b6c9', '#fff1dd'); CT.position.set(3.75, 0, -2.7); KIT.add(CT);
  const MUG = cup('#ff4f6d'); MUG.position.set(4.35, 1.64, -2.55); KIT.add(MUG);
  const FX = -.15, FZ = -1.9, YX = -1.9, YZ = .55, GX = 1.95, GZ = -.25;
  const F = fridge(), JAR = jar(), JARP = jar(), SHK = shake(), CHZ = cheese(), CHZ2 = cheese(), CHZ0 = cheese(), SHK0 = shake();
  scene.add(F.g, JAR, JARP, SHK, CHZ, CHZ2, CHZ0, SHK0);
  F.g.position.set(FX, 0, FZ);
  P.you.grip(1).add(JAR); P.you.grip(1).add(SHK); P.you.grip(1).add(CHZ);
  P.greg.grip(1).add(CHZ2);
  JAR.position.set(0, .05, .06); JAR.scale.setScalar(.78); JAR.rotation.set(.12, .1, .06);
  SHK.position.set(0, .02, .06); SHK.scale.setScalar(.82);
  CHZ.position.set(0, .05, .05); CHZ.scale.setScalar(.8);
  CHZ2.position.set(0, .05, .05); CHZ2.scale.setScalar(.85);
  CHZ0.position.set(3.15, 1.84, -2.45); CHZ0.scale.setScalar(.9); CHZ0.rotation.y = .3;
  SHK0.position.set(3.72, 1.98, -2.82); SHK0.scale.setScalar(.95);
  // show the fridge with a face pose and its doors open (0 shut .. 1 wide open)
  const fr = (t, p = {}, o = {}) => {
    const q = F.set({ gx: (p.gx ?? 0) + Math.sin(t * .9) * .03, ...p });
    F.g.visible = true; F.g.position.set(FX, o.hop || 0, FZ);
    const op = o.open ?? 1; F.doorU.rotation.y = -1.35 * op; F.doorL.rotation.y = -1.18 * op;
    CHZ0.visible = true; SHK0.visible = true;
    return q;
  };
  // close camera on the fridge face
  const fc = (u, o = {}) => { const d = lerp(o.d0 || 6.6, o.d1 || 5.6, ss(0, 1, u)), x = FX + .04 + (o.lx || 0), y = o.y || 3.02; return { pos: [x + (o.ox || 0), y + .14 + (o.oy || 0), FZ + .74 + d], look: [x, y, FZ + .74], focus: d - .5, aperture: o.ap ?? .085, roll: o.roll || 0, at: [FX, 0, FZ], fov: 30 }; };
  // medium two-shot of you and the open fridge
  const two = (u, o = {}) => { const d = lerp(o.d0 || 9.8, o.d1 || 9.0, ss(0, 1, u)), x = o.x ?? -.5, ly = o.ly ?? 2.42; return { pos: [x, o.y ?? 3.0, -1.0 + d], look: [x, ly, -1.0], focus: d - 1.2, at: [x, 0, -.8], fov: 30 }; };
  // wide camera for the kitchen
  const wide = (u, o = {}) => { const d = lerp(o.d0 || 13.6, o.d1 || 12.8, ss(0, 1, u)), x = o.x ?? .1; return { pos: [x, o.y ?? 3.35, -1.0 + d], look: [x, 2.12, -1.2], focus: d - 1.4, at: [x, 0, -1.0], fov: 32 }; };

  add('hook-face', w('hook', 2), (t, u, lt) => { const p = back(0, .3, lt); show('you', t, { L: [-.55, lerp(.45, 1.45, p), .88], kl: 'fist', gx: lerp(0, .28, ss(.5, .8, u)), hz: .03, noblink: lt < .8 }); return cu(0, 0, u, { d0: 7.3, d1: 5.6, e: u => out(0, 1, u), y: 2.4 }); });
  add('hook-pan', w('hook', 3), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .5, gx: .55, hy: .32, lean: .08, R: [.95, 1.65, .7], kr: 'point', L: [-.6, 1.05, .45], kl: 'fist', lid: .3, low: .2, smile: .35 }); fr(t, { lid: .55, gx: -.75, gy: .08, open: .05, smile: .2 }, { open: .15 }); return two(u, { x: -.6, d0: 10.6, d1: 9.8 }); });
  add('hook-coach', n('hook'), (t, u, lt) => { fr(t, { lid: .55, low: .3, gx: -.55, gy: .05, open: .06, smile: .38 }, { hop: Math.abs(Math.sin(lt * 5)) * .03, open: 1 }); return { ...fc(u, { d0: 6.6, d1: 5.6 }), ...PINK }; });
  add('open1', w('open', 1), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .62, lean: .14, R: [1.05, lerp(1.55, 1.72, out(0, .7, lt)), .62], kr: 'fist', L: [-.35, 1.25, .5], kl: 'fist', lid: .3, low: .22, smile: .3, gx: .5, gy: -.1, hy: .25 }); fr(t, { lid: .58, low: .32, gx: -.7, gy: .05, open: .02, smile: .1 }, { open: .02 }); return two(u, { x: -.9, d0: 10.0, d1: 9.2 }); });
  add('open2', n('open'), (t, u, lt) => { const a = out(0, .75, lt); show('you', t, { x: YX, z: YZ, ry: .45, lid: lerp(.3, .85, ss(.2, .7, lt)), low: .25, gx: .5, gy: .15, smile: .3, L: [-.4, 1.3, .55], R: [.5, 1.3, .6], kl: 'fist', kr: 'fist' }); fr(t, { lid: .6, low: .3, gx: -.5, gy: .1, open: .05, smile: .3 }, { open: a }); return two(u, { x: -.6, d0: 10.4, d1: 9.6 }); });
  add('ready', n('ready'), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .5, talk: 1, lid: .3, low: .2, smile: .6, gx: .5, hy: .2, R: [.7, 1.55, .75], kr: 'open', L: [-.3, 1.25, .5], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.2, d1: 6.2 }); });
  add('ten1', w('ten', 1), (t, u, lt) => { fr(t, { open: talk(t), lid: .42, low: .3, gx: -.55, gy: .1, smile: .15 }); return fc(u, { d0: 6.2, d1: 5.4 }); });
  add('ten2', n('ten'), (t, u, lt) => { const a = back(0, .25, lt); JAR.visible = true; show('you', t, { x: YX, z: YZ, ry: .5, lid: .3, low: .2, smile: .4, gx: .5, hy: .15, R: [.82, lerp(1.7, 1.98, a), .55], kr: 'fist', L: [-.35, 1.25, .5], kl: 'fist', noblink: 1 }); fr(t, { lid: .5, low: .32, gx: -.55, gy: .05, open: .04, smile: .2 }); return cu(YX, YZ, u, { d0: 7.6, d1: 6.6, lx: .45 }); });
  add('curl1', w('curl', 1), (t, u, lt) => { JAR.visible = true; const a = Math.pow(Math.sin(lt * 7) * .5 + .5, 1); show('you', t, { x: YX, z: YZ, ry: .5, lid: .3, low: .3, smile: .2, gx: .5, gy: -.1, lean: .08, R: [.72, lerp(1.45, 2.2, a), .55], kr: 'fist', L: [-.35, 1.25, .5], kl: 'fist', hz: .03, noblink: 1 }); fr(t, { lid: .5, low: .32, gx: -.55, gy: .05, open: .04, smile: .2 }); return two(u, { x: -.8, d0: 9.6, d1: 8.8 }); });
  add('curl2', n('curl'), (t, u, lt) => { JAR.visible = true; const a = Math.pow(Math.sin(lt * 8) * .5 + .5, 1); show('you', t, { x: YX, z: YZ, ry: .5, lid: .3, low: .3, smile: .25, gx: .5, gy: -.12, hy: .15, R: [.7, lerp(1.5, 2.25, a), .58], kr: 'fist', L: [-.35, 1.25, .5], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.8, d1: 6.9, lx: .35 }); });
  add('burn', n('burn'), (t, u, lt) => { fr(t, { open: talk(t), lid: .85, low: .25, gx: -.5, gy: .12, smile: .05 }); return fc(u, { d0: 6.0, d1: 5.1, roll: .03 }); });
  add('burns', n('burns'), (t, u, lt) => { JAR.visible = true; const a = Math.pow(Math.sin(lt * 9) * .5 + .5, 1); show('you', t, { x: YX, z: YZ, ry: .5, talk: 1, lid: .42, low: .35, tilt: .12, smile: -.3, gx: .5, gy: -.05, R: [.7, lerp(1.6, 2.2, a), .56], kr: 'fist', L: [-.35, 1.3, .55], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.0, d1: 6.0, lx: .3 }); });
  add('proud', n('proud'), (t, u, lt) => { fr(t, { lid: .48, low: .35, gx: -.55, gy: .12, open: .08, smile: .5 }, { hop: .02 * Math.exp(-lt * 5) }); return { ...fc(u, { d0: 6.2, d1: 5.3 }), ...PINK }; });
  add('shake1', w('shake', 1), (t, u, lt) => { SHK.visible = true; show('you', t, { x: YX, z: YZ, ry: .42, lean: -.06, sq: .04, lid: .2, low: .25, hx: -.18, hy: .1, gx: .3, gy: .2, R: [.32, 1.93 + .06 * Math.sin(lt * 14), .72], kr: 'fist', L: [-.35, 1.25, .5], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.2, d1: 6.2, lx: .1 }); });
  add('shake2', n('shake'), (t, u, lt) => { const a = out(0, .5, lt); SHK.visible = true; show('you', t, { x: YX, z: YZ, ry: .5, lid: .3, low: .2, smile: .5, gx: .5, hy: .2, R: [.5, lerp(2.06, 1.96, a), .7], kr: 'fist', L: [-.35, 1.25, .5], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.2, d1: 6.3 }); });
  add('sip', n('sip'), (t, u, lt) => { SHK.visible = true; show('you', t, { x: YX, z: YZ, ry: .5, talk: 1, lid: .3, low: .22, smile: .4, gx: .5, hy: .18, R: [.42, 1.99 + .03 * Math.sin(lt * 6), .84], kr: 'fist', L: [-.3, 1.25, .5], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 8.2, d1: 7.2 }); });
  add('greg1', w('greg', 1), (t, u, lt) => { const a = out(0, .8, lt); show('greg', t, { x: lerp(3.4, GX, a), z: GZ, ry: -.45, step: lt * 10 * (1 - a), lid: .5, low: .45, smile: .1, gx: -.4, hy: -.1, L: [-.35, 1.25, .7], R: [.35, 1.25, .7], kl: 'fist', kr: 'fist' }); show('you', t, { x: YX, z: YZ, ry: .5, lid: .3, smile: .3, gx: .4, R: [.7, 1.55, .7], kr: 'fist', L: [-.35, 1.25, .5], kl: 'fist' }); fr(t, { lid: .55, gx: -.7, gy: .05, open: .04, smile: .15 }, { open: 1 }); return wide(u, { x: .1, d0: 13.8, d1: 13.0 }); });
  add('greg2', n('greg'), (t, u, lt) => { show('greg', t, { x: GX, z: GZ, ry: -.45, lid: .52, low: .45, smile: -.05, gx: -.5, gy: .05, brow: .2, hy: -.2, hx: .05, L: [-.4, 1.2, .55], R: [.4, 1.2, .55], kl: 'fist', kr: 'fist' }); return cu(GX, GZ, u, { d0: 7.4, d1: 6.5 }); });
  add('gym', n('gym'), (t, u, lt) => { show('greg', t, { x: GX, z: GZ, ry: -.45, talk: 1, lid: .5, smile: -.05, gx: -.5, hy: -.15, brow: .15, R: [.5, 1.4, .68], kr: 'open', L: [-.4, 1.2, .5], kl: 'fist', noblink: 1 }); return cu(GX, GZ, u, { d0: 7.2, d1: 6.3 }); });
  add('train', n('train'), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .38, talk: 1, lid: .3, low: .25, smile: .45, gx: .35, hy: .15, R: [.62, 1.6, .72], kr: 'open', L: [-.3, 1.25, .5], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.2, d1: 6.2 }); });
  add('hour', n('hour'), (t, u, lt) => { show('greg', t, { x: GX, z: GZ, ry: -.45, talk: 1, lid: .56, smile: 0, gx: -.45, hy: -.12, brow: .25, R: [.45, 1.45, .66], kr: 'open', L: [-.4, 1.2, .5], kl: 'fist', noblink: 1 }); return cu(GX, GZ, u, { d0: 7.6, d1: 6.7 }); });
  add('push1', w('push', 1), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .18, talk: 1, lid: .28, low: .25, smile: .2, gx: .4, hy: .1, R: [1.0, 1.82, .35], kr: 'point', L: [-.35, 1.25, .5], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.2, d1: 6.2 }); });
  add('push2', n('push'), (t, u, lt) => { fr(t, { lid: .5, low: .35, gx: -.58, gy: .1, open: .04, smile: .22 }); return fc(u, { d0: 6.4, d1: 5.5 }); });
  add('rival1', w('rival', 1), (t, u, lt) => { const s = ss(0, .6, lt); show('greg', t, { x: GX, z: GZ, ry: -.4, lid: .55, smile: .1, gx: -.4, L: [-.35, 1.3, .7], R: [.35, 1.3, .7], kl: 'fist', kr: 'fist' }); fr(t, { lid: .5, low: .3, gx: lerp(-.55, .55, s), gy: .05, open: .04, smile: .25 }, { open: 1 }); return { pos: [.9, 3.05, lerp(10.6, 9.8, u)], look: [.9, 2.25, -.9], focus: 8.6, at: [.9, 0, -.9], fov: 34 }; });
  add('rival2', n('rival'), (t, u, lt) => { show('greg', t, { x: GX, z: GZ, ry: -.45, lid: .55, smile: -.1, gx: -.45, gy: -.05, brow: .35, hy: -.15, L: [-.35, 1.25, .6], R: [.35, 1.25, .6], kl: 'fist', kr: 'fist' }); fr(t, { lid: .55, gx: .55, gy: .08, open: .05, smile: .3 }); return two(u, { x: .85, ly: 2.55, y: 3.15, d0: 11.0, d1: 10.2 }); });
  add('form1', w('form', 1), (t, u, lt) => { CHZ2.visible = true; const a = Math.pow(Math.sin(lt * 8) * .5 + .5, 1); show('greg', t, { x: GX, z: GZ, ry: -.5, lid: .5, smile: .2, gx: -.4, gy: -.1, R: [.75, lerp(1.45, 2.2, a), .55], kr: 'fist', L: [-.4, 1.2, .5], kl: 'fist', noblink: 1 }); return cu(GX, GZ, u, { d0: 7.2, d1: 6.4, lx: .3 }); });
  add('form2', n('form'), (t, u, lt) => { fr(t, { lid: .55, low: .3, gx: .55, gy: .08, open: .06, smile: .35 }); return { ...fc(u, { d0: 6.3, d1: 5.4 }), ...PINK }; });
  add('jealous', n('jealous'), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .3, talk: 1, lid: 1.0, low: .1, tilt: -.1, smile: -.5, gx: .45, hy: .15, brow: .5, sq: .05, L: [-.55, 1.9, .78], R: [.55, 1.9, .78], kl: 'open', kr: 'open', noblink: 1 }); return { ...cu(YX, YZ, u, { d0: 7.0, d1: 5.9 }), ...RED }; });
  add('serious1', w('serious', 1), (t, u, lt) => { fr(t, { open: talk(t), lid: .42, low: .42, gx: -.55, gy: .08, smile: 0 }); return fc(u, { d0: 6.0, d1: 5.1, roll: .02 }); });
  add('serious2', n('serious'), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .5, lid: .55, low: .2, tilt: .06, smile: 0, gx: .5, gy: .05, lean: .2, hx: .08, hy: .22, L: [-.3, 1.35, .8], R: [.3, 1.35, .82], kl: 'fist', kr: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.6, d1: 6.6, lx: .2 }); });
  add('yes1', w('yes', 1), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .5, talk: 1, lid: .34, low: .5, tilt: .18, brow: .4, smile: -.05, gx: .5, hy: .2, L: [-.18, 1.62, .78], kl: 'open', R: [.55, 1.6, .72], kr: 'fist', noblink: 1 }); return { ...cu(YX, YZ, u, { d0: 7.0, d1: 6.0 }), ...PINK }; });
  add('yes2', n('yes'), (t, u, lt) => { fr(t, { lid: .62, low: .3, gx: -.55, gy: .12, open: .05, smile: .5 }, { hop: .03 * Math.exp(-lt * 4) }); return fc(u, { d0: 6.2, d1: 5.2, roll: -.02 }); });
  add('lean', n('lean'), (t, u, lt) => { JAR.visible = true; show('you', t, { x: YX, z: YZ, ry: .5, lid: .3, low: .35, gx: .5, gy: .1, hy: .2, lean: .1, R: [.7, 2.02 + .03 * Math.sin(lt * 22), .55], kr: 'fist', L: [-.3, 1.3, .55], kl: 'fist', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.0, d1: 6.0, lx: .25 }); });
  add('one1', w('one', 1), (t, u, lt) => { fr(t, { open: talk(t), lid: .36, low: .3, gx: -.55, gy: .1, smile: .1 }); return fc(u, { d0: 6.0, d1: 5.2 }); });
  add('one2', n('one'), (t, u, lt) => { fr(t, { open: talk(t), lid: .26, low: .28, gx: -.55, gy: .14, smile: .05 }); return fc(u, { d0: 5.8, d1: 5.0, roll: .03 }); });
  add('cant', n('cant'), (t, u, lt) => { JAR.visible = true; const a = Math.pow(Math.sin(lt * 10) * .5 + .5, 1); show('you', t, { x: YX, z: YZ, ry: .5, talk: 1, lid: .36, low: .45, tilt: .14, smile: -.7, gx: .5, gy: -.05, lean: .08, R: [.7, lerp(1.55, 2.05, a), .56], kr: 'fist', L: [-.35, 1.3, .6], kl: 'open', noblink: 1 }); return cu(YX, YZ, u, { d0: 7.0, d1: 5.9, lx: .25 }); });
  add('twist1', w('twist', 1), (t, u, lt) => { fr(t, { open: talk(t), lid: .55, low: .42, gx: -.5, gy: .05, smile: -.06 }); return fc(u, { d0: 6.0, d1: 5.1 }); });
  add('twist2', w('twist', 2), (t, u, lt) => { const a = ss(0, .5, lt); show('you', t, { x: YX, z: YZ, ry: .5, lid: 1.0, low: .05, tilt: .1, gx: .5, gy: .1, open: .35, mw: .9, lean: -.08, sq: .05, L: [-.5, 1.85, .78], R: [.5, 1.85, .78], kl: 'open', kr: 'open', noblink: 1 }); fr(t, { lid: .58, low: .4, gx: -.45, gy: .05, open: .04, smile: .04 }, { open: a }); return two(u, { x: -.5, d0: 10.6, d1: 9.8 }); });
  add('twist3', n('twist'), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .5, lid: .72, low: .4, tilt: .16, smile: -.4, gx: .5, gy: .05, lean: -.04, L: [-.35, 1.25, .5], R: [.35, 1.25, .5], kl: 'fist', kr: 'fist' }); fr(t, { lid: .58, low: .4, gx: -.45, gy: .05, open: .04, smile: .05 }, { open: 1 }); return wide(u, { x: -.35, y: 3.1, d0: 12.8, d1: 12.0 }); });
  add('quiet1', w('quiet', 1), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .62, lid: .6, low: .4, tilt: .12, smile: -.3, gx: .5, gy: .1, lean: .06, hx: .05, hy: .2, L: [-.3, 1.25, .5], R: [.3, 1.25, .5], kl: 'fist', kr: 'fist' }); fr(t, { lid: .7, low: .45, gx: -.6, gy: -.15, open: .02, smile: -.1 }, { open: 1 }); return two(u, { x: -.65, d0: 9.6, d1: 8.8 }); });
  add('quiet2', n('quiet'), (t, u, lt) => { fr(t, { lid: .7, low: .45, gx: -.6, gy: -.15, open: .02, smile: -.1 }, { open: 1 }); return two(u, { x: -.25, d0: 9.6, d1: 8.8 }); });
  add('truth', n('truth'), (t, u, lt) => { show('you', t, { x: YX, z: YZ, ry: .5, talk: 1, lid: .5, low: .4, tilt: .14, smile: -.5, gx: .5, gy: .05, hy: .2, L: [-.3, 1.25, .5], kl: 'fist', noblink: 1 }); return { ...cu(YX, YZ, u, { d0: 7.0, d1: 6.0 }), ...BLUE }; });
  add('used1', w('used', 1), (t, u, lt) => { fr(t, { open: talk(t), lid: .6, low: .42, gx: -.55, gy: .08, smile: 0 }); return fc(u, { d0: 6.2, d1: 5.2 }); });
  add('used2', n('used'), (t, u, lt) => { CHZ.visible = true; show('you', t, { x: YX, z: YZ, ry: .5, lid: .45, low: .42, tilt: .1, smile: -.25, gx: .45, gy: -.35, hy: .15, lean: .06, R: [.62, 1.75, .72], kr: 'open', L: [-.3, 1.3, .55], kl: 'fist' }); return cu(YX, YZ, u, { d0: 7.4, d1: 6.6, lx: .2 }); });
  add('late1', w('late', 1), (t, u, lt) => { fr(t, { open: talk(t), lid: .55, low: .3, gx: -.55, gy: .1, smile: .36 }); return { ...fc(u, { d0: 6.2, d1: 5.3 }), ...PINK }; });
  add('late2', n('late'), (t, u, lt) => { fr(t, { lid: .58, low: .3, gx: -.55, gy: .1, open: .08, smile: .42, wink: 1 }); return fc(u, { d0: 6.0, d1: 5.1, roll: -.03 }); });
  add('last', tl.duration + .1, (t, u, lt) => { JARP.visible = true; JARP.scale.setScalar(.95); JARP.position.set(.3, 1.78, FZ + .55); JARP.rotation.set(0, .25, .05); show('you', t, { x: -1.15, z: -.15, ry: .38, lean: .16, lid: .32, low: .35, tilt: .1, smile: .3, gx: .5, gy: -.15, R: [.9, 1.75, .82], kr: 'open', L: [-.35, 1.25, .5], kl: 'fist' }); fr(t, { lid: .62, low: .3, gx: -.5, gy: -.1, open: .06, smile: .4 }, { open: 1 }); return two(u, { x: -.55, d0: 10.4, d1: 9.6 }); });
  return st.finish({ props: [F.g, JAR, JARP, SHK, CHZ, CHZ2, CHZ0, SHK0], sets: { kitchen: KIT } });
}
