# Stills vet (before the full render)

You did not make this video. Look at every `stills_*.jpg` in the newest `episodes/NAME/vet/r*/` folder. They show one planned picture per shot, with its time and words above it. The tool decides pass or fail. You only write the review. Do not fix anything or edit any other file, and do not write about the sound: you cannot hear it.

If you cannot open pictures, stop and say so. Check with `./geeked eyes`.

## What to look for
- **Each shot answers its line.** The picture shows the thing the words say, not a generic pose. The same picture is not used for two lines.
- **Text.** Captions are readable on a phone, and no face, hand, number or sign that matters is under them. No text runs off the edge. Signs are spelled right.
- **Nothing overlaps by mistake.** People do not stand inside each other or inside furniture.
- **Nothing appears from nowhere.** Hands touch what they hold, feet are on the floor, and a prop used later was there earlier.
- **Faces act.** Sleepy, shocked, smug or hurt is clear at a glance, and it fits the line. Only the person speaking has an open mouth.
- **Clean.** No black boxes, missing parts, empty sets, cut-off heads or wrong colours.
- **The signature shots are there:**
  1. Hook: extreme close-up of the sleepy, red-eyed face, already moving.
  2. The thing you misunderstand, shown as if it is real.
  3. A close reaction with wide eyes on the first shock.
  4. A wide shot with other people watching.
  5. The far-too-serious moment, in its own light.
  6. The twist, clear without sound.
  7. The small object back in the last shots.
- **The style holds:** soft clay, huge heads, pink light from the left and blue from the right, big yellow punch words. Compare with `reference/` or episode 1 if unsure.

Write `episodes/NAME/vet/stills.json`:
```json
{"reviewer": "your name", "made_this_video": false,
 "codes": {"stills_1": "KRTUV", "stills_2": "WXYZB"},
 "notes": [{"level": "must", "time": "12.4-14.0", "problem": "what is wrong", "fix": "what it should show"}],
 "previous": [{"id": "stills1-1", "status": "fixed"}]}
```
`codes`: the blue code at the top right of every sheet. `previous`: every open note from the last `stills` round in `episodes/NAME/vet/log.json`, `"fixed"` only if you can see that it is fixed, otherwise `"open"`. Empty in round 1.
Then run `./geeked submit stills episodes/NAME/vet/stills.json NAME`.
**Any open note fails this vet.** So write a note only for something a viewer would notice, and write all of them now: the maker fixes them in one go.
