#!/usr/bin/env python3
"""Singing bowls made for Littlespring (no recordings). Writes WAVs to the folder given; build_scapes.py turns them into app files.
A bowl rings with a few inharmonic partials (about 1 : 2.7 : 5.2 : 8.4); each partial is a close pair of tones,
which gives the slow 'wah-wah' beating real bowls have. Struck bowls decay; rubbed bowls are fed continuously."""
import numpy as np, sys
from scipy.io import wavfile
SR = 44100; OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/bowls'
rng = np.random.default_rng(7)
def bowl(f0, dur, strike=True, bright=1.0, ratios=(1, 2.71, 5.15, 8.38), amps=(1, .5, .22, .1), decay=(28, 14, 7, 4), beat=(.9, 1.7, 2.6, 3.5), pan=0.0):
    t = np.arange(int(SR * dur)) / SR; L = np.zeros_like(t); R = np.zeros_like(t)
    for r, a, d, b in zip(ratios, amps, decay, beat):
        f = f0 * r; a = a * (bright ** (r > 2))
        env = np.exp(-t / d) if strike else np.ones_like(t)
        if strike: env *= np.clip(t / .004, 0, 1)
        ph1, ph2 = rng.uniform(0, 6.28, 2)
        s1 = np.sin(2 * np.pi * (f - b / 2) * t + ph1); s2 = np.sin(2 * np.pi * (f + b / 2) * t + ph2)
        L += a * env * (s1 * (.55 - pan * .2) + s2 * (.45 - pan * .2)); R += a * env * (s1 * (.45 + pan * .2) + s2 * (.55 + pan * .2))
    return np.stack([L, R], 1)
def rubbed(f0, dur, bright=.8):
    t = np.arange(int(SR * dur)) / SR
    # the rim is circled every ~5 s: the tone swells and the 'wah' moves with it
    swell = .75 + .25 * np.sin(2 * np.pi * t / 5.3) + .08 * np.sin(2 * np.pi * t / 1.7)
    x = bowl(f0, dur, strike=False, bright=bright, amps=(1, .35, .12, .05)) * swell[:, None]
    fr = np.convolve(rng.standard_normal(len(t)), np.ones(40) / 40, 'same') * .012 * swell   # faint friction
    return x + fr[:, None]
def save(n, x, fade_in=.02):
    x = x / np.max(np.abs(x)) * .8; k = int(SR * fade_in); x[:k] *= np.linspace(0, 1, k)[:, None]
    wavfile.write(f'{OUT}/{n}.wav', SR, (x * 32767).astype(np.int16)); print(n, round(len(x) / SR, 1))
# struck (played now and then)
save('bowlcrystal', bowl(523.25, 34, ratios=(1, 2.0, 3.0), amps=(1, .12, .04), decay=(22, 8, 4), beat=(.6, 1.2, 1.8)))      # pure, glassy C
save('bowllow', bowl(98, 45, decay=(38, 20, 10, 6), beat=(.5, 1.1, 1.9, 2.8)))                                            # big, deep bowl
save('bowlbright', bowl(392, 28, bright=1.4, decay=(18, 10, 6, 3)))                                                     # small, bright Tibetan bowl
# three bowls (G, C, E) struck in turn: one long loop
seq = np.zeros((SR * 66, 2))
for i, (f, at, p) in enumerate([(196, 0, -.6), (261.6, 11, .5), (329.6, 22, 0), (196, 33, -.6), (329.6, 44, .5), (261.6, 55, 0)]):
    b = bowl(f, 30, pan=p, decay=(20, 11, 6, 3)); s = int(at * SR); e = min(len(seq), s + len(b)); seq[s:e] += b[:e - s]
tail = bowl(196, 30, pan=-.6, decay=(20, 11, 6, 3)); seq[:SR * 11] += 0  # loop seam handled by build_scapes cross-fade
save('bowltrio', seq)
# rubbed / singing (continuous loops)
save('bowlsing', rubbed(220, 75), fade_in=2)          # a bowl sung around the rim
save('bowlsleep', rubbed(87.3, 75, bright=.5) * .9, fade_in=2)  # very low, soft, for sleep
save('bowlcrystalsing', rubbed(261.6, 75, bright=.3), fade_in=2)  # crystal bowl singing, pure and smooth
