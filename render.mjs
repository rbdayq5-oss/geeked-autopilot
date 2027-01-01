// node render.mjs stills <0.5,3 | shots> outdir [samples] | node render.mjs video out.mp4 [samples] [workers]
// EP=<episode>. Works on a Mac (Metal), a Linux box with a graphics card, or a plain cloud box (software drawing).
// SHARD=2/8 makes only that share of the pieces, so several computers can split one video.
// The video is made in 2-second pieces kept in out.mp4.parts/. If a run is stopped, run the same command again: finished pieces are kept.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), EP = process.env.EP || '01-self-checkout', FPS = 24;
const GL = process.env.GEEKED_GL || (process.platform === 'darwin' ? 'metal' : fs.existsSync('/dev/nvidia0') ? 'gl-egl' : 'swiftshader');
const SCALE = +(process.env.GEEKED_SCALE || (GL === 'swiftshader' ? .667 : 1)); // 3D drawing size
const args = GL === 'swiftshader' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--enable-gpu', '--ignore-gpu-blocklist', `--use-angle=${GL}`];
if (process.platform === 'linux') args.push('--no-sandbox', '--disable-dev-shm-usage');
const ty = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.resolve(ROOT, '.' + path.posix.normalize('/' + decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(ROOT + path.sep)) return r.writeHead(403).end(); fs.readFile(p, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': ty[path.extname(p)] || 'application/octet-stream' }).end(d)); }); await new Promise(k => srv.listen(0, '127.0.0.1', k));
const [mode, a, b, n, w] = process.argv.slice(2), errors = [];
const br = await chromium.launch({ channel: 'chromium', args }).catch(() => chromium.launch({ args }));
const open = async s => { const p = await br.newPage({ viewport: { width: 540, height: 960 } }); p.setDefaultTimeout(0); const bad = x => { errors.push(x); console.log('[page error]', x); };
  p.on('console', m => ['error', 'warning'].includes(m.type()) && !/favicon/.test(m.location().url) && !/ReadPixels|GPU stall|swiftshader|software WebGL/i.test(m.text()) && console.log('[page]', m.text().slice(0, 600))); p.on('pageerror', e => bad(e.stack?.slice(0, 600) || String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?ep=${EP}&n=${s}&scale=${SCALE}`); const t0 = Date.now(); while (!await p.evaluate(() => !!window.ready)) { if (errors.length) { await br.close(); srv.close(); process.exit(1); } if (Date.now() - t0 > 240000) throw new Error('the page did not start'); await new Promise(r => setTimeout(r, 100)); } return p; };
const ff = (args, io = 'inherit') => spawn('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: [io, 'inherit', 'inherit'] }), closed = p => new Promise((r, x) => p.on('close', c => c ? x(new Error('ffmpeg failed')) : r()));
if (mode === 'list') { const p = await open(1); console.log(JSON.stringify(await p.evaluate(() => SHOTS))); await br.close(); srv.close(); process.exit(0); }
else if (mode === 'patch') {
  const S = +(w || 20), names = new Set((n || '').split(',').map(x => x.trim()).filter(Boolean));
  const probe = await open(1), D = await probe.evaluate(() => DURATION), shots = await probe.evaluate(() => SHOTS); await probe.close();
  const F = Math.round(D * FPS), P = 48, N = Math.ceil(F / P), sel = shots.filter(s => names.has(s[2]));
  if (!sel.length || sel.length !== names.size) { console.log('Unknown shot name. Shots: ' + shots.map(s => s[2]).join(', ')); await br.close(); srv.close(); process.exit(1); }
  const K = [...new Set(sel.flatMap(s => { const a = Math.round(s[0] * FPS), b = Math.max(a + 1, Math.round(s[1] * FPS)), k0 = Math.floor(a / P), k1 = Math.floor((b - 1) / P); return [...Array(Math.max(0, k1 - k0) + 1).keys()].map(i => k0 + i); }))].filter(k => k >= 0 && k < N).sort((x, y) => x - y);
  const dir = b + '.parts'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const name = k => path.join(dir, `${String(k).padStart(3, '0')}.mp4`), todo = [...K], T = Date.now(), WK = +(process.env.WORKERS || (GL === 'swiftshader' ? Math.max(1, Math.floor(os.cpus().length / 4)) : 3));
  console.log(`${N} pieces, redraw ${K.length}: ${K.join(',')}, ${S} samples, ${WK} workers, ${GL}`);
  await Promise.all([...Array(Math.min(WK, todo.length))].map(async () => { const p = await open(S); let k; while ((k = todo.shift()) !== undefined) { const tmp = name(k).replace(/\.mp4$/, '.tmp.mp4'), e = ff(['-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], 'pipe'), end = closed(e);
      for (let f = k * P; f < Math.min(F, (k + 1) * P); f++) { const d = Buffer.from(await p.evaluate(t => grab(t, .97), f / FPS), 'base64'); if (!e.stdin.write(d)) await new Promise(r => e.stdin.once('drain', r)); } e.stdin.end(); await end; fs.renameSync(tmp, name(k)); console.log(`redrew piece ${k} (${Math.min(F, (k + 1) * P) - k * P} frames), ${((Date.now() - T) / 1000).toFixed(0)}s`); } }));
  if (errors.length) { console.log('The page had errors, so no video was made.'); process.exit(1); }
  const inputs = ['-i', a], fg = [], parts = []; let seg = 0, cur = 0, inp = 1;
  for (const k of K) { const f0 = k * P, f1 = Math.min(F, (k + 1) * P); if (f0 > cur) { fg.push(`[0:v]trim=start_frame=${cur}:end_frame=${f0},setpts=PTS-STARTPTS[v${seg}]`); parts.push(`[v${seg}]`); seg++; } inputs.push('-i', name(k)); fg.push(`[${inp++}:v]setpts=PTS-STARTPTS[v${seg}]`); parts.push(`[v${seg}]`); seg++; cur = f1; }
  if (cur < F) { fg.push(`[0:v]trim=start_frame=${cur}:end_frame=${F},setpts=PTS-STARTPTS[v${seg}]`); parts.push(`[v${seg}]`); seg++; }
  fg.push(`${parts.join('')}concat=n=${seg}:v=1:a=0,format=yuv420p[out]`);
  await closed(ff([...inputs, '-filter_complex', fg.join(';'), '-map', '[out]', '-r', String(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', b]));
  fs.rmSync(dir, { recursive: true, force: true }); console.log('patched', F, 'frames in', ((Date.now() - T) / 1000).toFixed(0), 's'); await br.close(); srv.close(); process.exit(0);
}
else if (mode === 'stills') { fs.mkdirSync(b, { recursive: true }); const p = await open(n || 16); const shots = await p.evaluate(() => SHOTS); if (a === 'shots') fs.writeFileSync(path.join(b, 'shots.json'), JSON.stringify(shots)); const ts = a === 'shots' ? shots.map(s => s[0] + (s[1] - s[0]) * .6) : a.split(',').map(Number), T = Date.now(); let i = 0;
  for (const t of ts) { fs.writeFileSync(path.join(b, `${String(i++).padStart(3, '0')}_${t.toFixed(2)}.jpg`), Buffer.from(await p.evaluate(t => grab(t), t), 'base64')); } console.log(ts.length, 'stills', ((Date.now() - T) / ts.length).toFixed(0), 'ms each', `(${GL})`); }
else { const S = +(b || 20), WK = +(n || (GL === 'swiftshader' ? Math.max(1, Math.floor(os.cpus().length / 4)) : 3)), probe = await open(1), D = await probe.evaluate(() => DURATION), shots = await probe.evaluate(() => SHOTS); await probe.close();
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]).sort(), key = crypto.createHash('sha256').update(`${S} ${SCALE}`);
  for (const f of [...walk(path.join(ROOT, 'src')), ...fs.readdirSync(path.join(ROOT, 'episodes', EP)).filter(f => /\.js$|timeline\.json$/.test(f)).sort().map(f => path.join(ROOT, 'episodes', EP, f))]) key.update(fs.readFileSync(f));
  const dir = a + '.parts', id = key.digest('hex'), F = Math.round(D * FPS), P = 48, N = Math.ceil(F / P), T = Date.now(); fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(dir + '/id') && fs.readFileSync(dir + '/id', 'utf8') !== id) for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f)); fs.writeFileSync(dir + '/id', id);
  const name = k => path.join(dir, `${String(k).padStart(3, '0')}.mp4`), [sk, sn] = (process.env.SHARD || '0/1').split('/').map(Number), todo = [...Array(N).keys()].filter(k => k % sn === sk && !fs.existsSync(name(k))), had = [...Array(N).keys()].filter(k => fs.existsSync(name(k))).length; let done = 0; console.log(`${N} pieces, ${had} already made, ${S} samples, ${WK} workers, ${GL}`);
  await Promise.all([...Array(Math.min(WK, todo.length))].map(async () => { const p = await open(S); let k; while ((k = todo.shift()) !== undefined) { const tmp = name(k).replace(/\.mp4$/, '.tmp.mp4'), e = ff(['-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], 'pipe'), end = closed(e);
      for (let f = k * P; f < Math.min(F, (k + 1) * P); f++) { const d = Buffer.from(await p.evaluate(t => grab(t, .97), f / FPS), 'base64'); if (!e.stdin.write(d)) await new Promise(r => e.stdin.once('drain', r)); } e.stdin.end(); await end; fs.renameSync(tmp, name(k)); done++; const s = (Date.now() - T) / 1000; console.log(`${had + done}/${N} pieces, ${s.toFixed(0)}s, about ${(s / done * (N - had - done) / 60).toFixed(1)} min left`); } }));
  if (errors.length) { console.log('The page had errors, so no video was made.'); process.exit(1); }
  if ([...Array(N).keys()].some(k => !fs.existsSync(name(k)))) { console.log(`share ${sk}/${sn} is done; the other pieces are made elsewhere`); process.exit(0); }
  fs.writeFileSync(dir + '/list.txt', [...Array(N).keys()].map(k => `file '${path.basename(name(k))}'`).join('\n')); await closed(ff(['-f', 'concat', '-safe', '0', '-i', dir + '/list.txt', '-c', 'copy', a])); fs.writeFileSync(a.replace(/\.mp4$/, '') + '.shots.json', JSON.stringify(shots)); fs.rmSync(dir, { recursive: true }); console.log('rendered', F, 'frames in', ((Date.now() - T) / 1000).toFixed(0), 's'); }
await br.close(); srv.close(); process.exit(errors.length ? 1 : 0);
