"""Makes snd/wind-soft.mp3, the wind behind the winter ambient music, from snd/scape/quietforest.mp3 (Quiet forest breeze).
Ticks are repaired, rumble and hiss trimmed, and 3 seconds crossfaded so the end flows into the start.
Run from the repo root: python3 tools/sound/make_soft_wind.py  (needs ffmpeg and numpy)"""
import subprocess
import numpy as np
SR = 44100
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'snd/scape/quietforest.mp3', '-af', 'adeclick=t=2,highpass=f=70,lowpass=f=2500',
                      '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], stdout=subprocess.PIPE, check=True).stdout
x = np.frombuffer(raw, np.float32).reshape(-1, 2)[SR // 2:-SR // 2]
n = 3 * SR
a = np.linspace(0, np.pi / 2, n)[:, None]
y = np.concatenate([x[-n:] * np.cos(a) + x[:n] * np.sin(a), x[n:-n]])
y = y * (10 ** (-21.7 / 20) / y.std())  # same average level as the other nature sounds
y = np.tanh(y / .6) * .6
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '80k', 'snd/wind-soft.mp3'],
               input=y.astype(np.float32).tobytes(), check=True)
