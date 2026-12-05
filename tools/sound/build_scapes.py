#!/usr/bin/env python3
"""Make the soundscape loops in snd/scape/ from the source recordings.

Each loop is cut from the recording and its end is cross-faded into its start, so it repeats with no seam.
Levels are matched so sounds mix evenly. "ring" sounds (bowls, owl) are kept whole and played now and then.
Sources (cloned locally, all CC0 / public domain / Pixabay / CC BY, see brand/SOUND_CREDITS.md):
  noixer (CC0 freesound picks), brown-noise-library (Wikimedia, public domain), moodist public/sounds, muges ambientsounds.
Usage: python3 tools/sound/build_scapes.py /tmp/scapesrc.json   (id -> [path, seconds, channels])"""
import json, subprocess, sys, os, numpy as np
from scipy.io import wavfile
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../snd/scape')
SR = 44100
RING = {'bowldeep', 'bowl2', 'owl', 'bowlcrystal', 'bowllow', 'bowlbright'}
SKIP = {'birds': 5, 'waterfall': 5, 'nightrain': 10, 'jungle': 5, 'pacific': 60, 'bushwind': 30, 'luftrum': 5}
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float32) / 32768
def enc(x, dst, mono):
    tmp = '/tmp/_scape.wav'; wavfile.write(tmp, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    a = ['-ac', '1', '-b:a', '56k'] if mono else ['-ac', '2', '-b:a', '80k']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp] + a + [dst], check=True)
src = json.load(open(sys.argv[1]))
for i, (p, dur, ch) in src.items():
    x = load(p)
    mono = ch == 1 or np.mean(np.abs(x[:, 0] - x[:, 1])) < 1e-3
    if i in RING:
        n = int(SR * .05); x = x.copy(); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-n * 20:] *= np.linspace(1, 0, n * 20)[:, None]
    else:
        s = int(SR * SKIP.get(i, 0.3)); x = x[s:]
        X = int(SR * min(3, len(x) / SR * .15)); L = min(len(x) - X, SR * 100)
        seg = x[:L + X]; y = seg[:L].copy(); t = np.linspace(0, np.pi / 2, X)[:, None]
        y[:X] = seg[:X] * np.sin(t) + seg[L:L + X] * np.cos(t)   # equal-power: the old end fades into the start
        x = y
    rms = np.sqrt(np.mean(x ** 2)); x = x * (10 ** (-24 / 20) / max(rms, 1e-6))
    pk = np.max(np.abs(x)); x = x * (min(1, .9 / pk))
    enc(x, f'{OUT}/{i}.mp3', mono)
    print(i, round(len(x) / SR, 1), 's', os.path.getsize(f'{OUT}/{i}.mp3') // 1024, 'KB')
