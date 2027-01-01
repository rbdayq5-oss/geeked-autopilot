# Running this in the cloud

## Speed
Cloud computers usually have no graphics chip, so drawing runs on the processor. `./geeked doctor` measures this computer and says how long one video takes. On a small one it can be several hours. Two ways to live with that:

1. **Leave it running.** Drawing runs in the background in small pieces. If the computer stops, the same command carries on.
2. **Let GitHub share the work.** Eight GitHub computers draw one eighth each.
   - Put this folder in a **private** GitHub repository, with this folder as the top level, and make sure the agent can push to it.
   - Set `"render": "github"` in `autopilot.json`. `./geeked render NAME` then sends the job and collects the film when it is ready.
   - Private repositories get a limited number of free minutes each month, enough for only a few videos. Check yours under GitHub, Settings, Billing.
   - The song, the models and the finished films are never uploaded (see `.gitignore`).

## Startup script
If the project has a startup script, set it to `bash setup.sh`, run from this folder. Finished parts are skipped.
It needs about 8 GB of memory and 15 GB of disk. The first run downloads several GB.

## Posting
Posting goes through [upload-post.com](https://www.upload-post.com). Their free plan does not include TikTok; the paid plan does. Check their current prices.

1. The owner makes an account, makes a profile there, and connects TikTok and Instagram to it.
2. The owner saves the key in the project's **Secrets** as `UPLOAD_POST_API_KEY`. Never paste it in the chat.
3. In `autopilot.json`:
```json
"post": {"on": true, "profile": "PROFILE NAME", "platforms": ["tiktok", "instagram"], "timezone": "America/New_York", "times": ["12:00", "18:00"]}
```
4. Test with `./geeked post NAME --dry-run`. It shows what would be sent and sends nothing.

Each film takes the next free time, so one batch can fill a week. Every post is labelled as AI-made. A film that did not pass every gate, or was changed afterwards, is refused.

## The song
"Voyage Voyage" is a commercial recording. TikTok or Instagram may mute, limit or block a video that has it in the file, above all on business accounts.
