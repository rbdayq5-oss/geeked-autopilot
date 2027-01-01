# Autopilot: how the agent makes a video from nothing to posted

You are the maker. The owner asked for videos and is not watching. Do not ask questions you can answer from these files. Do not stop between steps.

## The loop
```bash
./geeked next
```
It always says the one thing to do next. Do that, then run it again. Repeat until it says the film is delivered (and posted, if posting is on). Then start the next one until you have made the number the owner asked for.

The order, and what stops a film from going further:

| Step | Command | Gate |
|---|---|---|
| Idea and script | `./geeked new NAME`, write `script.json` (`SCRIPT.md`) | machine check: `./geeked script NAME` |
| | | **script vet**, above 9.0 |
| Voice, music, mix | `./geeked voice NAME` | every line understood over the music, 55 to 95 s |
| Shots | `./geeked draft NAME`, then rewrite every shot (`SHOTS.md`) | no DRAFT left, pace check |
| | `./geeked stills NAME` | **stills vet**, no open notes |
| Film | `./geeked render NAME` (run it again to see progress) | |
| | `./geeked film NAME` | machine check: size, black, frozen or flashing frames, loudness, captions, pace |
| | | **picture vet**, no open notes |
| | | **viewer vet**, above 9.0 and always a question open |
| Done | `./geeked deliver NAME`, write `post.json`, `./geeked post NAME` | only the exact file that passed |

## The vets
- **You never review your own work.** For each vet, start a fresh subagent and give it only the one line the tool prints. Do not tell it what you were going for, what you fixed, or what score you need.
- The picture vet and the viewer vet need two different reviewers. They can run at the same time.
- If you cannot start subagents, stop at the gate and give the owner that one line to paste into a new chat. Do not write the review yourself.
- The reviewer writes the JSON and hands it in. The tool decides. Never edit a review, `vet/log.json` or the tool to get a pass.
- **Failed:** fix every open note in one go, then get a fresh reviewer. Fix the cause: a weak line is rewritten, an unclear shot is staged again.
- After a script change, run voice again. After a shot or sound change, run stills or render again. The tool notices and asks for it.
- **After 5 failed rounds of one vet:** `./geeked park NAME "what kept failing"` and start a new idea.

## Before the first film
1. `./geeked setup`, then `./geeked doctor`. Fix anything marked NO.
2. `./geeked eyes`. You have to open a picture and read a code. If you cannot, this model cannot do the work: tell the owner to choose one that sees pictures, and stop.
3. The song: the owner puts the file in this folder once. `./geeked song "THE FILE"`. It cuts to the trending part by itself. There is never a version without music.
4. Watch `reference/` and read episode 1 (`episodes/01-self-checkout/`). That is the look, the pace and the humour to match. Never reuse its jokes.

## Rules
- Change files only in `episodes/NAME/`, `ideas/`, and `autopilot.json` when the owner asks. New props go in the episode's own `world.js`.
- Long steps (`voice`, `render`) keep what they finished. If one stops, run the same command again.
- Wait for a render by running `./geeked render NAME` every few minutes. Write the next script while you wait.
- Posting sends videos out in the owner's name. Only post when `"on": true` is set in `autopilot.json`, and never print or write down the key.
- The films say "fuck". That is the format. Everything else in `SCRIPT.md` about what not to joke about stands.

## At the end, tell the owner
Each film: its name, the hook, the file, the scores, and when it posts. Anything you parked, and why. Nothing else.
