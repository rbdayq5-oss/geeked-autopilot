# How to write the script

Read `episodes/01-self-checkout/script.json` first. It is the standard. Never reuse its jokes, its characters' lines or its twist.

## The idea
"You" are so geeked that you misunderstand ONE ordinary thing completely, and then treat it as real. Good ideas are:
- **Ordinary.** Everyone has seen it this month: a smoke alarm, a Roomba, a parrot, a drive-through speaker, a mannequin, a GPS voice.
- **One sentence.** A stranger gets the whole joke from the hook.
- **Playable.** Other people are there, and they answer normally, which makes it worse.
- **Drawable** with the people, sets and props in `SHOTS.md`. One main place, and at most one more at the end.

Write five hooks. Throw away the first one you thought of and anything close to `ideas/USED.md`. Keep the one that makes a picture in your head at once.
Keep it silly, never cruel. No real people, brands, races, religions, politics, minors, self-harm, or sexual content beyond light flirting.

## The shape (26 to 40 lines, 170 to 220 words, 58 to 85 seconds)
1. **Hook.** `You're so fucking geeked, you think ...` At most 16 words. The absurd part is already said by second 3.
2. **Commit.** You act as if it is real. Short present-tense sentences: "You scan one banana." Put the small object (`plant`) here.
3. **Deadpan world.** The thing and the people say normal things that fit your delusion by accident.
4. **Escalate** every 2 or 3 lines: a crowd, a rival, a secret, a price.
5. **Far too serious.** One moment played like a film drama ("Do you even love her?"), then a flat answer ("Sir, it's thirty cents.").
6. **Twist** (`twist` = the id of that line), in the last 45%. It changes what the story meant.
7. **Last line.** The small object comes back. End on the punch word, so the video loops straight into the hook.

## The question chain
After every line the viewer must be waiting for something. Before you answer one question, open the next. If a line can be cut and nothing is lost, cut it.

## The lines
- `who`: `N` narrator ("you" is always the main character), `Y` you speaking aloud, `M` the machine or object, `G` Greg or another man, `O` an older woman. Add letters in `cast` with a Kokoro voice: women `af_bella` `af_sky` `bf_emma`, men `am_adam` `am_michael` `bm_george`. `person` names who it is on screen; new people are described in `SHOTS.md`. `fx`: `speaker` for machines, `old` for an older voice.
- Mix them: no more than 3 narrator lines in a row.
- 3 to 9 words each, one thought each. Numbers as words ("thirty cents"). Avoid one-word lines: the voice garbles them.
- One or two more swears after the hook, on the biggest moments. Never more.

## The captions (`cap`)
- The same words as `text`, split into pieces of 1 to 3 words (4 is the limit), in order.
- `*` in front makes a piece, or one word inside it, big and yellow. Use it on the punch words, in at least half the lines.
- Star the swears on screen: `f**king`, `f**k`, `sh*t`. They are spoken in full.

Sounds are in `mix.json`: `["thud", "line.2", 0.05, -12]` = sound, line and caption number, delay in seconds, loudness. Names: beep buzz ding whoosh pop thud ring heart paper boing crunch scratch steps. Use about one per line: a whoosh on a big cut, a thud on a shock, a pop on a small joke. `phone` lists the line ids heard through a phone. `gap` is the pause after a line; give the funniest lines 0.3 to 0.45.
