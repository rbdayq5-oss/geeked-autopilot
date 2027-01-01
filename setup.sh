#!/usr/bin/env bash
# Installs everything on a Linux cloud computer or a Mac. Safe to run again: finished parts are skipped. Nothing here needs an account.
set -e; cd "$(dirname "$0")"; export PATH="$HOME/.local/bin:$PWD/.bin:$PATH"; say(){ echo "== $*"; }
SUDO=; [ "$(id -u)" = 0 ] || { command -v sudo >/dev/null && sudo -n true 2>/dev/null && SUDO="sudo -n"; }
if [ "$(uname)" = Linux ]; then
  miss=; command -v ffmpeg >/dev/null || miss="ffmpeg"; command -v gcc >/dev/null || miss="$miss build-essential"; command -v curl >/dev/null || miss="$miss curl ca-certificates"
  [ -z "$miss" ] || { say "system tools:$miss"; $SUDO apt-get update -qq && $SUDO apt-get install -y -qq $miss libsndfile1 >/dev/null; }
fi
for c in ffmpeg node npm curl; do command -v $c >/dev/null || { echo "$c is missing and could not be installed. Install it (node needs version 20 or newer), then run this again."; exit 1; }; done
command -v uv >/dev/null || { say "uv (Python installer)"; curl -LsSf https://astral.sh/uv/install.sh | sh >/dev/null; }
say "narrator environment"; [ -x .venv/bin/python ] || uv venv -q --python 3.11 .venv
if [ "$(uname)" = Linux ] && [ ! -e /dev/nvidia0 ]; then uv pip install -q --python .venv/bin/python --torch-backend cpu -r requirements.txt; else uv pip install -q --python .venv/bin/python -r requirements.txt; fi
say "side voices environment"; [ -x .venv-side/bin/python ] || uv venv -q --python 3.11 .venv-side; uv pip install -q --python .venv-side/bin/python kokoro-onnx==0.4.9 soundfile
mkdir -p models; B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s models/$f ] || { say "$f"; curl -fL --retry 4 -C - -o models/$f.part $B/$f && mv models/$f.part models/$f; }; done
say "3D drawing"; [ -d node_modules/three ] && [ -d node_modules/playwright ] || npm install --no-audit --no-fund --silent
if [ "$(uname)" = Linux ]; then $SUDO npx playwright install-deps chromium >/dev/null 2>&1 || echo "   (could not add browser system files; trying without)"; fi
npx playwright install chromium >/dev/null
say "narrator model (several GB the first time)"; .venv/bin/python - <<'P'
from chatterbox.tts import ChatterboxTTS
import torch; _l=torch.load; torch.load=lambda *a,**k:_l(*a,**{**k,"weights_only":False}); ChatterboxTTS.from_pretrained(device='cpu'); print('   ready')
P
./geeked doctor || true
echo "Setup is finished. Anything marked NO above still needs doing."
