# How to draw the shots

Open `episodes/01-self-checkout/shots.js` and read it next to its script. It is the standard for pace, acting and framing. `./geeked draft NAME` writes a first version with the cuts in the right places; you rewrite every shot so **the picture shows the thing the line says**.

```js
add('name', n('lineid'), (t, u, lt) => { ...; return camera; });
```
A shot lasts until the time you give: `w('id', 2)` is when caption 2 of that line starts (counting from 0), `n('id')` is the end of the line. `t` = seconds in the video, `u` = 0 to 1 through the shot, `lt` = seconds since the cut. Everything is worked out from these. Never use `Math.random`, `Date` or anything that remembers the last frame.

## Rules
- A cut every 1.0 to 1.6 s, never over 2.9 s. First cut by 2.5 s. The first picture is already moving, close on your sleepy face.
- Never the same picture twice. Go close, wide, close. Cut on the punch word and change the face on the same frame.
- Snap, then hold: `back(0, .25, lt)` jumps to a pose with a bounce; then only small movement.
- Keep faces in the top 60% of the frame. Captions sit at 72% down: never put a hand, prop or sign that matters there.
- Hands touch what they hold, feet stay on the floor (`y: 0`), and a prop is in the scene before it is used.
- People who share a shot stand at least 2.3 apart and turn towards each other with `ry`.

## People: `show('you', t, { ... })`
Ready: `you`, `greg`, `granny`, `c1` blond spikes, `c2` bun, `c3` beard and beanie, `c4` red curls and glasses, `c5` cap and beard. A person is 4 tall, with the face at y 2.9.

| Setting | What it does |
|---|---|
| `x y z ry` | place on the floor, and turn (`ry` above 0 faces screen right) |
| `lid` / `low` | upper lid 0 shut, .3 sleepy, 1 wide / lower lid 0 to 1. Shock is both at 1 |
| `gx gy` | eyes right(+) left(-), up(+) down(-), about -.8 to .8 |
| `tilt` | -.2 angry, .24 sad |
| `brow` | brows up, 0 to 1 |
| `talk: 1` | the mouth follows the voice. Use it only for the person speaking, never for the narrator's lines |
| `open smile mw` | mouth open 0 to 1, smile -1 to 1, mouth width |
| `hx hy hz` | head down(+), turned right(+), tilted |
| `lean` | body forward(+) or back(-) |
| `L R` | where the hands go, `[x, y, z]` from the body: `L` is screen left (x below 0). Chest is y 1.4, face 2.3, z .8 is in front. They reach about 1 from the shoulder |
| `kl kr` | hand shape: `'open'` `'fist'` `'point'` |
| `step` | walking: `step: lt * 12`, and change `x` or `z` too |
| `sq` `noblink` | squash, and no blinking (use on shocks) |

New people: `stage({ scene, tl, people: { boss: { skin: '#e8a67c', iris: '#2f7fe0', hair: '#2b1813', hairType: 'spikes', top: '#ff5b8d', hood: false, pants: '#2b2c55', shoes: '#fff', seed: 21, rest: { lid: .5, low: .5 } } } })`. `hairType`: curls, perm, spikes, bun, none. Extras: `beard` `stache` `glasses: '#hex'` `cap: '#hex'` `capText` `beanie: '#hex'` `apron: '#hex'` `tag: 'NAME'` `pearls` `lashes` `chain: 'G'` `size: .9`.

Put something in a hand: `P.you.grip(1).add(thing)` (1 = screen right, -1 = left), then list it in `props`.

## Cameras
- `cu(x, z, u, { d0: 7.2, d1: 6.2 })` pushes in on someone at x, z. 5.5 face only, 7 head, 9 waist up (add `y: 2.25`). Also `roll: .05`, `sh: shake(t, .05)`, `e: u => out(0, .5, u)` for a fast push.
- `wide(u, { x: 0, d0: 14.5, d1: 13.3 })` for two people or a place.
- Or your own: `{ pos, look, focus, at, fov }`. `focus` is the distance that is sharp, `at` is where the light aims.
- Add a mood: `{ ...cu(0, 0, u), ...PINK }`. `PINK` love and smugness, `BLUE` sad, `RED` shock and rage, `NIGHT` outside at night.

## Places (`src/sets.js`) and props (`src/props.js`)
`room(scene, { sign, floor: [a, b], wall, dot, trim, posters: [['TWO', 'LINES']], window: 'night' })`, `street(scene, { front: 'PIZZA', wall, awning, day: true })`.
Give them to `st.finish({ props: [...], sets: { gym: R, street: S } })`. The first set is used unless a shot returns `set: 'street'`.

`table counter chair sofa bed door(colour, 'TEXT') plant cup car banana phone heart screenBox('TEXT', {w, h}) paper('LINE\nLINE') face({lashes: 1})`. Build each once at the top, `scene.add(it)`, list it in `props`, and in a shot set `it.visible = true` and its position. Furniture that never moves can be added to the set: `R.add(sofa)`.

**An object that is a character** gets `face()`: build the object from `box`, `cyl` and `ball` (see `kiosk()` in episode 1's `world.js`), add the face just in front of it, and call `f.set({ lid, gx, gy, open: talk(t), smile, blush, wink })` in the shot. `hearts(t, x, y, z, 9)` floats hearts around a point.

New props go in the episode's own `world.js`: rounded, chunky, toy-like, bright flat colour, `clay()` for soft things and `plastic()` for shiny ones, signs with `sign()`. No thin lines, no realism, no pictures from the internet.

## Look before you ask a reviewer
`./geeked look NAME 3.2,7.5` draws single pictures. Open them. Then `./geeked stills NAME` draws every shot on sheets.
