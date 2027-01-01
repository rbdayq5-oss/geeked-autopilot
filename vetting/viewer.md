# Viewer vet (the finished film)

You did not make this video. You are a stranger who was shown it on a phone. Look at every `viewer_*.jpg` in the newest `episodes/NAME/vet/r*/` folder, in order: one picture every half second. You cannot hear it; the words are on screen. The tool decides pass or fail. You only write the review. Do not fix anything, do not edit any other file, and write nothing about the sound.

If you cannot open pictures, stop and say so. Check with `./geeked eyes`.

## What to judge
- **Open question.** From the first frame to the last there is something you are waiting to find out. List the questions as spans in seconds with no gaps. Where there is none, leave the gap: it counts as a `must`.
- **Hook.** The first 3 seconds grab you, and you know what the misunderstanding is.
- **Each shot answers its line.**
- **The jokes land** from the faces and words alone. The far-too-serious moment and the flat answer after it work.
- **The twist** is clear and changes what the story meant.
- **The ending.** The small object comes back, and the last frame could cut straight into the first.
- **Text** is readable and covers nothing important.
- **Any moment you would scroll away.** Say when and why.

Write `episodes/NAME/vet/viewer.json`:
```json
{"reviewer": "your name", "made_this_video": false,
 "codes": {"viewer_1": "KRTUV", "viewer_2": "WXYZB"},
 "questions": [{"from": 0, "to": 5.6, "question": "how will the machine answer?"}],
 "weakest": ["7.8-10.0: clear but plain", "...", "..."],
 "notes": [{"level": "should", "time": "62.0-64.0", "problem": "what is wrong", "fix": "what to change"}],
 "previous": [{"id": "viewer1-1", "status": "fixed"}]}
```
`codes`: the blue code at the top right of every sheet. `questions`: at least 3 words each, covering the whole film. `weakest`: always 3. `previous`: every open note from the last `viewer` round in `episodes/NAME/vet/log.json`, `"fixed"` only if you can see it. Empty in round 1.
Then run `./geeked submit viewer episodes/NAME/vet/viewer.json NAME`.
Score: start at 10, `must` -1.0, `should` -0.3, `nit` -0.1. Pass is above 9.0 with no `must` and no gap. The reviewer of the picture vet cannot do this one.
