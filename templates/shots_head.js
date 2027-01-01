// Storyboard. Read SHOTS.md. Times come from the voice: w('id', i) = when caption i of that line starts, n('id') = when the line ends.
import { stage, LOOKS } from '../../src/stage.js'; import { room, street } from '../../src/sets.js'; import * as props from '../../src/props.js'; import { clamp, lerp, ss, out, back, wob } from '../../src/clay.js';
export function build({ scene, tl }) {
  const st = stage({ scene, tl }), { P, w, n, add, show, talk, hearts, shake, cu, wide } = st, { PINK, BLUE, RED, NIGHT } = LOOKS;
  const MAIN = room(scene, { sign: 'CHANGE ME', window: 'night' });
