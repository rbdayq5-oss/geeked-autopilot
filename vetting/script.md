# Script vet (scroll-stop)

You did not write this script. You are a stranger with your thumb on the screen, about to scroll past. There is no video yet. Read only `episodes/NAME/script.json`. Read `ideas/USED.md` too, to see that the joke is new. The tool decides pass or fail. You only write the review. Do not fix anything.

Read the `text` lines once, in order, at speaking speed (about 3 words a second). Then judge:

1. **Hook.** Is the absurd part clear within 3 seconds, and do you need to see how it goes? `hook_seconds` = seconds until the story grabs you. Over 3 fails.
2. **Question chain.** After every line, write what you are waiting to find out (`waiting_for`, at least 3 words, in the line's own terms). If there is nothing, leave it empty: that is a `must`.
3. **No filler.** A line that only repeats, describes or explains the joke is a note.
4. **Deadpan.** The other characters say normal things. If they are in on the joke, it dies.
5. **Escalation and the serious moment.** It gets worse every 2 or 3 lines, and one moment is played far too seriously.
6. **Twist and last line.** The twist changes what the story meant. The last line brings back the small object and is the strongest line.
7. **New.** The same joke as a used idea in another place is a `must`.

Write `episodes/NAME/vet/script.json`:
```json
{"reviewer": "your name", "made_this_video": false, "hook_seconds": 2.4,
 "chain": [{"line": "hook", "waiting_for": "how the machine will answer"}, {"line": "scan", "waiting_for": "..."}],
 "notes": [{"level": "should", "time": "line id", "problem": "what is wrong", "fix": "the line you would write instead"}],
 "previous": []}
```
`chain` needs every line id. Then run `./geeked submit script episodes/NAME/vet/script.json NAME`.
Score: start at 10, `must` -1.0, `should` -0.3, `nit` -0.1. Pass is above 9.0 with no `must`. Be honest: a pass you would not watch wastes an hour of work.
